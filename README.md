<div align="center">

# ⚡ TINYURL PLATFORM

**Next-Gen URL Engine & QR Studio**

[![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)
[![Python](https://img.shields.io/badge/Python_3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)

*Ultra-fast • Minimalist • Interactive Physics • Serverless Ready*

</div>

---

### ✨ Features

| Feature | Details |
| :--- | :--- |
| ⚡ **URL Shortener** | Instant 6-character collision-free link generation |
| 🔍 **Link Expander** | Reveal destination URLs safely before navigating |
| 📷 **Modal QR Scanner** | Smooth centered live camera scanner |
| 🎨 **QR Studio** | Dynamic multi-format generator (PNG / SVG / JPEG) |
| 🌌 **Particle Physics** | Interactive 135-particle repel canvas background |

---

### 🛠️ Quickstart

```bash
# 1. Install dependencies
pip install -r requirements.txt

# 2. Environment configuration
echo "MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/tinyurl" > .env

# 3. Launch server
uvicorn app.main:app --port 8000
```

---

### 📂 Structure

```
TinyUrl/
├── api/index.py        # Vercel Serverless Gateway
├── app/                # FastAPI Core Application
│   ├── routes/         # API & Page Handlers
│   ├── services/       # URL Engine & Normalizer
│   └── database.py     # MongoDB Connection Pool
├── static/             # CSS Design System & JS Modules
└── templates/          # Responsive Dark Views
```

---

<div align="center">

Created by **Asim Husain**

</div>
