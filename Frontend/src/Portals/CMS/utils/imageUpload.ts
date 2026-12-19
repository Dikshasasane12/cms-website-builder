// Images are stored as base64 data URLs directly inside the Zustand store,
// which persists the whole component tree to localStorage (typical quota
// ~5-10MB shared across the entire site). Base64 also inflates raw bytes
// by ~1.37x, so this caps the *source file* well under that budget —
// without it, a couple of full-size photos silently blow the quota and
// every subsequent persisted write fails.
const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024; // 1.5MB

export function handleImageUpload(
  e: React.ChangeEvent<HTMLInputElement>,
  onLoaded: (dataUrl: string) => void,
  onError?: (message: string) => void
) {
  const file = e.target.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    onError?.("Please choose an image file.");
    e.target.value = "";
    return;
  }

  if (file.size > MAX_IMAGE_BYTES) {
    onError?.(
      `That image is ${(file.size / 1024 / 1024).toFixed(
        1
      )}MB — please use one under ${MAX_IMAGE_BYTES / 1024 / 1024}MB (images are stored in your browser's local storage, which has limited space).`
    );
    e.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    if (typeof reader.result === "string") {
      onLoaded(reader.result);
    }
  };
  reader.onerror = () => {
    onError?.("Couldn't read that file — please try again.");
  };
  reader.readAsDataURL(file);
}