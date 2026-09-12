/**
 * Antigravity QR Studio Logic
 */

let currentQRText = "https://example.com";
let debounceTimer = null;

function updateQRPreview() {
  const input = document.getElementById("qrInput");
  const format = document.getElementById("qrFormat");
  const size = document.getElementById("qrSize");
  const img = document.getElementById("qrImagePreview");

  if (!input || !format || !size || !img) return;

  const val = input.value.trim() || "https://example.com";
  currentQRText = val;
  const fmt = format.value || "png";
  const sz = size.value || "512x512";

  const encoded = encodeURIComponent(val);
  const newSrc = `https://api.qrserver.com/v1/create-qr-code/?data=${encoded}&size=${sz}&format=${fmt}`;
  if (img.src !== newSrc) {
    img.src = newSrc;
  }
}

function debouncedUpdateQRPreview() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(updateQRPreview, 250);
}

async function downloadQR() {
  const format = document.getElementById("qrFormat")?.value || "png";
  const img = document.getElementById("qrImagePreview");
  if (!img) return;

  try {
    const res = await fetch(img.src);
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `qr-code.${format}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  } catch (err) {
    console.error("QR download error:", err);
  }
}

async function shareQR() {
  const format = document.getElementById("qrFormat")?.value || "png";
  const img = document.getElementById("qrImagePreview");
  if (!img) return;

  try {
    const res = await fetch(img.src);
    const blob = await res.blob();
    const file = new File([blob], `qr-code.${format}`, { type: blob.type });

    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({
        files: [file],
        title: "QR Code",
        text: "Scan this QR Code"
      });
    } else {
      await navigator.clipboard.writeText(currentQRText);
    }
  } catch (err) {
    console.error("Share error:", err);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("qrInput");
  const format = document.getElementById("qrFormat");
  const size = document.getElementById("qrSize");

  if (input) input.addEventListener("input", debouncedUpdateQRPreview);
  if (format) format.addEventListener("change", updateQRPreview);
  if (size) size.addEventListener("change", updateQRPreview);

  updateQRPreview();
});
