# Hermes i18n integration worklog

## Summary

This build adds a plugin-driven interface localization layer to Hermes IDE.
English remains the built-in fallback language, while additional languages are
registered through the built-in language pack plugin.

## Implemented

- Added core i18n registry, provider, and translation helpers.
- Exposed i18n registration and language switching through the plugin API.
- Added a built-in language pack plugin with Russian and other popular languages.
- Moved language selection into the installed plugin details view.
- Translated major UI surfaces including session creation, settings, shortcuts,
  usage/limits, command palette, workspace, status bar, empty state, and session
  list labels.
- Added Hindi to the language pack.
- Added AI account selection support for Claude/Codex account isolation through
  `C:\AI\ai-switcher`.
- Added a `start-hermes.bat` launcher for the local Tauri dev workflow.
- Updated dev server binding to `127.0.0.1:1420`.

## Verification

- `npm run lint:tsc` passes.

