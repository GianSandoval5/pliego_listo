import { exportGuide } from "../../src/features/cuts/data/export";
import { shareAsync, isAvailableAsync } from "expo-sharing";
const mockWrite = jest.fn();
jest.mock("expo-file-system", () => ({
  Paths: { cache: "cache" },
  File: class {
    uri = "file:///test.svg";
    create() {}
    write(xml: string) {
      mockWrite(xml);
    }
  },
}));
jest.mock("expo-sharing", () => ({
  isAvailableAsync: jest.fn(),
  shareAsync: jest.fn(),
}));
test("comprueba soporte antes de escribir y entrega al diálogo nativo el tipo correcto", async () => {
  jest
    .mocked(isAvailableAsync)
    .mockResolvedValueOnce(false)
    .mockResolvedValueOnce(true);
  await expect(exportGuide("<svg/>", 1)).rejects.toThrow("no permite");
  expect(mockWrite).not.toHaveBeenCalled();
  await expect(exportGuide("<svg/>", 1)).resolves.toContain("Diálogo cerrado");
  expect(mockWrite).toHaveBeenCalledWith("<svg/>");
  expect(shareAsync).toHaveBeenCalledWith(
    "file:///test.svg",
    expect.objectContaining({ mimeType: "image/svg+xml" }),
  );
});
