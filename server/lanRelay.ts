// Lets phones in the same network play along: a WebSocket relay between the TV (host) and the
// phones (players), plus the join addresses for the QR code. Runs inside `vite` and `vite preview`.
import type { IncomingMessage, Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { networkInterfaces } from 'node:os'
import type { Duplex } from 'node:stream'
import type { Connect, Plugin } from 'vite'
import { type WebSocket, WebSocketServer } from 'ws'
import {
  LAN_HOST_REPLACED_CODE,
  LAN_INFO_PATH,
  LAN_WS_PATH,
  type LanInfo
} from '../src/types/lan.type.ts'
import {
  joinUrlsOf,
  ownAddressesOf,
  peerOf,
  presenceMessage,
  routeMessage
} from './relayRouting.ts'

// A full drawing is resent on every stroke; this leaves room for a busy one.
const MAX_PAYLOAD_BYTES = 2 * 1024 * 1024
// Phones drop off Wi-Fi without closing; a missed pong frees their place on the TV.
const HEARTBEAT_MS = 10_000

const createRelay = () => {
  const wss = new WebSocketServer({ noServer: true, maxPayload: MAX_PAYLOAD_BYTES })
  const hosts = new Set<WebSocket>()
  const players = new Map<WebSocket, string>()
  const alive = new WeakSet<WebSocket>()
  let lastState: string | null = null

  const sendPresence = () => {
    const message = presenceMessage(players.values())
    for (const host of hosts) host.send(message)
  }

  const deliver = (data: string, to: 'hosts' | 'players') => {
    const targets = to === 'hosts' ? hosts : players.keys()
    for (const socket of targets) socket.send(data)
  }

  wss.on('connection', (socket: WebSocket, request: IncomingMessage) => {
    const peer = peerOf(
      new URL(request.url ?? '', 'http://relay').search,
      request.socket.remoteAddress,
      ownAddressesOf(networkInterfaces())
    )
    if (!peer) {
      socket.close(1008, 'unknown role')
      return
    }
    alive.add(socket)
    socket.on('pong', () => alive.add(socket))
    socket.on('error', () => socket.terminate())

    if (peer.role === 'host') {
      // One TV at a time: a second tab would run its own store and split the game in two.
      for (const host of hosts) host.close(LAN_HOST_REPLACED_CODE, 'replaced by a newer host')
      hosts.add(socket)
      socket.send(presenceMessage(players.values()))
    } else {
      players.set(socket, peer.playerId)
      if (lastState) socket.send(lastState)
      sendPresence()
    }

    socket.on('message', (raw) => {
      const delivery = routeMessage(peer, raw.toString())
      if (!delivery) return
      if (delivery.to === 'players') lastState = delivery.data
      deliver(delivery.data, delivery.to)
    })

    socket.on('close', () => {
      // Without a TV the last state would show phones a game that no longer listens.
      if (hosts.delete(socket) && hosts.size === 0) lastState = null
      if (players.delete(socket)) sendPresence()
    })
  })

  const heartbeat = setInterval(() => {
    for (const socket of wss.clients) {
      if (!alive.has(socket)) {
        socket.terminate()
        continue
      }
      alive.delete(socket)
      socket.ping()
    }
  }, HEARTBEAT_MS)
  wss.on('close', () => clearInterval(heartbeat))

  return wss
}

const attach = (httpServer: Server | null, middlewares: Connect.Server) => {
  if (!httpServer) return
  const wss = createRelay()

  // Vite's own HMR socket listens on the same server; anything not on our path stays its business.
  httpServer.on('upgrade', (request: IncomingMessage, socket: Duplex, head: Buffer) => {
    if (new URL(request.url ?? '', 'http://relay').pathname !== LAN_WS_PATH) return
    // Any website open in the PC's browser comes from 127.0.0.1 too; only our own pages may connect.
    const origin = request.headers.origin
    if (origin && new URL(origin).host !== request.headers.host) {
      socket.destroy()
      return
    }
    wss.handleUpgrade(request, socket, head, (ws) => wss.emit('connection', ws, request))
  })
  httpServer.on('close', () => wss.close())

  middlewares.use(LAN_INFO_PATH, (_request, response) => {
    const { port } = httpServer.address() as AddressInfo
    const info: LanInfo = { joinUrls: joinUrlsOf(networkInterfaces(), port) }
    response.setHeader('Content-Type', 'application/json')
    response.setHeader('Cache-Control', 'no-store')
    response.end(JSON.stringify(info))
  })
}

export const lanRelay = (): Plugin => ({
  name: 'krake-lan-relay',
  configureServer: (server) => attach(server.httpServer as Server | null, server.middlewares),
  configurePreviewServer: (server) => attach(server.httpServer as Server | null, server.middlewares)
})
