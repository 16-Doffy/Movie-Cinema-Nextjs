// Export API modules
export { authApi } from './modules/auth';
export { movieApi } from './modules/movies';
export { ticketsApi } from './modules/tickets';
export { schedulesApi } from './modules/schedules';
export { promotionsApi } from './modules/promotions';
export { usersApi } from './modules/users';
export { cinemaRoomsApi } from './modules/cinema-rooms';
export { productsApi } from './modules/products';
export { seatsApi } from './modules/seats';
export { ordersApi } from './modules/orders';

// Export utilities
export * from './utils';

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
  RegisterRequest
} from './types';