import { Memory, mango } from "../sample";
import { Store } from "../../src/features/cuts/presentation/store";
import { DataError, example } from "../../src/features/cuts/domain/plan";
test("evita reentradas y colisiones de reloj, ordena por fecha y libera suscripciones", async () => {
  const db = new Memory([mango]);
  const store = new Store(db, () => 1900000000000);
  const cb = jest.fn();
  const off = store.subscribe(cb);
  const op = store.load();
  expect(store.read().busy).toBe(true);
  expect(await store.remove("mango")).toBe(false);
  await op;
  off();
  const id = store.newId();
  expect(await store.save(id, example, "Sin giro")).toBe(true);
  expect(store.newId()).toBe(id + "-1");
  expect(store.read().items.map((x) => x.id)).toEqual([id, "mango"]);
  expect(cb).toHaveBeenCalledTimes(2);
});
test("las hojas no se pueden contar dos veces ni se pueden cambiar medidas a mitad de corte", async () => {
  const store = new Store(new Memory([mango]));
  await store.load();
  expect(await store.step("otro", 1)).toBe(false);
  expect(await store.step("mango", -1)).toBe(false);
  expect(await store.step("mango", 1)).toBe(true);
  expect(await store.save("mango", example, "Sin giro")).toBe(false);
  expect(store.read().error).toMatch(/avance/);
  expect(await store.step("mango", 1)).toBe(true);
  expect(await store.step("mango", 1)).toBe(false);
  expect(store.find("mango")?.done).toBe(2);
  expect(await store.step("mango", -1)).toBe(true);
  expect(store.find("mango")?.done).toBe(1);
});
test("un fallo conserva la última lectura confirmada y el reintento limpia el error", async () => {
  const repo = new Memory([mango]);
  const store = new Store(repo);
  await store.load();
  jest.spyOn(repo, "save").mockRejectedValueOnce(new DataError("Sin red"));
  expect(await store.step("mango", 1)).toBe(false);
  expect(store.read()).toEqual({
    busy: false,
    error: "Sin red",
    items: [mango],
  });
  await store.step("mango", 1);
  expect(store.read().error).toBe("");
  jest.spyOn(repo, "remove").mockRejectedValueOnce(Error("interno"));
  expect(await store.remove("mango")).toBe(false);
  expect(store.read().error).not.toContain("interno");
  expect(store.find("mango")?.done).toBe(1);
  expect(await store.remove("mango")).toBe(true);
  expect(store.read().items).toEqual([]);
});
