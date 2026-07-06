import JSZip from "jszip";
import { toast } from "sonner";
import { apiUrl } from "./backend";

export interface DownloadableImage {
  id: string;
  imageUrl: string;
  originalName: string;
}

export async function downloadImagesAsZip(
  images: DownloadableImage[],
  zipName: string,
  onProgress?: (current: number, total: number) => void
) {
  const zip = new JSZip();
  const total = images.length;
  let current = 0;

  toast.info(`Starting download of ${total} photos...`, { id: "zip-download" });

  const fetchPromises = images.map(async (img) => {
    try {
      let response;
      try {
        response = await fetch(img.imageUrl);
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      } catch (corsErr) {
        console.warn(`Direct fetch failed for ${img.id}, trying backend proxy...`, corsErr);
        const storageKey = img.imageUrl.substring(img.imageUrl.lastIndexOf("/") + 1);
        const proxyUrl = apiUrl(`/uploads/file/${storageKey}`);
        response = await fetch(proxyUrl, { credentials: "include" });
        if (!response.ok) throw new Error(`Proxy error! status: ${response.status}`);
      }
      const blob = await response.blob();

      let fileName = img.originalName || `photo_${img.id}.jpg`;
      if (!fileName.toLowerCase().endsWith(".jpg") && !fileName.toLowerCase().endsWith(".jpeg") && !fileName.toLowerCase().endsWith(".png")) {
        fileName += ".jpg";
      }

      let finalName = fileName;
      let counter = 1;
      while (zip.file(finalName)) {
        const dotIndex = fileName.lastIndexOf(".");
        if (dotIndex !== -1) {
          finalName = `${fileName.slice(0, dotIndex)}_${counter}${fileName.slice(dotIndex)}`;
        } else {
          finalName = `${fileName}_${counter}`;
        }
        counter++;
      }

      zip.file(finalName, blob);
      current++;
      if (onProgress) {
        onProgress(current, total);
      }
      toast.info(`Downloading: ${current} of ${total} completed`, { id: "zip-download" });
    } catch (error) {
      console.error(`Failed to download image ${img.id}:`, error);
      toast.error(`Failed to download: ${img.originalName || img.id}`, { id: `err-${img.id}` });
    }
  });

  await Promise.all(fetchPromises);

  if (current === 0) {
    toast.error("No images could be downloaded.", { id: "zip-download" });
    return;
  }

  toast.loading("Generating ZIP file, please wait...", { id: "zip-download" });

  try {
    const content = await zip.generateAsync({ type: "blob" });
    const blobUrl = URL.createObjectURL(content);

    const link = document.createElement("a");
    link.href = blobUrl;
    link.download = `${zipName.replace(/[^a-z0-9]/gi, "_").toLowerCase()}_photos.zip`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(blobUrl);
    toast.success(`Successfully downloaded ${current} photos!`, { id: "zip-download" });
  } catch (err) {
    console.error("ZIP generation error:", err);
    toast.error("Failed to generate ZIP archive.", { id: "zip-download" });
  }
}
