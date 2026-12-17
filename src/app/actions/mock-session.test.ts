import { beforeEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({ rpc: vi.fn(), sign: vi.fn() }));
vi.mock("@/lib/supabase/learner", () => ({
  requireUserId: async () => ({ supabase: { rpc: mocks.rpc } }),
}));
vi.mock("@/lib/server/mock-audio", () => ({ signMockAudio: mocks.sign }));
vi.mock("@/lib/server/diagnostics", () => ({ logServerError: vi.fn() }));
vi.mock("@/content/mock-catalog", () => ({
  manifests: [
    {
      id: "fixture",
      exam: "TCF",
      version: "test",
      disclaimer: "Practice only",
      sections: [
        {
          skill: "listening",
          durationSeconds: 60,
          itemIds: ["fixture-listening"],
          navigation: "forward",
          taskTimers: false,
        },
      ],
    },
  ],
  mockItems: [
    {
      id: "fixture-listening",
      exam: "TCF",
      kind: "mcq",
      skill: "listening",
      prompt: "Quel est le sujet ?",
      options: [{ id: "a", label: "One" }],
      audio: {
        id: "test-audio",
        status: "ready",
        path: "tcf/fixture.mp3",
        intendedDuration: 2,
        transcript: "SECRET TRANSCRIPT",
        speakers: [{ id: "a", role: "speaker" }],
      },
      correction: { answer: "a", explanation: "SECRET EXPLANATION" },
    },
  ],
}));
import { mockSessionEvent } from "./mock-session";
const id = "10000000-0000-4000-8000-000000000001";
const state = {
  status: "in_progress",
  sectionIndex: 0,
  itemIndex: 0,
  deadline: 9999999999999,
  taskDeadline: 9999999999999,
  taskStartedAt: 0,
  audioUntil: null,
  answers: {},
  consumedAudio: [],
};
beforeEach(() => {
  mocks.rpc.mockReset();
  mocks.sign.mockReset();
  mocks.sign.mockResolvedValue("https://storage.test/signed/fixture.mp3");
});
describe("mock candidate boundary", () => {
  it("shows the TCF question and choices before playback without disclosing protected content", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id, manifestId: "fixture", state, audioGranted: false },
      error: null,
    });
    const result = await mockSessionEvent(id, "fixture", { type: "resume" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.data.item?.prompt).toBe("Quel est le sujet ?");
    expect(result.data.item?.options).toEqual([{ id: "a", label: "One" }]);
    expect(result.data.item?.audio?.path).toBeUndefined();
    expect(JSON.stringify(result)).not.toContain("SECRET");
  });
  it("releases a signed link only for a server-authorized first play", async () => {
    mocks.rpc.mockResolvedValue({
      data: {
        id,
        manifestId: "fixture",
        state: {
          ...state,
          consumedAudio: ["fixture-listening"],
          audioUntil: Date.now() + 2000,
        },
        audioGranted: true,
      },
      error: null,
    });
    const first = await mockSessionEvent(id, "fixture", {
      type: "play",
      itemId: "fixture-listening",
    });
    if (!first.ok) throw Error("fixture failed");
    expect(mocks.sign).toHaveBeenCalledWith("tcf/fixture.mp3", 2);
    expect(first.data.item?.audio?.path).toBe(
      "https://storage.test/signed/fixture.mp3",
    );
    expect(first.data.item?.options).toEqual([{ id: "a", label: "One" }]);
    expect(JSON.stringify(first)).not.toContain("SECRET");
    mocks.rpc.mockResolvedValue({
      data: {
        id,
        manifestId: "fixture",
        state: {
          ...state,
          consumedAudio: ["fixture-listening"],
          audioUntil: 0,
        },
        audioGranted: false,
      },
      error: null,
    });
    const resumed = await mockSessionEvent(id, "fixture", { type: "resume" });
    if (!resumed.ok) throw Error("fixture failed");
    expect(resumed.data.item?.audio?.path).toBeUndefined();
    expect(resumed.data.item?.prompt).toBe("Quel est le sujet ?");
    expect(JSON.stringify(resumed)).not.toContain("SECRET");
  });
  it("does not grant audio for a stale play that instead advanced an expired task", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id, manifestId: "fixture", state, audioGranted: false },
      error: null,
    });
    const result = await mockSessionEvent(id, "fixture", {
      type: "play",
      itemId: "old-item",
    });
    if (!result.ok) throw Error("fixture failed");
    expect(result.data.item?.audio?.path).toBeUndefined();
  });
  it("keeps the listen unspent when the clip cannot be signed", async () => {
    mocks.sign.mockRejectedValue(new Error("storage down"));
    const result = await mockSessionEvent(id, "fixture", {
      type: "play",
      itemId: "fixture-listening",
    });
    expect(result).toMatchObject({ ok: false });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("never sends the private bucket key", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id, manifestId: "fixture", state, audioGranted: false },
      error: null,
    });
    const result = await mockSessionEvent(id, "fixture", { type: "resume" });
    expect(JSON.stringify(result)).not.toContain("tcf/fixture.mp3");
  });
  it("identifies invalid or missing session IDs without treating access errors as stale sessions", async () => {
    const resume = { type: "resume" };
    expect(await mockSessionEvent("invalid", "fixture", resume)).toMatchObject({
      ok: false,
      sessionMissing: true,
    });
    expect(mocks.rpc).not.toHaveBeenCalled();
    mocks.rpc.mockResolvedValueOnce({
      error: { code: "42501", message: "Unknown session" },
    });
    expect(await mockSessionEvent(id, "fixture", resume)).toMatchObject({
      ok: false,
      sessionMissing: true,
    });
    mocks.rpc.mockResolvedValueOnce({
      error: { code: "42501", message: "An active entitlement is required" },
    });
    const denied = await mockSessionEvent(id, "fixture", resume);
    expect(denied.ok).toBe(false);
    expect(denied).not.toHaveProperty("sessionMissing");
  });
  it("returns a recoverable failure when a running session has no question", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id, manifestId: "fixture", state: { ...state, itemIndex: 99 } },
      error: null,
    });
    expect(
      await mockSessionEvent(id, "fixture", { type: "resume" }),
    ).toMatchObject({
      ok: false,
      message: expect.stringContaining("question"),
    });
  });
  it("reports pending audio without returning a candidate", async () => {
    mocks.rpc.mockResolvedValue({ data: null, error: { code: "55000" } });
    expect(await mockSessionEvent(null, "fixture", { type: "start" })).toEqual({
      ok: false,
      message: "Audio en préparation : examen blanc complet indisponible.",
    });
  });
});
