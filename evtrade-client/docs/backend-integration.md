# Kết nối Frontend với Backend (.NET)

Frontend đã được cấu hình để gọi API backend mặc định tại:

- http://localhost:5154/api

Bạn có thể thay đổi địa chỉ này bằng biến môi trường trong file `.env` (thư mục `evtrade-client`):

```
VITE_API_BASE=http://localhost:5154/api
```

## Authentication

Backend sử dụng JWT Bearer token authentication:

1. Frontend lưu token (không có prefix) trong `localStorage.auth_token`
2. API requests tự động thêm header `Authorization: Bearer <token>`
3. Protected routes trong frontend sử dụng `<ProtectedRoute>` để redirect về `/login` nếu chưa auth

Các endpoints auth:
- POST /api/auth/login — đăng nhập, trả về { token }
- POST /api/auth/register — đăng ký
- GET /api/auth/me — lấy thông tin user hiện tại (protected)

## Chạy Backend & Frontend (Local)

1. Start backend (từ thư mục gốc):

```powershell
Set-Location -LiteralPath "D:\swd\EVTRADE\EVTrade.API"
dotnet run
```

2. Start frontend (từ `evtrade-client`):

```powershell
Set-Location -LiteralPath "D:\swd\EVTRADE\evtrade-client"
npm install
npm run dev
```

## API Endpoints

Protected endpoints yêu cầu JWT token trong header `Authorization: Bearer <token>`.

Listings:
- GET /api/listings — lấy danh sách (trả về { items, total, page, pageSize })
- GET /api/listings/:id — lấy chi tiết
- POST /api/listings — tạo listing (protected)
- POST /api/transaction — tạo giao dịch (protected)

Notifications (tất cả đều protected):
- GET /api/notifications — trả về danh sách thông báo của user đã auth
  - Response: `[{ id: number, recipient_id: number, notification_type: string, message: string, is_read: boolean, created_at: string }]`
- PUT /api/notifications/{id}/read — đánh dấu 1 thông báo đã đọc
- PUT /api/notifications/readall — đánh dấu tất cả thông báo đã đọc

Favorites (tất cả đều protected):
- GET /api/favorites — trả về danh sách favorites của user đã auth
  - Response: `[{ favorite_id: number, user_id: number, listing_id: number, created_at: string }]`
- POST /api/favorites — thêm listing vào favorites
  - Request body: `{ listingId: number }`
- DELETE /api/favorites/{listingId} — xóa khỏi favorites

## Database Migrations

Database schema được quản lý bằng EF Core migrations. Hiện tại có 2 migrations:
- `20251107103937_InitialCreate` - baseline migration (schema hiện tại)
- `20251107105849_AddAnyMissingTables` - migration rỗng (xác nhận schema đã đầy đủ)

Để xem migrations đã apply:
```powershell
dotnet ef migrations list
```

Để tạo migration mới (nếu có thay đổi model):
```powershell
dotnet ef migrations add <TenMigration>
dotnet ef database update
```

## Schema Details

**Favorites**
- Bảng: `FavoriteListingGiaunhSE150014`
- Unique constraint trên (user_id, listing_id) - mỗi user chỉ favorite một listing một lần
- Foreign keys tới User và Product (listing)

**Notifications**
- Bảng: `NotificationGiaunhSE150014`
- Foreign key tới User (recipient_id)
- Auto-created timestamps (created_at)
- Support đánh dấu read/unread (is_read column)

## Lưu ý triển khai

1. Auth flow:
   - Frontend lưu raw token (không có "Bearer ")
   - API requests tự động thêm "Bearer " vào header
   - Protected routes redirect về login nếu không có token

2. Error handling:
   - 401 Unauthorized: token không hợp lệ/hết hạn → redirect về login
   - 403 Forbidden: không đủ quyền
   - 404 Not Found: resource không tồn tại
   - 400 Bad Request: dữ liệu không hợp lệ

3. CORS:
   - Backend cho phép frontend origin trong development
   - Credentials được allow (cho phép gửi token)