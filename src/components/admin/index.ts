// Permission and authentication components
export { PermissionGuard, withPermissionGuard } from "./PermissionGuard";
export { PermissionDenied } from "./PermissionDenied";
export {
  AdminProvider,
  useAdminContext,
  ROLES,
} from "../../contexts/AdminContext";
export type {
  AdminUser,
  AdminContextType,
  UserRole,
} from "../../contexts/AdminContext";

// QR Scanner component
export { QRScanner } from "./QRScanner";

// Existing exports
export { TicketCard } from "./ticket-management/ticket-card";
export { TicketFilters } from "./ticket-management/ticket-filters";
export { TicketStats } from "./ticket-management/ticket-stats";
export { PrintTicket } from "./ticket-management/print-ticket";
export * from "./order-management";

// Cinema room components
export { default as CoupleSeatWarningModal } from "./cinema-rooms/CoupleSeatWarningModal";
