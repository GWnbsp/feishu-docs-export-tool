function parseCliArgs(argv = []) {
  return {
    listOnly: argv.includes("--list-only"),
    help: argv.includes("--help") || argv.includes("-h"),
  };
}

function printUsage() {
  console.log("用法:");
  console.log("  npm start");
  console.log("  npm run download");
  console.log("  npm run list");
}

module.exports = {
  parseCliArgs,
  printUsage,
};
