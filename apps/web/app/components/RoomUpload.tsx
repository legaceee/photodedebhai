"use client";

import { useCallback, type ChangeEvent, type DragEvent } from "react";

type RoomUploadProps = {
  roomCode: string;
  files: File[];
  previews: string[];
  uploading: boolean;
  uploadError: string | null;
  onFilesSelected: (files: FileList | null) => void;
  onRemove: (index: number) => void;
  onUpload: () => void;
};

export const RoomUpload = ({
  roomCode,
  files,
  previews,
  uploading,
  uploadError,
  onFilesSelected,
  onRemove,
  onUpload,
}: RoomUploadProps) => {
  const handleDrop = useCallback(
    (event: DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      onFilesSelected(event.dataTransfer.files);
    },
    [onFilesSelected],
  );

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    onFilesSelected(event.target.files);
    event.currentTarget.value = "";
  };

  return (
    <section className="fade-up rounded-[28px] border border-black/5 bg-(--app-surface) p-6 shadow-[0_24px_70px_-45px_rgba(15,23,42,0.7)]">
      <div className="flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-(--app-ink)">
              Upload event photos
            </h2>
            <p className="mt-1 text-sm text-(--app-muted)">
              Drop full-resolution photos here. We will scan faces and notify
              guests when matches are ready.
            </p>
          </div>
          <div className="rounded-full bg-black/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-(--app-muted)">
            Room {roomCode}
          </div>
        </div>

        <div
          className="group relative flex min-h-45 flex-col items-center justify-center gap-3 rounded-[22px] border border-dashed border-black/15 bg-white/70 px-6 py-10 text-center transition hover:border-black/30"
          onDragOver={(event) => event.preventDefault()}
          onDrop={handleDrop}
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(255,106,61,0.1)] text-(--app-accent)">
            <span className="text-2xl font-semibold">+</span>
          </div>
          <p className="max-w-md text-sm text-(--app-muted)">
            Drag and drop images, or browse to upload in one batch. High
            resolution JPEG, PNG, or HEIC formats work best.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <label
              htmlFor="photo-upload"
              className="inline-flex cursor-pointer items-center rounded-full bg-(--app-accent) px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5"
            >
              Select photos
            </label>
            <input
              id="photo-upload"
              type="file"
              className="hidden"
              multiple
              accept="image/*"
              onChange={handleInputChange}
            />
            <button
              type="button"
              className="rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-(--app-ink) transition hover:-translate-y-0.5 hover:shadow-md"
            >
              Import from drive
            </button>
          </div>
        </div>

        {files.length > 0 && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-(--app-muted)">
                {files.length} photo{files.length === 1 ? "" : "s"} queued
              </p>
              {uploadError && (
                <span className="text-sm text-red-600">{uploadError}</span>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {previews.map((url, index) => (
                <div
                  key={`${url}-${index}`}
                  className="group relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-sm"
                >
                  <img
                    src={url}
                    alt=""
                    className="h-44 w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <button
                    onClick={() => onRemove(index)}
                    className="absolute right-3 top-3 rounded-full bg-black/70 px-2 py-1 text-xs text-white opacity-0 transition group-hover:opacity-100"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

            <button
              disabled={uploading}
              onClick={onUpload}
              className="inline-flex w-full items-center justify-center rounded-full bg-(--app-accent-2) px-5 py-3 text-sm font-semibold text-white shadow-lg transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? "Uploading..." : "Upload photos"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
