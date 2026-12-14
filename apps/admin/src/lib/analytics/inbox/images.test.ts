import { test, expect } from "bun:test";
import { imageFormat, prepareImages } from "./images";

test("Формат по сигнатуре, с неверным MIME и без MIME", async () => {
  const file = new File([new Uint8Array([255, 216, 255, 1])], "sample", { type: "text/plain" });
  const files = await prepareImages([], [file]);
  expect(files[0].type).toBe("image/jpeg");
  expect(await files[0].arrayBuffer()).toEqual(await file.arrayBuffer());
  expect(imageFormat(new TextEncoder().encode("RIFF1234WEBP"))).toBe("image/webp");
  expect(imageFormat(new TextEncoder().encode("1234ftypheic"))).toBe("image/heic");
});
test("Последовательное добавление и сохранение вложений при ошибке", async () => {
  const png = new File([new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10])], "a.png");
  const files = await prepareImages(await prepareImages([], [png]), [png]);
  expect(files.length).toBe(2);
  await expect(prepareImages(files, [new File(["bad"], "b.png")])).rejects.toThrow("JPG");
  await expect(prepareImages(files, [png, png, png])).rejects.toThrow("четырёх");
  expect(files.length).toBe(2);
});
