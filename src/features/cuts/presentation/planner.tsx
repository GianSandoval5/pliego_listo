import React, { useState } from "react";
import {
  Text,
  View,
  useWindowDimensions,
  Platform,
  ActivityIndicator,
} from "react-native";
import {
  Mode,
  Spec,
  layout,
  modes,
  papers,
  page,
  guide,
  requireFit,
  validate,
  whole,
  Paper as Format,
} from "../domain/plan";
import { Button, Field, Choices, Message, Paper, color as c, s } from "./ui";

export type Design = { id: string; spec: Spec; editing: boolean; mode?: Mode };
export type Selection = Design & { mode: Mode };
export type Exporter = (xml: string, index: number) => Promise<string>;

const inputs = [
  ["width", "Ancho (mm)"],
  ["height", "Alto (mm)"],
  ["margin", "Margen (mm)"],
  ["gap", "Separación (mm)"],
  ["quantity", "Piezas del pedido"],
] as const;
export function Editor({
  design,
  next,
}: {
  design: Design;
  next: (v: Selection) => void;
}) {
  const v = design.spec;
  const [name, setName] = useState(v.name);
  const [paper, setPaper] = useState(v.paper);
  const [numbers, change] = useState({
    width: String(v.width),
    height: String(v.height),
    margin: String(v.margin),
    gap: String(v.gap),
    quantity: String(v.quantity),
  });
  const [error, show] = useState("");
  function submit() {
    try {
      const spec = validate({
        name,
        paper,
        width: whole(numbers.width),
        height: whole(numbers.height),
        margin: whole(numbers.margin),
        gap: whole(numbers.gap),
        quantity: whole(numbers.quantity),
      });
      requireFit(spec, "Flexible");
      const mode =
        design.mode && layout(spec, design.mode).capacity
          ? design.mode
          : "Flexible";
      next({ ...design, spec, mode });
    } catch (e) {
      show((e as Error).message);
    }
  }
  return (
    <>
      <Text accessibilityRole="header" style={s.h1}>
        {design.editing ? "Editar medidas" : "Nuevo pedido"}
      </Text>
      <Field
        name="Nombre del pedido"
        value={name}
        change={(t) => {
          setName(t);
          show("");
        }}
      />
      <View style={s.card}>
        <Text style={s.h2}>Papel</Text>
        <Choices
          title="Papel"
          values={Object.keys(papers) as Format[]}
          current={paper}
          select={(p) => {
            setPaper(p);
            show("");
          }}
        />
        <Text style={s.sub}>
          {papers[paper].join(" × ")} mm · orientación vertical
        </Text>
      </View>
      <View style={s.card}>
        <Text style={s.h2}>Medidas de corte</Text>
        <View style={[s.row, { alignItems: "flex-start", rowGap: 15 }]}>
          {inputs.map(([key, title]) => (
            <Field
              key={key}
              name={title}
              value={numbers[key]}
              number
              change={(x) => {
                change({ ...numbers, [key]: x });
                show("");
              }}
            />
          ))}
        </View>
        <Text style={s.sub}>
          Milímetros enteros. Ancho y alto de 15 a 420, margen de 1 a 35 y
          separación de 0 a 20. Hasta 9999 piezas.
        </Text>
      </View>
      <Message text={error} />
      <Button title="Comparar distribuciones" onPress={submit} />
    </>
  );
}

