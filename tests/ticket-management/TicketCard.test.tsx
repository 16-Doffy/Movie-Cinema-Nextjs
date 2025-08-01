import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { TicketCard } from "../../src/components/admin/ticket-management/ticket-card";

// Mock the utils
jest.mock("@/lib/utils", () => ({
  formatDate: jest.fn((date) => {
    if (date instanceof Date) {
      return date.toLocaleDateString();
    }
    return "Invalid Date";
  }),
  formatTime: jest.fn((date) => {
    if (date instanceof Date) {
      return date.toLocaleTimeString();
    }
    return "Invalid Time";
  }),
}));

// Mock the constants
jest.mock("@/constants", () => ({
  TICKET_STATUS_COLORS: {
    valid: "bg-green-100 text-green-800 border-green-200",
    used: "bg-blue-100 text-blue-800 border-blue-200",
    expired: "bg-gray-100 text-gray-800 border-gray-200",
  },
  SEAT_TYPE_COLORS: {
    Standard: "bg-gray-100 text-gray-800 border-gray-200",
    Premium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Couple: "bg-pink-100 text-pink-800 border-pink-200",
    default: "bg-gray-100 text-gray-800 border-gray-200",
  },
  TICKET_TYPE_COLORS: {
    Regular: "bg-blue-100 text-blue-800 border-blue-200",
    VIP: "bg-purple-100 text-purple-800 border-purple-200",
    Student: "bg-green-100 text-green-800 border-green-200",
    default: "bg-gray-100 text-gray-800 border-gray-200",
  },
}));

// Mock the cn function
jest.mock("@/lib/utils", () => ({
  ...jest.requireActual("@/lib/utils"),
  cn: jest.fn((...classes) => classes.filter(Boolean).join(" ")),
}));

describe("TicketCard", () => {
  const mockTicket: any = {
    id: "1",
    movieTitle: "Avengers: Endgame",
    status: "valid",
    theaterName: "Cinema A",
    showtime: new Date("2024-01-15T19:00:00Z"),
    seatNumber: "A1",
    validUntil: new Date("2024-01-15T22:00:00Z"),
    issuedAt: new Date("2024-01-10T10:00:00Z"),
    seatType: { name: "Standard" },
    ticketType: { name: "Regular" },
  };

  const mockHandlePrint = jest.fn();

  beforeEach(() => {
    mockHandlePrint.mockClear();
  });

  it("should render ticket information", () => {
    render(<TicketCard ticket={mockTicket} handlePrint={mockHandlePrint} />);

    expect(screen.getByText("Avengers: Endgame")).toBeInTheDocument();
    expect(screen.getByText("Cinema A")).toBeInTheDocument();
    expect(screen.getByText("A1")).toBeInTheDocument();
  });
}); 