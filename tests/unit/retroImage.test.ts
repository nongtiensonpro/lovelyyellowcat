import { describe, it, expect } from "vitest";
import { buildCloudinaryUrl, buildCloudinarySrcSet } from "../../src/ui/kernel/RetroImage";

const CDN = "https://res.cloudinary.com/demo/image/upload/v123/art.png";

describe("RetroImage helpers (v6 Phase 4)", () => {
  it("buildCloudinaryUrl chèn transform sau /upload/ và giữ version", () => {
    expect(buildCloudinaryUrl(CDN, "f_auto,q_auto,w_800")).toBe(
      "https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,w_800/v123/art.png",
    );
  });

  it("buildCloudinaryUrl giữ nguyên URL không phải Cloudinary", () => {
    expect(buildCloudinaryUrl("https://lh3.googleusercontent.com/a/abc", "w_100")).toBe(
      "https://lh3.googleusercontent.com/a/abc",
    );
  });

  it("buildCloudinarySrcSet sinh width descriptors cho từng width", () => {
    const set = buildCloudinarySrcSet(CDN, [400, 800]);
    expect(set).toContain("/upload/f_auto,q_auto,w_400/v123/art.png 400w");
    expect(set).toContain("/upload/f_auto,q_auto,w_800/v123/art.png 800w");
    expect(set.split(", ").length).toBe(2);
  });

  it("buildCloudinarySrcSet trả chuỗi rỗng với URL ngoài", () => {
    expect(buildCloudinarySrcSet("https://example.com/a.jpg", [400])).toBe("");
  });
});
