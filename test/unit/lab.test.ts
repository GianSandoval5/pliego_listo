import { Client, Lab, decode, encode } from "../../src/features/cuts/data/lab";
import { mango } from "../sample";
const base = "http://127.0.0.1:4566";
const row = encode(mango);
const reply = (text: string, status = 200) =>
  ({
    status,
    ok: status >= 200 && status < 300,
    text: async () => text,
  }) as Response;
test("DTO plano recupera las medidas y descarta claves ajenas", () => {
  expect(row).toMatchObject({
    id: "mango",
    units: 38,
    widthMm: 60,
    heightMm: 40,
    edgeMm: 8,
    spaceMm: 3,
    format: "A4",
  });
  expect(decode({ ...row, extra: 999 })).toEqual(mango);
});
test.each([
  { title: null },
  { format: [] },
  { format: "constructor" },
  { id: "../a" },
  { pattern: "aleatorio" },
  { units: "38" },
  { finishedSheets: 3 },
  { modifiedAt: "ayer" },
])("rechaza DTO fuera del contrato %j", (patch) =>
  expect(() => decode({ ...row, ...patch })).toThrow("incompatible"),
);
test("lista, guarda y elimina por id sin enviar cabeceras de sesión", async () => {
  const client = jest
    .fn<ReturnType<Client>, Parameters<Client>>()
    .mockResolvedValueOnce(reply(JSON.stringify([row])))
    .mockResolvedValueOnce(reply(JSON.stringify(row)))
    .mockResolvedValueOnce(reply("", 204));
  const repo = new Lab(base + "/", client);
  expect(await repo.list()).toEqual([mango]);
  expect(await repo.save(mango)).toEqual(mango);
  await repo.remove(mango.id);
  expect(client.mock.calls.map(([url, init]) => [url, init.method])).toEqual([
    [base + "/api/jobs", "GET"],
    [base + "/api/jobs/mango", "PUT"],
    [base + "/api/jobs/mango", "DELETE"],
  ]);
  expect(client.mock.calls[1]?.[1]).toMatchObject({
    body: JSON.stringify(row),
  });
  expect(client.mock.calls[1]?.[1].headers).toEqual({
    "Content-Type": "application/json",
  });
});
test.each([401, 403, 404, 409, 500])(
  "HTTP %d no revela contenido del servidor",
  async (status) => {
    await expect(
      new Lab(base, async () => reply("privado", status)).list(),
    ).rejects.toThrow("MobileLab respondió HTTP " + status + ".");
  },
);
test("formato, duplicados y sustitución de identificador", async () => {
  const bare = (value: string) => new Lab(base, async () => reply(value));
  await expect(bare("<").list()).rejects.toThrow("JSON");
  await expect(bare("{}").list()).rejects.toThrow("lista");
  await expect(bare(JSON.stringify([row, row])).list()).rejects.toThrow(
    "repetidos",
  );
  await expect(
    bare(JSON.stringify({ ...row, id: "otro" })).save(mango),
  ).rejects.toThrow("otro ID");
});
test("no inicia una solicitud con origen o ruta inválida", async () => {
  const c = jest.fn();
  await expect(new Lab("http://foo@bar", c).list()).rejects.toThrow("URL");
  await expect(new Lab(base, c).remove("a/../")).rejects.toThrow(
    "Identificador",
  );
  expect(c).not.toHaveBeenCalled();
});
test("distingue corte de red y vencimiento", async () => {
  await expect(
    new Lab(base, async () => {
      throw Error();
    }).list(),
  ).rejects.toThrow("Sin conexión");
  const slow: Client = (_, i) =>
    new Promise((_, reject) =>
      i.signal?.addEventListener("abort", () => reject(Error())),
    );
  await expect(new Lab(base, slow, 5).list()).rejects.toThrow("Tiempo agotado");
});
