export { composePendingDeadlineNotification } from "./compose-notification.ts";
export {
  runWeeklyPendingDeadlineNotifications,
  type WeeklyNotificationOptions,
} from "./run-weekly-pending-deadline-notifications.ts";
export type {
  AcademicCalendarPort,
  AppNotificationSender,
  StudentAccessRepository,
} from "./ports.ts";
export type {
  ActivityDeadline,
  NotificationDeliveryResult,
  PendingDeadlineNotification,
  Student,
  WeeklyRunResult,
} from "./types.ts";
export { endOfWeekUtc, isInactive, startOfWeekUtc } from "./week.ts";
