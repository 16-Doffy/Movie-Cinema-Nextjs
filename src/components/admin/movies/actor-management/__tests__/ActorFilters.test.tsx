import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActorFilters } from "@/components/admin/movies/actor-management/ActorFilters";
import "@testing-library/jest-dom";

describe("ActorFilters", () => {
  const mockSetSearchTerm = jest.fn();
  const mockSetFilterStatus = jest.fn();
  const mockOnResetFilters = jest.fn();
  const mockOnRefresh = jest.fn();

  const defaultProps = {
    searchTerm: "",
    setSearchTerm: mockSetSearchTerm,
    filterStatus: "all" as const,
    setFilterStatus: mockSetFilterStatus,
    onResetFilters: mockOnResetFilters,
    onRefresh: mockOnRefresh,
    stats: {
      total: 100,
      filtered: 50,
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders title and input field", () => {
    render(<ActorFilters {...defaultProps} />);
    expect(screen.getByText("Advanced Filters")).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText("Search by name, stage name, or nationality...")
    ).toBeInTheDocument();
  });

  it("calls setSearchTerm on input change", () => {
    render(<ActorFilters {...defaultProps} />);
    const input = screen.getByPlaceholderText(/search by name/i);
    fireEvent.change(input, { target: { value: "john" } });
    expect(mockSetSearchTerm).toHaveBeenCalledWith("john");
  });

  it("calls setFilterStatus on select change", () => {
    render(<ActorFilters {...defaultProps} />);
    const select = screen.getByDisplayValue("All Status");
    fireEvent.change(select, { target: { value: "active" } });
    expect(mockSetFilterStatus).toHaveBeenCalledWith("active");
  });

  it("calls onResetFilters when Reset button is clicked", () => {
    render(<ActorFilters {...defaultProps} />);
    const resetBtn = screen.getByRole("button", { name: /reset/i });
    fireEvent.click(resetBtn);
    expect(mockOnResetFilters).toHaveBeenCalledTimes(1);
  });

  it("calls onRefresh when Refresh button is clicked", () => {
    render(<ActorFilters {...defaultProps} />);
    const refreshBtn = screen.getByRole("button", { name: "" }); 
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[buttons.length - 1]); 
    expect(mockOnRefresh).toHaveBeenCalledTimes(1);
  });
});
