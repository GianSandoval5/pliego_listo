import React from "react";
import {
  Pressable,
  Text,
  TextInput,
  View,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import { Layout, page, papers, Spec } from "../domain/plan";
export const color = {
  ink: "#201e38",
  sub: "#58596c",
  primary: "#4934b9",
  dark: "#30226e",
  apricot: "#ffbd89",
  lilac: "#e6e3ff",
  line: "#dcdbe6",
  mint: "#c2efdb",
  green: "#145944",
  paper: "#f6f5fa",
  danger: "#952941",
};
const c = color;
export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: c.paper },
  shell: { width: "100%", maxWidth: 720, flex: 1, alignSelf: "center" },
  row: { flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: 9 },
  between: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 10,
  },
  stack: { gap: 14 },
  pad: {
    paddingHorizontal: 19,
    paddingVertical: 13,
    gap: 16,
    paddingBottom: 30,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: "#ebe9f3",
    padding: 17,
    gap: 12,
  },
  hero: {
    backgroundColor: c.dark,
    padding: 20,
    borderRadius: 26,
    gap: 8,
    overflow: "hidden",
  },
  h1: { fontSize: 30, fontWeight: "800", color: c.ink, letterSpacing: -1 },
  h2: { fontSize: 20, fontWeight: "700", color: c.ink, letterSpacing: -0.45 },
  big: {
    fontSize: 38,
    fontWeight: "800",
    letterSpacing: -1.1,
    color: "#fff",
    fontVariant: ["tabular-nums"],
  },
  text: { fontSize: 16, color: c.ink, lineHeight: 22 },
  bold: { fontSize: 16, fontWeight: "700", color: c.ink },
  sub: { fontSize: 14, lineHeight: 20, color: c.sub },
  white: { color: "#fff" },
  tag: {
    fontWeight: "800",
    letterSpacing: 1.15,
    fontSize: 12,
    color: c.primary,
  },
  field: {
    borderWidth: 1,
    borderColor: "#cecbdc",
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 50,
    color: c.ink,
    fontSize: 17,
    fontWeight: "600",
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: "#fff",
    minHeight: 48,
    justifyContent: "center",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: c.line,
  },
  button: {
    minHeight: 52,
    paddingVertical: 13,
    paddingHorizontal: 16,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 17,
  },
  rule: { height: 1, backgroundColor: c.line },
  track: {
    height: 8,
    backgroundColor: "#eeecf6",
    borderRadius: 9,
    overflow: "hidden",
  },
  error: { backgroundColor: "#ffe2e7", padding: 12, borderRadius: 13 },
});
export function Button({
  label,
  selected,
  title,
  onPress,
  tone = "primary",
  disabled = false,
  style,
}: {
  title: string;
  label?: string;
  selected?: boolean;
  onPress: () => void;
  tone?: "primary" | "soft" | "danger" | "plain";
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const bg = {
    primary: c.primary,
    soft: c.lilac,
    danger: "#ffe2e7",
    plain: "transparent",
  }[tone];
  const fg = {
    primary: "#fff",
    soft: c.dark,
    danger: c.danger,
    plain: c.primary,
  }[tone];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled, selected }}
      style={({ pressed }) => [
        s.button,
        { backgroundColor: bg, opacity: disabled ? 0.5 : pressed ? 0.72 : 1 },
        style,
      ]}
    >
      <Text style={[s.bold, { color: fg, textAlign: "center" }]}>{title}</Text>
    </Pressable>
  );
}
export function Field({
  name,
  value,
  change,
  number = false,
}: {
  name: string;
  value: string;
  change: (v: string) => void;
  number?: boolean;
}) {
  return (
    <View style={{ gap: 6, flexGrow: 1, flexBasis: number ? 116 : "100%" }}>
      <Text style={s.bold}>{name}</Text>
      <TextInput
        accessibilityLabel={name}
        value={value}
        onChangeText={change}
        keyboardType={number ? "number-pad" : "default"}
        inputMode={number ? "numeric" : "text"}
        selectTextOnFocus={number}
        maxLength={number ? 8 : 48}
        style={s.field}
      />
    </View>
  );
}
export function Choices<T extends string>({
  title,
  values,
  current,
  select,
}: {
  title: string;
  values: readonly T[];
  current: T;
  select: (v: T) => void;
}) {
  return (
    <View style={s.row}>
      {values.map((v) => (
        <Pressable
          key={v}
          accessibilityRole="radio"
          accessibilityLabel={title + ", " + v}
          accessibilityState={{ checked: v === current }}
          style={[
            s.pill,
            v === current && {
              backgroundColor: c.primary,
              borderColor: c.primary,
            },
          ]}
          onPress={() => select(v)}
        >
          <Text style={[s.bold, v === current && s.white]}>{v}</Text>
        </Pressable>
      ))}
    </View>
  );
}
export function Message({ text }: { text: string }) {
  return text ? (
    <View style={s.error}>
      <Text
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        style={[s.text, { color: c.danger }]}
      >
        {text}
      </Text>
    </View>
  ) : null;
}
export function Paper({
  spec,
  plan,
  index = 1,
  width = 110,
}: {
  spec: Spec;
  plan: Layout;
  index?: number;
  width?: number;
}) {
  const [w, h] = papers[spec.paper],
    cells = page(plan, index);
  const turned = cells.filter((b) => b.rotated).length;
  const pc = (n: number): `${number}%` => `${n * 100}%`;
  return (
    <View
      accessible
      accessibilityLabel={
        "Hoja " +
        index +
        ", " +
        cells.length +
        " piezas, " +
        turned +
        " giradas"
      }
      accessibilityRole="image"
      style={{
        width,
        aspectRatio: w / h,
        alignSelf: "center",
        backgroundColor: "white",
        borderColor: "#cbc6e3",
        borderWidth: 1,
        borderRadius: 3,
      }}
    >
      {cells.map((b, i) => (
        <View
          key={i}
          style={{
            position: "absolute",
            left: pc(b.x / w),
            top: pc(b.y / h),
            width: pc(b.width / w),
            height: pc(b.height / h),
            borderWidth: width < 140 ? 0.45 : 0.9,
            borderColor: b.rotated ? "#af5428" : "#6451c6",
            backgroundColor: b.rotated ? c.apricot : c.lilac,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {(width * b.width) / w > 30 && (width * b.height) / w > 23 && (
            <Text
              allowFontScaling={false}
              style={{ fontSize: 12, color: c.ink, fontWeight: "600" }}
            >
              {i + 1}
            </Text>
          )}
        </View>
      ))}
    </View>
  );
}
export function StackArt() {
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ width: 94, height: 106, justifyContent: "center" }}
    >
      <View
        style={{
          position: "absolute",
          width: 68,
          height: 85,
          backgroundColor: c.apricot,
          borderRadius: 6,
          transform: [{ rotate: "-16deg" }],
        }}
      />
      <View
        style={{
          width: 68,
          height: 89,
          backgroundColor: "white",
          alignSelf: "flex-end",
          transform: [{ rotate: "10deg" }],
          padding: 6,
          borderRadius: 6,
          flexDirection: "row",
          gap: 3,
          flexWrap: "wrap",
        }}
      >
        {Array.from({ length: 8 }, (_, i) => (
          <View
            key={i}
            style={{
              width: 26,
              height: 17,
              borderRadius: 3,
              backgroundColor: i >= 6 ? c.apricot : "#b1a5ff",
            }}
          />
        ))}
      </View>
    </View>
  );
}
