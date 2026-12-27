import { expect, it } from "vitest";
import { type Stand, zaehle } from "./limit";

const TAG = "2026-12-28";
const leer: Stand = { tag: TAG, gesamt: 0, besucher: {} };

/** Fragt `mal` Mal nacheinander und sammelt, was dabei herauskam. */
function frage(stand: Stand, besucher: string, mal: number) {
  const gruende: (string | null)[] = [];
  for (let i = 0; i < mal; i++) {
    const n = zaehle(stand, besucher, TAG);
    stand = n.stand;
    gruende.push(n.grund);
  }
  return { stand, gruende };
}

it("lässt je Besucher 15 Fragen am Tag zu", () => {
  const { stand, gruende } = frage(leer, "a", 16);
  expect(gruende.slice(0, 15).every((g) => g === null)).toBe(true);
  expect(gruende[15]).toBe("besucher");
  expect(zaehle(stand, "b", TAG).grund).toBeNull();
});

it("lässt insgesamt 300 Fragen am Tag zu", () => {
  let stand = leer;
  for (let i = 0; i < 20; i++) stand = frage(stand, `b${i}`, 15).stand;
  expect(zaehle(stand, "neu", TAG).grund).toBe("tag");
});

it("zählt abgelehnte Fragen nicht mit", () => {
  const { stand } = frage(leer, "a", 40);
  expect(stand.gesamt).toBe(15);
  expect(stand.besucher).toEqual({ a: 15 });
});

it("beginnt an einem neuen Tag von vorn und vergisst alte Besucher", () => {
  const { stand } = frage(leer, "a", 16);
  const morgen = zaehle(stand, "a", "2026-12-29");
  expect(morgen).toEqual({
    grund: null,
    stand: { tag: "2026-12-29", gesamt: 1, besucher: { a: 1 } },
  });
});
