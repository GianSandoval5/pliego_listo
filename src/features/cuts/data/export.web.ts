export async function exportGuide(xml: string, index: number) {
  const url = URL.createObjectURL(new Blob([xml], { type: "image/svg+xml" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "pliego-" + index + ".svg";
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return "Descarga solicitada. Revisa tus archivos.";
}
