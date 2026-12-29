import {
  check,
  DataError,
  Order,
  Repository,
  validId,
  Mode,
  Paper,
} from "../domain/plan";
export type DTO = {
  id: string;
  title: string;
  format: Paper;
  widthMm: number;
  heightMm: number;
  edgeMm: number;
  spaceMm: number;
  units: number;
  pattern: Mode;
  finishedSheets: number;
  modifiedAt: string;
};
export function encode(order: Order): DTO {
  const { id, mode, done, updated, spec: s } = check(order);
  return {
    id,
    title: s.name,
    format: s.paper,
    widthMm: s.width,
    heightMm: s.height,
    edgeMm: s.margin,
    spaceMm: s.gap,
    units: s.quantity,
    pattern: mode,
    finishedSheets: done,
    modifiedAt: updated,
  };
}
export function decode(raw: unknown): Order {
  try {
    const d = raw as DTO;
    if (!d || typeof d.format !== "string") throw Error();
    return check({
      id: d.id,
      spec: {
        name: d.title,
        paper: d.format,
        width: d.widthMm,
        height: d.heightMm,
        margin: d.edgeMm,
        gap: d.spaceMm,
        quantity: d.units,
      },
      mode: d.pattern,
      done: d.finishedSheets,
      updated: d.modifiedAt,
    });
  } catch {
    throw new DataError(
      "Hay un pedido incompatible. Revisa la colección de MobileLab.",
    );
  }
}
export type Client = (url: string, init: RequestInit) => Promise<Response>;
export class Lab implements Repository {
  constructor(
    private readonly origin: string,
    private readonly client: Client = (u, i) => fetch(u, i),
    private readonly timeout = 6000,
  ) {}
  private async send(
    method: "GET" | "PUT" | "DELETE",
    id?: string,
    body?: DTO,
  ): Promise<unknown> {
    const base = this.origin.trim().replace(/\/+$/, "");
    if (!/^https?:\/\/[^\s/@?#]+$/.test(base))
      throw new DataError("Revisa EXPO_PUBLIC_MOBILELAB_URL.");
    const url =
      base + "/api/jobs" + (id === undefined ? "" : "/" + validId(id));
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeout);
    try {
      const res = await this.client(url, {
        method,
        signal: controller.signal,
        ...(body
          ? {
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            }
          : {}),
      });
      if (!res.ok)
        throw new DataError("MobileLab respondió HTTP " + res.status + ".");
      if (method === "DELETE") return;
      const text = await res.text();
      try {
        return JSON.parse(text);
      } catch {
        throw new DataError("La respuesta no es JSON válido.");
      }
    } catch (error) {
      if (error instanceof DataError) throw error;
      if (controller.signal.aborted)
        throw new DataError("Tiempo agotado. Comprueba el servicio.");
      throw new DataError("Sin conexión. Inicia MobileLab y revisa la URL.");
    } finally {
      clearTimeout(timer);
    }
  }
  async list() {
    const raw = await this.send("GET");
    if (!Array.isArray(raw))
      throw new DataError("Se esperaba una lista de pedidos.");
    const items = raw.map(decode);
    if (new Set(items.map((o) => o.id)).size !== items.length)
      throw new DataError("Hay identificadores repetidos.");
    return items;
  }
  async save(order: Order) {
    const saved = decode(await this.send("PUT", order.id, encode(order)));
    if (saved.id !== order.id)
      throw new DataError("El servicio respondió con otro ID.");
    return saved;
  }
  async remove(id: string) {
    await this.send("DELETE", id);
  }
}
