import assert from "node:assert/strict";
import test from "node:test";
import { createPreviewApi } from "./ui-preview-api.mjs";
import {
  zPyRuntimeContext,
  zRuntimeCapabilities,
  zListAnimasV1AnimasGetResponse,
  zPyAnimaRuntime,
  zPyModelRoles,
} from "@animama/runtime-contracts/validators";

const url = (path) => new URL(path, "http://127.0.0.1:8000");

test("preview startup and runtime data satisfy the real API contracts", () => {
  const api = createPreviewApi();
  for (const [path, schema] of [
    ["/v1/runtime-context", zPyRuntimeContext],
    ["/v1/runtime-capabilities", zRuntimeCapabilities],
    ["/v1/animas", zListAnimasV1AnimasGetResponse],
    ["/v1/animas/preview-annie/runtime", zPyAnimaRuntime],
    ["/v1/model-roles", zPyModelRoles],
  ])
    schema.parse(api("GET", url(path)).data);
});

test("sample navigation refers to existing Animas and chats", () => {
  const api = createPreviewApi();
  const animas = api("GET", url("/v1/animas")).data;
  const chats = api("GET", url("/v1/chats")).data;
  for (const chat of chats) {
    assert.ok(animas.some((anima) => anima.id === chat.anima_id));
    assert.equal(api("GET", url(`/v1/animas/${chat.anima_id}`)).status, 200);
    assert.ok(
      api("GET", url(`/v1/chats/${chat.id}/messages`)).data.messages.length,
    );
  }
});

test("settings changes are disposable and isolated between preview instances", () => {
  const api = createPreviewApi();
  api("PATCH", url("/v1/users/me/settings"), { theme: "light" });
  assert.equal(api("GET", url("/v1/users/me/settings")).data.theme, "light");
  assert.equal(
    createPreviewApi()("GET", url("/v1/users/me/settings")).data.theme,
    "dark",
  );
});

test("inference, credentials, uploads and unknown routes fail explicitly", () => {
  const api = createPreviewApi();
  for (const path of [
    "/v1/animas/preview-annie/chat:sse",
    "/v1/model-connections",
    "/v1/content/package-imports",
    "/v1/unknown",
  ]) {
    const result = api("POST", url(path), { api_key: "discard-this-value" });
    assert.equal(result.status, 501);
    assert.equal(result.data.detail.code, "ui_preview_only");
  }
  assert.deepEqual(api("GET", url("/v1/model-connections")).data, []);
});
