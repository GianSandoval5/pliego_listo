import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
export async function exportGuide(xml: string, index: number) {
  if (!(await Sharing.isAvailableAsync()))
    throw Error("El dispositivo no permite compartir archivos.");
  const file = new File(
    Paths.cache,
    "pliego-" + index + "-" + Date.now() + ".svg",
  );
  file.create();
  file.write(xml);
  await Sharing.shareAsync(file.uri, {
    mimeType: "image/svg+xml",
    UTI: "public.svg-image",
    dialogTitle: "Guardar guía de corte",
  });
  return "Diálogo cerrado. Comprueba el destino elegido.";
}
