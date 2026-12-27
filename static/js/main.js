/**
 * TnyURL Platform Core Logic
 */

/* --- Theme Management (Dark Theme Default) --- */
function initTheme() {
  const savedTheme = localStorage.getItem('theme');
  const theme = savedTheme || 'dark';
  setTheme(theme);
}

function setTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('theme', theme);
  const sun = document.getElementById('themeIconSun');
  const moon = document.getElementById('themeIconMoon');
  if (sun && moon) {
    if (theme === 'dark') {
      sun.style.display = 'block';
      moon.style.display = 'none';
    } else {
      sun.style.display = 'none';
      moon.style.display = 'block';
    }
  }
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  setTheme(current === 'dark' ? 'light' : 'dark');
}

/* --- Mobile Navigation --- */
function toggleMobileNav() {
  const nav = document.querySelector('.ag-nav-links');
  if (nav) nav.classList.toggle('open');
}

/* --- Toast Notifications (Disabled per design specification) --- */
function setAddressInvalid(input, invalid) {
  document.getElementById("urlInputError").textContent = invalid ? "Invalid Address" : "";
  if (invalid) {
    input.setAttribute("aria-invalid", "true");
  } else {
    input.removeAttribute("aria-invalid");
  }
}

function showToast(message, type = 'info') {
  return;
}

/* --- High-Performance Particle Canvas Mesh with Cursor Repel --- */
function initSubtleCanvas() {
  const canvas = document.getElementById('nokey');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const scale = Number(getComputedStyle(document.body).getPropertyValue('--app-scale'));
  let w;
  let h;

  function resizeCanvas() {
    const bounds = canvas.getBoundingClientRect();
    w = canvas.width = Math.round(bounds.width);
    h = canvas.height = Math.round(bounds.height);
  }

  resizeCanvas();

  const count = 135; // 5x dense background particles
  const maxDist = 120 * scale;
  const maxDistSq = maxDist * maxDist;
  const mouseRadius = 130 * scale;
  const mouseRadiusSq = mouseRadius * mouseRadius;

  const mouse = { x: -1000, y: -1000 };

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
  });

  window.addEventListener('mouseleave', () => {
    mouse.x = -1000;
    mouse.y = -1000;
  });

  const pts = [];
  for (let i = 0; i < count; i++) {
    pts.push({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      baseVx: (Math.random() - 0.5) * 0.4,
      baseVy: (Math.random() - 0.5) * 0.4
    });
  }

  let isAnimating = true;

  function loop() {
    if (!isAnimating) return;

    ctx.clearRect(0, 0, w, h);
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const particleColor = isDark ? '180, 180, 185' : '100, 100, 110';
    const strokeColor = isDark ? '160, 160, 170' : '120, 120, 130';

    for (let i = 0; i < count; i++) {
      const p = pts[i];

      // Smooth Cursor Repel Physics
      const dxMouse = p.x - mouse.x;
      const dyMouse = p.y - mouse.y;
      const distMouseSq = dxMouse * dxMouse + dyMouse * dyMouse;

      if (distMouseSq < mouseRadiusSq && distMouseSq > 0) {
        const distMouse = Math.sqrt(distMouseSq);
        const force = (mouseRadius - distMouse) / mouseRadius;
        const pushX = (dxMouse / distMouse) * force * 3.5;
        const pushY = (dyMouse / distMouse) * force * 3.5;
        p.x += pushX;
        p.y += pushY;
      }

      p.x += p.vx;
      p.y += p.vy;

      // Gentle velocity recovery back to base direction
      p.vx += (p.baseVx - p.vx) * 0.05;
      p.vy += (p.baseVy - p.vy) * 0.05;

      // Screen boundary bounce
      if (p.x < 0) { p.x = 0; p.vx *= -1; p.baseVx *= -1; }
      if (p.x > w) { p.x = w; p.vx *= -1; p.baseVx *= -1; }
      if (p.y < 0) { p.y = 0; p.vy *= -1; p.baseVy *= -1; }
      if (p.y > h) { p.y = h; p.vy *= -1; p.baseVy *= -1; }

      ctx.fillStyle = `rgba(${particleColor}, 0.28)`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 1.35 * scale, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = 0; i < count; i++) {
      const pi = pts[i];
      for (let j = i + 1; j < count; j++) {
        const pj = pts[j];
        const dx = pi.x - pj.x;
        const dy = pi.y - pj.y;
        const distSq = dx * dx + dy * dy;

        if (distSq < maxDistSq) {
          const dist = Math.sqrt(distSq);
          ctx.strokeStyle = `rgba(${strokeColor}, ${(1 - dist / maxDist) * 0.055})`;
          ctx.lineWidth = 0.55 * scale;
          ctx.beginPath();
          ctx.moveTo(pi.x, pi.y);
          ctx.lineTo(pj.x, pj.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(loop);
  }

  loop();

  // Pause when tab is inactive
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      isAnimating = false;
    } else if (!isAnimating) {
      isAnimating = true;
      loop();
    }
  });

  // Debounced resize
  let resizeTimeout;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resizeCanvas, 150);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initSubtleCanvas();
});
