import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react-native";
import { Memory, mango } from "../sample";
import { Workshop } from "../../src/features/cuts/presentation/Workshop";
import { Store } from "../../src/features/cuts/presentation/store";
import { DataError } from "../../src/features/cuts/domain/plan";

// React Native carga estos módulos de forma diferida. Resuélvelos al preparar la suite.
import {
  Pressable,
  TextInput,
  Text,
  View,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
} from "react-native";
const primitives = [
  Pressable,
  TextInput,
  Text,
  View,
  ScrollView,
  KeyboardAvoidingView,
  ActivityIndicator,
];
beforeAll(() => {
  for (const component of primitives) expect(component).toBeDefined();
});
const tap = (label: string) => fireEvent.press(screen.getByText(label));
const back = () => fireEvent.press(screen.getByLabelText("Volver"));
const fill = (label: string, v: string) =>
  fireEvent.changeText(screen.getByLabelText(label), v);
async function start(db = new Memory()) {
  const store = new Store(db);
  const send = jest.fn().mockResolvedValue("Exportación lista");
  render(<Workshop store={store} send={send} />);
  await waitFor(() => expect(store.read().busy).toBe(false));
  return { store, send };
}
test("pedido nuevo, validación, hoja parcial, falla al compartir, reintento y cierre", async () => {
  const { send, store } = await start();
  expect(screen.getByText("Tu taller está vacío")).toBeTruthy();
  tap("+ Nuevo pedido");
  tap("Comparar distribuciones");
  expect(screen.getByText(/Usa un nombre/)).toBeTruthy();
  fill("Nombre del pedido", "Cacao");
  fill("Ancho (mm)", "405");
  tap("Comparar distribuciones");
  expect(screen.getByText(/no cabe/)).toBeTruthy();
  fill("Ancho (mm)", "60");
  fill("Piezas del pedido", "24");
  tap("Comparar distribuciones");
  tap("Ver guía de corte");
  tap("Siguiente");
  expect(screen.getByText("5 piezas")).toBeTruthy();
  send.mockRejectedValueOnce(Error());
  tap("Compartir SVG");
  await screen.findByText(/No se pudo exportar/);
  tap("Compartir SVG");
  await screen.findByText("Exportación lista");
  expect(send.mock.calls[1][0].match(/<rect /g)).toHaveLength(5);
  expect(send.mock.calls[1][1]).toBe(2);
  back();
  tap("Guardar pedido");
  await screen.findByText("Marcar hoja 1 lista");
  tap("Marcar hoja 1 lista");
  await screen.findByText("19 / 24");
  expect(screen.queryByText("Editar pedido")).toBeNull();
  tap("Marcar hoja 2 lista");
  await screen.findByText("PEDIDO LISTO");
  tap("Deshacer última hoja");
  await screen.findByText("19 / 24");
  tap("Eliminar pedido");
  expect(store.read().items).toHaveLength(1);
  tap("Confirmar eliminación");
  await screen.findByText("Tu taller está vacío");
  expect(store.read().items).toHaveLength(0);
});
test("error de carga, filtro vacío y edición que preserva la orientación", async () => {
  const db = new Memory([{ ...mango, mode: "Sin giro" }]);
  jest
    .spyOn(db, "list")
    .mockRejectedValueOnce(new DataError("Servicio detenido"));
  await start(db);
  expect(screen.getByText("Servicio detenido")).toBeTruthy();
  tap("Reintentar");
  await screen.findByText(mango.spec.name);
  tap("Listos");
  expect(screen.getByText("Sin pedidos en este filtro")).toBeTruthy();
  tap("En curso");
  tap(mango.spec.name);
  tap("Editar pedido");
  tap("Comparar distribuciones");
  expect(screen.getByLabelText("Sin giro, elegida")).toBeSelected();
  tap("Elegir Giro 90°");
  back();
  tap("Comparar distribuciones");
  expect(screen.getByLabelText("Giro 90°, elegida")).toBeSelected();
  tap("Guardar cambios");
  await screen.findByText("A4 · Giro 90°");
  expect(db.rows[0]?.mode).toBe("Giro 90°");
  tap("Duplicar pedido");
  tap("Comparar distribuciones");
  tap("Guardar pedido");
  await screen.findByText("Mermelada de mango · copia");
  expect(db.rows).toHaveLength(2);
});
