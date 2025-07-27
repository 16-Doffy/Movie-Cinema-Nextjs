// Export API modules
export { authApi } from "./modules/auth";
export { movieApi } from "./modules/movies";
export { movieServerApi } from "./modules/movies-server";
export { actorsApi } from "./modules/actors";
export { ticketsApi } from "./modules/tickets";
export { schedulesApi } from "./modules/schedules";
export { promotionsApi } from "./modules/promotions";
export { usersApi } from "./modules/users";
export { cinemaRoomsApi } from "./modules/cinema-rooms";
export { productsApi } from "./modules/products";
export { productsServerApi } from "./modules/products-server";
export { seatsApi } from "./modules/seats";
export { ordersApi } from "./modules/orders";
export { paymentMethodsApi } from "./modules/payment-methods";
export { overviewApi } from "./modules/overview";
export { barcodeApi } from "./modules/barcode";
export { userManagementApi } from "./modules/user-management";

// Export utilities
export * from "./utils";

// Re-export các type phổ biến để dễ sử dụng
export type {
  User,
  Movie,
  Ticket,
  Schedule,
  Promotion,
  CinemaRoom,
  Seat,
  SeatType,
  LoginRequest,
  RegisterRequest,
} from "./types";

// Re-export movie types
export type {
  MovieFilters,
  MoviesResponse,
  CreateMovieDto,
  UpdateMovieDto,
  Genre,
  Actor,
  Version,
} from "./modules/movies";

// Re-export actor types
export type {
  Actor as ActorType,
  CreateActorDto,
  UpdateActorDto,
  Gender,
} from "./modules/actors";

// Re-export payment method types
export type {
  PaymentMethodEntity,
  CreatePaymentMethodDto,
  UpdatePaymentMethodDto,
} from "./modules/payment-methods";

// Re-export overview types
export type {
  OverviewSummary,
  OverviewResponse,
  CustomerRetention,
  PeakHoursAnalysis,
  MoviePerformance,
  TicketTypeSale,
  BestSellingCombo,
  TopMovie,
  TopCustomer,
} from "./modules/overview";

// Re-export barcode types
export type {
  BarcodeScanResult,
} from "./modules/barcode";

// Re-export user management types
export type {
  UserManagement,
  UserManagementResponse,
  UserFilters,
  CreateUserRequest,
  UpdateUserRequest,
  Role,
  Permission,
  UserStats,
} from "./types";
