import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { ActorDeleteModal } from "@/components/admin/movies/actor-management/ActorDeleteModal";
import "@testing-library/jest-dom";

const mockActor = {
  id: 1,
  name: "John Doe",
  stage_name: "JD",
  age: 35,
  biography: "An experienced actor.",
  is_deleted: false,
};

describe("ActorDeleteModal", () => {
  const renderComponent = (props = {}) => {
    const defaultProps = {
      deleteDialog: { actor: mockActor, type: "soft" as "soft" | "hard" },
      onCancel: jest.fn(),
      onConfirm: jest.fn(),
      loading: false,
    };
    return render(<ActorDeleteModal {...defaultProps} {...props} />);
  };

  it("renders soft delete modal correctly", () => {
    renderComponent({ deleteDialog: { actor: mockActor, type: "soft" } });

    expect(screen.getByText(/Archive Actor/i)).toBeInTheDocument();
    expect(
      screen.getByText((text) =>
        text.includes("Are you sure you want to") && text.includes("archive")
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/"John Doe"/)).toBeInTheDocument();
    expect(
      screen.queryByText(/This action cannot be undone/i)
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Archive" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("renders permanent delete modal correctly", () => {
    renderComponent({ deleteDialog: { actor: mockActor, type: "hard" } });

    expect(screen.getByText(/Delete Actor/i)).toBeInTheDocument();
    expect(
      screen.getByText((text) =>
        text.includes("Are you sure you want to") && text.includes("permanently delete")
      )
    ).toBeInTheDocument();
    expect(screen.getByText(/"John Doe"/)).toBeInTheDocument();
    expect(screen.getByText(/This action cannot be undone/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
  });

  it("calls onCancel when Cancel button is clicked", () => {
    const onCancelMock = jest.fn();
    renderComponent({ onCancel: onCancelMock });

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancelMock).toHaveBeenCalledTimes(1);
  });

  it("calls onConfirm when Archive button is clicked (soft delete)", () => {
    const onConfirmMock = jest.fn();
    renderComponent({
      onConfirm: onConfirmMock,
      deleteDialog: { actor: mockActor, type: "soft" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Archive" }));
    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  it("calls onConfirm when Delete button is clicked (hard delete)", () => {
    const onConfirmMock = jest.fn();
    renderComponent({
      onConfirm: onConfirmMock,
      deleteDialog: { actor: mockActor, type: "hard" },
    });

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirmMock).toHaveBeenCalledTimes(1);
  });

  it("disables confirm button when loading is true (soft delete)", () => {
    renderComponent({
      loading: true,
      deleteDialog: { actor: mockActor, type: "soft" },
    });

    const button = screen.getByRole("button", { name: /Processing/i }) || screen.getByRole("button", { name: "Archive" });
    expect(button).toBeDisabled();
  });

  it("disables confirm button when loading is true (hard delete)", () => {
    renderComponent({
      loading: true,
      deleteDialog: { actor: mockActor, type: "hard" },
    });

    const button = screen.getByRole("button", { name: /Processing/i }) || screen.getByRole("button", { name: "Delete" });
    expect(button).toBeDisabled();
  });

  it("shows loading state on confirm button when loading", () => {
    renderComponent({ loading: true });

    const processingButton = screen.getByText(/Processing/i);
    expect(processingButton.closest("button")).toBeDisabled();
  });

  it("handles actor with different name correctly", () => {
    const differentActor = { ...mockActor, name: "Jane Smith" };
    renderComponent({
      deleteDialog: { actor: differentActor, type: "soft" },
    });

    expect(screen.getByText(/"Jane Smith"/)).toBeInTheDocument();
    expect(screen.queryByText(/"John Doe"/)).not.toBeInTheDocument();
  });

  it("does not render when deleteDialog is null", () => {
    const { container } = renderComponent({ deleteDialog: null });
    expect(container.firstChild).toBeNull();
  });

});
