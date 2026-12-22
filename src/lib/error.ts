// app.config.errorHandler: the one reporting place. The game has no network, so there is no
// request interceptor; an error reporting service would hook in here.
export const reportUnhandledError = (error: unknown, info: string): void => {
  if (error instanceof DOMException && error.name === 'AbortError') return

  console.error('app.unhandled_error', { info, error })
}
