import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { writingSampleFixture } from "@/test/diagnostic-writing";
import type { GuestAssessmentSession } from "@/types/domain";

const mocks = vi.hoisted(() => ({
  getSnapshot: vi.fn(),
  requireUser: vi.fn(),
  rpc: vi.fn(),
  updateUser: vi.fn(),
  setCookie: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined, set: mocks.setCookie }),
  headers: async () => new Headers(),
}));

vi.mock("@/lib/supabase/learner", () => ({
  getLearnerSnapshot: mocks.getSnapshot,
  requireUserId: mocks.requireUser,
}));

import {
  getLearnerSnapshotAction,
  submitDiagnosticAction,
  claimGuestAssessmentAction,
  submitPracticeAction,
  saveIncompleteWritingPracticeAction,
  updateProfileAction,
} from "./learner";

const submission = {
  submissionId: "30000000-0000-4000-8000-000000000003",
  intake: {
    writingSample: writingSampleFixture,
    goal: "TEF Canada",
    target: "NCLC 7",
    frenchExperience: "I know some French",
  },
  answers: { d1: "a" },
} as const;

const authoritativeResult = {
  id: "40000000-0000-4000-8000-000000000004",
  score: 80,
  level: "B2",
  competencyScores: { "grammar-tense": 75 },
  skillScores: {
    grammar: 75,
    vocabulary: 100,
    reading: 75,
    listening: 50,
    "sentence-structure": 100,
    "exam-strategy": 50,
  },
  strength: "vocabulary",
  priority: "listening",
  recommendedModuleId: "listening-strategies",
} as const;

