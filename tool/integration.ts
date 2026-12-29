import { strict as assert } from "node:assert";
import { Lab } from "../src/features/cuts/data/lab";
import { example, Order, progress } from "../src/features/cuts/domain/plan";
async function main() {
  const [origin, stage] = process.argv.slice(2);
  if (!origin) throw Error("URL requerida");
  const repo = new Lab(origin);
  const initial: Order = {
    id: "probe",
    spec: { ...example, name: "Círculo de papel" },
    done: 0,
    mode: "Flexible",
    updated: "2026-12-20T13:00:00.000Z",
  };
  const edit: Order = {
    ...initial,
    done: 1,
    spec: { ...initial.spec, quantity: 36 },
  };
  const all = await repo.list();
  const seed = all.find((x) => x.id === "demo-1");
  assert.ok(seed);
  assert.equal(progress(seed).plan.capacity, 19);
  const found = all.filter((x) => x.id === initial.id);
  switch (stage) {
    case "write":
      assert.deepEqual(found, []);
      assert.deepEqual(await repo.save(initial), initial);
      assert.deepEqual(
        (await repo.list()).find((x) => x.id === initial.id),
        initial,
      );
      assert.deepEqual(await repo.save(edit), edit);
      break;
    case "read":
      assert.deepEqual(found, [edit]);
      assert.equal(progress(found[0]!).remaining, 17);
      await repo.remove(initial.id);
      assert.ok(!(await repo.list()).some((x) => x.id === initial.id));
      break;
    case "deleted":
      assert.deepEqual(found, []);
      break;
    default:
      throw Error("Fase desconocida");
  }
  console.log("OK", stage);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
