const {
  createExportTask,
  queryExportTaskStatus,
  downloadExportedFile,
} = require("./feishu-client");
const { formatFileProcessingError } = require("./reporting");

async function processFile({
  tenantAccessToken,
  file,
  downloadPath,
  pollIntervalMs,
}) {
  const { name, type, token } = file;
  console.log(`处理文件: ${name} (类型: ${type}, token: ${token})`);

  try {
    if (type === "docx" || type === "sheet" || type === "bitable") {
      const fileExtension = type === "sheet" ? "xlsx" : "docx";
      let ticket;
      try {
        ticket = await createExportTask(
          tenantAccessToken,
          token,
          type,
          fileExtension,
        );
      } catch (error) {
        throw new Error(
          formatFileProcessingError({
            file,
            step: "create_export_task",
            message: error.message,
          }),
        );
      }

      let jobStatus = 1;
      let exportResult;

      while (jobStatus === 1 || jobStatus === 2) {
        await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
        try {
          exportResult = await queryExportTaskStatus(
            tenantAccessToken,
            ticket,
            token,
          );
        } catch (error) {
          throw new Error(
            formatFileProcessingError({
              file,
              step: "query_export_task_status",
              message: error.message,
            }),
          );
        }
        jobStatus = exportResult.job_status;

        if (jobStatus === 1 || jobStatus === 2) {
          console.log(`导出任务进行中: ${name}, 状态: ${jobStatus}`);
        }
      }

      if (jobStatus === 0) {
        let downloadedPath;
        try {
          downloadedPath = await downloadExportedFile({
            tenantAccessToken,
            fileToken: exportResult.file_token,
            fileName: name,
            fileExtension: exportResult.file_extension,
            downloadPath,
          });
        } catch (error) {
          throw new Error(
            formatFileProcessingError({
              file,
              step: "download_exported_file",
              message: error.message,
            }),
          );
        }

        console.log(`文件处理完成: ${name}, 保存路径: ${downloadedPath}`);
        return downloadedPath;
      }

      console.error(
        `导出任务失败: ${name}, 错误码: ${jobStatus}, 错误信息: ${exportResult.job_error_msg}`,
      );
      throw new Error(`Export task failed with status: ${jobStatus}`);
    }

    if (type === "file") {
      console.log(`跳过普通文件: ${name}`);
      return null;
    }

    if (type === "shortcut") {
      console.log(`跳过快捷方式: ${name}`);
      return null;
    }

    console.log(`未知文件类型，跳过: ${name}, 类型: ${type}`);
    return null;
  } catch (error) {
    console.error(`处理文件失败: ${name} Error: ${error.message}`);
    throw error;
  }
}

async function batchProcessFiles({
  tenantAccessToken,
  files,
  downloadPath,
  pollIntervalMs,
}) {
  console.log(`开始批量下载 ${files.length} 个文件...`);

  const results = [];
  for (const file of files) {
    try {
      const result = await processFile({
        tenantAccessToken,
        file,
        downloadPath,
        pollIntervalMs,
      });
      results.push({
        file,
        result,
        status: result ? "success" : "skipped",
      });
    } catch (error) {
      console.error(`处理文件 ${file.name} 失败: ${error.message}`);
      results.push({ file, error: error.message, status: "failed" });
    }
  }

  return results;
}

module.exports = {
  processFile,
  batchProcessFiles,
};
