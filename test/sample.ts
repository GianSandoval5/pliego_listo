import { example, Order, Repository } from "../src/features/cuts/domain/plan";
export const mango: Order = {
  id: "mango",
  spec: example,
  mode: "Flexible",
  done: 0,
  updated: "2026-12-20T13:00:00.000Z",
};
export class Memory implements Repository {
  constructor(public rows: Order[] = []) {}
  async list() {
    return [...this.rows];
  }
  async save(o: Order) {
    this.rows = [o, ...this.rows.filter((x) => x.id !== o.id)];
    return o;
  }
  async remove(id: string) {
    this.rows = this.rows.filter((x) => x.id !== id);
  }
}
