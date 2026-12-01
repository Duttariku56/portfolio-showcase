import { supabase } from "@/integrations/supabase/client";

const MAX_IMAGE_DIMENSION = 2400;
const JPEG_QUALITY = 0.88;
const OPTIMIZE_THRESHOLD_BYTES = 400_000;

export interface UploadProgress {
  completed: number;
  total: number;
  currentFile?: string;
}

/** Resize and compress large raster images before upload. */
export async function optimizeImageFile(file: File): Promise<File> {
  if (!file.type.startsWith("image/") || file.type === "image/gif" || file.type === "image/svg+xml") {
    return file;
  }
  if (file.size < OPTIMIZE_THRESHOLD_BYTES) return file;

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    return file;
  }

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, outputType, JPEG_QUALITY),
  );
  if (!blob || blob.size >= file.size) return file;

  const ext = outputType === "image/png" ? "png" : "jpg";
  return new File([blob], file.name.replace(/\.[^.]+$/, `.${ext}`), { type: outputType });
}

/** Upload a File to storage; returns the public URL. */
export async function uploadToBucket(bucket: string, file: File): Promise<string> {
  const optimized = await optimizeImageFile(file);
  const ext = optimized.name.split(".").pop() ?? "bin";
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from(bucket).upload(path, optimized, {
    cacheControl: "31536000",
    upsert: false,
    contentType: optimized.type,
  });
  if (error) throw error;
  const { data } = supabase.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}

/** Upload multiple files in parallel; returns URLs in the same order. */
export async function uploadManyToBucket(
  bucket: string,
  files: File[],
  onProgress?: (progress: UploadProgress) => void,
): Promise<string[]> {
  const urls: string[] = new Array(files.length);
  let completed = 0;

  await Promise.all(
    files.map(async (file, index) => {
      onProgress?.({ completed, total: files.length, currentFile: file.name });
      urls[index] = await uploadToBucket(bucket, file);
      completed += 1;
      onProgress?.({ completed, total: files.length, currentFile: file.name });
    }),
  );

  return urls;
}
