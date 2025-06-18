# Seat Management Components

A collection of reusable components for managing cinema seats and room layouts.

## Directory Structure

```
seat-management/
├── movie-info/
│   ├── index.tsx       # Movie information display
│   └── types.ts        # MovieInfo types
├── price-info/
│   ├── index.tsx       # Pricing and occupancy display
│   └── types.ts        # PriceInfo types
├── seat-grid/
│   ├── index.tsx       # Seat grid layout
│   ├── seat-item.tsx   # Individual seat component
│   └── types.ts        # Seat types
├── screen-display/
│   └── index.tsx       # Cinema screen display
└── seat-legend/
    └── index.tsx       # Seat type legends
```

## Components

### MovieInfo
Displays movie details including:
- Movie name
- Duration
- Showtime
- Date
- Seat availability

### PriceInfo
Shows pricing information and room occupancy:
- Normal seat price
- VIP seat price
- Room occupancy percentage
- Occupancy progress bar

### SeatGrid
Interactive seat selection grid:
- Alphabetical row labels (A-F)
- Numerical column labels (1-10)
- Interactive seat buttons
- VIP/Normal seat styling

### ScreenDisplay
Visual representation of cinema screen:
- Screen indicator
- Gradient effects

### SeatLegend
Legend showing different seat types:
- Normal seat indicator
- VIP seat indicator
- Price display for each type

## Usage Example

```tsx
import { MovieInfo } from '@/components/seat-management/movie-info';
import { PriceInfo } from '@/components/seat-management/price-info';
import { SeatGrid } from '@/components/seat-management/seat-grid';

export default function CinemaRoom() {
  return (
    <div>
      <MovieInfo movieInfo={movieData} />
      <PriceInfo price={priceData} occupancy={occupancyData} />
      <SeatGrid seats={seatsData} onSeatSelect={handleSeatSelect} />
    </div>
  );
}
```

## Props

### MovieInfo Props
```typescript
interface MovieInfoProps {
  movieInfo: {
    name: string;
    duration: string;
    showtime: string;
    date: string;
    availableSeats: number;
    totalSeats: number;
  };
}
```

### PriceInfo Props
```typescript
interface PriceInfoProps {
  price: {
    normal: number;
    vip: number;
  };
  totalSeats: number;
  availableSeats: number;
}
```

### SeatGrid Props
```typescript
interface SeatGridProps {
  seatRows: string[][];
  seatStatus: Record<string, "normal" | "vip" | "selected">;
  onSeatClick: (seat: string) => void;
}
```

## Styling

Components use Tailwind CSS for styling with:
- Responsive design
- Animations
- Glass effects
- Hover states
- Custom gradients

## Dependencies

- Next.js 13+
- React 18+
- Tailwind CSS
- Lucide Icons
- shadcn/ui components

## Contributing

When adding new features:
1. Maintain the existing component structure
2. Add proper TypeScript types
3. Follow the existing styling patterns
4. Update this documentation