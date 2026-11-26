# Ngọc Hạp Trạch Cát — Hệ thống Tư vấn & Chấm điểm Ngày Tốt (83 Vụ Ngọc Hạp Thông Thư)

Ứng dụng tra cứu ngày tốt & lập kế hoạch hành sự cá nhân hóa theo **Ngọc Hạp Thông Thư** (83 vụ), kết hợp bộ tính **Lịch Âm Dương Thiên văn Việt Nam (UTC+7)**, **24 Tiết Khí**, **Nhị Thập Bát Tú**, **Thập Nhị Kiến Trừ**, **Thần Sát**, **Tam Tai – Kim Lâu – Hoang Ốc**, gợi ý **Mượn Tuổi** & **Tuổi Mở Hàng**, cùng **Kịch bản Hành sự Trong Ngày** (Giờ Hoàng Đạo ban ngày, Hướng Hỷ/Tài/Hạc Thần, Văn khấn, Checklist lễ vật, xuất `.ics`).

Hỗ trợ chạy theo **2 chế độ**:
- **Static 100% Client-Side trên GitHub Pages (`docs/`):** Không cần máy chủ Python; dữ liệu 83 vụ nạp từ `data/knowledge.json`, toàn bộ tính toán lịch & chấm điểm chạy trực tiếp bằng JavaScript trên trình duyệt (`localStorage` lưu hồ sơ gia đình & ngày đã lưu).
- **Fullstack Local (`backend/` + `frontend/`):** Chạy FastAPI + SQLite cục bộ qua `python run.py`.

---

## Đưa lên GitHub Pages (`https://<username>.github.io/<repo>/`)

1. Tạo một repository mới trên GitHub (ví dụ `xem-ngay-tot`) và đẩy code lên:

```powershell
git remote add origin https://github.com/<username>/<repo>.git
git push -u origin main
```

2. Mở **Settings → Pages** trên GitHub:
   - Chọn **Source: Deploy from a branch** → Branch **`main`**, Folder **`/docs`** → **Save** *(hoặc chọn **Source: GitHub Actions** để tự động deploy qua `.github/workflows/deploy-pages.yml`)*.
   - Sau 30–60 giây, website hoạt động trực tiếp tại `https://<username>.github.io/<repo>/`.

---

## Cấu trúc Dự án

```text
ngoc-hap-trach-cat/
├── docs/                     # Bản đóng gói 100% Static sẵn sàng cho GitHub Pages
├── frontend/                 # Mã nguồn giao diện + static_engine.js + data/knowledge.json
├── scripts/                  # build_github_pages.py xuất JSON & đóng gói docs/
├── backend/
│   ├── db/                   # SQLAlchemy models & seed 83 vụ Ngọc Hạp
│   ├── engine/               # Bộ máy thiên văn & logic Trạch Cát Python
│   └── api/                  # FastAPI REST API
├── tests/                    # Kiểm thử tự động pytest
└── run.py                    # Chạy fullstack cục bộ (http://127.0.0.1:8000)
```

## Phát triển & Kiểm thử cục bộ

```powershell
# Đóng gói lại bản Static docs/ sau khi chỉnh sửa dữ liệu hoặc frontend
python scripts/build_github_pages.py

# Chạy kiểm thử tự động
pytest -v

# Chạy máy chủ FastAPI cục bộ (http://127.0.0.1:8000)
python run.py
```
