import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppProvider } from "@/components/providers/app-provider";
import { demoState } from "@/test/fixtures";
import type { AppState } from "@/types/domain";
import { DashboardView } from "./dashboard-view";

beforeEach(() => {
  // Wednesday 21 October 2026; the demo exam date is 15 November.
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 9, 21, 10, 0));
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.useRealTimers();
});

describe("exam-centred dashboard", () => {
  it("shows only assessment access for a free account", async () => {
    const initialState = {
      ...demoState,
      user: { ...demoState.user!, tier: "free_student" },
      planAccess: null,
    } satisfies AppState;
    render(
      <AppProvider initialState={initialState}>
        <DashboardView />
      </AppProvider>,
    );
    expect(
      await screen.findByRole("heading", { name: /estimated level/ }),
    ).toBeVisible();
    expect(screen.getByText(/main weakness/)).toBeVisible();
    expect(screen.queryByText("YOUR 4 EXAM SKILLS")).not.toBeInTheDocument();
  });

  it("shows basic progress without personalization for Essential", async () => {
    const initialState = {
      ...demoState,
      planAccess: { ...demoState.planAccess!, planId: "essential" },
      reviews: [
        {
          questionId: "q1",
          exam: "TEF Canada",
          skill: "reading",
          step: 0,
          dueAt: "2026-10-20T09:00:00Z",
        },
      ],
    } satisfies AppState;
    render(
      <AppProvider initialState={initialState}>
        <DashboardView />
      </AppProvider>,
    );
    expect(
      await screen.findByText("Questions you have not seen come first."),
    ).toBeVisible();
    expect(screen.getByText("Practice accuracy")).toBeVisible();
    expect(
      screen.queryByText("Reading and listening readiness"),
    ).not.toBeInTheDocument();
    expect(screen.queryByText("Focus skill")).not.toBeInTheDocument();
    expect(screen.queryByText(/missed question/)).not.toBeInTheDocument();
  });

  it("plans today around due reviews, the weakest skill, and a lesson", async () => {
    const initialState = {
      ...demoState,
      reviews: [
        {
          questionId: "q1",
          exam: "TEF Canada",
          skill: "listening",
          step: 0,
          dueAt: "2026-10-20T09:00:00Z",
        },
      ],
    } satisfies AppState;
    render(
      <AppProvider initialState={initialState}>
        <DashboardView />
      </AppProvider>,
    );
    expect(
      await screen.findByRole("heading", { name: /Today’s plan/ }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", {
        name: /Review 1 missed question · Listening/,
      }),
    ).toHaveAttribute("href", "/practice/session?skill=listening&review=1");
    expect(
      screen.getByRole("link", { name: /Practise listening · 10 questions/ }),
    ).toBeVisible();
    expect(screen.getByRole("link", { name: /Lesson ·/ })).toBeVisible();
    expect(
      screen.getByRole("link", { name: /Start here · Review listening/ }),
    ).toHaveAttribute("href", "/practice/session?skill=listening&review=1");
    expect(
      screen.getByRole("link", { name: /^Review listening · 3 min$/ }),
    ).toHaveAttribute("href", "/practice/session?skill=listening&review=1");
  });

  it("remembers dismissal per account and reopens the guide", () => {
    function mount(id: string) {
      return render(
        <AppProvider
          initialState={{ ...demoState, user: { ...demoState.user!, id } }}
        >
          <DashboardView />
        </AppProvider>,
      );
    }
    const first = mount("first");
    fireEvent.click(screen.getByRole("button", { name: "Hide guide" }));
    first.unmount();
    const second = mount("second");
    expect(screen.getByRole("heading", { name: "Start here" })).toBeVisible();
    second.unmount();
    mount("first");
    expect(screen.queryByRole("heading", { name: "Start here" })).toBeNull();
    fireEvent.click(
      screen.getByRole("button", { name: "Show dashboard guide" }),
    );
    const guide = within(
      screen.getByRole("region", { name: "Dashboard guide" }),
    );
    fireEvent.click(guide.getByText(/Where can I find/));
    expect(
      guide.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual(
      expect.arrayContaining([
        "/learn",
        "/practice",
        "/mistakes",
        "/exam",
        "/progress",
        "/settings",
        "/writing",
        "/speaking",
        "/diagnostic/results",
      ]),
    );
  });

  it("limits French guide links to accessible tools", () => {
    render(
      <AppProvider
        initialState={{
          ...demoState,
          user: { ...demoState.user!, locale: "fr" },
          planAccess: { ...demoState.planAccess!, planId: "essential" },
        }}
      >
        <DashboardView />
      </AppProvider>,
    );
    const guide = within(
      screen.getByRole("region", { name: "Guide du tableau de bord" }),
    );
    fireEvent.click(guide.getByText(/Où trouver les leçons/));
    expect(guide.getByRole("link", { name: /Apprendre/ })).toHaveAttribute(
      "href",
      "/learn",
    );
    expect(
      guide.getAllByRole("link").map((link) => link.getAttribute("href")),
    ).toEqual([
      expect.stringMatching(/^\/practice\/session/),
      "/learn",
      "/practice",
      "/progress",
      "/settings",
      "/diagnostic/results",
    ]);
  });
  it("measures readiness against the target and keeps a weekly rhythm", async () => {
    render(
      <AppProvider initialState={demoState}>
        <DashboardView />
      </AppProvider>,
    );
    expect(
      await screen.findByText("Reading and listening readiness"),
    ).toBeVisible();
    expect(screen.getByText("63%")).toBeVisible();
    expect(screen.getAllByText("Near your target")[0]).toBeVisible();
    expect(
      screen.getByText("Goal for NCLC 7: 70% on MPK practice"),
    ).toBeVisible();
    expect(screen.getByText("Focus skill")).toBeVisible();
    expect(screen.getByText("25 days to your exam")).toBeVisible();
    expect(screen.getByText("Plan: 4 practice sessions a week")).toBeVisible();
    expect(screen.getByText(/not an official TEF result/)).toBeVisible();
  });

  it("asks for an exam date before planning the weeks", async () => {
    const initialState = {
      ...demoState,
      user: {
        ...demoState.user!,
        goal: { exam: "TEF Canada", target: "NCLC 7" },
      },
    } satisfies AppState;
    render(
      <AppProvider initialState={initialState}>
        <DashboardView />
      </AppProvider>,
    );
    expect(await screen.findByText("Add your exam date")).toBeVisible();
    expect(screen.getByRole("link", { name: "Set exam date" })).toHaveAttribute(
      "href",
      "/settings",
    );
  });

  it("shows the four exam skills", async () => {
    render(
      <AppProvider initialState={demoState}>
        <DashboardView />
      </AppProvider>,
    );
    expect(await screen.findByText("YOUR 4 EXAM SKILLS")).toBeVisible();
    expect(screen.getByRole("heading", { name: "Reading" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Listening" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Writing" })).toBeVisible();
    expect(screen.getByRole("heading", { name: "Speaking" })).toBeVisible();
  });

  it("requires an exam choice when the learner is unsure", async () => {
    const initialState = {
      ...demoState,
      user: demoState.user
        ? {
            ...demoState.user,
            goal: { ...demoState.user.goal, exam: "Not sure yet" },
          }
        : null,
    } satisfies AppState;
    render(
      <AppProvider initialState={initialState}>
        <DashboardView />
      </AppProvider>,
    );
    expect(
      await screen.findByRole("heading", {
        name: /Which Canadian French exam/,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Prepare for TEF" }),
    ).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Prepare for TCF" }),
    ).toBeVisible();
  });
});
