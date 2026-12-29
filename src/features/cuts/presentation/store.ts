import {
  Repository,
  Order,
  check,
  Mode,
  Spec,
  DataError,
} from "../domain/plan";
type State = { items: readonly Order[]; busy: boolean; error: string };
export class Store {
  private state: State = { items: [], busy: false, error: "" };
  private listeners = new Set<() => void>();
  constructor(
    private repo: Repository,
    private clock: () => number = Date.now,
  ) {}
  read = () => this.state;
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };
  private set(patch: Partial<State>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn());
  }
  private async run(effect: () => Promise<Order[]>) {
    if (this.state.busy) return false;
    this.set({ busy: true, error: "" });
    try {
      const items = await effect();
      this.set({
        items: [...items].sort((a, b) => b.updated.localeCompare(a.updated)),
        busy: false,
      });
      return true;
    } catch (e) {
      this.set({
        busy: false,
        error:
          e instanceof DataError
            ? e.message
            : "No se pudo actualizar el pedido.",
      });
      return false;
    }
  }
  find = (id: string) => this.state.items.find((o) => o.id === id);
  load = () => this.run(() => this.repo.list());
  newId = () => {
    const id = "job-" + this.clock();
    let key = id;
    let suffix = 1;
    while (this.find(key)) key = id + "-" + suffix++;
    return key;
  };
  private async persist(id: string, spec: Spec, mode: Mode, done: number) {
    const saved = await this.repo.save(
      check({
        id,
        spec,
        mode,
        done,
        updated: new Date(this.clock()).toISOString(),
      }),
    );
    return [saved, ...this.state.items.filter((o) => o.id !== id)];
  }
  save = (id: string, spec: Spec, mode: Mode) =>
    this.run(async () => {
      if (this.find(id)?.done)
        throw new DataError(
          "El pedido ya tiene avance. Crea una copia para cambiar el diseño.",
        );
      return this.persist(id, spec, mode, 0);
    });
  step = (id: string, delta: 1 | -1) =>
    this.run(async () => {
      const o = this.find(id);
      if (!o) throw new DataError("El pedido no existe.");
      return this.persist(id, o.spec, o.mode, o.done + delta);
    });
  remove = (id: string) =>
    this.run(async () => {
      await this.repo.remove(id);
      return this.state.items.filter((o) => o.id !== id);
    });
}
