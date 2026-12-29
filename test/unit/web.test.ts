import { exportGuide } from "../../src/features/cuts/data/export.web";
test("solicita la descarga de la hoja correcta y libera la URL temporal", async () => {
  const create = jest.fn(() => "blob:guia");
  const revoke = jest.fn();
  const anchor = {
    href: "",
    download: "",
    click: jest.fn(),
    remove: jest.fn(),
  };
  const appendChild = jest.fn();
  const oldDocument = Object.getOwnPropertyDescriptor(globalThis, "document");
  const oldUrl = globalThis.URL;
  jest.useFakeTimers();
  try {
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { createElement: () => anchor, body: { appendChild } },
    });
    globalThis.URL = Object.assign(class extends oldUrl {}, {
      createObjectURL: create,
      revokeObjectURL: revoke,
    });
    await expect(exportGuide("<svg/>", 3)).resolves.toMatch(/Descarga/);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({ type: "image/svg+xml" }),
    );
    expect(appendChild).toHaveBeenCalledWith(anchor);
    expect(anchor).toMatchObject({
      href: "blob:guia",
      download: "pliego-3.svg",
    });
    expect(anchor.click).toHaveBeenCalledTimes(1);
    expect(anchor.remove).toHaveBeenCalledTimes(1);
    expect(revoke).not.toHaveBeenCalled();
    jest.advanceTimersByTime(1000);
    expect(revoke).toHaveBeenCalledWith("blob:guia");
  } finally {
    if (oldDocument) Object.defineProperty(globalThis, "document", oldDocument);
    else Reflect.deleteProperty(globalThis, "document");
    globalThis.URL = oldUrl;
    jest.useRealTimers();
  }
});
