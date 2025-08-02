import React from "react";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "../../src/app/page";

// Suppress console.error for expected API errors and act warnings
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' && 
      (args[0].includes('Lỗi khi tải danh sách phim') || 
       args[0].includes('An update to FeaturedMoviesSection inside a test was not wrapped in act') ||
       args[0].includes('Warning: An update to') ||
       args[0].includes('act(...)') ||
       args[0].includes('Received `true` for a non-boolean attribute') ||
       args[0].includes('for a non-boolean attribute')
      )
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});

// Mock next/image to render a simple img
jest.mock('next/image', () => {
  const MockImage = (props: any) => <img {...props} />;
  MockImage.displayName = 'MockImage';
  return MockImage;
});

// Mock next/link
jest.mock('next/link', () => {
  const MockLink = ({ children, href, ...props }: any) => (
    <a href={href} {...props}>
      {children}
    </a>
  );
  MockLink.displayName = 'MockLink';
  return MockLink;
});

// Mock lucide-react icons
jest.mock('lucide-react', () => ({
  ChevronLeft: (props: any) => <div data-testid="chevron-left" {...props} />,
  ChevronRight: (props: any) => <div data-testid="chevron-right" {...props} />,
  Play: (props: any) => <div data-testid="play-icon" {...props} />,
  Calendar: (props: any) => <div data-testid="calendar-icon" {...props} />,
  Ticket: (props: any) => <div data-testid="ticket-icon" {...props} />,
  Star: (props: any) => <div data-testid="star-icon" {...props} />,
  Tag: (props: any) => <div data-testid="tag-icon" {...props} />,
}));

// Mock API modules
jest.mock('@/api/modules/search', () => ({
  getAllMovies: jest.fn(),
  getMovieDetails: jest.fn(),
}));

// Mock ClientOnly component to always render children
jest.mock('@/components/common/ClientOnly', () => {
  const MockClientOnly = ({ children }: any) => {
    return children;
  };
  MockClientOnly.displayName = 'MockClientOnly';
  return { ClientOnly: MockClientOnly };
});

// Mock UI components
jest.mock('@/components/ui/button', () => {
  const MockButton = ({ children, asChild, ...props }: any) => {
    if (asChild) {
      return children;
    }
    return <button {...props}>{children}</button>;
  };
  MockButton.displayName = 'MockButton';
  return { Button: MockButton };
});

// Mock window resize
Object.defineProperty(window, 'innerWidth', {
  writable: true,
  configurable: true,
  value: 1024,
});

Object.defineProperty(window, 'addEventListener', {
  writable: true,
  configurable: true,
  value: jest.fn(),
});

Object.defineProperty(window, 'removeEventListener', {
  writable: true,
  configurable: true,
  value: jest.fn(),
});

// Mock setTimeout and setInterval
jest.useFakeTimers();

