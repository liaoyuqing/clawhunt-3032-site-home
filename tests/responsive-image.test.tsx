import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { ResponsiveImage } from "@/components/ResponsiveImage";
import type { ImageAsset } from "@/lib/types";

const asset: ImageAsset = {
  src: "/images/hero-lobby.svg",
  alt: "示意图",
  width: 1600,
  height: 1000,
  sources: [
    { src: "/images/hero-lobby.svg", width: 1600 },
    { src: "/images/hero-lobby-sm.svg", width: 800 },
  ],
};

describe("ResponsiveImage", () => {
  it("优先加载：eager + fetchpriority=high，并生成 srcSet", () => {
    render(<ResponsiveImage asset={asset} priority />);
    const img = screen.getByTestId("responsive-image");
    expect(img).toHaveAttribute("loading", "eager");
    expect(img).toHaveAttribute("fetchpriority", "high");
    expect(img).toHaveAttribute("srcset", "/images/hero-lobby.svg 1600w, /images/hero-lobby-sm.svg 800w");
    expect(img).toHaveAttribute("width", "1600");
    expect(img).toHaveAttribute("height", "1000");
  });

  it("非优先加载为 lazy + 异步解码", () => {
    render(<ResponsiveImage asset={{ ...asset, sources: undefined }} />);
    const img = screen.getByTestId("responsive-image");
    expect(img).toHaveAttribute("loading", "lazy");
    expect(img).toHaveAttribute("decoding", "async");
    expect(img).not.toHaveAttribute("srcset");
  });
});
