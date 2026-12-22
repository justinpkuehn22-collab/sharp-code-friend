import { describe, expect, it } from "vitest";
import { duel, opponents } from "@/lib/duel";

describe("play a poet", () => {
  it("deals seven fair moves for every opponent", () => {
    for (const { poet } of opponents)
      for (let i = 0; i < 20; i++) {
        const moves = duel(poet);
        expect(moves.length, poet).toBe(7);
        for (const m of moves) {
          expect(m.options).toHaveLength(3);
          expect(new Set(m.options).size).toBe(3);
          expect(m.options).toContain(m.answer);
          expect(m.poem.poet).toBe(poet);
          expect(m.poem.text).toContain(`${m.given[m.given.length - 1]}\n${m.answer}`);
        }
      }
  });
});