describe("learner action failures", () => {
  beforeEach(() => {
    mocks.getSnapshot.mockReset();
    mocks.requireUser.mockReset();
    mocks.rpc.mockReset();
    mocks.requireUser.mockResolvedValue({
      userId: "user-1",
      supabase: { rpc: mocks.rpc },
    });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it.each([
    Object.assign(new Error("Invalid refresh token"), {
      name: "AuthApiError",
      code: "refresh_token_not_found",
      status: 400,
    }),
    { code: "refresh_token_already_used" },
    { code: "session_not_found" },
    { code: "session_expired" },
    { name: "AuthSessionMissingError", status: 400 },
    { code: "PGRST303", message: "JWT expired" },
    new Error("Unauthorized"),
  ])("treats ended sessions as a routine sign-out (%o)", async (error) => {
    mocks.getSnapshot.mockRejectedValue(error);
    await expect(getLearnerSnapshotAction()).resolves.toMatchObject({
      ok: false,
      reason: "unauthenticated",
      message: "Your session has expired. Sign in again.",
      reference: expect.any(String),
    });
    expect(console.error).not.toHaveBeenCalled();
    expect(mocks.getSnapshot).toHaveBeenCalledOnce();
  });

  it.each(["PGRST301", "PGRST303"])(
    "keeps a sanitized diagnostic for unexpected %s token rejections",
    async (code) => {
      mocks.getSnapshot.mockRejectedValue({ code, message: "private detail" });
      await expect(getLearnerSnapshotAction()).resolves.toMatchObject({
        ok: false,
        reason: "unauthenticated",
      });
      expect(console.error).toHaveBeenCalledWith(
        "Learner token rejected",
        expect.objectContaining({ code, reason: "unauthenticated" }),
      );
      expect(JSON.stringify(vi.mocked(console.error).mock.calls)).not.toContain(
        "private detail",
      );
    },
  );

  it.each([
    new Error("fetch failed"),
    { status: 503, message: "Authentication required" },
    { status: 400, code: "unexpected_failure" },
    { code: "42501", message: "permission denied" },
  ])("keeps genuine snapshot errors retryable (%o)", async (error) => {
    mocks.getSnapshot.mockRejectedValue(error);
    await expect(getLearnerSnapshotAction()).resolves.toMatchObject({
      ok: false,
      reason: "service_unavailable",
      reference: expect.any(String),
    });
    expect(console.error).toHaveBeenCalledWith(
      "Learner snapshot failed",
      expect.objectContaining({ reason: "service_unavailable" }),
    );
  });

  it("recognizes AuthApiError codes before attempting a write", async () => {
    mocks.requireUser.mockRejectedValue(
      Object.assign(new Error("Invalid refresh token"), {
        code: "refresh_token_not_found",
      }),
    );
    await expect(submitDiagnosticAction(submission)).resolves.toMatchObject({
      ok: false,
      reason: "unauthenticated",
    });
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("does not replay a guest claim when the subsequent snapshot rejects the token", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id: submission.submissionId },
      error: null,
    });
    mocks.getSnapshot.mockRejectedValue({ code: "PGRST303" });
    const guest = {
      ...submission,
      id: submission.submissionId,
    } as unknown as GuestAssessmentSession;
    await expect(claimGuestAssessmentAction(guest)).resolves.toMatchObject({
      ok: false,
      reason: "unauthenticated",
    });
    expect(mocks.rpc).toHaveBeenCalledOnce();
    expect(mocks.getSnapshot).toHaveBeenCalledOnce();
  });

  it("retains guided metadata in authenticated submissions and guest claims", async () => {
    mocks.rpc.mockResolvedValue({ data: authoritativeResult, error: null });
    const guided = {
      ...submission,
      intake: { ...submission.intake, feedbackMode: "guided" as const },
    };
    expect(await submitDiagnosticAction(guided)).toMatchObject({ ok: true });
    expect(mocks.rpc).toHaveBeenLastCalledWith(
      "mpk_submit_diagnostic",
      expect.objectContaining({ p_intake: guided.intake }),
    );
    mocks.rpc.mockResolvedValue({
      data: { id: authoritativeResult.id },
      error: null,
    });
    mocks.getSnapshot.mockResolvedValue({});
    await claimGuestAssessmentAction({
      id: submission.submissionId,
      intake: guided.intake,
      answers: guided.answers,
    } as unknown as GuestAssessmentSession);
    expect(mocks.rpc).toHaveBeenLastCalledWith(
      "mpk_submit_diagnostic",
      expect.objectContaining({ p_intake: guided.intake }),
    );
  });

  it("rejects short writing before reaching a submission RPC", async () => {
    for (const [exam, questionId, min] of [
      ["TCF Canada", "tcf-writing-task-1-001", 60],
      ["TEF Canada", "tef-writing-section-a-001", 80],
      ["TCF Canada", "tcf-writing-task-2-001", 120],
      ["TEF Canada", "tef-writing-section-b-002", 200],
    ] as const) {
      expect(
        await submitPracticeAction({
          exam,
          skill: "writing",
          durationSeconds: 10,
          answers: [
            { questionId, sequence: 0, answer: "mot ".repeat(min - 1) },
          ],
        }),
      ).toMatchObject({ ok: false, reason: "invalid_submission" });
    }
    expect(mocks.rpc).not.toHaveBeenCalled();
  });
  it("saves a timed-out empty draft through the authenticated incomplete RPC", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id: submission.submissionId, status: "abandoned" },
      error: null,
    });
    expect(
      await saveIncompleteWritingPracticeAction({
        exam: "TEF Canada",
        taskId: "tef-writing-section-a-001",
        text: "",
        submissionId: submission.submissionId,
        durationSeconds: 3600,
      }),
    ).toEqual({ ok: true, id: submission.submissionId });
    expect(mocks.requireUser).toHaveBeenCalledOnce();
    expect(mocks.rpc).toHaveBeenCalledWith(
      "mpk_save_incomplete_writing_practice",
      expect.objectContaining({ p_body: "" }),
    );
    expect(mocks.getSnapshot).not.toHaveBeenCalled();
  });

  it("requires an 80–120-word sample before saving a new diagnostic", async () => {
    for (const writingSample of [
      undefined,
      { ...writingSampleFixture, text: "mot ".repeat(79) },
      { ...writingSampleFixture, text: "mot ".repeat(121) },
    ]) {
      expect(
        await submitDiagnosticAction({
          ...submission,
          intake: { ...submission.intake, writingSample },
        }),
      ).toMatchObject({ ok: false, reason: "invalid_submission" });
    }
    expect(mocks.rpc).not.toHaveBeenCalled();
  });

  it("normalizes a structured Supabase authentication error", async () => {
    mocks.rpc.mockResolvedValue({
      data: null,
      error: { code: "42501", message: "Authentication required" },
    });

    await expect(submitDiagnosticAction(submission)).resolves.toMatchObject({
      ok: false,
      reason: "unauthenticated",
      message: "Your session has expired. Sign in again to save your progress.",
      reference: expect.any(String),
    });
    expect(console.error).toHaveBeenCalledWith(
      "Diagnostic submission failed",
      expect.objectContaining({
        operation: "persist_assessment",
        reason: "unauthenticated",
        code: "42501",
      }),
    );
  });

  it("logs an invalid RPC result separately from persistence failures", async () => {
    mocks.rpc.mockResolvedValue({
      data: { id: "assessment-1", score: 80, level: "B2" },
      error: null,
    });

    await expect(submitDiagnosticAction(submission)).resolves.toMatchObject({
      ok: false,
      reason: "unavailable",
      reference: expect.any(String),
    });
    expect(console.error).toHaveBeenCalledWith(
      "Diagnostic submission failed",
      expect.objectContaining({ operation: "load_assessment_result" }),
    );
  });

  it("returns the complete authoritative result without loading a snapshot", async () => {
    mocks.rpc.mockResolvedValue({
      data: authoritativeResult,
      error: null,
    });

    await expect(submitDiagnosticAction(submission)).resolves.toEqual({
      ok: true,
      data: {
        id: authoritativeResult.id,
        result: {
          score: 80,
          level: "B2",
          competencyScores: { "grammar-tense": 75 },
          skillScores: authoritativeResult.skillScores,
          strength: "vocabulary",
          priority: "listening",
          recommendedModuleId: "listening-strategies",
        },
      },
    });
    expect(mocks.getSnapshot).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith(
      "mpk_submit_diagnostic",
      expect.objectContaining({ p_guest_session_id: submission.submissionId }),
    );
  });

  it("returns a referenced learner-profile failure instead of null", async () => {
    mocks.getSnapshot.mockRejectedValue(
      Object.assign(new Error("Learner profile is unavailable."), {
        code: "PGRST116",
      }),
    );

    await expect(getLearnerSnapshotAction()).resolves.toMatchObject({
      ok: false,
      reason: "profile_unavailable",
      message: expect.stringContaining("learning profile"),
      reference: expect.any(String),
    });
  });
});

