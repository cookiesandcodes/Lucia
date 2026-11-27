# UI preview

From `src/frontend`, run `pnpm ui:dev`, then open http://127.0.0.1:8000.
If pnpm is not installed, use `npm exec --yes --package=pnpm@10.33.0 -- pnpm ui:dev`.
Stop an existing development server on port 8000 first.
Alternatively, double-click `preview-ui.command` in the checkout root.

This standalone development launcher renders the real application router,
sidebar, pages, and settings against temporary sample data. Edit components
under `web/src` for Vite live reload. Shared package changes need another
`pnpm packages:build`.

Sample Animas, chats, and identities support navigation. The content library
uses its empty state; avatars and speech models are not loaded. Preferences
and profile edits last until the preview server restarts. Other writes,
including chat generation, imports, credential changes and model downloads,
return an explicit `ui_preview_only` error. This is a visual development tool,
not a working runtime or a replacement for integration testing.

The preview binds to loopback, disables the API proxy, and handles API requests
in memory. It does not open the installed app's profile, Keychain, or database.
Its middleware is loaded only by `ui:dev`; regular development and production
entrypoints retain their runtime requirements.
