const test = require("node:test");
const assert = require("node:assert/strict");

test("loadConfig reads required Feishu settings and defaults", () => {
  const { loadConfig } = require("../src/config");

  const config = loadConfig({
    FEISHU_APP_ID: "app-id",
    FEISHU_APP_SECRET: "app-secret",
    FEISHU_FOLDER_TOKEN: "folder-token",
  });

  assert.equal(config.appId, "app-id");
  assert.equal(config.appSecret, "app-secret");
  assert.equal(config.folderToken, "folder-token");
  assert.equal(config.downloadPath, "./downloads");
  assert.equal(config.pollIntervalMs, 2000);
});

test("loadConfig throws a clear error when required settings are missing", () => {
  const { loadConfig } = require("../src/config");

  assert.throws(
    () =>
      loadConfig({
        FEISHU_APP_ID: "",
        FEISHU_APP_SECRET: "app-secret",
        FEISHU_FOLDER_TOKEN: "",
      }),
    /Missing required environment variables: FEISHU_APP_ID, FEISHU_FOLDER_TOKEN/,
  );
});
