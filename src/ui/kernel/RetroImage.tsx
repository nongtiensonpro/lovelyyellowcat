// RetroImage.tsx — ảnh theo policy (ADR-0003, ADR-0005 v6): Cloudinary transform cho CẢ src lẫn srcset,
// width descriptors, decoding async, lazy mặc định, fallback khi lỗi không vỡ layout (aspect-ratio token).
import React, { useState } from "react";

export interface RetroImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  /** Cloudinary: sinh srcset từ các width này (mặc định 400/800/1200/1600). */
  widths?: number[];
  /** Width cho thuộc tính src (mặc định 1200). */
  srcWidth?: number;
  /** Dự phòng aspect-ratio để tránh CLS (vd "16 / 9"). */
  aspect?: string;
  /** Nội dung thay thế khi lỗi (mặc định: error art Win95). */
  fallback?: React.ReactNode;
}

const isCloudinary = (src: string): boolean => /res\.cloudinary\.com|\/upload\//.test(src);

export function buildCloudinaryUrl(src: string, transform: string): string {
  if (!isCloudinary(src)) return src;
  const parts = src.split("/upload/");
  if (parts.length !== 2) return src;
  return `${parts[0]}/upload/${transform}/${parts[1]}`;
}

export function buildCloudinarySrcSet(src: string, widths: number[]): string {
  if (!isCloudinary(src)) return "";
  return widths
    .map((w) => {
      const parts = src.split("/upload/");
      if (parts.length !== 2) return null;
      return `${parts[0]}/upload/f_auto,q_auto,w_${w}/${parts[1]} ${w}w`;
    })
    .filter(Boolean)
    .join(", ");
}

export const RetroImage: React.FC<RetroImageProps> = ({
  src,
  alt,
  widths = [400, 800, 1200, 1600],
  srcWidth = 1200,
  aspect,
  fallback,
  className = "",
  loading = "lazy",
  ...rest
}) => {
  const [failed, setFailed] = useState(false);
  const srcSet = buildCloudinarySrcSet(src, widths);
  const sizedSrc = isCloudinary(src) ? buildCloudinaryUrl(src, `f_auto,q_auto,w_${srcWidth}`) : src;
  const sizes = rest.sizes ?? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 800px";

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={["retro-image-fallback bg-cosmic-mid border-2 border-win-dark flex items-center justify-center overflow-hidden", className].join(" ")}
        style={aspect ? { aspectRatio: aspect } : undefined}
      >
        {fallback ?? (
          <span className="font-retro text-[10px] text-text-secondary p-2 text-center">
            ⚠️ Ảnh không tải được
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={sizedSrc}
      alt={alt}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      loading={loading}
      decoding="async"
      onError={() => setFailed(true)}
      className={className}
      style={aspect ? { aspectRatio: aspect } : undefined}
      {...rest}
    />
  );
};
