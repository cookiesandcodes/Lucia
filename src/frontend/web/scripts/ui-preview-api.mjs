/** Disposable presentation data. This module never opens the installed profile. */
export function createPreviewApi() {
  const owner = "ui-preview-owner";
  const now = "2026-01-01T12:00:00Z";
  const animas = ["Annie", "Andrew"].map((name) => ({
    id: `preview-${name.toLowerCase()}`,
    display_name: name,
    aggregate_revision: 1,
    identity_status: "ready",
    avatar: null,
    created_at: now,
    updated_at: now,
    metadata: {},
    chat_profile: {
      anima_id: `preview-${name.toLowerCase()}`,
      default_model_provider_id: "preview-model",
    },
    presentation: {
      anima_id: `preview-${name.toLowerCase()}`,
      display_name: name,
      presentation_revision: "preview-1",
    },
  }));
  const settings = {
    user_id: owner,
    theme: "dark",
    locale: "en",
    preferences: {},
    last_active_anima_id: animas[0].id,
  };
  const profile = { user_id: owner, display_name: "UI Preview" };
  const capabilities = {
    schema_version: 2,
    runtime_kind: "self_hosted_web",
    chat: true,
    anima_creation: true,
    library_previews: true,
    chat_file_uploads: false,
    provider_credentials: false,
    model_configuration: true,
    model_selection: true,
    model_role_selection: true,
    local_filesystem_administration: false,
    native_features: false,
    offline_speech_enabled: false,
    offline_speech_asset_version: null,
    offline_speech_gpu_asset_version: null,
    offline_multilingual_speech_enabled: false,
    offline_multilingual_speech_asset_version: null,
    offline_multilingual_speech_gpu_asset_version: null,
    companion_safety: {
      enabled: true,
      ai_notice_enabled: true,
      crisis_detection_enabled: true,
      operator_reminder_hours: 1,
    },
    user_file_processing: {
      enabled: false,
      worker_state: "disabled",
      supported_extensions: [],
      last_heartbeat_at: null,
      pack_id: null,
    },
    web_search: {
      configuration: false,
      configured: false,
      backend: "searxng",
      credential_state: "not_required",
    },
  };
  const chats = animas.map((anima, index) => ({
    id: `preview-chat-${index + 1}`,
    anima_id: anima.id,
    user_id: owner,
    title: index ? "Ideas for the weekend" : "A fresh start",
    created_at: now,
    updated_at: now,
    model_provider_id: "preview-model",
    api_standard: "openai-responses",
  }));
  const memories = animas.map((anima, index) => ({
    id: `preview-memory-${index}`,
    entry_id: `preview-memory-${index}`,
    anima_id: anima.id,
    path: "IDENTITY.md",
    name: "IDENTITY.md",
    kind: "file",
    type: "file",
    scope: "anima",
    version: 1,
    content: `# ${anima.display_name}\n\nA friendly companion for exploring ideas.\n\nThis is sample preview content.`,
    created_at: now,
    updated_at: now,
    parent_id: null,
  }));
  /** Every API request terminates here; unsupported actions fail explicitly. */
  return function respond(method, url, body = {}) {
    const path = url.pathname;
    const ok = (data) => ({ status: 200, data });
    if (path === "/health") return ok({ status: "ok" });
    if (path === "/v1/runtime-context")
      return ok({
        schema_version: 1,
        bootstrap_status: "ready",
        display_name: profile.display_name,
        failed_steps: [],
        first_run_complete: true,
        principal_id: owner,
      });
    if (path === "/v1/runtime-capabilities") return ok(capabilities);
    if (path === "/v1/users/me/settings") {
      if (method === "PATCH") Object.assign(settings, body);
      return ok(settings);
    }
    if (path === "/v1/users/me/profile") {
      if (method === "PATCH") Object.assign(profile, body);
      return ok(profile);
    }
    if (method === "GET") {
      if (path === "/v1/animas") return ok(animas);
      const match =
        /^\/v1\/animas\/(preview-annie|preview-andrew)(?:\/(.*))?$/.exec(path);
      if (match) {
        const anima = animas.find((item) => item.id === match[1]);
        if (!match[2]) return ok(anima);
        if (match[2] === "settings")
          return ok({ anima_id: anima.id, preferences: {} });
        if (match[2] === "chat-profile") return ok(anima.chat_profile);
        if (match[2] === "loadout")
          return ok({
            anima_id: anima.id,
            revision: 1,
            aggregate_revision: 1,
            starter_version: 1,
            gestures: [],
            reactions: [],
            idle: { default_pool: [], cells: [] },
          });
        if (match[2] === "runtime")
          return ok({
            anima_id: anima.id,
            effective_revision: "preview-1",
            loadout_revision: 1,
            lease_expires_at: "2099-01-01T00:00:00Z",
            can_chat: true,
            catalog_version: 1,
            avatar: null,
            voice: null,
            appearances: [],
            gestures: [],
            reactions: [],
            poses: [],
            avatar_effects: [],
            scene_effects: [],
            particle_effects: [],
            sound_effects: [],
            bundles: [],
            warnings: [],
            idle: { default_pool: [], cells: {} },
            reaction_cells: {},
            content_descriptor: {
              schema_version: 1,
              revision: "preview-1",
              total_bytes: 0,
              roots: [],
              members: [],
              entries: [],
              diagnostics: [],
              admitted_item_revisions: {},
            },
          });
      }
      if (path === "/v1/chats")
        return ok(
          chats.filter(
            (chat) =>
              !url.searchParams.get("anima_id") ||
              chat.anima_id === url.searchParams.get("anima_id"),
          ),
        );
      const chat = /^\/v1\/chats\/([^/]+)(?:\/(messages))?$/.exec(path);
      if (chat) {
        const item = chats.find((value) => value.id === chat[1]);
        if (item && !chat[2]) return ok(item);
        if (item)
          return ok({
            messages: [
              {
                id: 1,
                chat_id: item.id,
                role: "user",
                content: "Let's try a new look for the app.",
                created_at: now,
              },
              {
                id: 2,
                chat_id: item.id,
                role: "assistant",
                content:
                  "Ready when you are. Explore the sidebar, library, memory, and settings to see your changes.",
                created_at: now,
              },
            ],
          });
      }
      if (path === "/v1/content/catalog")
        return ok({ items: [], scan_required: false });
      if (
        [
          "/v1/gestures",
          "/v1/reactions",
          "/v1/poses",
          "/v1/particle-effects",
          "/v1/avatar-effects",
          "/v1/scene-effects",
          "/v1/sound-effects",
          "/v1/voice-content",
        ].includes(path)
      )
        return ok({ items: [], next_cursor: null, query: {} });
      if (path === "/v1/avatar-catalog")
        return ok({ items: [], next_cursor: null, query: {} });
      if (path === "/v1/memory/anima-identities")
        return ok({
          identities: animas.map((anima, index) => ({
            anima_id: anima.id,
            display_name: anima.display_name,
            aggregate_revision: 1,
            identity_status: "ready",
            entry: memories[index],
            memories_entry: null,
          })),
        });
      if (path === "/v1/memory/entries")
        return ok({
          entries: memories.filter(
            (item) =>
              !url.searchParams.get("anima_id") ||
              item.anima_id === url.searchParams.get("anima_id"),
          ),
          next_cursor: null,
        });
      if (path === "/v1/memory/entries/by-path")
        return ok(
          memories.find(
            (item) => item.anima_id === url.searchParams.get("anima_id"),
          ) ?? memories[0],
        );
      if (path.startsWith("/v1/memory/entries/"))
        return ok(
          memories.find((item) => path.endsWith(item.id)) ?? memories[0],
        );
      if (path === "/v1/memory/episodes")
        return ok({ episodes: [], next_cursor: null });
      if (path === "/v1/memory/manager/runs/current") return ok(null);
      if (path === "/v1/memory/automatic-processing")
        return ok({ enabled: false });
      if (path === "/v1/model-providers")
        return ok([
          {
            id: "preview-model",
            model: "Preview (no inference)",
            model_client: "OpenAIResponsesHTTPAgent",
            api_standard: "openai-responses",
            settings: {},
          },
        ]);
      if (
        [
          "/v1/model-connections",
          "/v1/model-connection-presets",
          "/v1/model-assets",
        ].includes(path)
      )
        return ok([]);
      if (path === "/v1/model-roles")
        return ok({
          roles: ["chat", "utility", "memory_manager", "embeddings"].map(
            (role) => ({
              role,
              assignment_available: false,
              source: "off",
              model_provider_id: null,
            }),
          ),
          embeddings_refresh: { state: "off", pending: 0 },
        });
    }
    return {
      status: 501,
      data: {
        detail: {
          code: "ui_preview_only",
          message:
            "This action needs the real runtime. UI preview uses temporary sample data.",
        },
      },
    };
  };
}
