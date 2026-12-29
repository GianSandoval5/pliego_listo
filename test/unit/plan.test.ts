import {
  validate,
  whole,
  requireFit,
  layout,
  example,
  modes,
  papers,
  Paper,
  progress,
  guide,
  page,
} from "../../src/features/cuts/domain/plan";
import { mango } from "../sample";

test("cuatro piezas giradas completan la banda inferior", () => {
  const p = layout(example, "Flexible");
  expect(p).toMatchObject({ capacity: 19, axis: "filas", sheets: 2, last: 19 });
  expect(p.cells.filter((b) => b.rotated)).toHaveLength(4);
  expect(layout(example, "Sin giro")).toMatchObject({
    capacity: 18,
    sheets: 3,
  });
  expect(layout(example, "Giro 90°")).toMatchObject({
    capacity: 16,
    sheets: 3,
  });
  expect(
    layout({ ...example, width: 50, height: 30 }, "Flexible"),
  ).toMatchObject({ axis: "columnas", capacity: 29 });
});
test("bordes exactos y sentido obligatorio", () => {
  const rotated = { ...example, width: 281, height: 194 };
  expect(layout(rotated, "Sin giro").capacity).toBe(0);
  expect(requireFit(rotated, "Flexible").cells).toEqual([
    { x: 8, y: 8, width: 194, height: 281, rotated: true },
  ]);
  expect(() => requireFit({ ...rotated, width: 282 }, "Flexible")).toThrow(
    "no cabe",
  );
});
test.each(Object.keys(papers) as Paper[])(
  "márgenes y separaciones en %s",
  (paper) => {
    const [w, h] = papers[paper];
    for (const [width, height, margin, gap] of [
      [15, 15, 1, 0],
      [33, 27, 8, 3],
      [50, 30, 1, 20],
      [60, 40, 35, 4],
      [163, 39, 3, 1],
      [420, 420, 1, 0],
    ] as const) {
      const spec = {
        ...example,
        paper,
        width,
        height,
        margin,
        gap,
        quantity: 9999,
      };
      const best = layout(spec, "Flexible").capacity;
      for (const m of modes) {
        const p = layout(spec, m);
        expect(best).toBeGreaterThanOrEqual(p.capacity);
        if (p.capacity) expect((p.sheets - 1) * p.capacity + p.last).toBe(9999);
        const valid = p.cells.every(
          (a, i) =>
            a.x >= margin &&
            a.y >= margin &&
            a.x + a.width <= w - margin &&
            a.y + a.height <= h - margin &&
            a.width === (a.rotated ? height : width) &&
            a.height === (a.rotated ? width : height) &&
            p.cells
              .slice(i + 1)
              .every(
                (b) =>
                  a.x + a.width + gap <= b.x ||
                  b.x + b.width + gap <= a.x ||
                  a.y + a.height + gap <= b.y ||
                  b.y + b.height + gap <= a.y,
              ),
        );
        expect(valid).toBe(true);
      }
    }
  },
);
test("última hoja parcial, contornos en mm y progreso limitado a la cantidad", () => {
  const spec = { ...example, quantity: 24, name: "<script>prueba</script>" };
  const xml = guide(spec, "Flexible", 2);
  expect(xml.match(/<rect /g)).toHaveLength(5);
  expect(xml).toContain('width="210mm" height="297mm" viewBox="0 0 210 297"');
  expect(xml).not.toContain("script");
  expect(progress({ ...mango, spec, done: 2 })).toMatchObject({
    completed: 24,
    remaining: 0,
    pending: 0,
  });
  expect(() => page(layout(spec, "Flexible"), 3)).toThrow("hoja");
});
test.each(["", "1.5", "4e1", "-3", "10000", "3,1"])(
  "rechaza texto numérico %s",
  (value) => expect(() => whole(value)).toThrow(),
);
test.each([
  { name: " " },
  { name: "a".repeat(49) },
  { margin: 0 },
  { width: 14 },
  { height: 421 },
  { quantity: 10000 },
  { quantity: 0 },
  { gap: 21 },
  { gap: NaN },
  { width: 40.1 },
])("rechaza un campo inválido %j", (bad) =>
  expect(() => validate({ ...example, ...bad })).toThrow(),
);
