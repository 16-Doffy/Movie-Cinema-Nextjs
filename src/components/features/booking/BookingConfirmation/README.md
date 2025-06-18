# BookingConfirmation Component

## Mục đích & Triết lý thiết kế

Mục tiêu:
- **Tái sử dụng cao**: Có thể dùng lại ở nhiều nơi, chỉ cần truyền props.
- **Tách biệt UI, logic, style, types**: Dễ bảo trì, mở rộng, test.
- **UI hiện đại, dễ tuỳ biến**: Sử dụng Tailwind, glassmorphism, responsive, dễ chỉnh sửa.
- **Chuẩn hóa codebase**: Làm mẫu để các thành viên khác dựa vào khi phát triển các component mới.

## Cấu trúc thư mục

```
BookingConfirmation/
├── BookingConfirmation.tsx        // Logic & UI chính
├── BookingConfirmation.styles.ts  // Style className tách riêng
├── BookingConfirmation.types.ts   // Định nghĩa types, props
├── index.ts                      // Xuất component & types
```

## Hướng dẫn sử dụng cơ bản

### 1. Import component

```tsx
import BookingConfirmation from '@/components/features/booking/BookingConfirmation';
```

### 2. Truyền props

```tsx
<BookingConfirmation
  booking={bookingData}
  onPrint={() => window.print()}
  onCancel={() => router.push('/seat')}
  isLoading={false}
  error={undefined}
/>
```

#### Props chi tiết

- `booking`: Thông tin đặt vé (bắt buộc, xem ví dụ bên dưới)
- `onPrint`: Hàm callback khi bấm in vé
- `onCancel`: Hàm callback khi bấm hủy/thoát
- `isLoading`: Hiển thị trạng thái loading (mặc định: false)
- `error`: Hiển thị lỗi (nếu có)

#### Ví dụ booking object

```ts
const bookingData = {
  bookingId: 'ABC123',
  movieTitle: 'The Dark Knight',
  showtime: '2024-03-20 19:30',
  seats: [
    { row: 'A', number: 1, type: 'Standard' },
    { row: 'A', number: 2, type: 'Standard' },
  ],
  totalAmount: 31.98,
  status: 'pending', // hoặc 'confirmed', 'cancelled'
  purchaseDate: '2024-03-19',
};
```

### 3. Tuỳ chỉnh & mở rộng

- **Style**: Sửa file `BookingConfirmation.styles.ts` để đổi màu, hiệu ứng, layout.
- **Logic**: Thêm props, callback, hoặc mở rộng UI trong `BookingConfirmation.tsx`.
- **Types**: Định nghĩa rõ ràng trong `BookingConfirmation.types.ts` để dễ dùng lại.
- **Tái sử dụng**: Có thể wrap component này trong các layout, modal, hoặc page khác.

## Vì sao nên làm theo mẫu này?

- **Dễ bảo trì**: Tách biệt rõ ràng, ai cũng hiểu code.
- **Dễ mở rộng**: Thêm props, đổi style, đổi logic mà không ảnh hưởng nơi khác.
- **Chuẩn hóa codebase**: Team làm việc đồng bộ, dễ review, dễ onboard thành viên mới.
- **Tối ưu UI/UX**: Đảm bảo giao diện đẹp, đồng nhất, dễ chỉnh sửa.

## Gợi ý cho thành viên khác

- Khi làm component mới, hãy tách riêng: `.tsx` (UI/logic), `.styles.ts` (className), `.types.ts` (props/types), `index.ts` (export).
- Luôn viết ví dụ sử dụng, mô tả props rõ ràng trong README.
- Ưu tiên truyền data qua props, hạn chế hardcode.
- Sử dụng Tailwind hoặc className module để style, tránh inline style.

---
