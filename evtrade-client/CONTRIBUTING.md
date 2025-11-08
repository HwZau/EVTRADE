# 🤝 Hướng Dẫn Đóng Góp

<div align="center">

[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-%23FE5196?logo=conventionalcommits&logoColor=white)](https://conventionalcommits.org)
[![Contributor Covenant](https://img.shields.io/badge/Contributor%20Covenant-2.1-4baaaa.svg)](CODE_OF_CONDUCT.md)

</div>

Cảm ơn bạn đã quan tâm đến việc đóng góp cho dự án. Tài liệu này sẽ hướng dẫn bạn các bước cần thiết để bắt đầu phát triển.

## 🚀 Bắt Đầu Nhanh

### 1️⃣ Cài Đặt Môi Trường
```powershell
# Clone dự án
git clone <repo-url>
cd SWD392_FE

# Cài đặt dependencies
npm install
```

### 2️⃣ Chạy Mock Server (Khuyến nghị)
```powershell
npm run mock:server
```

### 3️⃣ Chạy Dev Server
```powershell
npm run dev
```

🌐 Dev server chạy tại http://localhost:5173  
🔌 Mock API chạy tại http://localhost:4000

## 🌿 Quy Trình Làm Việc

### Phân Nhánh
- Tạo nhánh từ `main`: `feature/ten-tinh-nang`
- Ưu tiên PR nhỏ gọn (một tính năng/UI mỗi PR)
- Commit message rõ ràng, có ID ticket tham chiếu

### Định Dạng Code
```powershell
# Chạy formatter trước khi commit
npm run format

# Kiểm tra lỗi
npm run lint

# Tự động sửa lỗi
npm run lint:fix
```

> 💡 Dự án sử dụng ESLint + Prettier để đảm bảo code style thống nhất

## 🧪 Testing

### Mock API
- File `mock/db.json` chứa dữ liệu mẫu
- Thêm endpoint mới: cập nhật file và restart server
- Sử dụng cho tích hợp frontend

## ✅ Checklist Pull Request

- [ ] Đã format code
- [ ] Build không lỗi (`npm run build`)
- [ ] Đã test manual các luồng thay đổi
- [ ] Cập nhật tài liệu nếu cần thiết


- 📝 Xem thêm tài liệu trong `docs/`


