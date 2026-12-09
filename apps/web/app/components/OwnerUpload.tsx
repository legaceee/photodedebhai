"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { toast } from "sonner";
import Pagination from "./Pagination";
import { apiUrl } from "../lib/backend";
import {
  MAX_PHOTO_BYTES,
  PHOTO_TYPES,
  uploadPhotoBatches,
  type SelectedPhoto,
} from "../lib/uploadPhotos";

type PreviewPhoto = SelectedPhoto & { preview: string };

export const OwnerUpload = ({ roomCode }: { roomCode: string }) => {
  const [photos, setPhotos] = useState<PreviewPhoto[]>([]);
  const [uploading, setUploading] = useState(false);
  const [accepted, setAccepted] = useState(0);
  const [dragActive, setDragActive] = useState(false);
  const [page, setPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const urls = useRef(new Set<string>());
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const previews = urls.current;
    return () => {
      previews.forEach((url) => URL.revokeObjectURL(url));
      previews.clear();
    };
  }, []);

  function addFiles(files: FileList | null) {
    if (!files || uploading) return;
    const added = Array.from(files).flatMap((file) => {
      if (!PHOTO_TYPES.includes(file.type) || file.size > MAX_PHOTO_BYTES)
        return [];
      const preview = URL.createObjectURL(file);
      urls.current.add(preview);
      return [{ uploadId: crypto.randomUUID(), file, preview }];
    });
    if (added.length !== files.length)
      toast.error("Choose JPEG, PNG, or WebP photos up to 5 MB each.");
    setPhotos((current) => [...current, ...added]);
  }

  function removePhotos(removed: Set<string>) {
    for (const photo of photos) {
      if (removed.has(photo.uploadId)) {
        URL.revokeObjectURL(photo.preview);
        urls.current.delete(photo.preview);
      }
    }
    setPhotos((current) =>
      current.filter(({ uploadId }) => !removed.has(uploadId)),
    );
    setPage(1);
  }

  async function upload() {
    if (uploading || photos.length === 0) return;
    setUploading(true);
    setAccepted(0);
    try {
      const { uploaded, failed } = await uploadPhotoBatches(
        photos,
        async (body) => {
          const response = await fetch(
            apiUrl(`/uploads/uploads/${encodeURIComponent(roomCode)}`),
            {
              method: "POST",
              body,
              credentials: "include",
            },
          );
          if (response.status === 503)
            throw new Error("Photo uploads are temporarily unavailable.");
          if (response.status >= 500)
            throw new Error("Upload could not be confirmed. Try again.");
          const data = await response.json();
          if (!response.ok)
            throw new Error(
              data.message || "Check the selected photos and try again.",
            );
          return data;
        },
        setAccepted,
      );
      removePhotos(new Set(uploaded));
      if (uploaded.length) {
        toast.success(
          `${uploaded.length} ${uploaded.length === 1 ? "photo" : "photos"} uploaded. Matching is processing.`,
        );
      }
      if (failed.length) {
        toast.error(
          `${failed.length} ${failed.length === 1 ? "photo needs" : "photos need"} attention. ${failed[0]?.message}`,
        );
      }
    } finally {
      setUploading(false);
    }
  }

  const pagePhotos = photos.slice(
    (page - 1) * itemsPerPage,
    page * itemsPerPage,
  );

  return (
    <section
      className="mx-auto max-w-4xl space-y-6"
      aria-labelledby="upload-title"
    >
      <div>
        <h2
          id="upload-title"
          className="font-editorial text-3xl tracking-tight"
        >
          Add event photos
        </h2>
        <p className="mt-1 text-sm text-muted">
          Guests can find their photos once matching finishes.
        </p>
      </div>
      <div
        className={`flex flex-col items-center gap-3 rounded-lg border border-dashed p-7 text-center transition-colors sm:p-10 ${dragActive ? "border-accent bg-subtle" : "border-line bg-surface"}`}
        onDragOver={(event) => {
          event.preventDefault();
          if (!uploading) setDragActive(true);
        }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragActive(false);
          addFiles(event.dataTransfer.files);
        }}
      >
        <ImagePlus className="size-6 text-accent" aria-hidden="true" />
        <button
          type="button"
          className="button-secondary"
          disabled={uploading}
          onClick={() => input.current?.click()}
        >
          Choose photos
        </button>
        <p className="text-xs text-muted">
          Or drop files here. JPEG, PNG or WebP, up to 5 MB each.
        </p>
        <input
          ref={input}
          type="file"
          multiple
          accept={PHOTO_TYPES.join(",")}
          disabled={uploading}
          className="hidden"
          onChange={(event) => {
            addFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </div>

      {photos.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="font-semibold">{photos.length} selected</h3>
            <button
              type="button"
              className="text-sm text-muted underline underline-offset-4 disabled:opacity-50"
              disabled={uploading}
              onClick={() =>
                removePhotos(new Set(photos.map(({ uploadId }) => uploadId)))
              }
            >
              Clear selection
            </button>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {pagePhotos.map(({ uploadId, file, preview }) => (
              <div
                key={uploadId}
                className="relative aspect-square overflow-hidden rounded-md border border-line bg-subtle"
              >
                <img
                  src={preview}
                  alt={file.name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                {!uploading && (
                  <button
                    type="button"
                    onClick={() => removePhotos(new Set([uploadId]))}
                    className="absolute right-1.5 top-1.5 rounded-md bg-black/70 p-1.5 text-white hover:bg-black"
                    aria-label={`Remove ${file.name}`}
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <Pagination
            currentPage={page}
            totalItems={photos.length}
            itemsPerPage={itemsPerPage}
            onPageChange={setPage}
            onItemsPerPageChange={setItemsPerPage}
          />
          {uploading ? (
            <div className="space-y-2 text-sm text-muted" role="status">
              <p>
                {accepted} of {photos.length} photos uploaded
              </p>
              <progress
                className="block h-2 w-full accent-accent"
                max={photos.length}
                value={accepted}
                aria-label="Photos uploaded"
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={upload}
              className="button-primary w-full"
            >
              Upload {photos.length} {photos.length === 1 ? "photo" : "photos"}
            </button>
          )}
        </div>
      )}
    </section>
  );
};
