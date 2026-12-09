"use client";

import { useEffect, useRef, useState } from "react";

export interface CountUpProps {
  value: number;
  durationMs?: number;
  /** 终值格式化，默认千分位。 */
  format?: (value: number) => string;
  className?: string;
  testId?: string;
}

export const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

const defaultFormat = (value: number): string => Math.round(value).toLocaleString("en-US");

/**
 * 视口内计数动画：
 * - 服务端渲染直接输出终值（爬虫/无 JS 场景可读，也避免 0 闪烁）；
 * - 客户端若命中 prefers-reduced-motion，保持终值不再动画；
 * - 否则把显示值置 0 并开始 rAF 动画，元素进入视口后才启动。
 */
export function CountUp({ value, durationMs = 1200, format = defaultFormat, className, testId }: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const [display, setDisplay] = useState<number>(value);
  const [animated, setAnimated] = useState(false);
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    if (prefersReducedMotion()) {
      // 减少动态效果：直接落终值，不注册任何动画帧。
      setDisplay(value);
      setAnimated(false);
      startedRef.current = true;
      return;
    }

    const node = ref.current;
    if (!node) return;

    let frame = 0;
    const run = (): void => {
      startedRef.current = true;
      setAnimated(true);
      const start = performance.now();
      setDisplay(0);
      const tick = (now: number): void => {
        const progress = Math.min(1, (now - start) / durationMs);
        // easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setDisplay(value * eased);
        if (progress < 1) {
          frame = window.requestAnimationFrame(tick);
        } else {
          setDisplay(value);
        }
      };
      frame = window.requestAnimationFrame(tick);
    };

    if (typeof IntersectionObserver !== "function") {
      run();
      return () => window.cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            observer.disconnect();
            run();
          }
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [durationMs, value]);

  return (
    <span
      ref={ref}
      className={className}
      data-testid={testId}
      data-animated={animated ? "true" : "false"}
      aria-label={format(value)}
    >
      <span aria-hidden="true">{format(display)}</span>
    </span>
  );
}
