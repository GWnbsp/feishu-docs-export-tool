const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

test("sanitizeFileName replaces path separators and reserved characters", () => {
  const { sanitizeFileName } = require("../src/file-service");

  assert.equal(
    sanitizeFileName('release:notes/2026\\Q1*?"<>|'),
    "release_notes_2026_Q1______",
  );
});

test("saveDownloadedFile creates the target directory and writes the file", async () => {
  const { saveDownloadedFile } = require("../src/file-service");
  const tempRoot = await fs.mkdtemp(
    path.join(os.tmpdir(), "feishu-docs-export-tool-"),
  );
  const downloadDir = path.join(tempRoot, "exports");

  const filePath = await saveDownloadedFile({
    downloadPath: downloadDir,
    fileName: "weekly/report",
    fileExtension: "docx",
    fileContent: Buffer.from("demo-content"),
  });

  assert.equal(filePath, path.join(downloadDir, "weekly_report.docx"));
  assert.equal((await fs.readFile(filePath)).toString(), "demo-content");
});
