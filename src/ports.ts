import type {
  ActivityDeadline,
  NotificationDeliveryResult,
  PendingDeadlineNotification,
  Student,
} from "./types.ts";

/** Fonte de alunos e último acesso ao app. */
export interface StudentAccessRepository {
  listActiveStudents(): Promise<Student[]>;
}

/**
 * Calendário acadêmico e prazos (tarefa 3.3).
 * A rotina só consulta atividades ainda não entregues com vencimento na semana.
 */
export interface AcademicCalendarPort {
  listPendingDeadlinesForStudent(
    studentId: string,
    weekStart: Date,
    weekEnd: Date,
  ): Promise<ActivityDeadline[]>;
}

/** Canal de push para o aplicativo do aluno. */
export interface AppNotificationSender {
  send(notification: PendingDeadlineNotification): Promise<NotificationDeliveryResult>;
}
