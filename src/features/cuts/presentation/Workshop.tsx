import React, {
  useCallback,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import {
  View,
  ActivityIndicator,
  Pressable,
  Text,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { example, progress, Order, Spec } from "../domain/plan";
import { Store } from "./store";
import { Button, Paper, Choices, Message, StackArt, s, color as c } from "./ui";
import {
  Editor,
  Preview,
  Compare,
  Selection,
  Design,
  Exporter,
} from "./planner";

type Details = { screen: "details"; id: string };
type Editing = { screen: "edit"; draft: Design; source?: Details };
type Comparing = { screen: "compare"; choice: Selection; source?: Details };
type Route =
  | { screen: "home" }
  | Details
  | Editing
  | Comparing
  | {
      screen: "preview";
      from: Details | Comparing;
      job: Selection;
      initial: number;
    };
function Bar({ order }: { order: Order }) {
  const { completed } = progress(order);
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Piezas listas"
      accessibilityValue={{ now: completed, min: 0, max: order.spec.quantity }}
      style={s.track}
    >
      <View
        style={{
          backgroundColor:
            completed === order.spec.quantity ? c.green : c.primary,
          width: `${(100 * completed) / order.spec.quantity}%`,
          height: 8,
        }}
      />
    </View>
  );
}
function Home({
  store,
  create,
  open,
}: {
  store: Store;
  create: () => void;
  open: (id: string) => void;
}) {
  const { items, busy, error } = store.read();
  const [filter, pick] = useState<"Todos" | "En curso" | "Listos">("Todos");
  const rows = items.filter(
    (o) =>
      filter === "Todos" ||
      (filter === "Listos") === (progress(o).pending === 0),
  );
  const pending = items.reduce((n, o) => n + progress(o).pending, 0);
  const active = items.filter((o) => progress(o).pending > 0).length;
  return (
    <>
      <View style={s.hero}>
        <View style={s.between}>
          <View style={{ flex: 1, minWidth: 128, gap: 5 }}>
            <Text style={[s.tag, { color: c.apricot }]}>POR CORTAR</Text>
            <Text style={s.big}>
              {busy ? "…" : pending + " " + (pending === 1 ? "hoja" : "hojas")}
            </Text>
            <Text style={[s.text, s.white]}>
              {active} {active === 1 ? "pedido activo" : "pedidos activos"}
            </Text>
          </View>
          <StackArt />
        </View>
      </View>
      <Button title="+ Nuevo pedido" onPress={create} disabled={busy} />
      <Text style={s.h2} accessibilityRole="header">
        Mis pedidos
      </Text>
      <Choices
        title="Estado"
        values={["Todos", "En curso", "Listos"] as const}
        current={filter}
        select={pick}
      />
      {rows.map((o) => {
        const { plan, pending, completed } = progress(o);
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              "Abrir " +
              o.spec.name +
              ", " +
              completed +
              " de " +
              o.spec.quantity +
              " piezas"
            }
            key={o.id}
            disabled={busy}
            onPress={() => open(o.id)}
            style={({ pressed }) => [
              s.card,
              pressed && { backgroundColor: c.lilac },
            ]}
          >
            <View style={s.between}>
              <Text style={[s.tag, { color: pending ? c.primary : c.green }]}>
                {pending ? "EN CURSO" : "LISTO"}
              </Text>
              <Text style={s.sub}>
                {o.spec.paper} · {o.spec.width} × {o.spec.height} mm
              </Text>
            </View>
            <Text style={s.h2}>{o.spec.name}</Text>
            <Bar order={o} />
            <View style={s.between}>
              <Text style={s.sub}>
                {completed} de {o.spec.quantity} piezas
              </Text>
              <Text style={s.bold}>
                {o.done}/{plan.sheets} hojas ›
              </Text>
            </View>
          </Pressable>
        );
      })}
      {!busy && !rows.length && !error && (
        <View style={s.card}>
          <Text style={s.bold}>
            {items.length
              ? "Sin pedidos en este filtro"
              : "Tu taller está vacío"}
          </Text>
          <Text style={s.sub}>
            {items.length
              ? "Prueba otro estado."
              : "Crea un pedido para calcular tu primera hoja."}
          </Text>
        </View>
      )}
      <Button
        title={error ? "Reintentar" : "Actualizar pedidos"}
        tone="soft"
        onPress={store.load}
        disabled={busy}
      />
    </>
  );
}

