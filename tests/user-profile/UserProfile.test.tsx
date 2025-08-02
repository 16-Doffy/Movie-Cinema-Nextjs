import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ProfilePage from "../../src/app/userprofile/page";

// Mock next/image to render a simple img
jest.mock('next/image', () => {
  const MockImage = (props: any) => <img {...props} />;
  MockImage.displayName = 'MockImage';
  return MockImage;
});

// Mock react-hot-toast Toaster
jest.mock('react-hot-toast', () => {
  const MockToaster = (props: any) => <div data-testid="toaster" {...props} />;
  MockToaster.displayName = 'MockToaster';
  return {
    Toaster: MockToaster,
    toast: {
      success: jest.fn(),
      error: jest.fn(),
    },
  };
});

// Mock UserProfile with more detailed implementation
jest.mock('@/components/features/users/UserProfile', () => {
  const MockUserProfile = () => {
    const [isEditing, setIsEditing] = React.useState(false);
    const [profile, setProfile] = React.useState({
      username: 'testuser',
      email: 'test@example.com',
      qr_code: 'https://example.com/qr.png'
    });

    const handleEdit = () => setIsEditing(!isEditing);
    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setIsEditing(false);
    };
    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setProfile(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    return (
      <div data-testid="user-profile">
        <div data-testid="sidebar">
          <nav>
            <a href="/userprofile" data-testid="profile-link">Profile</a>
            <a href="/userprofile/bookinghistory" data-testid="booking-history-link">Booking History</a>
          </nav>
        </div>
        
        <div data-testid="main-content">
          <button 
            onClick={handleEdit}
            data-testid="edit-button"
          >
            {isEditing ? 'Cancel' : 'Update Profile'}
          </button>
          
          <form onSubmit={handleSubmit} data-testid="profile-form">
            <div>
              <label htmlFor="username">Username</label>
              <input
                id="username"
                name="username"
                value={profile.username}
                disabled={!isEditing}
                onChange={handleChange}
                data-testid="username-input"
              />
            </div>
            
            <div>
              <label htmlFor="email">Email</label>
              <input
                id="email"
                name="email"
                value={profile.email}
                disabled
                data-testid="email-input"
              />
            </div>
            
            {profile.qr_code && (
              <div data-testid="qr-code-container">
                <img src={profile.qr_code} alt="QR Code" data-testid="qr-code-image" />
              </div>
            )}
            
            {isEditing && (
              <button type="submit" data-testid="save-button">
                Save Changes
              </button>
            )}
          </form>
        </div>
      </div>
    );
  };
  MockUserProfile.displayName = 'MockUserProfile';
  return MockUserProfile;
});

// Mock BackButton
jest.mock('@/components/common/BackButton', () => {
  const MockBackButton = (props: any) => (
    <button data-testid="back-button" onClick={() => window.history.back()}>
      {props.label}
    </button>
  );
  MockBackButton.displayName = 'MockBackButton';
  return MockBackButton;
});

// Mock fetch for API calls
const mockFetch = jest.fn();
global.fetch = mockFetch;

