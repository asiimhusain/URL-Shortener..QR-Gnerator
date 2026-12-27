/**
 * Antigravity Shorten Logic
 */

let qrScanner = null;
let isScanning = false;
let currentShortUrl = "";

async function shortenLink() {
  const input = document.getElementById("urlInput");
  const btn = document.getElementById("shortenBtn");
  const card = document.getElementById("resultCard");
  const linkElem = document.getElementById("resultLink");

  const originalUrl = input.value.trim();
  if (!originalUrl) {
    setAddressInvalid(input, true);
    return;
  }
  setAddressInvalid(input, false);

  btn.disabled = true;
  btn.setAttribute("aria-busy", "true");

  try {
    const res = await fetch("/api/shorten", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ originalUrl }),
    });

    if (res.status === 400) {
      if (input.value.trim() === originalUrl) setAddressInvalid(input, true);
      return;
    }

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data.detail || "Unable to shorten URL");
    }

    currentShortUrl = data.shortUrl;
    linkElem.textContent = data.shortUrl;
    linkElem.href = data.shortUrl;
    card.classList.add("show");

    renderLocalQR(data.shortUrl);
    showToast("Short URL generated successfully!");
  } catch (err) {
    console.error("Shorten error:", err);
    showToast(err.message || "Failed to shorten URL", "error");
  } finally {
    btn.disabled = false;
    btn.removeAttribute("aria-busy");
  }
}

function renderLocalQR(text) {
  const canvas = document.getElementById("qrCanvas");
  if (!canvas || !window.QRious) return;

  new QRious({
    element: canvas,
    value: text,
    size: 160,
    background: "#ffffff",
    foreground: "#000000"
  });
}

function copyShortLink() {
  if (!currentShortUrl) return;
  navigator.clipboard.writeText(currentShortUrl)
    .then(() => showToast("Copied to clipboard!"))
    .catch(() => showToast("Failed to copy", "error"));
}

function toggleQRExpand() {
  const sec = document.getElementById("qrExpandSec");
  if (sec) sec.classList.toggle("show");
}

function shareShortLink() {
  if (!currentShortUrl) return;
  if (navigator.share) {
    navigator.share({
      title: "Shortened Link",
      url: currentShortUrl
    }).catch(() => {});
  } else {
    copyShortLink();
  }
}

function downloadResultQR() {
  const canvas = document.getElementById("qrCanvas");
  if (!canvas) return;

  const a = document.createElement("a");
  a.download = "tnyurl-qr.png";
  a.href = canvas.toDataURL("image/png");
  a.click();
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
        shortenLink();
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
