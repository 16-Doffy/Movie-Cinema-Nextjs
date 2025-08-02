import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActorEmptyState } from "@/components/admin/movies/actor-management/ActorEmptyState";

describe("ActorEmptyState", () => {
  const mockOnCreateClick = jest.fn();

  afterEach(() => {
    jest.clearAllMocks();
  });

  test("renders correctly with default message when no searchTerm and filterStatus is 'all'", () => {
    render(
      <ActorEmptyState
        searchTerm=""
        filterStatus="all"
        onCreateClick={mockOnCreateClick}
      />
    );

    expect(screen.getByText("No Actors Found")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Start building your cast by adding talented actors to your database."
      )
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /add your first actor/i })).toBeInTheDocument();
  });

  test("renders filter message when searchTerm is provided", () => {
    render(
      <ActorEmptyState
        searchTerm="Tom"
        filterStatus="all"
        onCreateClick={mockOnCreateClick}
      />
    );

    expect(
      screen.getByText(
        "Try adjusting your search criteria or filters to find more actors."
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("renders filter message when filterStatus is not 'all'", () => {
    render(
      <ActorEmptyState
        searchTerm=""
        filterStatus="deleted"
        onCreateClick={mockOnCreateClick}
      />
    );

    expect(
      screen.getByText(
        "Try adjusting your search criteria or filters to find more actors."
      )
    ).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("does not render button when searchTerm or filterStatus is applied", () => {
    render(
      <ActorEmptyState
        searchTerm="Leonardo"
        filterStatus="active"
        onCreateClick={mockOnCreateClick}
      />
    );

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  test("calls onCreateClick when Add Actor button is clicked", () => {
    render(
      <ActorEmptyState
        searchTerm=""
        filterStatus="all"
        onCreateClick={mockOnCreateClick}
      />
    );

    const button = screen.getByRole("button", { name: /add your first actor/i });
    fireEvent.click(button);
    expect(mockOnCreateClick).toHaveBeenCalledTimes(1);
  });
});
