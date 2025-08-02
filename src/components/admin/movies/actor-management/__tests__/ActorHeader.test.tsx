import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActorHeader } from "@/components/admin/movies/actor-management/ActorHeader";

describe("ActorHeader", () => {
  const mockStats = {
    total: 10,
    active: 7,
    deleted: 3,
  };

  const mockOnCreateClick = jest.fn();

  beforeEach(() => {
    render(<ActorHeader stats={mockStats} onCreateClick={mockOnCreateClick} />);
  });

  it("renders the title correctly", () => {
    expect(screen.getByText("Actor Management")).toBeInTheDocument();
  });

  it("renders total actor count correctly", () => {
    expect(screen.getByText("10 total actors")).toBeInTheDocument();
  });

  it("renders active and archived actor stats correctly", () => {
    expect(screen.getByText("7 active")).toBeInTheDocument();
    expect(screen.getByText("3 archived")).toBeInTheDocument();
  });

  it("renders the Add Actor button", () => {
    expect(screen.getByRole("button", { name: /Add Actor/i })).toBeInTheDocument();
  });

  it("calls onCreateClick when Add Actor button is clicked", () => {
    const button = screen.getByRole("button", { name: /Add Actor/i });
    fireEvent.click(button);
    expect(mockOnCreateClick).toHaveBeenCalledTimes(1);
  });
});
