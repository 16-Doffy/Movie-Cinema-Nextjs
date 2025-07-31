import React from "react";
import { render, screen } from "@testing-library/react";
import { PrintTicket } from "../../src/components/admin/ticket-management/print-ticket";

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

describe("PrintTicket", () => {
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

  describe("Rendering", () => {
    it("should render the print ticket component", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("TixCiné")).toBeInTheDocument();
      expect(screen.getByText("Premium Cinema Experience")).toBeInTheDocument();
    });

    it("should display movie title", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("Avengers: Endgame")).toBeInTheDocument();
    });

    it("should display ticket ID", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("1")).toBeInTheDocument();
    });

    it("should display theater name", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("Cinema A")).toBeInTheDocument();
    });

    it("should display seat number", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("A1")).toBeInTheDocument();
    });

    it("should display seat type", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("Standard")).toBeInTheDocument();
    });

    it("should display ticket type", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("Regular")).toBeInTheDocument();
    });
  });



    

    it("should display valid until date", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("Valid Until")).toBeInTheDocument();
    });

    it("should display issued date", () => {
      render(<PrintTicket ticket={mockTicket} />);

      expect(screen.getByText("Issued")).toBeInTheDocument();
    });
  });



  describe("Edge Cases", () => {
    it("should handle ticket with minimal data", () => {
      const minimalTicket: any = {
        id: "minimal",
        movieTitle: "Minimal Movie",
        showtime: new Date("2024-01-15T19:00:00Z"),
        validUntil: new Date("2024-01-15T22:00:00Z"),
      };

      render(<PrintTicket ticket={minimalTicket} />);

      expect(screen.getByText("Minimal Movie")).toBeInTheDocument();
      expect(screen.getByText("minimal")).toBeInTheDocument(); // Ticket ID
    });

   


  });

   