describe("Homepage", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.clearAllTimers();
  });

  describe("Basic Rendering", () => {
    it("renders the homepage with all three main sections", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // Check for carousel section
      expect(screen.getByText("Premium Cinema Experience")).toBeInTheDocument();
      expect(screen.getByText("Latest Blockbuster Movies")).toBeInTheDocument();
      
      // Check for featured movies section
      expect(screen.getByText("Featured Movies")).toBeInTheDocument();
      expect(screen.getByText("Discover the latest blockbusters and timeless classics")).toBeInTheDocument();
      
      // Check for features section
      expect(screen.getByText("Why Choose Our Cinema?")).toBeInTheDocument();
      expect(screen.getByText("Easy Booking")).toBeInTheDocument();
      expect(screen.getByText("Best Prices")).toBeInTheDocument();
      expect(screen.getByText("Premium Experience")).toBeInTheDocument();
    });

    it("renders carousel navigation elements", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByLabelText("Previous slide")).toBeInTheDocument();
      expect(screen.getByLabelText("Next slide")).toBeInTheDocument();
      expect(screen.getByLabelText("Go to slide 1")).toBeInTheDocument();
      expect(screen.getByLabelText("Go to slide 2")).toBeInTheDocument();
      expect(screen.getByLabelText("Go to slide 3")).toBeInTheDocument();
    });

    it("renders carousel progress bar", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const progressBar = document.querySelector('.bg-primary');
      expect(progressBar).toBeInTheDocument();
    });
  });

  describe("CarouselSection Functionality", () => {
    it("displays first slide by default", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByText("Premium Cinema Experience")).toBeInTheDocument();
      expect(screen.getByText("IMAX & Dolby Atmos Technology")).toBeInTheDocument();
      expect(screen.getByText("Book Tickets Now")).toBeInTheDocument();
    });

    it("navigates to next slide when next button is clicked", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const nextButton = screen.getByLabelText("Next slide");
      
      await act(async () => {
        fireEvent.click(nextButton);
      });
      
      // Wait for the transition
      await waitFor(() => {
        expect(screen.getByText("Latest Blockbuster Movies")).toBeInTheDocument();
        expect(screen.getByText("Now Showing This Week")).toBeInTheDocument();
        expect(screen.getByText("Explore Movies")).toBeInTheDocument();
      }, { timeout: 3000 });
    }, 10000);

    it("navigates to previous slide when previous button is clicked", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // First go to next slide
      const nextButton = screen.getByLabelText("Next slide");
      
      await act(async () => {
        fireEvent.click(nextButton);
      });
      
      // Wait for transition
      await waitFor(() => {
        expect(screen.getByText("Latest Blockbuster Movies")).toBeInTheDocument();
      }, { timeout: 3000 });
      
      // Then go back
      const prevButton = screen.getByLabelText("Previous slide");
      
      await act(async () => {
        fireEvent.click(prevButton);
      });
      
      await waitFor(() => {
        expect(screen.getByText("Premium Cinema Experience")).toBeInTheDocument();
      }, { timeout: 3000 });
    }, 10000);

    it("navigates to specific slide when indicator is clicked", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const slide3Indicator = screen.getByLabelText("Go to slide 3");
      
      await act(async () => {
        fireEvent.click(slide3Indicator);
      });
      
      await waitFor(() => {
        expect(screen.getByText("Up to 50% Discount")).toBeInTheDocument();
        expect(screen.getByText("View Promotions")).toBeInTheDocument();
      }, { timeout: 3000 });
    }, 10000);

    it("has correct carousel slide data", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // Check all three slides are present
      expect(screen.getByText("Premium Cinema Experience")).toBeInTheDocument();
      expect(screen.getByText("Latest Blockbuster Movies")).toBeInTheDocument();
      
      // Check slide descriptions
      expect(screen.getByText(/Immerse yourself in the world of cinema/)).toBeInTheDocument();
      expect(screen.getByText(/Discover the latest blockbuster movies/)).toBeInTheDocument();
      expect(screen.getByText(/Enjoy attractive offers for students/)).toBeInTheDocument();
    });

    it("has correct button links", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const bookButton = screen.getByText("Book Tickets Now");
      expect(bookButton.closest('a')).toHaveAttribute('href', '/booking');
      
      // Navigate to second slide
      const nextButton = screen.getByLabelText("Next slide");
      
      await act(async () => {
        fireEvent.click(nextButton);
      });
      
      // Wait for transition and check second slide
      await waitFor(() => {
        const exploreButton = screen.getByText("Explore Movies");
        expect(exploreButton.closest('a')).toHaveAttribute('href', '/search');
      }, { timeout: 3000 });
    }, 10000);
  });

  describe("FeaturedMoviesSection Functionality", () => {
    it("renders featured movies section with title and description", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByText("Featured Movies")).toBeInTheDocument();
      expect(screen.getByText("Discover the latest blockbusters and timeless classics")).toBeInTheDocument();
    });

    it("renders featured movies section structure", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // The section should always render with its title and description
      expect(screen.getByText("Featured Movies")).toBeInTheDocument();
      expect(screen.getByText("Discover the latest blockbusters and timeless classics")).toBeInTheDocument();
      
      // Check for loading state or movie content
      // Either loading skeletons should be present, or the section should be rendered
      const hasLoadingSkeletons = document.querySelectorAll('.animate-pulse').length > 0;
      const hasMovieSection = document.querySelector('.bg-gradient-to-br.from-background.via-background.to-primary\\/5');
      
      // At least one should be true - either loading or content
      expect(hasLoadingSkeletons || hasMovieSection).toBeTruthy();
    });

    it("has view all movies link", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const viewAllLink = screen.getByText("View All Movies");
      expect(viewAllLink.closest('a')).toHaveAttribute('href', '/search');
    });

    it("renders movie section structure", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // Check that the movie section container exists
      const movieSection = document.querySelector('.bg-gradient-to-br.from-background.via-background.to-primary\\/5');
      expect(movieSection).toBeInTheDocument();
      
      // Check that the grid layout exists
      const movieGrid = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4');
      expect(movieGrid).toBeInTheDocument();
    });
  });

  describe("FeaturesSection Functionality", () => {
    it("renders features section with title and description", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByText("Why Choose Our Cinema?")).toBeInTheDocument();
      expect(screen.getByText(/We're committed to providing you with the best movie-going experience/)).toBeInTheDocument();
    });

    it("displays all four features", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByText("Easy Booking")).toBeInTheDocument();
      expect(screen.getByText("Best Prices")).toBeInTheDocument();
      expect(screen.getByText("Premium Experience")).toBeInTheDocument();
      
      // Use getAllByText for "Special Offers" since it appears in both carousel and features
      const specialOffersElements = screen.getAllByText("Special Offers");
      expect(specialOffersElements.length).toBeGreaterThan(0);
    });

    it("displays feature descriptions", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByText(/Book your tickets in just a few clicks/)).toBeInTheDocument();
      expect(screen.getByText(/Enjoy competitive pricing with special discounts/)).toBeInTheDocument();
      expect(screen.getByText(/State-of-the-art sound systems/)).toBeInTheDocument();
      expect(screen.getByText(/Take advantage of exclusive deals/)).toBeInTheDocument();
    });

    it("renders feature icons", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getAllByTestId("calendar-icon")).toHaveLength(1);
      expect(screen.getAllByTestId("ticket-icon")).toHaveLength(1);
      expect(screen.getAllByTestId("star-icon")).toHaveLength(1);
      expect(screen.getAllByTestId("tag-icon")).toHaveLength(1);
    });
  });

  describe("Responsive Design", () => {
    it("has responsive container classes", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const containers = document.querySelectorAll('.container');
      containers.forEach(container => {
        expect(container).toHaveClass('mx-auto', 'px-4');
      });
    });

    it("has responsive grid layouts", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // Features section grid
      const featuresGrid = document.querySelector('.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-3.xl\\:grid-cols-4');
      expect(featuresGrid).toBeInTheDocument();
      
      // Movies section grid
      const moviesGrid = document.querySelector('.grid-cols-1.md\\:grid-cols-2.lg\\:grid-cols-4');
      expect(moviesGrid).toBeInTheDocument();
    });

    it("has responsive text sizing", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const mainHeading = screen.getByText("Why Choose Our Cinema?");
      expect(mainHeading).toHaveClass('text-4xl', 'md:text-5xl');
      
      const carouselTitle = screen.getByText("Premium Cinema Experience");
      expect(carouselTitle).toHaveClass('text-4xl', 'md:text-6xl');
    });
  });

  describe("Accessibility", () => {
    it("has proper ARIA labels for carousel navigation", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByLabelText("Previous slide")).toBeInTheDocument();
      expect(screen.getByLabelText("Next slide")).toBeInTheDocument();
      expect(screen.getByLabelText("Go to slide 1")).toBeInTheDocument();
      expect(screen.getByLabelText("Go to slide 2")).toBeInTheDocument();
      expect(screen.getByLabelText("Go to slide 3")).toBeInTheDocument();
    });

    it("has proper alt text for images", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const images = screen.getAllByAltText(/Premium Cinema Experience|Latest Blockbuster Movies|Special Offers/);
      expect(images.length).toBeGreaterThan(0);
    });

    it("has semantic HTML structure", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(screen.getByRole('heading', { name: "Why Choose Our Cinema?" })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: "Featured Movies" })).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: "Premium Cinema Experience" })).toBeInTheDocument();
    });
  });

  describe("Visual Elements", () => {
    it("has gradient backgrounds", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(document.querySelector('.bg-gradient-to-br')).toBeInTheDocument();
      expect(document.querySelector('.bg-gradient-to-b')).toBeInTheDocument();
    });

    it("has glass effects", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      expect(document.querySelector('.glass-effect-strong')).toBeInTheDocument();
    });

    it("has hover effects", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const featureCards = document.querySelectorAll('.hover\\:scale-105');
      expect(featureCards.length).toBeGreaterThan(0);
    });

    it("has transition effects", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const transitionElements = document.querySelectorAll('.transition-all');
      expect(transitionElements.length).toBeGreaterThan(0);
    });
  });

  describe("Integration Tests", () => {
    it("maintains state during user interactions", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // Navigate carousel
      const nextButton = screen.getByLabelText("Next slide");
      
      await act(async () => {
        fireEvent.click(nextButton);
      });
      
      // Wait for transition
      await waitFor(() => {
        expect(screen.getByText("Latest Blockbuster Movies")).toBeInTheDocument();
      }, { timeout: 3000 });
      
      // Check that other sections are still rendered
      expect(screen.getByText("Featured Movies")).toBeInTheDocument();
      expect(screen.getByText("Why Choose Our Cinema?")).toBeInTheDocument();
    }, 10000);

    it("handles multiple rapid interactions", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      const nextButton = screen.getByLabelText("Next slide");
      const prevButton = screen.getByLabelText("Previous slide");
      
      // Rapid clicking
      await act(async () => {
        fireEvent.click(nextButton);
        fireEvent.click(nextButton);
        fireEvent.click(prevButton);
      });
      
      // Should not crash and should show appropriate content
      await waitFor(() => {
        expect(screen.getByText("Latest Blockbuster Movies")).toBeInTheDocument();
      }, { timeout: 3000 });
    }, 10000);

    it("loads and displays content in correct order", async () => {
      await act(async () => {
        render(<Home />);
      });
      
      // Check initial carousel slide
      expect(screen.getByText("Premium Cinema Experience")).toBeInTheDocument();
      
      // Check features section
      expect(screen.getByText("Easy Booking")).toBeInTheDocument();
      
      // Check movies section loads
      expect(screen.getByText("Featured Movies")).toBeInTheDocument();
    });
  });
}); 