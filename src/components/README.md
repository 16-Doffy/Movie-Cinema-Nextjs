# Components Structure

## Cấu trúc thư mục components

```
components/
├── common/           # Components dùng chung
│   ├── Button/
│   ├── Input/
│   ├── Card/
│   └── Modal/
├── layout/           # Layout components
│   ├── Header/
│   ├── Footer/
│   ├── Sidebar/
│   └── Container/
├── features/         # Feature-specific components
│   ├── auth/         # Authentication related
│   │   ├── LoginForm/
│   │   └── RegisterForm/
│   ├── booking/      # Booking related
│   │   ├── BookingForm/
│   │   └── SeatSelector/
│   ├── search/       # Search related
│   │   ├── SearchBar/
│   │   └── SearchResults/
│   ├── tickets/      # Ticket management
│   │   ├── TicketList/
│   │   └── TicketCard/
│   └── user/         # User profile related
│       ├── ProfileForm/
│       └── UserInfo/
└── ui/              # Basic UI components
    ├── icons/
    ├── typography/
    └── animations/
```

## Quy tắc tổ chức

1. **Common Components**:
   - Components có thể tái sử dụng ở mọi nơi
   - Không phụ thuộc vào business logic
   - Ví dụ: Button, Input, Card, Modal

2. **Layout Components**:
   - Components liên quan đến layout
   - Được sử dụng trong layout.tsx
   - Ví dụ: Header, Footer, Sidebar

3. **Feature Components**:
   - Components theo từng tính năng cụ thể
   - Có thể chứa business logic
   - Được tổ chức theo domain

4. **UI Components**:
   - Components UI cơ bản
   - Không chứa business logic
   - Ví dụ: Icons, Typography

## Cấu trúc mỗi component

```
ComponentName/
├── index.tsx        # Export chính
├── ComponentName.tsx # Component chính
├── ComponentName.types.ts # Types/Interfaces
├── ComponentName.styles.ts # Styles
└── ComponentName.test.tsx # Tests
```

## Best Practices

1. **Component Design**:
   - Single Responsibility Principle
   - Tách biệt logic và UI
   - Sử dụng composition
   - Props drilling tối thiểu

2. **Performance**:
   - Memoization khi cần
   - Lazy loading
   - Tối ưu re-renders

3. **Type Safety**:
   - Sử dụng TypeScript
   - Định nghĩa rõ ràng interfaces
   - Strict type checking

4. **Testing**:
   - Unit tests
   - Integration tests
   - Test coverage > 80%

5. **Documentation**:
   - JSDoc comments
   - README cho mỗi component
   - Storybook cho UI components 