export function Compare({
  choice,
  select,
  preview,
  save,
  busy,
}: {
  choice: Selection;
  select: (mode: Mode) => void;
  preview: () => void;
  save: () => void;
  busy: boolean;
}) {
  const { spec, mode } = choice;
  const best = layout(spec, "Flexible"),
    plan = requireFit(spec, mode),
    fixed = layout(spec, "Sin giro");
  const saved = fixed.sheets - best.sheets;
  return (
    <>
      <Text accessibilityRole="header" style={s.h1}>
        Distribuciones
      </Text>
      <Text style={s.text}>
        {spec.name} · {spec.quantity} piezas de {spec.width} × {spec.height} mm
      </Text>
      <View style={s.hero}>
        <View style={s.between}>
          <View style={{ flex: 1, minWidth: 124, gap: 6 }}>
            <Text style={[s.tag, { color: c.apricot }]}>
              {spec.paper} · {mode.toUpperCase()}
            </Text>
            <Text style={s.big}>
              {plan.sheets} {plan.sheets === 1 ? "hoja" : "hojas"}
            </Text>
            <Text style={[s.text, s.white]}>{plan.capacity} por hoja</Text>
            <Text style={[s.sub, s.white]}>
              Última hoja · {plan.last} piezas
            </Text>
          </View>
          <Paper spec={spec} plan={plan} width={104} />
        </View>
      </View>
      {modes.map((m) => {
        const p = layout(spec, m);
        const active = mode === m;
        return (
          <View
            key={m}
            style={[
              s.card,
              {
                borderColor: active ? c.primary : c.line,
                borderWidth: active ? 2 : 1,
                padding: 12,
              },
            ]}
          >
            <View style={s.between}>
              <View style={{ flex: 1, minWidth: 125, gap: 4 }}>
                <Text style={s.bold}>{m}</Text>
                <Text style={s.sub}>
                  {p.capacity
                    ? p.capacity +
                      " por hoja · " +
                      p.sheets +
                      " " +
                      (p.sheets === 1 ? "hoja" : "hojas")
                    : "No cabe en este sentido"}
                </Text>
              </View>
              <Button
                title={active ? "Elegida" : "Elegir " + m}
                label={active ? m + ", elegida" : "Elegir " + m}
                selected={active}
                tone={active ? "primary" : "soft"}
                onPress={() => select(m)}
                disabled={!p.capacity || busy}
              />
            </View>
          </View>
        );
      })}
      <Text style={s.sub}>
        Flexible prueba{" "}
        {best.axis === "filas" ? "filas y columnas" : "columnas y filas"} con
        giros de 90°.{" "}
        {saved > 0
          ? "Usa " +
            saved +
            " " +
            (saved === 1 ? "hoja menos" : "hojas menos") +
            " que Sin giro."
          : "Si importa el sentido del diseño, elige una orientación fija."}
      </Text>
      <Button
        title="Ver guía de corte"
        tone="soft"
        onPress={preview}
        disabled={busy}
      />
      <Button
        title={choice.editing ? "Guardar cambios" : "Guardar pedido"}
        onPress={save}
        disabled={busy}
      />
    </>
  );
}

export function Preview({
  spec,
  mode,
  initial,
  send,
}: {
  spec: Spec;
  mode: Mode;
  initial: number;
  send: Exporter;
}) {
  const plan = requireFit(spec, mode);
  const [index, move] = useState(initial),
    [error, setError] = useState(""),
    [status, setStatus] = useState(""),
    [busy, setBusy] = useState(false);
  const { width } = useWindowDimensions();
  const boxes = page(plan, index);
  const turned = boxes.filter((x) => x.rotated).length;
  function go(i: number) {
    move(i);
    setError("");
    setStatus("");
  }
  async function share() {
    setBusy(true);
    setStatus("");
    setError("");
    try {
      setStatus(await send(guide(spec, mode, index), index));
    } catch {
      setError(
        "No se pudo exportar. Comprueba si el dispositivo permite compartir archivos e inténtalo de nuevo.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Text style={s.h1} accessibilityRole="header">
        Guía de corte
      </Text>
      <Text style={s.text}>
        {spec.name} · {spec.paper} · {spec.width} × {spec.height} mm
      </Text>
      <View style={[s.card, { backgroundColor: "#eceaf6" }]}>
        <View style={s.between}>
          <Text style={s.bold} accessibilityLiveRegion="polite">
            Hoja {index} de {plan.sheets}
          </Text>
          <Text style={s.sub}>{boxes.length} piezas</Text>
        </View>
        <Paper
          spec={spec}
          plan={plan}
          index={index}
          width={Math.min(288, width - 104)}
        />
        <View style={s.row}>
          <View style={{ width: 12, height: 12, backgroundColor: "#a699ef" }} />
          <Text style={s.sub}>{boxes.length - turned} sin giro</Text>
          <View style={{ width: 12, height: 12, backgroundColor: c.apricot }} />
          <Text style={s.sub}>{turned} giradas</Text>
        </View>
      </View>
      {plan.sheets > 1 && (
        <View style={s.between}>
          <Button
            title="Anterior"
            disabled={busy || index === 1}
            tone="soft"
            onPress={() => go(index - 1)}
          />
          <Button
            title="Siguiente"
            disabled={busy || index === plan.sheets}
            tone="soft"
            onPress={() => go(index + 1)}
          />
          {plan.sheets > 2 && (
            <Button
              title={index === plan.sheets ? "Primera hoja" : "Última hoja"}
              disabled={busy}
              tone="plain"
              onPress={() => go(index === plan.sheets ? 1 : plan.sheets)}
            />
          )}
        </View>
      )}
      <Text style={s.sub}>
        Margen {spec.margin} mm · separación {spec.gap} mm. El SVG de esta hoja
        contiene solo contornos. Imprime al 100 % sin ajustar y verifica la
        escala con una regla.
      </Text>
      <Message text={error} />
      {status ? (
        <Text accessibilityLiveRegion="polite" style={s.bold}>
          {status}
        </Text>
      ) : null}
      {busy && (
        <ActivityIndicator accessibilityLabel="Exportando" color={c.primary} />
      )}
      <Button
        title={Platform.OS === "web" ? "Descargar SVG" : "Compartir SVG"}
        disabled={busy}
        onPress={share}
      />
    </>
  );
}
