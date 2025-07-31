import React from "react";
import { render, screen } from "@testing-library/react";
import { TicketStats } from "../../src/components/admin/ticket-management/ticket-stats";

describe("TicketStats", () => {
  const mockStats = {
    total: 100,
    totalValid: 75,
    totalUsed: 20,
    totalRevenue: 5000,
  };

  describe("Rendering", () => {
   

    it("should render live data indicator", () => {
      render(<TicketStats stats={mockStats} />);

      expect(screen.getByText("Live Data")).toBeInTheDocument();
    });

   

    it("should display correct stat values", () => {
      render(<TicketStats stats={mockStats} />);

      expect(screen.getByText("100")).toBeInTheDocument(); // Total
      expect(screen.getByText("75")).toBeInTheDocument(); // Valid
      expect(screen.getByText("20")).toBeInTheDocument(); // Used
    });

    it("should display trend indicators", () => {
      render(<TicketStats stats={mockStats} />);

      // Should display trend percentages
      expect(screen.getByText("+12%")).toBeInTheDocument();
      expect(screen.getByText("+8%")).toBeInTheDocument();
      expect(screen.getByText("+15%")).toBeInTheDocument();
    });
  });

  describe("Statistics Cards", () => {
    it("should render total tickets card", () => {
      render(<TicketStats stats={mockStats} />);

      const totalCard = screen.getByText("Total Tickets").closest("div");
      expect(totalCard).toBeInTheDocument();
      expect(screen.getByText("100")).toBeInTheDocument();
    });

   

    

    it("should display formatted numbers with commas", () => {
      const largeStats = {
        total: 1000000,
        totalValid: 750000,
        totalUsed: 200000,
        totalRevenue: 5000000,
      };

      render(<TicketStats stats={largeStats} />);

      expect(screen.getByText("1,000,000")).toBeInTheDocument();
      expect(screen.getByText("750,000")).toBeInTheDocument();
      expect(screen.getByText("200,000")).toBeInTheDocument();
    });
  });

  describe("Analytics Section", () => {
    it("should render usage analytics section", () => {
      render(<TicketStats stats={mockStats} />);

      expect(screen.getByText("Usage Analytics")).toBeInTheDocument();
      expect(screen.getByText("Ticket utilization rates")).toBeInTheDocument();
    });

    it("should display success rate", () => {
      render(<TicketStats stats={mockStats} />);

      // Success rate = (75 + 20) / 100 * 100 = 95%
      expect(screen.getByText("95.0%")).toBeInTheDocument();
      expect(screen.getByText("Success Rate")).toBeInTheDocument();
    });

    it("should display valid tickets percentage", () => {
      render(<TicketStats stats={mockStats} />);

      // Valid percentage = 75 / 100 * 100 = 75%
      expect(screen.getByText("75.0%")).toBeInTheDocument();
    });

    it("should display used tickets percentage", () => {
      render(<TicketStats stats={mockStats} />);

      // Used percentage = 20 / 100 * 100 = 20%
      expect(screen.getByText("20.0%")).toBeInTheDocument();
    });

    
  });

 
    it("should handle undefined revenue", () => {
      const statsWithoutRevenue = {
        total: 100,
        totalValid: 75,
        totalUsed: 20,
      };

      render(<TicketStats stats={statsWithoutRevenue} />);

      // Should not crash and should display other stats
      expect(screen.getByText("100")).toBeInTheDocument();
      expect(screen.getByText("75")).toBeInTheDocument();
      expect(screen.getByText("20")).toBeInTheDocument();
    });

    it("should handle very large numbers", () => {
      const largeStats = {
        total: 999999999,
        totalValid: 750000000,
        totalUsed: 200000000,
        totalRevenue: 5000000000,
      };

      render(<TicketStats stats={largeStats} />);

      expect(screen.getByText("999,999,999")).toBeInTheDocument();
      expect(screen.getByText("750,000,000")).toBeInTheDocument();
      expect(screen.getByText("200,000,000")).toBeInTheDocument();
    });

    it("should handle decimal percentages correctly", () => {
      const decimalStats = {
        total: 3,
        totalValid: 1,
        totalUsed: 1,
        totalRevenue: 100,
      };

      render(<TicketStats stats={decimalStats} />);

      // Success rate = (1 + 1) / 3 * 100 = 66.666...%
      expect(screen.getByText("66.7%")).toBeInTheDocument();
    });
  });

  describe("Percentage Calculations", () => {
    it("should calculate valid percentage correctly", () => {
      const testStats = {
        total: 200,
        totalValid: 150,
        totalUsed: 30,
        totalRevenue: 1000,
      };

      render(<TicketStats stats={testStats} />);

      // Valid percentage = 150 / 200 * 100 = 75%
      expect(screen.getByText("75.0%")).toBeInTheDocument();
    });

    it("should calculate used percentage correctly", () => {
      const testStats = {
        total: 200,
        totalValid: 150,
        totalUsed: 30,
        totalRevenue: 1000,
      };

      render(<TicketStats stats={testStats} />);

      // Used percentage = 30 / 200 * 100 = 15%
      expect(screen.getByText("15.0%")).toBeInTheDocument();
    });

    it("should calculate success rate correctly", () => {
      const testStats = {
        total: 200,
        totalValid: 150,
        totalUsed: 30,
        totalRevenue: 1000,
      };

      render(<TicketStats stats={testStats} />);

      // Success rate = (150 + 30) / 200 * 100 = 90%
      expect(screen.getByText("90.0%")).toBeInTheDocument();
    });

    it("should handle edge case where total is zero", () => {
      const zeroTotalStats = {
        total: 0,
        totalValid: 0,
        totalUsed: 0,
        totalRevenue: 0,
      };

      render(<TicketStats stats={zeroTotalStats} />);

      // All percentages should be 0%
      expect(screen.getAllByText("0.0%")).toHaveLength(3); // Success rate, valid %, used %
    });
  });

 
  

  describe("Data Validation", () => {
    it("should handle negative numbers gracefully", () => {
      const negativeStats = {
        total: -10,
        totalValid: -5,
        totalUsed: -2,
        totalRevenue: -100,
      };

      render(<TicketStats stats={negativeStats} />);

      // Should display the negative numbers as-is
      expect(screen.getByText("-10")).toBeInTheDocument();
      expect(screen.getByText("-5")).toBeInTheDocument();
      expect(screen.getByText("-2")).toBeInTheDocument();
    });

    it("should handle undefined stats gracefully", () => {
      const undefinedStats: any = {
        total: undefined,
        totalValid: undefined,
        totalUsed: undefined,
        totalRevenue: undefined,
      };

      render(<TicketStats stats={undefinedStats} />);

      // Should display 0 or handle gracefully
      expect(screen.getByText("Analytics Dashboard")).toBeInTheDocument();
    });

    it("should handle null stats gracefully", () => {
      const nullStats: any = {
        total: null,
        totalValid: null,
        totalUsed: null,
        totalRevenue: null,
      };

      render(<TicketStats stats={nullStats} />);

      // Should display 0 or handle gracefully
      expect(screen.getByText("Analytics Dashboard")).toBeInTheDocument();
    });
  });


    
  