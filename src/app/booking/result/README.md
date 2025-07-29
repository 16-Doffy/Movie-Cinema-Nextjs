# Booking Result Page

Trang này xử lý cả kết quả thành công và thất bại của quá trình đặt vé.

## URL Parameters

### Success Case
```
/booking/result?status=success&orderId=123&total=50000
```

**Parameters:**
- `status=success` - Bắt buộc để hiển thị trang thành công
- `orderId` - ID của order (optional)
- `total` - Tổng tiền (optional)

### Failure Case
```
/booking/result?status=failure
```

**Parameters:**
- `status=failure` - Bắt buộc để hiển thị trang thất bại

## Redirects

Các trang cũ sẽ tự động redirect đến trang mới:

- `/booking/success` → `/booking/result?status=success`
- `/booking/failure` → `/booking/result?status=failure`

## Features

### Success Page
- Hiển thị thông tin vé chi tiết
- QR code để quét
- Nút tải vé
- Nút về trang chủ

### Failure Page
- Thông báo lỗi thanh toán
- Danh sách nguyên nhân có thể
- Nút thử lại thanh toán
- Nút quay lại xác nhận
- Thông tin hỗ trợ khách hàng

## Components Used

- `BookingSuccess` - Component hiển thị thông tin vé thành công
- `PageLayout` - Layout chung
- `BackButton` - Nút quay lại
- `Button` - Các nút tương tác 