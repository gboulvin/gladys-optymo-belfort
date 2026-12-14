# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

### Added

- First version of the Optymo Belfort integration: a bus-stop device (minutes before the next bus, line and destination) read from the public Optymo real-time service (cloud, France).
- `bus_approaching` scene trigger, `get_next_departure` scene action and `next_departures` dashboard widget.
- Configuration: stop code, optional line, alert threshold and refresh interval, with a "Test the stop" button.
- Manifest texts and documentation in English, French, German and Spanish.

### Changed

- The SDK `@gladysassistant/integration-sdk` is at its latest version (0.16.1); the tests pass unchanged.

### Removed

- The demonstration devices, the Open-Meteo example and their tests, scenes and widget from the template.

[Unreleased]: https://github.com/gboulvin/gladys-optymo-belfort/commits/main
