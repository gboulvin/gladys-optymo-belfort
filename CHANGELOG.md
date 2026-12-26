# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.2] - 2026-12-26

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

### Fixed

- Memory growth: date formatters are now built once and reused instead of at every call.

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-14

### Added

- First version of the Optymo Belfort integration: a bus-stop device (minutes before the next bus, line and destination) read from the public Optymo real-time service (cloud, France).
- `bus_approaching` scene trigger, `get_next_departure` scene action and `next_departures` dashboard widget.
- Configuration: stop code, optional line, alert threshold and refresh interval, with a "Test the stop" button.
- Manifest texts and documentation in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1); the tests pass unchanged.

### Removed

- The demonstration devices, the Open-Meteo example and their tests, scenes and widget from the template.

[Unreleased]: https://github.com/gboulvin/gladys-optymo-belfort/compare/v1.1.2...HEAD
[1.1.2]: https://github.com/gboulvin/gladys-optymo-belfort/compare/v1.1.1...v1.1.2
[1.1.1]: https://github.com/gboulvin/gladys-optymo-belfort/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-optymo-belfort/releases/tag/v1.1.0
