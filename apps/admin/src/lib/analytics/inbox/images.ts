import { INBOX_MAX_IMAGES, INBOX_MAX_IMAGE_BYTES } from "./rules";

export function imageFormat(b: Uint8Array) {
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => b[i] === v)) return "image/png";
  if (b[0] === 255 && b[1] === 216 && b[2] === 255) return "image/jpeg";
  const tag = String.fromCharCode(...b.slice(0, 12));
  if (tag.slice(0, 4) === "RIFF" && tag.slice(8) === "WEBP") return "image/webp";
  if (/^ftyp(heic|heix|hevc|hevx|mif1|msf1)/.test(tag.slice(4))) return "image/heic";
  throw new Error("Выберите JPG, PNG, WebP или HEIC.");
}

async function compress(file: File, max: number) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => {
      throw new Error("Браузер не открыл фото. Попробуйте JPG или PNG.");
    });
    const canvas = document.createElement("canvas");
    for (const [side, q] of [
      [2048, 0.88],
      [1600, 0.78],
      [1200, 0.68],
      [800, 0.6],
    ]) {
      const ratio = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
      canvas.width = Math.max(1, Math.round(img.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * ratio));
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", q),
      );
      if (blob && blob.size <= max) return new File([blob], "photo.jpg", { type: "image/jpeg" });
    }
    throw new Error("Не удалось уменьшить фото до общего лимита 8 МБ.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function prepareImages(current: File[], added: File[]) {
  const result = [...current];
  if (current.length + added.length > INBOX_MAX_IMAGES)
    throw new Error("Можно прикрепить до четырёх фото.");
  let left = INBOX_MAX_IMAGE_BYTES - current.reduce((s, f) => s + f.size, 0);
  for (const [i, file] of added.entries()) {
    if (file.size > 32 * 1024 * 1024) throw new Error("Исходное фото должно быть не больше 32 МБ.");
    const type = imageFormat(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
    const input = file.type === type ? file : new File([file], file.name, { type });
    const budget = Math.floor(left / (added.length - i));
    const out =
      (type === "image/png" || type === "image/jpeg") && input.size <= budget
        ? input
        : await compress(input, budget);
    result.push(out);
    left -= out.size;
  }
  return result;
}
