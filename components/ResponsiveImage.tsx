import type { ImageAsset } from "@/lib/types";

export interface ResponsiveImageProps {
  asset: ImageAsset;
  /** 首屏横幅传 true：eager + fetchpriority=high，不参与懒加载。 */
  priority?: boolean;
  sizes?: string;
  className?: string;
}

function buildSrcSet(asset: ImageAsset): string | undefined {
  if (!asset.sources || asset.sources.length < 2) return undefined;
  return asset.sources.map((s) => `${s.src} ${s.width}w`).join(", ");
}

/**
 * 统一图片入口：显式宽高比（零 CLS）+ srcSet/sizes + 优先加载开关。
 * 使用原生 img 而非 next/image：产物为纯静态导出，避免运行时优化端点依赖。
 */
export function ResponsiveImage({ asset, priority = false, sizes = "100vw", className }: ResponsiveImageProps) {
  const srcSet = buildSrcSet(asset);
  return (
    <img
      src={asset.src}
      srcSet={srcSet}
      sizes={srcSet ? sizes : undefined}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      className={className}
      loading={priority ? "eager" : "lazy"}
      // React 18 的 DOM 属性名为小写 fetchpriority
      {...(priority ? { fetchpriority: "high" as const, decoding: "sync" as const } : { decoding: "async" as const })}
      data-testid="responsive-image"
      data-priority={priority ? "true" : "false"}
    />
  );
}
