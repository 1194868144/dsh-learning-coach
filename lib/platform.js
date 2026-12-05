/** Reject unsupported hosts before registering routes or starting commands. */
export function assertWindows(platform = process.platform) {
  if (platform !== 'win32') {
    const error = new Error(
      `dsh-learning-coach 仅支持 Windows（win32），当前平台为 ${platform}；不支持 Linux、macOS 或 WSL。`,
    )
    error.code = 'ERR_UNSUPPORTED_PLATFORM'
    throw error
  }
}
