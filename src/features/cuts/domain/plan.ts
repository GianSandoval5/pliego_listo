export const papers = {
  A5: [148, 210],
  A4: [210, 297],
  A3: [297, 420],
} as const;
export type Paper = keyof typeof papers;
export const modes = ["Flexible", "Sin giro", "Giro 90°"] as const;
export type Mode = (typeof modes)[number];
export type Spec = Readonly<{
  name: string;
  paper: Paper;
  width: number;
  height: number;
  margin: number;
  gap: number;
  quantity: number;
}>;
export type Box = Readonly<{
  x: number;
  y: number;
  width: number;
  height: number;
  rotated: boolean;
}>;
export type Layout = Readonly<{
  mode: Mode;
  axis: "filas" | "columnas";
  cells: readonly Box[];
  capacity: number;
  sheets: number;
  last: number;
}>;
export type Order = Readonly<{
  id: string;
  spec: Spec;
  mode: Mode;
  done: number;
  updated: string;
}>;
export interface Repository {
  list(): Promise<Order[]>;
  save(order: Order): Promise<Order>;
  remove(id: string): Promise<void>;
}
export class DataError extends Error {}
export const example: Spec = {
  name: "Mermelada de mango",
  paper: "A4",
  width: 60,
  height: 40,
  margin: 8,
  gap: 3,
  quantity: 38,
};
export function whole(value: string) {
  const s = value.trim();
  if (!/^\d{1,4}$/.test(s))
    throw Error("Usa números enteros de hasta cuatro cifras.");
  return Number(s);
}
function range(value: number, min: number, max: number, field: string) {
  if (!Number.isInteger(value) || value < min || value > max)
    throw Error(field + " debe estar entre " + min + " y " + max + ".");
}
export function validate(s: Spec): Spec {
  if (
    !s ||
    typeof s.name !== "string" ||
    s.name.trim().length < 2 ||
    s.name.length > 48
  )
    throw Error("Usa un nombre de 2 a 48 caracteres.");
  if (!Object.hasOwn(papers, s.paper))
    throw Error("Formato de papel desconocido.");
  range(s.width, 15, 420, "El ancho");
  range(s.height, 15, 420, "El alto");
  range(s.margin, 1, 35, "El margen");
  range(s.gap, 0, 20, "La separación");
  range(s.quantity, 1, 9999, "La cantidad");
  return { ...s, name: s.name.trim() };
}
// Una banda es una fila o una columna de piezas orientadas por igual.
// Sumar una separación al espacio útil evita exigirla en el borde final.
function pack(s: Spec, mode: Mode, columns: boolean): Box[] {
  const [w, h] = papers[s.paper];
  const across = (columns ? h : w) - 2 * s.margin + s.gap;
  const depth = (columns ? w : h) - 2 * s.margin + s.gap;
  const x = (columns ? s.height : s.width) + s.gap;
  const y = (columns ? s.width : s.height) + s.gap;
  const perNormal = Math.floor(across / x),
    perTurn = Math.floor(across / y);
  let normal = 0,
    turn = 0,
    best = 0;
  const limit = mode === "Giro 90°" || !perNormal ? 0 : Math.floor(depth / y);
  for (let n = limit; n >= 0; n--) {
    const t =
      mode === "Sin giro" || !perTurn ? 0 : Math.floor((depth - y * n) / x);
    const count = n * perNormal + t * perTurn;
    if (count > best) {
      best = count;
      normal = n;
      turn = t;
    }
  }
  const boxes: Box[] = [];
  let offset = s.margin;
  for (let i = 0; i < normal + turn; i++) {
    const rotated = i >= normal;
    for (let j = 0; j < (rotated ? perTurn : perNormal); j++) {
      const start = s.margin + j * (rotated ? y : x);
      boxes.push({
        x: columns ? offset : start,
        y: columns ? start : offset,
        width: rotated ? s.height : s.width,
        height: rotated ? s.width : s.height,
        rotated,
      });
    }
    offset += rotated ? x : y;
  }
  return boxes;
}
export function layout(spec: Spec, mode: Mode): Layout {
  const s = validate(spec);
  if (!modes.includes(mode)) throw Error("Distribución desconocida.");
  const rows = pack(s, mode, false),
    cols = mode === "Flexible" ? pack(s, mode, true) : [];
  const cells = cols.length > rows.length ? cols : rows;
  const capacity = cells.length;
  const sheets = capacity ? Math.ceil(s.quantity / capacity) : 0;
  return {
    mode,
    axis: cells === rows ? "filas" : "columnas",
    cells,
    capacity,
    sheets,
    last: capacity ? s.quantity - (sheets - 1) * capacity : 0,
  };
}
export function requireFit(spec: Spec, mode: Mode) {
  const plan = layout(spec, mode);
  if (!plan.capacity)
    throw Error("La pieza no cabe. Reduce sus medidas o cambia el papel.");
  return plan;
}
export function page(plan: Layout, index: number) {
  range(index, 1, plan.sheets, "La hoja");
  return plan.cells.slice(0, index === plan.sheets ? plan.last : plan.capacity);
}
export function validId(id: string) {
  if (typeof id !== "string" || !/^[a-zA-Z0-9_-]{1,80}$/.test(id))
    throw Error("Identificador incorrecto.");
  return id;
}
export function check(o: Order): Order {
  validId(o.id);
  const spec = validate(o.spec);
  const p = requireFit(spec, o.mode);
  range(o.done, 0, p.sheets, "El avance");
  if (
    typeof o.updated !== "string" ||
    !Number.isFinite(Date.parse(o.updated)) ||
    new Date(o.updated).toISOString() !== o.updated
  )
    throw Error("Fecha no válida.");
  return { ...o, spec };
}
export function progress(o: Order) {
  const p = requireFit(o.spec, o.mode);
  const completed = Math.min(o.done * p.capacity, o.spec.quantity);
  return {
    plan: p,
    completed,
    remaining: o.spec.quantity - completed,
    pending: p.sheets - o.done,
  };
}
export function guide(spec: Spec, mode: Mode, index: number) {
  const [w, h] = papers[spec.paper];
  const boxes = page(requireFit(spec, mode), index);
  // No se interpola texto de la persona en el XML.
  const shapes = boxes
    .map(
      (b) =>
        '<rect x="' +
        b.x +
        '" y="' +
        b.y +
        '" width="' +
        b.width +
        '" height="' +
        b.height +
        '"/>',
    )
    .join("\n");
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" width="' +
    w +
    'mm" height="' +
    h +
    'mm" viewBox="0 0 ' +
    w +
    " " +
    h +
    '">\n<g fill="none" stroke="#151525" stroke-width="0.15">\n' +
    shapes +
    "\n</g>\n</svg>"
  );
}
