const UUID_BYTES = 16
const VERSION_BYTE = 6
const VARIANT_BYTE = 8

/**
 * A v4 UUID from `getRandomValues`. Not `crypto.randomUUID`: a phone opens the game over plain
 * http on the LAN address, which is no secure context, and there `randomUUID` does not exist.
 */
export const newPlayerId = (): string => {
  const bytes = crypto.getRandomValues(new Uint8Array(UUID_BYTES))
  bytes[VERSION_BYTE] = (bytes[VERSION_BYTE]! & 0x0f) | 0x40
  bytes[VARIANT_BYTE] = (bytes[VARIANT_BYTE]! & 0x3f) | 0x80
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}
