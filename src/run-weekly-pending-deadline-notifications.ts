import { composePendingDeadlineNotification } from "./compose-notification.ts";
import type {
  AcademicCalendarPort,
  AppNotificationSender,
  StudentAccessRepository,
} from "./ports.ts";
import type { WeeklyRunResult } from "./types.ts";
import { endOfWeekUtc, isInactive, startOfWeekUtc } from "./week.ts";

export type WeeklyNotificationOptions = {
  /** Dias sem acesso para considerar o aluno elegível (padrão: 3). */
  inactiveDays?: number;
  /** Relógio injetável para testes. */
  now?: Date;
};

/**
 * Rotina semanal: alunos sem acesso recente + atividades vencendo na semana
 * → envia notificação push no app.
 *
 * Critério de aceite:
 * Dado aluno com dias sem acesso e atividades vencendo,
 * Quando o sistema roda a rotina semanal,
 * Então uma notificação é enviada para o aplicativo.
 */
export async function runWeeklyPendingDeadlineNotifications(
  students: StudentAccessRepository,
  calendar: AcademicCalendarPort,
  notifications: AppNotificationSender,
  options: WeeklyNotificationOptions = {},
): Promise<WeeklyRunResult> {
  const now = options.now ?? new Date();
  const inactiveDays = options.inactiveDays ?? 3;
  const weekStart = startOfWeekUtc(now);
  const weekEnd = endOfWeekUtc(now);

  const allStudents = await students.listActiveStudents();
  const inactiveStudents = allStudents.filter((s) =>
    isInactive(s.lastAccessAt, now, inactiveDays)
  );

  const deliveries = [];
  let notificationsAttempted = 0;

  for (const student of inactiveStudents) {
    const activities = await calendar.listPendingDeadlinesForStudent(
      student.id,
      weekStart,
      weekEnd,
    );
    if (activities.length === 0) {
      continue;
    }

    notificationsAttempted += 1;
    const payload = composePendingDeadlineNotification(
      student,
      activities,
      weekStart,
      weekEnd,
    );
    deliveries.push(await notifications.send(payload));
  }

  return {
    ranAt: now,
    weekStart,
    weekEnd,
    candidates: inactiveStudents.length,
    notificationsAttempted,
    notificationsDelivered: deliveries.filter((d) => d.delivered).length,
    deliveries,
  };
}