describe("updateProfileAction", () => {
  const profile = {
    firstName: "Amina",
    lastName: "Diallo",
    locale: "fr",
    assistance: "full",
  } as const;

  const signedInAs = (metadataLocale: string | undefined) =>
    mocks.requireUser.mockResolvedValue({
      userId: "user-1",
      claims: { sub: "user-1", user_metadata: { locale: metadataLocale } },
      supabase: { rpc: mocks.rpc, auth: { updateUser: mocks.updateUser } },
    });

  beforeEach(() => {
    mocks.rpc.mockReset().mockResolvedValue({ data: null, error: null });
    mocks.updateUser.mockReset().mockResolvedValue({ error: null });
    mocks.getSnapshot.mockReset().mockResolvedValue({ user: null });
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => vi.restoreAllMocks());

  it("moves auth emails to the new interface language", async () => {
    signedInAs("en");
    await expect(updateProfileAction(profile)).resolves.toMatchObject({
      ok: true,
    });
    expect(mocks.updateUser).toHaveBeenCalledWith({ data: { locale: "fr" } });
    expect(mocks.setCookie).toHaveBeenCalledWith(
      "mpk_locale",
      "fr",
      expect.any(Object),
    );
  });

  it("skips the auth update when the language is unchanged", async () => {
    signedInAs("fr");
    await updateProfileAction(profile);
    expect(mocks.updateUser).not.toHaveBeenCalled();
  });

  it("keeps the saved profile when the email language cannot sync", async () => {
    signedInAs("en");
    mocks.updateUser.mockResolvedValue({ error: new Error("auth offline") });
    await expect(updateProfileAction(profile)).resolves.toMatchObject({
      ok: true,
    });
  });
});
