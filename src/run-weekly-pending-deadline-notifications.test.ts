import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type {
  AcademicCalendarPort,
  AppNotificationSender,
  StudentAccessRepository,
} from "./ports.ts";
import { runWeeklyPendingDeadlineNotifications } from "./run-weekly-pending-deadline-notifications.ts";
import type {
  ActivityDeadline,
  PendingDeadlineNotification,
  Student,
} from "./types.ts";

const NOW = new Date("2026-12-03T10:00:00.000Z"); // quinta na semana 30/11–06/12

function student(partial: Partial<Student> & Pick<Student, "id">): Student {
  return {
    displayName: partial.displayName ?? "Aluno",
    lastAccessAt: partial.lastAccessAt ?? new Date("2026-11-20T00:00:00.000Z"),
    pushDeviceToken: partial.pushDeviceToken ?? `token-${partial.id}`,
    ...partial,
  };
}

function activity(partial: Partial<ActivityDeadline> & Pick<ActivityDeadline, "id">): ActivityDeadline {
  return {
    title: partial.title ?? "Atividade",
    courseId: partial.courseId ?? "curso-1",
    dueAt: partial.dueAt ?? new Date("2026-12-05T23:59:59.000Z"),
    ...partial,
  };
}

function memoryStudents(list: Student[]): StudentAccessRepository {
  return { listActiveStudents: async () => list };
}

function memoryCalendar(
  byStudent: Record<string, ActivityDeadline[]>,
): AcademicCalendarPort {
  return {
    listPendingDeadlinesForStudent: async (studentId, weekStart, weekEnd) =>
      (byStudent[studentId] ?? []).filter(
        (a) => a.dueAt >= weekStart && a.dueAt <= weekEnd,
      ),
  };
}

function recordingSender(): AppNotificationSender & {
  sent: PendingDeadlineNotification[];
} {
  const sent: PendingDeadlineNotification[] = [];
  return {
    sent,
    async send(notification) {
      sent.push(notification);
      return {
        studentId: notification.studentId,
        delivered: true,
        notificationId: `push-${notification.studentId}`,
      };
    },
  };
}

describe("runWeeklyPendingDeadlineNotifications — critério de aceite", () => {
  it("CA: aluno sem acesso + atividades vencendo → notificação enviada ao app", async () => {
    const inactiveFirstSemester = student({
      id: "aluno-ead-1",
      displayName: "Maria",
      lastAccessAt: new Date("2026-11-28T08:00:00.000Z"), // > 3 dias sem acesso
    });

    const sender = recordingSender();
    const result = await runWeeklyPendingDeadlineNotifications(
      memoryStudents([inactiveFirstSemester]),
      memoryCalendar({
        "aluno-ead-1": [
          activity({
            id: "atv-1",
            title: "Fórum da semana 4",
            dueAt: new Date("2026-12-04T23:59:59.000Z"),
          }),
          activity({
            id: "atv-2",
            title: "Quiz de introdução",
            dueAt: new Date("2026-12-06T12:00:00.000Z"),
          }),
        ],
      }),
      sender,
      { now: NOW, inactiveDays: 3 },
    );

    assert.equal(result.notificationsAttempted, 1);
    assert.equal(result.notificationsDelivered, 1);
    assert.equal(sender.sent.length, 1);
    assert.equal(sender.sent[0]?.studentId, "aluno-ead-1");
    assert.equal(sender.sent[0]?.deviceToken, "token-aluno-ead-1");
    assert.match(sender.sent[0]?.title ?? "", /2 atividades/);
    assert.deepEqual(sender.sent[0]?.activityIds, ["atv-1", "atv-2"]);
    assert.equal(result.deliveries[0]?.delivered, true);
  });

  it("não notifica aluno que acessou recentemente", async () => {
    const recent = student({
      id: "aluno-ativo",
      lastAccessAt: new Date("2026-12-02T18:00:00.000Z"),
    });
    const sender = recordingSender();

    const result = await runWeeklyPendingDeadlineNotifications(
      memoryStudents([recent]),
      memoryCalendar({
        "aluno-ativo": [activity({ id: "atv-1" })],
      }),
      sender,
      { now: NOW },
    );

    assert.equal(result.candidates, 0);
    assert.equal(result.notificationsAttempted, 0);
    assert.equal(sender.sent.length, 0);
  });

  it("não notifica aluno inativo sem atividades na semana", async () => {
    const inactive = student({ id: "aluno-sem-prazo" });
    const sender = recordingSender();

    const result = await runWeeklyPendingDeadlineNotifications(
      memoryStudents([inactive]),
      memoryCalendar({
        "aluno-sem-prazo": [
          activity({
            id: "atv-fora",
            dueAt: new Date("2026-12-10T12:00:00.000Z"), // semana seguinte
          }),
        ],
      }),
      sender,
      { now: NOW },
    );

    assert.equal(result.candidates, 1);
    assert.equal(result.notificationsAttempted, 0);
    assert.equal(sender.sent.length, 0);
  });

  it("envia só para quem cumpre ambos os critérios na mesma execução", async () => {
    const eligible = student({ id: "ok" });
    const active = student({
      id: "ativo",
      lastAccessAt: new Date("2026-12-03T01:00:00.000Z"),
    });
    const noDeadlines = student({ id: "sem" });
    const sender = recordingSender();

    const result = await runWeeklyPendingDeadlineNotifications(
      memoryStudents([eligible, active, noDeadlines]),
      memoryCalendar({
        ok: [activity({ id: "a1" })],
        ativo: [activity({ id: "a2" })],
        sem: [],
      }),
      sender,
      { now: NOW },
    );

    assert.equal(result.notificationsDelivered, 1);
    assert.deepEqual(
      sender.sent.map((n) => n.studentId),
      ["ok"],
    );
  });
});
