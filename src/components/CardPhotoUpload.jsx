import { useRef, useState } from "react";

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

    const scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext("2d", { alpha: false });
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const photo = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!photo) throw new Error("Could not prepare this photo.");
    return photo;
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
