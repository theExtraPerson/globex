"use client";

import { useRef, useState } from "react";
import { Camera, CheckCircle2, FileText, ImagePlus, RefreshCw, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { cn, uid } from "@globex/shared";
import type { ShipmentDocument } from "@globex/contracts";
import { ProgressBar } from "./feedback";

interface UploadEntry {
  id: string;
  name: string;
  kind: ShipmentDocument["kind"];
  sizeKb: number;
  progress: number;
  status: "uploading" | "done" | "error";
  preview?: string;
}

/** Compress images in-browser before "upload"; direct-to-storage resume/retry in live mode. */
async function compressImage(file: File): Promise<{ dataUrl?: string; sizeKb: number }> {
  const sizeKb = Math.round(file.size / 1024);
  if (!file.type.startsWith("image/")) return { sizeKb };
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.72);
    bitmap.close();
    return { dataUrl, sizeKb: Math.round((dataUrl.length * 0.75) / 1024) };
  } catch {
    return { sizeKb };
  }
}

export function FileUploader({
  kind,
  label,
  hint,
  accept,
  capture,
  onUploaded,
  maxFiles = 8,
}: {
  kind: ShipmentDocument["kind"];
  label: string;
  hint: string;
  accept: string;
  capture?: boolean;
  onUploaded: (doc: ShipmentDocument) => void;
  maxFiles?: number;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [entries, setEntries] = useState<UploadEntry[]>([]);
  const [dragOver, setDragOver] = useState(false);

  const update = (id: string, patch: Partial<UploadEntry>) =>
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));

  const startUpload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error(`${file.name} is larger than 5 MB.`, { description: "Compress or choose a smaller file." });
      return;
    }
    const id = uid();
    const { dataUrl, sizeKb } = await compressImage(file);
    const entry: UploadEntry = { id, name: file.name, kind, sizeKb, progress: 0, status: "uploading", preview: dataUrl };
    setEntries((prev) => [...prev, entry]);

    // Simulated chunked upload with progress; fails ~never, retry path kept for flaky networks.
    let progress = 0;
    await new Promise<void>((resolve) => {
      const timer = window.setInterval(() => {
        progress = Math.min(100, progress + 18 + Math.random() * 20);
        update(id, { progress });
        if (progress >= 100) {
          window.clearInterval(timer);
          resolve();
        }
      }, 140);
    });
    update(id, { status: "done", progress: 100 });
    onUploaded({ id, name: file.name, kind, sizeKb, uploadedAt: new Date().toISOString() });
  };

  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    const room = maxFiles - entries.filter((e) => e.status !== "error").length;
    Array.from(files).slice(0, Math.max(0, room)).forEach(startUpload);
    if (files.length > room) toast.warning(`Only ${maxFiles} files allowed per step.`);
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-2 rounded-card border-2 border-dashed px-6 py-8 text-center transition-colors",
          dragOver ? "border-brand-500 bg-brand-50" : "border-steel-200 bg-white",
        )}
      >
        <UploadCloud className="size-9 text-sea-500" aria-hidden />
        <p className="text-sm font-extrabold text-navy-900">{label}</p>
        <p className="text-xs text-steel-500">{hint}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-2">
          {capture && (
            <button
              type="button"
              onClick={() => cameraRef.current?.click()}
              className="brand-gradient inline-flex h-10 items-center gap-2 rounded-input px-4 text-sm font-bold text-white shadow-1 hover:brightness-105"
            >
              <Camera className="size-4" aria-hidden /> Take a photo
            </button>
          )}
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-input border-2 border-navy-900 px-4 text-sm font-bold text-navy-900 hover:bg-sea-100"
          >
            <ImagePlus className="size-4" aria-hidden /> Choose files
          </button>
        </div>
        <input ref={inputRef} type="file" accept={accept} multiple className="hidden" aria-label={label} onChange={(e) => handleFiles(e.target.files)} />
        {capture && (
          <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" aria-label="Take a photo" onChange={(e) => handleFiles(e.target.files)} />
        )}
      </div>

      {entries.length > 0 && (
        <ul className="space-y-2">
          {entries.map((e) => (
            <li key={e.id} className="flex items-center gap-3 rounded-input border border-steel-100 bg-white p-2.5">
              {e.preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={e.preview} alt="" className="size-11 rounded-lg object-cover" />
              ) : (
                <span className="flex size-11 items-center justify-center rounded-lg bg-sea-100 text-sea-500">
                  <FileText className="size-5" aria-hidden />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-navy-900">{e.name}</p>
                {e.status === "uploading" ? (
                  <div className="mt-1 flex items-center gap-2">
                    <ProgressBar value={e.progress} label={`Uploading ${e.name}`} />
                    <span className="tnum text-xs text-steel-500">{Math.round(e.progress)}%</span>
                  </div>
                ) : (
                  <p className="text-xs text-steel-500">
                    {e.sizeKb} KB · {e.status === "done" ? "Uploaded" : "Upload failed"}
                  </p>
                )}
              </div>
              {e.status === "done" && <CheckCircle2 className="size-5 shrink-0 text-success-600" aria-hidden />}
              {e.status === "error" && (
                <button type="button" aria-label={`Retry ${e.name}`} className="rounded p-1.5 text-brand-600 hover:bg-brand-100">
                  <RefreshCw className="size-4" aria-hidden />
                </button>
              )}
              <button
                type="button"
                aria-label={`Remove ${e.name}`}
                onClick={() => setEntries((prev) => prev.filter((x) => x.id !== e.id))}
                className="rounded p-1.5 text-steel-400 hover:bg-danger-100 hover:text-danger-600"
              >
                <Trash2 className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}