import { render, screen, waitFor } from "@testing-library/react";
import ScoreHistoryPage from "../src/app/userprofile/scorehistory/page";
import "@testing-library/jest-dom";
import { toast } from "react-hot-toast";
import Cookies from "js-cookie";

// Mock external modules
jest.mock("next/image", () => (props: any) => <img {...props} />);

jest.mock("js-cookie", () => ({
  get: jest.fn(() => "mocked_token"),
}));

jest.mock("react-hot-toast", () => ({
  toast: { error: jest.fn() },
}));

// Mock the PointCard component from the TicketCard folder
jest.mock("@/components/features/tickets/TicketCard", () => ({
  __esModule: true,
  PointCard: ({ score }: { score: any }) => (
    <div data-testid="point-card">PointCard - Score: {score.scoreChange}</div>
  ),
}));

jest.mock("@/components/common/Button", () => ({
  __esModule: true,
  default: () => <button>Mocked Button</button>,
}));

// Mock Next.js Link
jest.mock("next/link", () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  );
});

// Mock the styles file using the @/ alias
jest.mock("@/components/features/users/UserProfile/UserProfile.styles", () => ({
  userProfileStyles: {
    sidebar: "sidebar-class",
    sidebarContent: "sidebar-content-class",
    navLink: "nav-link-class",
  },
}));

// Mock fetch globally
global.fetch = jest.fn();

describe("ScoreHistoryPage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Mock console.error to suppress expected errors during tests
    jest.spyOn(console, "error").mockImplementation(() => {});

    // Reset fetch mock
    (fetch as jest.Mock).mockClear();

    // Default fetch mock that returns empty data
    (fetch as jest.Mock).mockResolvedValue({
      json: () =>
        Promise.resolve({
          data: [],
          meta: { page: 1, totalPages: 1 },
        }),
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("shows error toast when no access token is found", () => {
    (Cookies.get as jest.Mock).mockReturnValueOnce(undefined);

    render(<ScoreHistoryPage />);

    expect(toast.error).toHaveBeenCalledWith(
      "Please login to view information"
    );
  });

  test("renders empty state when no score history", async () => {
    (Cookies.get as jest.Mock).mockReturnValue("valid_token");
    (fetch as jest.Mock).mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          data: [],
          meta: { page: 1, totalPages: 1 },
        }),
    });

    render(<ScoreHistoryPage />);

    await waitFor(() => {
      expect(
        screen.getByText("You have no score history.")
      ).toBeInTheDocument();
    });
  });

  test("renders point cards when score history exists", async () => {
    (Cookies.get as jest.Mock).mockReturnValue("valid_token");
    const mockData = {
      data: [
        {
          id: 1,
          score_change: 100,
          order: {
            order_date: "2024-01-15T10:30:00Z",
            promotion: { title: "Test Promotion", exchange: 50 },
          },
        },
      ],
      meta: { page: 1, totalPages: 1 },
    };

    (fetch as jest.Mock).mockResolvedValueOnce({
      json: () => Promise.resolve(mockData),
    });

    render(<ScoreHistoryPage />);

    await waitFor(() => {
      expect(screen.getByTestId("point-card")).toBeInTheDocument();
      expect(screen.getByText("PointCard - Score: 100")).toBeInTheDocument();
    });
  });

  test("makes API call with correct parameters", async () => {
    (Cookies.get as jest.Mock).mockReturnValue("test_token");
    (fetch as jest.Mock).mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          data: [],
          meta: { page: 1, totalPages: 1 },
        }),
    });

    render(<ScoreHistoryPage />);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        "https://benestjs-production.up.railway.app/history-score/user?page=1&take=6",
        {
          method: "GET",
          headers: {
            accept: "*/*",
            Authorization: "Bearer test_token",
          },
        }
      );
    });
  });

  test("handles API error gracefully", async () => {
    (Cookies.get as jest.Mock).mockReturnValue("valid_token");
    (fetch as jest.Mock).mockRejectedValueOnce(new Error("API Error"));

    render(<ScoreHistoryPage />);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        "Failed to load points. Please try again."
      );
    });
  });

  test("renders pagination when multiple pages exist", async () => {
    (Cookies.get as jest.Mock).mockReturnValue("valid_token");
    (fetch as jest.Mock).mockResolvedValueOnce({
      json: () =>
        Promise.resolve({
          data: [],
          meta: { page: 1, totalPages: 3 },
        }),
    });

    render(<ScoreHistoryPage />);

    await waitFor(() => {
      expect(screen.getByText("Previous")).toBeInTheDocument();
      expect(screen.getByText("Next")).toBeInTheDocument();
      expect(screen.getByText("1")).toBeInTheDocument();
      expect(screen.getByText("2")).toBeInTheDocument();
      expect(screen.getByText("3")).toBeInTheDocument();
    });
  });
});
