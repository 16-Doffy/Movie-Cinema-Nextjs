import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActorErrorAlert } from "@/components/admin/movies/actor-management/ActorErrorAlert";
import "@testing-library/jest-dom";

describe("ActorErrorAlert", () => {
  const mockOnDismiss = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should render nothing if error is null", () => {
    const { container } = render(<ActorErrorAlert error={null} onDismiss={mockOnDismiss} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("should display error message and title", () => {
    render(<ActorErrorAlert error="Failed to delete actor" onDismiss={mockOnDismiss} />);
    expect(screen.getByText("Operation Failed")).toBeInTheDocument();
    expect(screen.getByText("Failed to delete actor")).toBeInTheDocument();
  });

  it("should render Dismiss button", () => {
    render(<ActorErrorAlert error="Something went wrong" onDismiss={mockOnDismiss} />);
    const dismissButton = screen.getByRole("button", { name: /dismiss/i });
    expect(dismissButton).toBeInTheDocument();
  });

  it("should call onDismiss when Dismiss button is clicked", () => {
    render(<ActorErrorAlert error="Error text" onDismiss={mockOnDismiss} />);
    const button = screen.getByRole("button", { name: /dismiss/i });
    fireEvent.click(button);
    expect(mockOnDismiss).toHaveBeenCalledTimes(1);
  });

  it("should render the alert icon with correct class", () => {
    const { container } = render(<ActorErrorAlert error="Some error" onDismiss={mockOnDismiss} />);
    const alertIcon = container.querySelector("svg.lucide-triangle-alert");
    expect(alertIcon).toBeInTheDocument();
    expect(alertIcon).toHaveClass("text-red-400");
  });
});