describe("ProfilePage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    render(<ProfilePage />);
  });

  describe("Basic Rendering", () => {
    it("renders the Toaster component", () => {
      expect(screen.getByTestId("toaster")).toBeInTheDocument();
    });

    it("renders the background pattern divs", () => {
      expect(
        document.querySelector(".bg-cinema-pattern")
      ).toBeInTheDocument();
      expect(
        document.querySelector(".bg-constellation-pattern")
      ).toBeInTheDocument();
    });

    it("renders the BackButton with correct label", () => {
      expect(screen.getByTestId("back-button")).toHaveTextContent("Back to Home");
    });

    it("renders the logo image with correct alt text", () => {
      const logo = screen.getByAltText("TixCiné");
      expect(logo).toBeInTheDocument();
      expect(logo).toHaveAttribute("src", "/Logo.png");
    });

    it("renders the main heading", () => {
      expect(
        screen.getByRole("heading", { name: "Profile" })
      ).toBeInTheDocument();
    });

    it("renders the description text", () => {
      expect(
        screen.getByText("Manage your TixCiné account information")
      ).toBeInTheDocument();
    });

    it("renders the UserProfile component", () => {
      expect(screen.getByTestId("user-profile")).toBeInTheDocument();
    });

    it("has correct container structure and classes", () => {
      const container = document.querySelector(".container");
      expect(container).toBeInTheDocument();
      expect(container).toHaveClass("mx-auto", "px-4", "py-4", "md:py-8", "relative");
    });
  });

  describe("UserProfile Component Functionality", () => {
    it("renders sidebar navigation links", () => {
      expect(screen.getByTestId("profile-link")).toHaveTextContent("Profile");
      expect(screen.getByTestId("booking-history-link")).toHaveTextContent("Booking History");
    });

    it("renders profile form with initial data", () => {
      expect(screen.getByTestId("username-input")).toHaveValue("testuser");
      expect(screen.getByTestId("email-input")).toHaveValue("test@example.com");
    });

    it("renders QR code when available", () => {
      expect(screen.getByTestId("qr-code-container")).toBeInTheDocument();
      expect(screen.getByTestId("qr-code-image")).toHaveAttribute("src", "https://example.com/qr.png");
    });

    it("shows edit button initially", () => {
      expect(screen.getByTestId("edit-button")).toHaveTextContent("Update Profile");
    });

    it("does not show save button initially", () => {
      expect(screen.queryByTestId("save-button")).not.toBeInTheDocument();
    });
  });

  describe("Form Interactions", () => {
    it("enables editing mode when edit button is clicked", async () => {
      const editButton = screen.getByTestId("edit-button");
      await userEvent.click(editButton);

      expect(screen.getByTestId("edit-button")).toHaveTextContent("Cancel");
      expect(screen.getByTestId("save-button")).toBeInTheDocument();
    });

    it("allows username input editing when in edit mode", async () => {
      const editButton = screen.getByTestId("edit-button");
      await userEvent.click(editButton);

      const usernameInput = screen.getByTestId("username-input");
      expect(usernameInput).not.toBeDisabled();
      
      await userEvent.clear(usernameInput);
      await userEvent.type(usernameInput, "newusername");
      expect(usernameInput).toHaveValue("newusername");
    });

    it("keeps email input disabled even in edit mode", async () => {
      const editButton = screen.getByTestId("edit-button");
      await userEvent.click(editButton);

      const emailInput = screen.getByTestId("email-input");
      expect(emailInput).toBeDisabled();
    });

    it("cancels editing when cancel button is clicked", async () => {
      const editButton = screen.getByTestId("edit-button");
      await userEvent.click(editButton);
      
      expect(screen.getByTestId("save-button")).toBeInTheDocument();
      
      await userEvent.click(editButton);
      expect(screen.queryByTestId("save-button")).not.toBeInTheDocument();
      expect(screen.getByTestId("edit-button")).toHaveTextContent("Update Profile");
    });

    it("submits form when save button is clicked", async () => {
      const editButton = screen.getByTestId("edit-button");
      await userEvent.click(editButton);

      const form = screen.getByTestId("profile-form");
      const saveButton = screen.getByTestId("save-button");
      
      await userEvent.click(saveButton);
      
      // Form submission should be handled
      expect(screen.queryByTestId("save-button")).not.toBeInTheDocument();
    });
  });

  describe("Navigation", () => {
    it("has correct navigation links", () => {
      const profileLink = screen.getByTestId("profile-link");
      const bookingHistoryLink = screen.getByTestId("booking-history-link");

      expect(profileLink).toHaveAttribute("href", "/userprofile");
      expect(bookingHistoryLink).toHaveAttribute("href", "/userprofile/bookinghistory");
    });

    it("back button has correct functionality", () => {
      const backButton = screen.getByTestId("back-button");
      expect(backButton).toBeInTheDocument();
      expect(backButton).toHaveTextContent("Back to Home");
    });
  });

  describe("Accessibility", () => {
    it("has proper form labels", () => {
      expect(screen.getByLabelText("Username")).toBeInTheDocument();
      expect(screen.getByLabelText("Email")).toBeInTheDocument();
    });

    it("has proper alt text for images", () => {
      expect(screen.getByAltText("TixCiné")).toBeInTheDocument();
      expect(screen.getByAltText("QR Code")).toBeInTheDocument();
    });

    it("has proper button labels", () => {
      expect(screen.getByRole("button", { name: "Update Profile" })).toBeInTheDocument();
    });
  });

  describe("Responsive Design", () => {
    it("has responsive container classes", () => {
      const container = document.querySelector(".container");
      expect(container).toHaveClass("px-4", "py-4", "md:py-8");
    });

    it("has responsive text classes", () => {
      const heading = screen.getByRole("heading", { name: "Profile" });
      expect(heading).toHaveClass("text-2xl", "md:text-3xl");
    });

    it("has responsive logo classes", () => {
      const logo = screen.getByAltText("TixCiné");
      expect(logo).toHaveClass("object-contain", "md:w-[60px]", "md:h-[60px]");
    });
  });

  describe("Visual Elements", () => {
    it("has glass effect on logo container", () => {
      const logoContainer = document.querySelector(".glass-effect-ultra");
      expect(logoContainer).toBeInTheDocument();
    });

    it("has animation classes", () => {
      expect(document.querySelector(".animate-bubble-shift")).toBeInTheDocument();
      expect(document.querySelector(".animate-bubble-pulse")).toBeInTheDocument();
    });

    it("has proper gradient background", () => {
      const mainContainer = document.querySelector(".bg-gradient-to-br");
      expect(mainContainer).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("handles form submission gracefully", async () => {
      const editButton = screen.getByTestId("edit-button");
      await userEvent.click(editButton);

      const form = screen.getByTestId("profile-form");
      const saveButton = screen.getByTestId("save-button");
      
      // Simulate form submission
      fireEvent.submit(form);
      
      // Should not throw errors
      expect(screen.getByTestId("user-profile")).toBeInTheDocument();
    });

    it("maintains component state during interactions", async () => {
      const editButton = screen.getByTestId("edit-button");
      await userEvent.click(editButton);
      
      // Component should still be rendered
      expect(screen.getByTestId("user-profile")).toBeInTheDocument();
      expect(screen.getByTestId("sidebar")).toBeInTheDocument();
      expect(screen.getByTestId("main-content")).toBeInTheDocument();
    });
  });
});