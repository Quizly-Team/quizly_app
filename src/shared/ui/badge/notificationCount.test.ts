import { describe, expect, it } from "vitest";

import { formatNotificationCount, NOTIFICATION_COUNT_MAX } from "./notificationCount";

describe("formatNotificationCount", () => {
  it("상한 미만은 숫자 그대로다", () => {
    expect(formatNotificationCount(0)).toBe("0");
    expect(formatNotificationCount(1)).toBe("1");
  });

  it("상한과 같으면 숫자 그대로다", () => {
    expect(formatNotificationCount(NOTIFICATION_COUNT_MAX)).toBe("99");
  });

  it("상한 초과는 99+ 다", () => {
    expect(formatNotificationCount(NOTIFICATION_COUNT_MAX + 1)).toBe("99+");
    expect(formatNotificationCount(1000)).toBe("99+");
  });

  it("상한은 99 다", () => {
    expect(NOTIFICATION_COUNT_MAX).toBe(99);
  });
});
