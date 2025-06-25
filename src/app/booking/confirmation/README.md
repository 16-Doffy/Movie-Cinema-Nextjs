# Booking Confirmation Page


## Mục đích
- Hiển thị thông tin xác nhận đặt vé cho người dùng sau khi chọn ghế và nhập thông tin cá nhân.
- Làm mẫu cho các thành viên khác về cách tích hợp, truyền props, xử lý logic xác nhận, loading, error, v.v.

## Cách sử dụng

### 1. Import các thành phần cần thiết
```tsx
import BookingConfirmation from '@/components/features/booking/BookingConfirmation';
import BackButton from '@/components/common/BackButton';
import PageLayout from '@/components/common/PageLayout';
```

### 2. Chuẩn bị dữ liệu booking
```ts
const mappedBooking = {
  bookingId: 'ABC123',
  movieTitle: 'The Dark Knight',
  showtime: '2024-03-20 19:30',
  seats: [
    { row: 'A', number: 1, type: 'Standard' },
    { row: 'A', number: 2, type: 'Standard' },
  ],
  totalAmount: 31.98,
  status: 'pending',
  purchaseDate: '2024-03-19',
};
```

### 3. Render giao diện xác nhận
```tsx
<PageLayout>
  <div className="px-4 pt-6">
    <BackButton href="/seat" label="Back to Booking" />
  </div>
  <div className="w-full max-w-3xl mx-auto px-4">
    <BookingConfirmation
      booking={mappedBooking}
      onPrint={() => {}}
      onCancel={() => router.push('/seat')}
      isLoading={isSubmitting}
      error={error ?? undefined}
    />
    {/* Các nút xác nhận, logic giữ ghế, v.v. */}
  </div>
</PageLayout>
```

### 4. Xử lý logic xác nhận, loading, error
- Sử dụng state để quản lý trạng thái loading, error, expired, v.v.
- Callback `onCancel` có thể điều hướng về trang chọn ghế.
- Callback `onPrint` có thể mở popup in vé hoặc tuỳ chỉnh theo nhu cầu.

## Gợi ý mở rộng
- Có thể wrap BookingConfirmation trong modal hoặc layout khác nếu muốn.
- Có thể custom thêm các nút, thông báo, hoặc logic xác nhận tuỳ theo flow thực tế.
- Tham khảo thêm README trong thư mục `BookingConfirmation` để hiểu rõ props và cách mở rộng component.

---

