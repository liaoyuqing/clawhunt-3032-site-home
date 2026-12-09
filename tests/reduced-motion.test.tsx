import { describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import { CountUp } from "@/components/CountUp";

function stubMatchMedia(matches: boolean) {
  const listeners: Array<(e: MediaQueryListEvent) => void> = [];
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: query.includes("prefers-reduced-motion") ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: (_: string, cb: (e: MediaQueryListEvent) => void) => listeners.push(cb),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
  return listeners;
}

// AC3：开启 prefers-reduced-motion 时数字不播放动画
describe("prefers-reduced-motion: reduce", () => {
  it("计数组件直接显示终值，不请求动画帧、不注册 IntersectionObserver", () => {
    stubMatchMedia(true);
    const raf = vi.fn(() => 1);
    const cancel = vi.fn();
    const observe = vi.fn();
    vi.stubGlobal("requestAnimationFrame", raf);
    vi.stubGlobal("cancelAnimationFrame", cancel);
    vi.stubGlobal("IntersectionObserver", class {
      observe = observe;
      disconnect = vi.fn();
      unobserve = vi.fn();
      takeRecords = vi.fn(() => []);
      root = null;
      rootMargin = "";
      thresholds = [];
    });

    render(<CountUp value={1860} testId="stat-value-matches" />);
    const node = screen.getByTestId("stat-value-matches");

    expect(node).toHaveTextContent("1,860");
    expect(node).toHaveAttribute("data-animated", "false");
    expect(raf).not.toHaveBeenCalled();
    expect(observe).not.toHaveBeenCalled();
  });

  it("未开启减少动态效果时，进入视口后才启动动画帧", async () => {
    stubMatchMedia(false);
    // rAF 只记录请求，不立即回调：验证「进入视口后才请求动画帧」这一步
    const raf = vi.fn((_cb: FrameRequestCallback) => 1);
    vi.stubGlobal("requestAnimationFrame", raf);
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    let trigger: (() => void) | null = null;
    class FakeObserver {
      private cb: IntersectionObserverCallback;
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb;
      }
      observe() {
        trigger = () =>
          this.cb([{ isIntersecting: true } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
      }
      disconnect() {}
      unobserve() {}
      takeRecords() {
        return [];
      }
      root = null;
      rootMargin = "";
      thresholds = [];
    }
    vi.stubGlobal("IntersectionObserver", FakeObserver);

    render(<CountUp value={128} durationMs={0} testId="stat-value-members" />);
    const node = screen.getByTestId("stat-value-members");
    expect(node).toHaveAttribute("data-animated", "false");
    expect(raf).not.toHaveBeenCalled();

    expect(trigger).not.toBeNull();
    act(() => {
      (trigger as unknown as () => void)();
    });
    expect(raf).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("stat-value-members")).toHaveAttribute("data-animated", "true");
  });
});
