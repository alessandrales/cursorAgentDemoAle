/** Início da semana (segunda 00:00:00.000 UTC) contendo `reference`. */
export function startOfWeekUtc(reference: Date): Date {
  const d = new Date(Date.UTC(
    reference.getUTCFullYear(),
    reference.getUTCMonth(),
    reference.getUTCDate(),
  ));
  const day = d.getUTCDay(); // 0 = domingo
  const daysFromMonday = day === 0 ? 6 : day - 1;
  d.setUTCDate(d.getUTCDate() - daysFromMonday);
  return d;
}

/** Fim da semana (domingo 23:59:59.999 UTC) contendo `reference`. */
export function endOfWeekUtc(reference: Date): Date {
  const start = startOfWeekUtc(reference);
  return new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000 - 1);
}

/** Verdadeiro se `lastAccessAt` está a pelo menos `inactiveDays` dias antes de `now`. */
export function isInactive(lastAccessAt: Date, now: Date, inactiveDays: number): boolean {
  const thresholdMs = inactiveDays * 24 * 60 * 60 * 1000;
  return now.getTime() - lastAccessAt.getTime() >= thresholdMs;
}
