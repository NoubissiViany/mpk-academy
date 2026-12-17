import { readFileSync } from "node:fs";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, it, expect, vi } from "vitest";
import { AppProvider } from "@/components/providers/app-provider";
import { demoState } from "@/test/fixtures";
import type { MockSessionPayload } from "./mock-types";
const mocks = vi.hoisted(() => ({ event: vi.fn(), router: { push: vi.fn() } }));
vi.mock("next/navigation", () => ({ useRouter: () => mocks.router }));
vi.mock("@/content/mock-summaries", () => ({
  mockSummaries: [{ id: "test-mock", exam: "TEF", ready: true }],
}));
vi.mock("@/app/actions/mock-session", () => ({
  mockSessionEvent: mocks.event,
}));
import { ScaledMockSession } from "./scaled-mock-session";
// A one-second synthetic tone, used only by this test; never a production listening asset.
const audioFixture = readFileSync(
  `${process.cwd()}/src/test/audio/one-shot.wav`,
);
const testAudioPath = `data:audio/wav;base64,${audioFixture.toString("base64")}`;
let payload: MockSessionPayload;
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
  mocks.router.push.mockReset();
  mocks.event.mockReset();
  payload = {
    id: "10000000-0000-4000-8000-000000000001",
    manifestId: "test-mock",
    assessmentId: null,
    serverNow: Date.now(),
    manifest: {
      id: "test-mock",
      version: "test",
      exam: "TEF",
      disclaimer: "Independent MPK practice",
      sections: [
        {
          skill: "writing",
          durationSeconds: 3600,
          itemIds: ["test-writing"],
          navigation: "free",
          taskTimers: false,
        },
      ],
    },
    state: {
      status: "in_progress",
      sectionIndex: 0,
      itemIndex: 0,
      deadline: Date.now() + 3600000,
      taskDeadline: null,
      taskStartedAt: Date.now(),
      audioUntil: null,
      answers: {},
      consumedAudio: [],
    },
    item: {
      id: "test-writing",
      kind: "writing",
      skill: "writing",
      prompt: "Rédigez un message.",
      wordCount: { min: 80 },
    },
  };
  mocks.event.mockImplementation(
    async (
      _id: string,
      _manifest: string,
      event: { type: string; answer?: string },
    ) => {
      if (event.type === "answer")
        payload.state.answers[payload.item!.id] = event.answer ?? "";
      if (event.type === "tick") {
        payload.state.status = "completed";
        payload.assessmentId = "result-id";
        delete payload.item;
      }
      if (event.type === "play") {
        payload.state.consumedAudio = ["test-listening"];
        payload.state.audioUntil = Date.now() + 1000;
        if (payload.item?.audio) payload.item.audio.path = testAudioPath;
      }
      return {
        ok: true,
        data: structuredClone({ ...payload, serverNow: Date.now() }),
      };
    },
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  localStorage.clear();
});
const mount = () =>
  render(
    <AppProvider initialState={demoState}>
      <ScaledMockSession />
    </AppProvider>,
  );
function listeningFixture() {
  payload.manifest.sections[0] = {
    skill: "listening",
    durationSeconds: 60,
    itemIds: ["test-listening"],
    navigation: "forward",
    taskTimers: false,
  };
  payload.item = {
    id: "test-listening",
    kind: "mcq",
    skill: "listening",
    prompt: "Que propose la personne ?",
    options: [
      { id: "a", label: "Une visite" },
      { id: "b", label: "Un appel" },
    ],
    audio: { id: "fixture", status: "ready", intendedDuration: 1 },
  };
}

