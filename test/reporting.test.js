const test = require("node:test");
const assert = require("node:assert/strict");

test("buildRunSummary counts success skip and failure states", () => {
  const { buildRunSummary } = require("../src/reporting");

  const summary = buildRunSummary({
    files: [{}, {}, {}, {}],
    results: [
      { result: "downloads/a.docx" },
      { result: null },
      { error: "network error" },
      { result: "downloads/b.docx" },
    ],
    downloadPath: "./downloads",
  });

  assert.deepEqual(summary, {
    discoveredCount: 4,
    attemptedCount: 4,
    successCount: 2,
    skippedCount: 1,
    failCount: 1,
    downloadPath: "./downloads",
  });
});

test("formatFileProcessingError adds file context and step", () => {
  const { formatFileProcessingError } = require("../src/reporting");

  assert.equal(
    formatFileProcessingError({
      file: { name: "V4.2.1", token: "abc123" },
      step: "download_exported_file",
      message: "403 Forbidden",
    }),
    '[download_exported_file] 文件 "V4.2.1" (token: abc123) 失败: 403 Forbidden',
  );
});
