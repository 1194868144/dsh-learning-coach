/** Platforms whose shell and process-tree cleanup this plugin implements. */
export const SUPPORTED_PLATFORMS = ['win32', 'linux']

/**
 * Reject unsupported hosts before registering routes or starting commands.
 * macOS is rejected because process-tree cleanup is only implemented for the
 * Windows taskkill and Linux process-group strategies.
 */
export function assertSupportedPlatform(platform = process.platform) {
  if (!SUPPORTED_PLATFORMS.includes(platform)) {
    const error = new Error(
      `dsh-learning-coach 仅支持 Windows（win32）和 Linux（linux），当前平台为 ${platform}；不支持 macOS 等其他平台。`,
    )
    error.code = 'ERR_UNSUPPORTED_PLATFORM'
    throw error
  }
}

/** @deprecated Use {@link assertSupportedPlatform}; kept for older callers. */
export const assertWindows = assertSupportedPlatform
