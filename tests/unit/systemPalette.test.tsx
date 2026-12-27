// @vitest-environment jsdom
import React from "react";
import { describe, it, expect, beforeAll } from "vitest";
import { renderToString } from "react-dom/server";
import { SystemPalette } from "../../src/ui/shell/SystemPalette";
import { ShellRuntime } from "../../src/ui/shell/ShellRuntime";
import { NotificationCenter } from "../../src/ui/shell/NotificationCenter";

describe("SystemPalette + ShellRuntime (v6 Phase 2)", () => {
  it("SystemPalette đóng thì render rỗng", () => {
    const html = renderToString(
      React.createElement(SystemPalette, { open: false, onOpen: () => {}, onClose: () => {}, role: "public" }),
    );
    expect(html).toBe("");
  });

  it("SystemPalette mở render đúng 1 dialog và có input/option", () => {
    const html = renderToString(
      React.createElement(SystemPalette, { open: true, onOpen: () => {}, onClose: () => {}, role: "public" }),
    );
    expect((html.match(/role="dialog"/g) || []).length).toBe(1);
    expect(html).toContain('id="system-palette-input"');
    expect(html).toContain('role="option"');
    // lệnh điều hướng tới /articles (không còn 404)
    expect(html).toContain("Tạp chí — bài viết");
  });

  it("ShellRuntime render không throw; NotificationCenter đóng thì rỗng", () => {
    expect(typeof renderToString(React.createElement(ShellRuntime, { role: "public" }))).toBe("string");
    expect(
      renderToString(React.createElement(NotificationCenter, { open: false, userId: "u1", onClose: () => {} })),
    ).toBe("");
    expect(
      renderToString(React.createElement(NotificationCenter, { open: true, userId: null, onClose: () => {} })),
    ).toBe("");
  });
});
