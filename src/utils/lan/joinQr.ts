import QRCode from 'qrcode'

/** Side of a finder pattern, the three big corner squares, in modules. */
const FINDER_SIZE = 7
/**
 * The cleared square for the logo takes about a quarter of the side, so some 7 % of the area.
 * Level H still reads with far more missing.
 */
const LOGO_SHARE = 0.26

export interface JoinQr {
  /** Modules per side; the viewBox. */
  size: number
  /** The dark modules without the corners and the logo square. */
  dots: { x: number; y: number }[]
  /** Top left of each corner square. */
  finders: { x: number; y: number }[]
  /** The cleared square in the middle, in whole modules. */
  logo: { start: number; size: number }
}

/** The QR code of the join address as shapes, so it can be drawn in our own style. */
export const joinQr = (url: string): JoinQr => {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: 'H' })
  const { size } = modules
  const far = size - FINDER_SIZE
  const finders = [
    { x: 0, y: 0 },
    { x: far, y: 0 },
    { x: 0, y: far }
  ]
  // The side of a QR code is odd, so an odd square sits exactly in the middle.
  const half = Math.floor((size * LOGO_SHARE) / 2)
  const logo = { start: (size - 1) / 2 - half, size: 2 * half + 1 }

  const isIn = (x: number, y: number, left: number, top: number, side: number): boolean =>
    x >= left && x < left + side && y >= top && y < top + side

  const dots = Array.from({ length: size * size }, (_, index) => ({
    x: index % size,
    y: Math.floor(index / size)
  })).filter(
    ({ x, y }) =>
      modules.get(y, x) &&
      !isIn(x, y, logo.start, logo.start, logo.size) &&
      !finders.some((finder) => isIn(x, y, finder.x, finder.y, FINDER_SIZE))
  )
  return { size, dots, finders, logo }
}
