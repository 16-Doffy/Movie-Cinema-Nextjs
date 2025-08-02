import { render, fireEvent, screen } from "@testing-library/react";
import { ActorForm } from "../ActorForm";
import type { Gender } from "../../../../../api/modules/actors";

const mockSetFormData = jest.fn();
const mockOnSubmit = jest.fn();
const mockOnCancel = jest.fn();

const defaultProps = {
  isCreating: true,
  formData: {
    name: "",
    stage_name: "",
    gender: "MALE" as Gender,
    date_of_birth: "",
    nationality: "",
    biography: "",
    profile_image: "",
  },
  setFormData: mockSetFormData,
  onSubmit: mockOnSubmit,
  onCancel: mockOnCancel,
  loading: false,
};

describe("ActorForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders form with correct title when creating", () => {
    render(<ActorForm {...defaultProps} />);
    expect(screen.getByText("Add New Actor")).toBeInTheDocument();
    expect(screen.getByLabelText("Full Name *")).toBeInTheDocument();
    expect(screen.getByLabelText("Gender *")).toBeInTheDocument();
  });

  it("calls setFormData when typing in name input", () => {
    render(<ActorForm {...defaultProps} />);
    const nameInput = screen.getByLabelText("Full Name *");
    fireEvent.change(nameInput, { target: { value: "John Doe" } });
    expect(mockSetFormData).toHaveBeenCalledWith(
      expect.objectContaining({ name: "John Doe" })
    );
  });

  it("calls onCancel when Cancel button is clicked", () => {
    render(<ActorForm {...defaultProps} />);
    const cancelBtn = screen.getByRole("button", { name: /cancel/i });
    fireEvent.click(cancelBtn);
    expect(mockOnCancel).toHaveBeenCalled();
  });

  it("disables submit button when loading is true", () => {
    render(<ActorForm {...defaultProps} loading={true} />);
    expect(screen.getByRole("button", { name: /saving/i })).toBeDisabled();
  });

  //  New test case added below:
  it("renders Stage Name input and updates form data when changed", () => {
    render(<ActorForm {...defaultProps} />);
    const stageNameInput = screen.getByLabelText("Stage Name");
    fireEvent.change(stageNameInput, { target: { value: "Johnny Blaze" } });
    expect(mockSetFormData).toHaveBeenCalledWith(
      expect.objectContaining({ stage_name: "Johnny Blaze" })
    );
  });
});
