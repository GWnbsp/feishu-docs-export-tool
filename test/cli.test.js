const test = require("node:test");
const assert = require("node:assert/strict");

test("parseCliArgs enables list-only mode", () => {
  const { parseCliArgs } = require("../src/cli");

  assert.deepEqual(parseCliArgs(["--list-only"]), {
    listOnly: true,
    help: false,
  });
});

test("parseCliArgs enables help mode", () => {
  const { parseCliArgs } = require("../src/cli");

  assert.deepEqual(parseCliArgs(["--help"]), {
    listOnly: false,
    help: true,
  });
});

test("parseCliArgs uses download mode by default", () => {
  const { parseCliArgs } = require("../src/cli");

  assert.deepEqual(parseCliArgs([]), {
    listOnly: false,
    help: false,
  });
});
