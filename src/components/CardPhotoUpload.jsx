import { useRef, useState } from "react";

const MAX_PHOTO_BYTES = 350_000;

async function preparePhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    try {
      await image.decode();
    } catch {
      throw new Error("Could not open this photo. Try a JPEG or PNG.");
    }

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d", { alpha: false });
    const longestSide = Math.max(image.naturalWidth, image.naturalHeight);
    const startingSize = Math.min(1600, longestSide);

    // Lower quality first, then reduce dimensions and try again.
    for (let size = startingSize; size >= 1; size = Math.floor(size * 0.75)) {
      const scale = size / longestSide;
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      context.fillStyle = "#fff";
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.85, 0.75, 0.65]) {
        const photo = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
        if (!photo || photo.type !== "image/jpeg") {
          throw new Error("Could not prepare this photo.");
        }
        if (photo.size <= MAX_PHOTO_BYTES) return photo;
      }
    }

    throw new Error("Could not reduce this photo to the upload size limit.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export default function CardPhotoUpload({ description, onUpload }) {
  const uploadInput = useRef(null);
  const cameraInput = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handlePhoto(event) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file || uploading) return;

    setError("");
    setUploading(true);
    try {
      await onUpload(await preparePhoto(file));
    } catch (error) {
      setError(error.message);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="card-photo-upload" aria-busy={uploading}>
      <input ref={uploadInput} type="file" accept="image/*" hidden onChange={handlePhoto} />
      <input ref={cameraInput} type="file" accept="image/*" capture="environment" hidden onChange={handlePhoto} />
      <button type="button" disabled={uploading} onClick={() => uploadInput.current.click()}
        aria-label={`Upload photo for ${description}`}>
        Upload photo
      </button>
      <button type="button" disabled={uploading} onClick={() => cameraInput.current.click()}
        aria-label={`Take photo for ${description}`}>
        Take photo
      </button>
      {uploading && <span role="status">Saving photo…</span>}
      {error && <span role="alert">{error}</span>}
    </div>
  );
}
