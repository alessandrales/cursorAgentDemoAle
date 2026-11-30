import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { endOfWeekUtc, isInactive, startOfWeekUtc } from "./week.ts";

describe("week helpers", () => {
  it("calcula segunda–domingo UTC a partir de uma quarta", () => {
    const wed = new Date("2026-12-02T15:30:00.000Z");
    assert.equal(startOfWeekUtc(wed).toISOString(), "2026-11-30T00:00:00.000Z");
    assert.equal(endOfWeekUtc(wed).toISOString(), "2026-12-06T23:59:59.999Z");
  });

  it("trata domingo como fim da semana corrente", () => {
    const sun = new Date("2026-12-06T12:00:00.000Z");
    assert.equal(startOfWeekUtc(sun).toISOString(), "2026-11-30T00:00:00.000Z");
  });

  it("marca inatividade a partir de N dias sem acesso", () => {
    const now = new Date("2026-12-03T12:00:00.000Z");
    assert.equal(isInactive(new Date("2026-11-30T12:00:00.000Z"), now, 3), true);
    assert.equal(isInactive(new Date("2026-12-01T12:00:00.000Z"), now, 3), false);
  });
});
