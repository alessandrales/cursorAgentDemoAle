/** Atividade acadêmica com prazo (depende do calendário acadêmico — tarefa 3.3). */
export type ActivityDeadline = {
  id: string;
  title: string;
  courseId: string;
  dueAt: Date;
};

/** Aluno elegível à rotina de engajamento. */
export type Student = {
  id: string;
  displayName: string;
  /** Último acesso ao app (UTC). */
  lastAccessAt: Date;
  /** Token/device id para push no aplicativo. */
  pushDeviceToken: string;
};

export type PendingDeadlineNotification = {
  studentId: string;
  deviceToken: string;
  title: string;
  body: string;
  activityIds: string[];
  weekStart: Date;
  weekEnd: Date;
};

export type NotificationDeliveryResult = {
  studentId: string;
  delivered: boolean;
  notificationId?: string;
  reason?: string;
};

export type WeeklyRunResult = {
  ranAt: Date;
  weekStart: Date;
  weekEnd: Date;
  candidates: number;
  notificationsAttempted: number;
  notificationsDelivered: number;
  deliveries: NotificationDeliveryResult[];
};
