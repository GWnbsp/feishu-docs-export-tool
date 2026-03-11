const axios = require("axios");
const { saveDownloadedFile } = require("./file-service");

function axiosErrorLog(response) {
  const data = response?.data;
  if (data?.error) {
    console.error("Error:", data);
  }
}

async function getTenantAccessToken(appId, appSecret) {
  const url =
    "https://open.feishu.cn/open-apis/auth/v3/tenant_access_token/internal";

  try {
    const response = await axios.post(
      url,
      {
        app_id: appId,
        app_secret: appSecret,
      },
      {
        headers: { "Content-Type": "application/json; charset=utf-8" },
      },
    );

    const result = response.data;
    if (result.code !== 0) {
      console.error("Error:", result);
      throw new Error(`failed to get tenant_access_token: ${result.msg}`);
    }

    return result.tenant_access_token;
  } catch (error) {
    axiosErrorLog(error.response);
    throw new Error(`Error getting tenant_access_token: ${error.message}`);
  }
}

async function getFilesInFolder(tenantAccessToken, folderToken) {
  let hasMore = true;
  let pageToken = "";
  let files = [];

  while (hasMore) {
    let url = `https://open.feishu.cn/open-apis/drive/v1/files?user_id_type=open_id&folder_token=${encodeURIComponent(folderToken)}&page_size=100`;
    if (pageToken) {
      url += `&page_token=${encodeURIComponent(pageToken)}`;
    }

    try {
      console.log("GET:", url);
      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${tenantAccessToken}`,
          "Content-Type": "application/json; charset=utf-8",
        },
      });
      const result = response.data;

      if (result.code !== 0) {
        console.error("ERROR: 获取文件清单失败", result);
        throw new Error(`failed to get files: ${result.msg}`);
      }

      console.log("获取文件清单成功，数量:", result.data.files.length);
      files = files.concat(result.data.files);
      hasMore = result.data.has_more;
      pageToken = result.data.next_page_token;
    } catch (error) {
      axiosErrorLog(error.response);
      throw new Error(`Error getting files: ${error.message}`);
    }
  }

  console.log("所有文件清单获取完成，总数:", files.length);
  return files;
}

async function createExportTask(
  tenantAccessToken,
  fileToken,
  fileType,
  fileExtension,
) {
  const url = "https://open.feishu.cn/open-apis/drive/v1/export_tasks";

  try {
    console.log("POST:", url, "Payload:", {
      token: fileToken,
      type: fileType,
      file_extension: fileExtension,
    });
    const response = await axios.post(
      url,
      {
        token: fileToken,
        type: fileType,
        file_extension: fileExtension,
      },
      {
        headers: {
          Authorization: `Bearer ${tenantAccessToken}`,
          "Content-Type": "application/json; charset=utf-8",
        },
      },
    );
    const result = response.data;

    if (result.code !== 0) {
      console.error("ERROR: 创建导出任务失败", result);
      throw new Error(`failed to create export task: ${result.msg}`);
    }

    return result.data.ticket;
  } catch (error) {
    axiosErrorLog(error.response);
    throw new Error(`Error creating export task: ${error.message}`);
  }
}

async function queryExportTaskStatus(tenantAccessToken, ticket, fileToken) {
  const url = `https://open.feishu.cn/open-apis/drive/v1/export_tasks/${ticket}?token=${fileToken}`;

  try {
    console.log("GET:", url);
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${tenantAccessToken}`,
        "Content-Type": "application/json; charset=utf-8",
      },
    });
    const result = response.data;

    if (result.code !== 0) {
      console.error("ERROR: 查询导出任务状态失败", result);
      throw new Error(`failed to query export task status: ${result.msg}`);
    }

    return result.data.result;
  } catch (error) {
    axiosErrorLog(error.response);
    throw new Error(`Error querying export task status: ${error.message}`);
  }
}

async function downloadExportedFile({
  tenantAccessToken,
  fileToken,
  fileName,
  fileExtension,
  downloadPath,
}) {
  const url = `https://open.feishu.cn/open-apis/drive/v1/export_tasks/file/${fileToken}/download`;

  try {
    console.log("GET:", url);
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${tenantAccessToken}`,
      },
      responseType: "arraybuffer",
    });

    const filePath = await saveDownloadedFile({
      downloadPath,
      fileName,
      fileExtension,
      fileContent: response.data,
    });

    console.log(`文件下载成功: ${filePath}`);
    return filePath;
  } catch (error) {
    axiosErrorLog(error.response);
    throw new Error(`Error downloading exported file: ${error.message}`);
  }
}

module.exports = {
  getTenantAccessToken,
  getFilesInFolder,
  createExportTask,
  queryExportTaskStatus,
  downloadExportedFile,
};