describe("timed mock browser state", () => {
  it("autosaves writing and restores the server session on refresh", async () => {
    const first = mount();
    const input = await screen.findByRole("textbox", { name: "Votre réponse" });
    fireEvent.change(input, {
      target: { value: "Un texte conservé après actualisation." },
    });
    await waitFor(
      () =>
        expect(mocks.event).toHaveBeenCalledWith(
          payload.id,
          "test-mock",
          expect.objectContaining({
            type: "answer",
            answer: "Un texte conservé après actualisation.",
          }),
        ),
      { timeout: 3000 },
    );
    first.unmount();
    mount();
    expect(
      await screen.findByRole("textbox", { name: "Votre réponse" }),
    ).toHaveValue("Un texte conservé après actualisation.");
    expect(mocks.event).toHaveBeenCalledWith(
      payload.id,
      "test-mock",
      expect.objectContaining({ type: "resume" }),
    );
  });
  it("allows short drafts but requires the configured minimum to finish", async () => {
    mount();
    const input = await screen.findByRole("textbox", { name: "Votre réponse" });
    const finish = screen.getByRole("button", {
      name: "Terminer cette section",
    });
    fireEvent.change(input, { target: { value: "mot ".repeat(79) } });
    expect(finish).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Enregistrer le brouillon" }),
    ).toBeEnabled();
    fireEvent.change(input, { target: { value: "mot ".repeat(80) } });
    expect(finish).toBeEnabled();
    expect(screen.getByRole("status")).toHaveTextContent("80 mots");
  });
  it("requests authoritative expiry and redirects to completed results", async () => {
    payload.state.deadline = Date.now() - 100;
    mount();
    await waitFor(
      () =>
        expect(mocks.router.push).toHaveBeenCalledWith(
          "/exam/results?assessment=result-id",
        ),
      { timeout: 3000 },
    );
  });
  it("offers one playback and no transcript or model help", async () => {
    expect(audioFixture.toString("ascii", 0, 4)).toBe("RIFF");
    expect(audioFixture.readUInt32LE(24)).toBe(8000);
    listeningFixture();
    mount();
    const play = await screen.findByRole("button", {
      name: "Écouter une fois",
    });
    expect(screen.getByText("Que propose la personne ?")).toBeVisible();
    expect(screen.getByRole("radio", { name: "Une visite" })).toBeDisabled();
    expect(screen.getByText("Un appel")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Terminer cette section" }),
    ).toBeDisabled();
    fireEvent.click(play);
    await waitFor(() =>
      expect(
        screen.queryByRole("button", { name: "Écouter une fois" }),
      ).toBeNull(),
    );
    expect(document.querySelector("audio")).toHaveAttribute(
      "src",
      testAudioPath,
    );
    expect(
      screen.queryByText(/transcript-based|model response|planning guidance/i),
    ).toBeNull();
    expect(screen.queryByRole("button", { name: "Précédent" })).toBeNull();
  });

  it("can start blocked mobile audio without spending a second play", async () => {
    listeningFixture();
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    play.mockRejectedValueOnce(
      new DOMException("Gesture required", "NotAllowedError"),
    );
    mount();
    fireEvent.click(await screen.findByText("Écouter une fois"));
    fireEvent.click(await screen.findByText("Lancer la lecture"));
    expect(play).toHaveBeenCalledTimes(2);
    expect(mocks.event).toHaveBeenCalledTimes(2);
    fireEvent.playing(screen.getByLabelText("Document sonore"));
    expect(screen.queryByText("Lancer la lecture")).toBeNull();
  });

  it("keeps previous navigation available in free reading sections", async () => {
    payload.manifest.sections[0] = {
      skill: "reading",
      navigation: "free",
      itemIds: ["first", "second"],
      durationSeconds: 60,
      taskTimers: false,
    };
    payload.state.itemIndex = 1;
    payload.item = {
      id: "second",
      skill: "reading",
      kind: "mcq",
      prompt: "Pourquoi ?",
    };
    mount();
    fireEvent.click(await screen.findByText("Précédent"));
    await waitFor(() =>
      expect(mocks.event).toHaveBeenLastCalledWith(payload.id, "test-mock", {
        type: "previous",
        itemId: "second",
      }),
    );
  });

  it("only offers recovery after a failed initial load", async () => {
    mocks.event.mockResolvedValueOnce({ ok: false, message: "Hors ligne" });
    mount();
    expect(screen.getByText("Chargement de la simulation…")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Reprendre" })).toBeNull();
    expect(await screen.findByRole("alert")).toHaveTextContent("Hors ligne");
    fireEvent.click(screen.getByRole("button", { name: "Reprendre" }));
    expect(await screen.findByRole("textbox")).toBeVisible();
  });

  it("saves the latest choice after the server window and waits for playback to finish", async () => {
    vi.useFakeTimers();
    listeningFixture();
    mount();
    await act(async () => {});
    await act(async () => {
      fireEvent.click(screen.getByText("Écouter une fois"));
    });
    fireEvent.click(screen.getByText("Une visite"));
    fireEvent.click(screen.getByText("Un appel"));
    expect(screen.getByRole("radio", { name: "Un appel" })).toBeChecked();
    expect(mocks.event).toHaveBeenCalledTimes(2);
    const next = screen.getByText("Terminer cette section");
    expect(next).toBeDisabled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1050);
    });
    expect(mocks.event).toHaveBeenCalledTimes(3);
    expect(mocks.event).toHaveBeenLastCalledWith(payload.id, "test-mock", {
      type: "answer",
      itemId: "test-listening",
      answer: "b",
    });
    expect(next).toBeDisabled();
    fireEvent.ended(screen.getByLabelText("Document sonore"));
    expect(next).toBeEnabled();
    expect(sessionStorage.length).toBe(0);
  });

  it("restores an unsaved listening choice and retries a failed save without replay", async () => {
    vi.useFakeTimers();
    listeningFixture();
    const first = mount();
    await act(async () => {});
    await act(async () => {
      fireEvent.click(screen.getByText("Écouter une fois"));
    });
    fireEvent.click(screen.getByText("Une visite"));
    first.unmount();
    delete payload.item!.audio!.path;
    mount();
    await act(async () => {});
    expect(screen.getByRole("radio", { name: "Une visite" })).toBeChecked();
    expect(screen.queryByLabelText("Document sonore")).toBeNull();
    expect(screen.queryByText("Écouter une fois")).toBeNull();
    mocks.event.mockRejectedValueOnce(new Error("Offline"));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1200);
    });
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Connexion interrompue",
    );
    expect(screen.getByText("Terminer cette section")).toBeDisabled();
    await act(async () => {
      fireEvent.click(screen.getByText("Reprendre"));
    });
    expect(payload.state.answers["test-listening"]).toBe("a");
    expect(screen.getByText("Terminer cette section")).toBeEnabled();
  });
});
