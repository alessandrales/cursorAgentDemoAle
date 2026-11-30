import type { ActivityDeadline, PendingDeadlineNotification, Student } from "./types.ts";

function formatDueDate(dueAt: Date): string {
  return dueAt.toISOString().slice(0, 10);
}

/**
 * Monta o payload de push lembrando atividades que vencem na semana.
 */
export function composePendingDeadlineNotification(
  student: Student,
  activities: ActivityDeadline[],
  weekStart: Date,
  weekEnd: Date,
): PendingDeadlineNotification {
  const sorted = [...activities].sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
  const count = sorted.length;
  const preview = sorted
    .slice(0, 3)
    .map((a) => `• ${a.title} (até ${formatDueDate(a.dueAt)})`)
    .join("\n");
  const extra = count > 3 ? `\n… e mais ${count - 3}` : "";

  return {
    studentId: student.id,
    deviceToken: student.pushDeviceToken,
    title: count === 1
      ? "Você tem 1 atividade vencendo esta semana"
      : `Você tem ${count} atividades vencendo esta semana`,
    body: `Olá, ${student.displayName}! Não deixe os prazos passarem:\n${preview}${extra}`,
    activityIds: sorted.map((a) => a.id),
    weekStart,
    weekEnd,
  };
}
