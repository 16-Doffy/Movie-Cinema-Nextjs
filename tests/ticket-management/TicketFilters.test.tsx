import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { TicketFilters } from "../../src/components/admin/ticket-management/ticket-filters";

describe("TicketFilters", () => {
  const mockFilters: any = {
    searchTerm: "",
    status: "all",
    dateFrom: undefined,
    dateTo: undefined,
  };

  const mockOnFiltersChange = jest.fn();
  const mockOnClearFilters = jest.fn();

  beforeEach(() => {
    mockOnFiltersChange.mockClear();
    mockOnClearFilters.mockClear();
  });

  it("should render the filters component", () => {
    render(
      <TicketFilters
        filters={mockFilters}
        onFiltersChange={mockOnFiltersChange}
        onClearFilters={mockOnClearFilters}
      />
    );

    expect(screen.getByText("Advanced Filters")).toBeInTheDocument();
  });
}); 