function Tracker({
  order: o,
  store,
  preview,
  edit,
  home,
}: {
  order: Order;
  store: Store;
  preview: () => void;
  edit: (copy: boolean) => void;
  home: () => void;
}) {
  const { busy } = store.read();
  const { plan, pending, completed, remaining } = progress(o);
  const [confirm, ask] = useState(false);
  const s0 = o.spec;
  return (
    <>
      <Text accessibilityRole="header" style={s.h1}>
        {s0.name}
      </Text>
      <View style={s.hero}>
        <Text style={[s.tag, { color: c.apricot }]}>
          {pending ? "EN CURSO" : "PEDIDO LISTO"}
        </Text>
        <Text style={s.big} accessibilityLiveRegion="polite">
          {completed} / {s0.quantity}
        </Text>
        <Text style={[s.text, s.white]}>
          {remaining} piezas pendientes · {o.done} de {plan.sheets} hojas listas
        </Text>
        <Bar order={o} />
      </View>
      {!confirm && (
        <>
          {pending > 0 && (
            <Button
              title={"Marcar hoja " + (o.done + 1) + " lista"}
              disabled={busy}
              onPress={() => store.step(o.id, 1)}
            />
          )}
          {o.done > 0 && (
            <Button
              title="Deshacer última hoja"
              tone="soft"
              disabled={busy}
              onPress={() => store.step(o.id, -1)}
            />
          )}
          <View style={s.card}>
            <View style={s.between}>
              <View style={{ flex: 1, minWidth: 127, gap: 6 }}>
                <Text style={s.h2}>
                  {s0.paper} · {o.mode}
                </Text>
                <Text style={s.bold}>
                  {s0.width} × {s0.height} mm
                </Text>
                <Text style={s.sub}>Margen {s0.margin} mm</Text>
                <Text style={s.sub}>Separación {s0.gap} mm</Text>
                <Text style={s.sub}>{plan.capacity} por hoja</Text>
              </View>
              <Paper
                spec={s0}
                plan={plan}
                index={Math.min(o.done + 1, plan.sheets)}
                width={100}
              />
            </View>
            <Button
              title="Ver guía de corte"
              onPress={preview}
              tone="soft"
              disabled={busy}
            />
          </View>
          {o.done === 0 ? (
            <Button
              title="Editar pedido"
              onPress={() => edit(false)}
              tone="soft"
              disabled={busy}
            />
          ) : (
            <Text style={s.sub}>
              Para cambiar medidas, duplica el pedido o deshaz todas las hojas
              completadas.
            </Text>
          )}
          <Button
            title="Duplicar pedido"
            onPress={() => edit(true)}
            tone="plain"
            disabled={busy}
          />
        </>
      )}
      {confirm ? (
        <View style={s.card}>
          <Text style={s.h2}>¿Eliminar el pedido y su avance?</Text>
          <Button
            title="Cancelar"
            tone="soft"
            disabled={busy}
            onPress={() => ask(false)}
          />
          <Button
            title="Confirmar eliminación"
            tone="danger"
            disabled={busy}
            onPress={async () => {
              if (await store.remove(o.id)) home();
            }}
          />
        </View>
      ) : (
        <Button
          title="Eliminar pedido"
          disabled={busy}
          tone="danger"
          onPress={() => ask(true)}
        />
      )}
    </>
  );
}
export function Workshop({ store, send }: { store: Store; send: Exporter }) {
  const { busy, error } = useSyncExternalStore(
    store.subscribe,
    store.read,
    store.read,
  );
  const [r, go] = useState<Route>({ screen: "home" });
  const home = () => go({ screen: "home" });
  const open = (id: string) => go({ screen: "details", id });
  useEffect(() => {
    void store.load();
  }, [store]);
  const back = useCallback(() => {
    if (busy) return true;
    switch (r.screen) {
      case "home":
        return false;
      case "details":
        go({ screen: "home" });
        break;
      case "edit":
        go(r.source ?? { screen: "home" });
        break;
      case "compare":
        go({ screen: "edit", draft: r.choice, source: r.source });
        break;
      case "preview":
        go(r.from);
        break;
    }
    return true;
  }, [r, busy]);
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", back);
    return () => sub.remove();
  }, [back]);
  const create = (spec: Spec, source?: Details) =>
    go({
      screen: "edit",
      draft: { id: store.newId(), spec, editing: false },
      source,
    });
  function body() {
    switch (r.screen) {
      case "home":
        return (
          <Home
            store={store}
            open={open}
            create={() => create({ ...example, name: "" })}
          />
        );
      case "details": {
        const o = store.find(r.id);
        if (!o) return <Button title="Volver a pedidos" onPress={home} />;
        const job = { id: o.id, spec: o.spec, mode: o.mode, editing: true };
        return (
          <Tracker
            order={o}
            store={store}
            home={home}
            preview={() =>
              go({
                screen: "preview",
                job,
                from: r,
                initial: Math.min(o.done + 1, progress(o).plan.sheets),
              })
            }
            edit={(copy) =>
              copy
                ? create(
                    { ...o.spec, name: o.spec.name.slice(0, 40) + " · copia" },
                    r,
                  )
                : go({ screen: "edit", draft: job, source: r })
            }
          />
        );
      }
      case "edit":
        return (
          <Editor
            design={r.draft}
            next={(choice) =>
              go({ screen: "compare", choice, source: r.source })
            }
          />
        );
      case "compare": {
        const choice = r.choice;
        return (
          <Compare
            choice={choice}
            select={(mode) => go({ ...r, choice: { ...choice, mode } })}
            busy={busy}
            preview={() =>
              go({ screen: "preview", job: choice, initial: 1, from: r })
            }
            save={async () => {
              if (await store.save(choice.id, choice.spec, choice.mode))
                open(choice.id);
            }}
          />
        );
      }
      case "preview":
        return (
          <Preview
            spec={r.job.spec}
            mode={r.job.mode}
            initial={r.initial}
            send={send}
          />
        );
    }
  }
  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView
        style={s.shell}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[s.between, { paddingHorizontal: 19, minHeight: 58 }]}>
          {r.screen === "home" ? (
            <View style={s.row}>
              <View
                style={{
                  backgroundColor: c.primary,
                  borderRadius: 11,
                  width: 32,
                  height: 32,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    borderColor: "white",
                    borderWidth: 2,
                    height: 19,
                    width: 14,
                    transform: [{ rotate: "12deg" }],
                  }}
                />
              </View>
              <Text style={s.h2}>Pliego Listo</Text>
            </View>
          ) : (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Volver"
                disabled={busy}
                style={{
                  minHeight: 48,
                  justifyContent: "center",
                  paddingRight: 15,
                }}
                onPress={back}
              >
                <Text style={[s.bold, { color: c.primary }]}>‹ Volver</Text>
              </Pressable>
              <Text style={s.tag}>PLIEGO LISTO</Text>
            </>
          )}
          {busy && (
            <ActivityIndicator
              color={c.primary}
              accessibilityLabel="Sincronizando"
            />
          )}
        </View>
        {error ? (
          <View style={{ paddingHorizontal: 19 }}>
            <Message text={error} />
          </View>
        ) : null}
        <ScrollView
          key={r.screen}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={s.pad}
        >
          {body()}
          <Text style={[s.sub, { textAlign: "center" }]}>
            Demo sintética · MobileLab local
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
