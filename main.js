const { parseCliArgs, printUsage } = require("./src/cli");
const { loadConfig } = require("./src/config");
const {
  getTenantAccessToken,
  getFilesInFolder,
} = require("./src/feishu-client");
const { batchProcessFiles } = require("./src/export-service");
const {
  buildRunSummary,
  printFileList,
  printRunSummary,
} = require("./src/reporting");

async function main() {
  try {
    const options = parseCliArgs(process.argv.slice(2));
    if (options.help) {
      printUsage();
      return;
    }

    const config = loadConfig();

    console.log("正在获取 tenant_access_token...");
    console.log("APP_ID:", config.appId ? "已设置" : "未设置");
    console.log("APP_SECRET:", config.appSecret ? "已设置" : "未设置");

    const tenantAccessToken = await getTenantAccessToken(
      config.appId,
      config.appSecret,
    );
    console.log("获取 tenant_access_token 成功");

    console.log("开始获取文件清单...");
    const files = await getFilesInFolder(tenantAccessToken, config.folderToken);

    if (options.listOnly) {
      printFileList(files);
      printRunSummary(
        buildRunSummary({
          files,
          results: [],
          downloadPath: config.downloadPath,
        }),
      );
      return;
    }

    const results = await batchProcessFiles({
      tenantAccessToken,
      files,
      downloadPath: config.downloadPath,
      pollIntervalMs: config.pollIntervalMs,
    });
    printRunSummary(
      buildRunSummary({
        files,
        results,
        downloadPath: config.downloadPath,
      }),
    );
  } catch (error) {
    console.error("执行失败:", error.message);
    process.exitCode = 1;
  }
}

main();
