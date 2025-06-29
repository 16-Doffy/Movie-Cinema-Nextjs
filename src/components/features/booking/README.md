# User Booking Flow

## Tổng quan

User Booking Flow là một hệ thống đặt vé xem phim hoàn chỉnh với UI/UX hiện đại, tương tự như admin booking flow nhưng được tối ưu hóa cho người dùng cuối.

## Tính năng chính

### 1. Flow Booking Hoàn Chỉnh
- **7 bước booking**: Movie → Showtime → Seat → Food → Confirm → Payment → Success
- **Stepper UI**: Hiển thị tiến trình booking rõ ràng
- **Sidebar Summary**: Luôn cập nhật thông tin booking real-time
- **Navigation**: Có thể đi tới/lùi giữa các bước

### 2. State Management
- **useUserBooking Hook**: Quản lý toàn bộ state booking tập trung
- **LocalStorage Persistence**: Lưu trữ state khi reload/refresh
- **Query Params Integration**: Nhận movieId/scheduleId từ URL
- **Real-time Updates**: Socket integration cho seat status

### 3. Socket Integration
- **Real-time Seat Updates**: Ghế được reserve/booked bởi user khác
- **Seat Holding**: Tự động hold ghế khi user chọn
- **Seat Releasing**: Tự động release ghế khi user bỏ chọn
- **Connection Management**: Tự động reconnect khi mất kết nối

### 4. API Integration
- **Movie API**: Fetch danh sách phim và chi tiết phim
- **Schedule API**: Fetch suất chiếu theo phim
- **Seat API**: Fetch trạng thái ghế theo schedule
- **Product API**: Fetch đồ ăn/thức uống
- **Error Handling**: Xử lý lỗi API gracefully

## Cấu trúc Files

```
src/
├── hooks/features/
│   ├── use-user-booking.ts          # Main booking state management
│   └── use-user-seats.ts            # Seat management with socket
├── components/features/booking/
│   ├── UserBookingFlow.tsx          # Main booking component
│   ├── BookingSummary.tsx           # Sidebar summary component
│   └── steps/                       # Individual step components
│       ├── MovieSelectionStep.tsx
│       ├── ShowtimeSelectionStep.tsx
│       ├── SeatSelectionStep.tsx
│       ├── FoodSelectionStep.tsx
│       ├── ConfirmationStep.tsx
│       ├── PaymentStep.tsx
│       └── SuccessStep.tsx
└── api/modules/
    └── movies-server.ts             # API helper functions
```

## Cách sử dụng

### 1. Basic Usage
```tsx
import { UserBookingFlow } from "@/components/features/booking/UserBookingFlow";

export default function BookingPage() {
  return <UserBookingFlow />;
}
```

### 2. Với Query Params
```tsx
// URL: /booking?movieId=123&scheduleId=456
// Component sẽ tự động fetch và set state
```

### 3. Custom Hook Usage
```tsx
import { useUserBooking } from "@/hooks/features/use-user-booking";

function MyComponent() {
  const booking = useUserBooking();
  
  // Access state
  console.log(booking.selectedMovie);
  console.log(booking.selectedSeats);
  
  // Actions
  booking.setMovie(movie);
  booking.addSeat(seat);
  booking.nextStep();
}
```

## State Structure

```typescript
interface BookingState {
  selectedMovie: BookingMovie | null;
  selectedShowtime: BookingShowtime | null;
  selectedSeats: BookingSeat[];
  selectedFood: BookingFood[];
  paymentInfo: PaymentInfo | null;
  currentStep: BookingStep;
  totalAmount: number;
  loading: boolean;
  error: string | null;
}
```

## API Endpoints

### Movies
- `GET /api/movie` - Danh sách phim
- `GET /api/movie/:id` - Chi tiết phim

### Schedules
- `GET /api/schedule?movieId=:id` - Suất chiếu theo phim
- `GET /api/schedule/:id` - Chi tiết suất chiếu

### Seats
- `GET /api/seat/schedule/:id` - Ghế theo schedule

### Products
- `GET /api/product` - Danh sách đồ ăn/thức uống

## Socket Events

### Client → Server
- `join_schedule` - Join room schedule
- `hold_seats` - Hold ghế
- `release_seats` - Release ghế

### Server → Client
- `seat_hold_update` - Ghế được hold
- `seat_booked_update` - Ghế được book
- `seat_cancel_hold_update` - Ghế được cancel hold

## Validation Rules

### Step Validation
- **Movie**: Phải chọn phim
- **Showtime**: Phải chọn suất chiếu
- **Seat**: Phải chọn ít nhất 1 ghế
- **Food**: Tùy chọn
- **Confirm**: Phải có ghế đã chọn
- **Payment**: Phải có thông tin thanh toán

### Business Rules
- Ghế đã occupied không thể chọn
- Ghế đã reserved bởi user khác không thể chọn
- Tự động release ghế khi chuyển step hoặc reset
- Socket connection tự động reconnect

## Error Handling

### API Errors
- Network errors
- Invalid response format
- Server errors (4xx, 5xx)

### Socket Errors
- Connection lost
- Invalid events
- Timeout errors

### UI Errors
- Invalid state transitions
- Missing required data
- Validation errors

## Performance Optimizations

### State Management
- useCallback cho functions
- useMemo cho computed values
- Debounced API calls
- Optimistic updates

### Socket Management
- Connection pooling
- Event debouncing
- Automatic reconnection
- Memory leak prevention

### UI Optimizations
- Lazy loading components
- Virtual scrolling cho danh sách dài
- Image optimization
- CSS-in-JS optimization

## Testing

### Unit Tests
- Hook logic testing
- State transitions
- API calls
- Socket events

### Integration Tests
- Full booking flow
- Error scenarios
- Edge cases

### E2E Tests
- User journey testing
- Cross-browser compatibility
- Mobile responsiveness

## Deployment

### Environment Variables
```env
NEXT_PUBLIC_API_URL=https://benestjs-production.up.railway.app
NEXT_PUBLIC_SOCKET_URL=wss://your-socket-server.com
```

### Build Optimization
- Code splitting
- Tree shaking
- Bundle analysis
- Performance monitoring

## Troubleshooting

### Common Issues

1. **Socket không kết nối**
   - Kiểm tra socket URL
   - Kiểm tra network connectivity
   - Kiểm tra CORS settings

2. **State không persist**
   - Kiểm tra localStorage availability
   - Kiểm tra storage quota
   - Kiểm tra private browsing mode

3. **API calls fail**
   - Kiểm tra API URL
   - Kiểm tra authentication
   - Kiểm tra rate limiting

4. **Seat selection issues**
   - Kiểm tra socket connection
   - Kiểm tra schedule ID
   - Kiểm tra seat availability

### Debug Tools
- React DevTools
- Network tab
- Console logs
- Socket debug logs

## Future Enhancements

### Planned Features
- Offline support
- Push notifications
- Social sharing
- Loyalty points
- Group booking
- Seat recommendations

### Technical Improvements
- Service Worker integration
- Progressive Web App
- Advanced caching
- Analytics integration
- A/B testing support 