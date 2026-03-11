function loadConfig(env = process.env) {
  const requiredKeys = [
    "FEISHU_APP_ID",
    "FEISHU_APP_SECRET",
    "FEISHU_FOLDER_TOKEN",
  ];
  const missingKeys = requiredKeys.filter((key) => !env[key]?.trim());

  if (missingKeys.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingKeys.join(", ")}`,
    );
  }

  const pollIntervalMs = Number.parseInt(env.POLL_INTERVAL_MS ?? "2000", 10);

  return {
    appId: env.FEISHU_APP_ID,
    appSecret: env.FEISHU_APP_SECRET,
    folderToken: env.FEISHU_FOLDER_TOKEN,
    downloadPath: env.DOWNLOAD_PATH?.trim() || "./downloads",
    pollIntervalMs: Number.isNaN(pollIntervalMs) ? 2000 : pollIntervalMs,
  };
}

module.exports = {
  loadConfig,
};
