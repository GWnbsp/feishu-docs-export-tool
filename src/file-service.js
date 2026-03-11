const fs = require("node:fs/promises");
const path = require("node:path");

function sanitizeFileName(fileName) {
  return fileName.replace(/[<>:"/\\|?*]/g, "_");
}

async function saveDownloadedFile({
  downloadPath,
  fileName,
  fileExtension,
  fileContent,
}) {
  await fs.mkdir(downloadPath, { recursive: true });

  const safeFileName = sanitizeFileName(fileName);
  const filePath = path.join(downloadPath, `${safeFileName}.${fileExtension}`);

  await fs.writeFile(filePath, fileContent);
  return filePath;
}

module.exports = {
  sanitizeFileName,
  saveDownloadedFile,
};
