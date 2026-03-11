function buildRunSummary({ files, results, downloadPath }) {
  const attemptedCount = results.length;
  const successCount = results.filter(
    (result) => result.status === "success" || (!!result.result && !result.error),
  ).length;
  const skippedCount = results.filter(
    (result) =>
      result.status === "skipped" ||
      (result.result === null && !result.error),
  ).length;
  const failCount = results.filter(
    (result) => result.status === "failed" || !!result.error,
  ).length;

  return {
    discoveredCount: files.length,
    attemptedCount,
    successCount,
    skippedCount,
    failCount,
    downloadPath,
  };
}

function formatFileProcessingError({ file, step, message }) {
  return `[${step}] 文件 "${file.name}" (token: ${file.token}) 失败: ${message}`;
}

function printFileList(files) {
  console.log(`共发现 ${files.length} 个文件:`);
  files.forEach((file, index) => {
    console.log(`${index + 1}. ${file.name} [${file.type}]`);
  });
}

function printRunSummary(summary) {
  console.log("执行摘要:");
  console.log(`- 发现文件数: ${summary.discoveredCount}`);
  console.log(`- 尝试处理数: ${summary.attemptedCount}`);
  console.log(`- 成功数: ${summary.successCount}`);
  console.log(`- 跳过数: ${summary.skippedCount}`);
  console.log(`- 失败数: ${summary.failCount}`);
  console.log(`- 下载目录: ${summary.downloadPath}`);
}

module.exports = {
  buildRunSummary,
  formatFileProcessingError,
  printFileList,
  printRunSummary,
};
