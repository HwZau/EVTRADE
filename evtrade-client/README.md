```markdown
# 🚀 SWD392 - Frontend Marketplace

<div align="center">

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)

</div>

## 📝 Giới Thiệu

Đây là dự án frontend cho hệ thống marketplace mua bán xe điện và phụ kiện, được xây dựng với React, TypeScript, Vite và TailwindCSS. Project này được thiết kế theo cấu trúc module, dễ dàng mở rộng và bảo trì.

## 🛠️ Khởi Động Nhanh

Để bắt đầu phát triển, chạy các lệnh sau trong PowerShell:

```powershell
# Cài đặt dependencies
npm install

# Chạy môi trường dev
npm run dev
```

## 📱 Các Trang Có Sẵn

- 🏠 **Trang Chủ** - Giới thiệu và điều hướng
- 📋 **Danh Sách** - Xem các sản phẩm đang bán
- 🔍 **Chi Tiết Sản Phẩm** - Thông tin chi tiết sản phẩm
- ✏️ **Đăng Bài** - Form đăng bán (layout)
- 👨‍💼 **Quản Trị** - Dashboard và kiểm duyệt (layout)

## 🔌 Mock API

Dự án sử dụng json-server để giả lập API trong quá trình phát triển frontend (trước khi có API .NET):

```powershell
# Chạy mock server
npm run mock:server
```

Sau khi chạy, API có thể truy cập tại http://localhost:4000:
- 📦 `/listings` - Danh sách sản phẩm
- 👥 `/users` - Thông tin người dùng
- 💰 `/transactions` - Giao dịch

## 📝 Ghi Chú

- Project sử dụng cấu trúc layout-first, tập trung vào UI/UX
- Logic nghiệp vụ (xác thực, thanh toán, upload) sẽ được implement sau
- Mock API đã được chuẩn bị sẵn cho việc tích hợp và testing

## 📚 Tài Liệu

- [Hướng Dẫn Đóng Góp](./CONTRIBUTING.md)
- [Thiết Lập Môi Trường](./docs/setup.md)
- [Quy Tắc Code](./docs/code-conventions.md)

## 🤝 Hỗ Trợ


 Check các tài liệu trong thư mục `docs/`

```
