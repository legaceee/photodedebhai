export type SelectedPhoto = {
  uploadId: string;
  file: File;
};

type UploadResponse = {
  images: { uploadId: string }[];
  errors: { uploadId: string; message: string }[];
};

const MAX_FILES_PER_REQUEST = 5;
const MAX_BYTES_PER_REQUEST = 12 * 1024 * 1024;
const CONCURRENT_REQUESTS = 2;

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export async function uploadPhotoBatches(
  photos: SelectedPhoto[],
  send: (body: FormData) => Promise<UploadResponse>,
  onProgress: (accepted: number) => void,
) {
  const batches: SelectedPhoto[][] = [];
  let batch: SelectedPhoto[] = [];
  let bytes = 0;

  for (const photo of photos) {
    if (
      batch.length >= MAX_FILES_PER_REQUEST ||
      bytes + photo.file.size > MAX_BYTES_PER_REQUEST
    ) {
      batches.push(batch);
      batch = [];
      bytes = 0;
    }

    batch.push(photo);
    bytes += photo.file.size;
  }
  if (batch.length) batches.push(batch);

  const uploaded: string[] = [];
  const failed: { uploadId: string; message: string }[] = [];
  let nextBatch = 0;

  await Promise.all(
    Array.from(
      { length: Math.min(CONCURRENT_REQUESTS, batches.length) },
      async () => {
        let files: SelectedPhoto[] | undefined;
        while ((files = batches[nextBatch++])) {
          const body = new FormData();
          body.set(
            "uploadIds",
            JSON.stringify(files.map(({ uploadId }) => uploadId)),
          );
          for (const { file } of files) body.append("image", file);

          try {
            const result = await send(body);
            const accepted = new Set(
              result.images.map(({ uploadId }) => uploadId),
            );
            const errors = new Map(
              result.errors.map(({ uploadId, message }) => [uploadId, message]),
            );

            for (const { uploadId } of files) {
              if (accepted.has(uploadId)) uploaded.push(uploadId);
              else
                failed.push({
                  uploadId,
                  message:
                    errors.get(uploadId) || "Upload could not be confirmed.",
                });
            }
            onProgress(uploaded.length);
          } catch (error) {
            const message =
              error instanceof Error
                ? error.message
                : "Upload could not be confirmed.";
            for (const { uploadId } of files)
              failed.push({ uploadId, message });
          }
        }
      },
    ),
  );

  return { uploaded, failed };
}
