# Source Code Structure

This document outlines the organized structure of the movie booking application source code.

## 📁 Directory Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Home page (now clean and modular)
│   ├── layout.tsx         # Root layout
│   ├── globals.css        # Global styles
│   ├── admin/             # Admin dashboard
│   │   └── page.tsx       # Ticket management interface
│   ├── login/             # Login page
│   └── register/          # Registration page
├── components/            # Reusable UI components
│   ├── ui/               # Base UI components (shadcn/ui)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   └── badge.tsx
│   ├── layout/           # Layout components
│   │   ├── header.tsx
│   │   └── footer.tsx
│   ├── movies/           # Movie-related components
│   │   └── movie-card.tsx
│   ├── admin/            # Admin dashboard components
│   │   ├── ticket-card.tsx
│   │   ├── ticket-filters.tsx
│   │   ├── ticket-stats.tsx
│   │   ├── print-ticket.tsx
│   │   └── index.ts
│   └── home/             # Home page sections
│       ├── hero-section.tsx
│       ├── featured-movies-section.tsx
│       ├── features-section.tsx
│       └── index.ts
├── constants/            # Application constants
│   ├── movies.ts         # Movie data and site stats
│   ├── tickets.ts        # Ticket data and configurations
│   └── index.ts
├── hooks/                # Custom React hooks
│   ├── use-movies.ts     # Movie-related operations
│   ├── use-tickets.ts    # Ticket management operations
│   └── index.ts
├── lib/                  # Utility functions
│   └── utils.ts          # Common utilities
└── types/                # TypeScript type definitions
    └── index.ts          # All application types
```

## 🏗️ Architecture Principles

### 1. **Separation of Concerns**
- **Components**: Focused, single-responsibility UI components
- **Constants**: Centralized data and configuration
- **Hooks**: Reusable business logic
- **Types**: Comprehensive type safety
- **Utils**: Pure utility functions

### 2. **Modular Design**
- Each section of the home page is now a separate component
- Components are grouped by feature/domain
- Clear import/export patterns with index files

### 3. **Type Safety**
- Comprehensive TypeScript interfaces
- Proper typing for all data structures
- Type-safe component props

### 4. **Scalability**
- Easy to add new features
- Clear patterns for extending functionality
- Maintainable code structure

## 📋 Component Organization

### Home Page Components
- **HeroSection**: Main banner with call-to-action
- **FeaturedMoviesSection**: Showcases featured and regular movies
- **FeaturesSection**: Highlights cinema features and benefits

### Admin Components
- **TicketCard**: Individual ticket display with barcode and actions
- **TicketFilters**: Advanced filtering and search functionality
- **TicketStats**: Analytics dashboard with revenue and usage metrics
- **PrintTicket**: Printable ticket format with barcode and QR code

### UI Components
- **Button**: Reusable button component with variants
- **Card**: Flexible card component for content display
- **Input**: Form input component
- **Badge**: Status and category badges
- **MovieCard**: Specialized component for movie display

## 🔧 Utilities & Helpers

### Custom Hooks
- **useMovies**: Manages movie data fetching and state
- **useTickets**: Comprehensive ticket management with filtering and analytics

### Utility Functions
- **cn()**: Tailwind CSS class merging
- **formatCurrency()**: Currency formatting
- **formatDate()**: Date formatting
- **formatTime()**: Time formatting
- **generateId()**: Unique ID generation
- **truncateText()**: Text truncation
- **debounce()**: Function debouncing

## 📊 Data Management

### Constants
- **FEATURED_MOVIES**: Movie data array
- **SITE_STATS**: Application statistics
- **MOCK_TICKETS**: Sample ticket data for admin interface
- **MOCK_THEATERS**: Theater information
- **TICKET_STATUS_COLORS**: Color schemes for ticket statuses
- **MEMBERSHIP_COLORS**: Color schemes for membership types

### Types
- **Movie**: Movie entity interface
- **User**: User profile interface
- **Booking**: Booking transaction interface
- **Theater**: Cinema theater interface
- **Showtime**: Movie showtime interface
- **Feature**: Feature item interface
- **Ticket**: Complete ticket information with barcode/QR code
- **AdminUser**: Admin user permissions and roles
- **TicketFilter**: Filtering criteria for ticket search
- **PrintTicketData**: Data structure for printable tickets

## 🎫 Admin Ticket Management Features

### Core Functionality
- **Ticket Overview**: Complete ticket management dashboard
- **Real-time Statistics**: Revenue, usage rates, and performance metrics
- **Advanced Filtering**: Search by multiple criteria (status, movie, date, membership)
- **Barcode Generation**: Automatic barcode creation for each ticket
- **QR Code Support**: QR codes for digital ticket validation
- **Print Functionality**: Professional ticket printing with proper formatting
- **Status Management**: Update ticket status (valid, used, cancelled, expired)
- **Export Capabilities**: CSV export for reporting and analysis

### Admin Dashboard Components

#### TicketStats
- Total tickets overview
- Revenue analytics
- Usage rate visualization
- Success and cancellation rates
- Real-time performance metrics

#### TicketFilters
- Multi-criteria search functionality
- Date range filtering
- Status-based filtering
- Movie and theater filtering
- Membership type filtering
- Active filter display with quick removal

#### TicketCard
- Complete ticket information display
- Barcode and QR code visualization
- Quick action buttons (print, view, edit, delete)
- Status change controls
- Customer information display
- Theater and showtime details

#### PrintTicket
- Professional ticket layout
- Barcode representation
- QR code placeholder
- Customer and movie details
- Terms and conditions
- Print-optimized styling

### Barcode & QR Code Features
- **Barcode Generation**: Unique 12-digit barcodes for each ticket
- **QR Code Data**: Encoded ticket information for validation
- **Print-Ready Format**: Optimized for thermal and standard printers
- **Validation Support**: Scannable codes for entry verification

## 🚀 Benefits of This Structure

1. **Maintainability**: Easy to locate and modify specific functionality
2. **Reusability**: Components can be reused across different pages
3. **Testability**: Isolated components are easier to test
4. **Collaboration**: Clear structure helps team development
5. **Performance**: Better code splitting and lazy loading opportunities
6. **Type Safety**: Comprehensive TypeScript coverage
7. **Admin Efficiency**: Streamlined ticket management workflow
8. **Print Integration**: Professional ticket printing capabilities
9. **Analytics**: Real-time insights into ticket sales and usage

## 📝 Development Guidelines

### Adding New Components
1. Create component in appropriate directory
2. Add to index.ts for easy importing
3. Include proper TypeScript types
4. Follow naming conventions

### Adding New Features
1. Define types in `types/index.ts`
2. Add constants if needed
3. Create custom hooks for business logic
4. Build UI components
5. Update documentation

### Admin Feature Development
1. Extend ticket types for new functionality
2. Update useTickets hook for new operations
3. Create or modify admin components
4. Ensure print compatibility
5. Add proper filtering support

### Code Style
- Use TypeScript for all files
- Follow React best practices
- Implement proper error handling
- Add meaningful comments for complex logic
- Ensure responsive design for all components
- Optimize for print when applicable

## 🎯 Admin Access

The admin interface is available at `/admin` and provides:
- Complete ticket management
- Real-time analytics
- Print functionality
- Export capabilities
- Advanced filtering
- Status management

This structure provides a solid foundation for scaling the movie booking application while maintaining code quality and developer experience, with comprehensive admin tools for efficient ticket management. 