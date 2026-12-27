/**
 * Antigravity Unshorten Logic
 */

let qrScanner = null;
let isScanning = false;
let currentOriginalUrl = "";

async function unshortenLink() {
  const input = document.getElementById("urlInput");
  const btn = document.getElementById("unshortenBtn");
  const card = document.getElementById("resultCard");
  const linkElem = document.getElementById("resultLink");

  const shortUrl = input.value.trim();
  if (!shortUrl) {
    setAddressInvalid(input, true);
    return;
  }
  setAddressInvalid(input, false);

  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");

  try {
    const res = await fetch("/api/unshorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ shortUrl }),
    });

    if (res.status === 400) {
      if (input.value.trim() === shortUrl) setAddressInvalid(input, true);
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || "Unable to unshorten URL");
    }

    currentOriginalUrl = data.originalUrl;
    linkElem.textContent = data.originalUrl;
    linkElem.href = data.originalUrl;
    card.classList.add("show");
    showToast("Original URL expanded!");
  } catch (err) {
    console.error("Unshorten error:", err);
    showToast(err.message || "Link not found", "error");
  } finally {
    btn.disabled = false;
    btn.removeAttribute("aria-busy");
  }
}

function copyOriginalLink() {
  if (!currentOriginalUrl) return;
  navigator.clipboard.writeText(currentOriginalUrl)
    .then(() => showToast("Copied original URL!"))
    .catch(() => showToast("Failed to copy", "error"));
}

async function openQRScanner() {
  const modal = document.getElementById("qrScannerModal");
  if (modal) modal.classList.add("show");

  if (!window.Html5Qrcode) {
    showToast("QR scanner library loading...", "error");
    return;
  }

  if (!qrScanner) {
    qrScanner = new Html5Qrcode("scannerReader");
  }

  if (isScanning) return;

  try {
    isScanning = true;
    await qrScanner.start(
      { facingMode: "environment" },
      { fps: 15, qrbox: { width: 220, height: 220 } },
      (decodedText) => {
        const input = document.getElementById("urlInput");
        if (input) {
          input.value = decodedText;
          setAddressInvalid(input, false);
        }
        closeQRScanner();
        showToast("QR Code scanned!");
      },
      () => {}
    );
  } catch (err) {
    console.error("Camera access error:", err);
    isScanning = false;
    showToast("Camera access permission required", "error");
  }
}

async function closeQRScanner() {
  const modal = document.getElementById("qrScannerModal");
  if (modal) modal.classList.remove("show");

  if (qrScanner && isScanning) {
    try {
      await qrScanner.stop();
    } catch (err) {
      console.warn("Camera stop warning:", err);
    } finally {
      isScanning = false;
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const input = document.getElementById("urlInput");
  if (input) {
    input.addEventListener("input", () => setAddressInvalid(input, false));
    input.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        unshortenLink();
      }
    });
  }

  const modal = document.getElementById("qrScannerModal");
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeQRScanner();
    });
  }
});
