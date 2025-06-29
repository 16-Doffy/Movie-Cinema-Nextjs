# Cinema Rooms Management Components

Thư mục này chứa các components được sử dụng trong quản lý phòng chiếu phim.

## Cấu trúc thư mục

```
cinema-rooms-management/
├── PageHeader.tsx     # Header của trang với title
├── ActionBar.tsx      # Thanh công cụ (search & add button)
├── RoomsTable.tsx     # Bảng hiển thị danh sách phòng
├── Pagination.tsx     # Component phân trang
├── StatsCards.tsx     # Cards hiển thị thống kê
├── types.ts          # Định nghĩa types dùng chung
└── index.ts          # Export tất cả components
```

## Components

### PageHeader
- Hiển thị tiêu đề trang
- Icon và text mô tả
- Styles: Glass effect với animation fade-in

### ActionBar
- Search input để lọc phòng
- Nút thêm phòng mới
- Props:
  - `search: string`
  - `onSearchChange: (value: string) => void`

### RoomsTable
- Bảng hiển thị danh sách phòng
- Các cột: ID, Tên phòng, Số ghế, Actions
- Props:
  - `rooms: Room[]`

### Pagination
- Điều hướng qua các trang
- Hiển thị tổng số items
- Props:
  - `currentPage: number`
  - `filteredCount: number` 
  - `totalCount: number`

### StatsCards
- 3 cards hiển thị thống kê:
  1. Số phòng đang hoạt động
  2. Tổng số ghế
  3. Tỷ lệ sử dụng phòng
- Props:
  - `rooms: Room[]`

## Types

```typescript
interface Room {
  id: number;
  name: string;
  seats: number;
}

interface ActionBarProps {
  search: string;
  onSearchChange: (value: string) => void;
}

interface PaginationProps {
  currentPage: number;
  filteredCount: number;
  totalCount: number;
}

interface StatsCardProps {
  icon: React.ReactNode;
  title: string;
  value: number | string;
}
```

## Cách sử dụng

```tsx
import {
  PageHeader,
  ActionBar,
  RoomsTable,
  Pagination,
  StatsCards
} from "@/components/cinema-rooms-management";

export default function CinemaRoomPage() {
  return (
    <div>
      <PageHeader />
      <ActionBar search={search} onSearchChange={setSearch} />
      <RoomsTable rooms={rooms} />
      <Pagination 
        currentPage={page}
        filteredCount={filteredCount}
        totalCount={totalCount}
      />
      <StatsCards rooms={rooms} />
    </div>
  );
}
```

## Styles
- Sử dụng Tailwind CSS
- Glass effect cho các components
- Animations: fade-in, slide-in
- Responsive design
- Hover effects

## Dependencies
- @/components/ui/*: Shadcn UI components
- lucide-react: Icons
- next/link: Routing