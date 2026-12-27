import { describe, it, expect, beforeEach } from "vitest";
import {
  toast,
  dismissToast,
  clearToasts,
  getToasts,
  subscribeToasts,
} from "../../src/ui/shell/toastService";

describe("toastService (v6 Phase 2)", () => {
  beforeEach(() => clearToasts());

  it("toast thêm item và emit cho subscriber", () => {
    const seen: number[] = [];
    const unsub = subscribeToasts((list) => seen.push(list.length));
    const id = toast("Xin chào", "success", 0);
    expect(getToasts().length).toBe(1);
    expect(getToasts()[0].message).toBe("Xin chào");
    expect(getToasts()[0].tone).toBe("success");
    dismissToast(id);
    expect(getToasts().length).toBe(0);
    expect(seen).toEqual([0, 1, 0]);
    unsub();
  });

  it("dismissToast id không tồn tại không emit thêm", () => {
    let calls = 0;
    const unsub = subscribeToasts(() => calls++);
    dismissToast(999);
    expect(calls).toBe(1); // chỉ lần gọi đầu của subscribe
    unsub();
  });
});
