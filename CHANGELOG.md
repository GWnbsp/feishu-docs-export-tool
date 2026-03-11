# Changelog

All notable changes to this project will be documented in this file.

The format is based on Keep a Changelog and the project follows Semantic Versioning where practical.

## [1.0.0] - 2026-03-11

### Added

- Split the single-file script into focused modules under `src/`
- Added `.env.example` for local configuration
- Added CLI support for `list`, `download`, and `--help`
- Added summary reporting for discovered, attempted, skipped, failed, and successful files
- Added Node.js tests for config loading, file helpers, CLI parsing, and reporting
- Added open-source metadata and community files

### Changed

- Moved secrets out of source code and into environment variables
- Improved runtime error messages with file context and processing step
- Removed unused direct dependency on the Feishu Node SDK

### Security

- Removed committed sensitive configuration from the project workspace
- Documented credential handling and rotation guidance
