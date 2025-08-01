import { render, screen, fireEvent } from "@testing-library/react";
import { ActorDetailModal } from "../ActorDetailModal";
import { Gender } from "@/api/modules/actors";

// Mock actor data
const mockActor = {
  id: 1,
  name: "Jane Doe",
  stage_name: "JD",
  gender: Gender.FEMALE,
  date_of_birth: new Date("1990-01-01"),
  nationality: "France",
  biography: "Jane is a professional actor known for dramatic roles.",
  profile_image: "/profile.jpg",
  created_at: new Date(),
  updated_at: new Date(),
  is_deleted: false,
};

// Mock utility functions
jest.mock("../../../../../utils/actorUtils", () => ({
  getGenderInfo: jest.fn(() => ({
    label: "Female",
    icon: "♀️",
    color: "bg-pink-500",
  })),
  getNationalityFlag: jest.fn(() => "🇫🇷"),
  calculateAge: jest.fn(() => 34),
}));

jest.mock("@/lib/utils", () => ({
    cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
  formatDate: jest.fn(() => "January 1, 1990"),
}));

describe("ActorDetailModal", () => {
  it("renders modal with actor's name and profile", () => {
    render(<ActorDetailModal actor={mockActor} onClose={jest.fn()} />);
    expect(screen.getByText("Actor Profile")).toBeInTheDocument();
    expect(screen.getByText(mockActor.name)).toBeInTheDocument();
    expect(screen.getByText(/Stage: JD/)).toBeInTheDocument();
  });

  it("displays correct gender and nationality badges", () => {
    render(<ActorDetailModal actor={mockActor} onClose={jest.fn()} />);
    expect(screen.getByText("Female")).toBeInTheDocument();
    expect(screen.getByText("France")).toBeInTheDocument();
    expect(screen.getByText("🇫🇷")).toBeInTheDocument();
  });

  it("renders biography section", () => {
    render(<ActorDetailModal actor={mockActor} onClose={jest.fn()} />);
    expect(screen.getByText("Professional Biography")).toBeInTheDocument();
    expect(screen.getByText(mockActor.biography)).toBeInTheDocument();
  });

  it("calls onClose when close button is clicked", () => {
    const onClose = jest.fn();
    render(<ActorDetailModal actor={mockActor} onClose={onClose} />);
    const closeButton = screen.getByRole("button");
    fireEvent.click(closeButton);
    expect(onClose).toHaveBeenCalled();
  });

  it("returns null if actor is null", () => {
    const { container } = render(<ActorDetailModal actor={null} onClose={jest.fn()} />);
    expect(container.firstChild).toBeNull();
  });
});
