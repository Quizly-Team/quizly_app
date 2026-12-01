// 피그마 Badge/Notification: 99 를 넘으면 99+ 로 쓴다
export const NOTIFICATION_COUNT_MAX = 99;

export function formatNotificationCount(count: number): string {
  return count > NOTIFICATION_COUNT_MAX ? `${NOTIFICATION_COUNT_MAX}+` : String(count);
}
