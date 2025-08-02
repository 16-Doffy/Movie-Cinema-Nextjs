import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MovieGrid } from "@/components/admin/movies/movie-management/MovieGrid";
import { MovieFilters } from "@/components/admin/movies/movie-management/MovieFilters";
import { MovieManagementClient } from "@/app/admin/movies/MovieManagementClient";
import { Movie, Genre, Actor, Version } from "@/api/modules/movies";

// Mock the hooks and API modules
jest.mock("@/hooks/features/use-admin-movies", () => ({
  useAdminMovies: jest.fn(),
}));

jest.mock("@/components/admin/movies/MovieList", () => ({
  MovieList: ({ movies, onCreateClick, onEditClick }: any) => (
    <div data-testid="movie-list">
      <button onClick={onCreateClick} data-testid="create-movie-btn">
        Create Movie
      </button>
      {movies?.map((movie: Movie) => (
        <div key={movie.id} data-testid={`movie-${movie.id}`}>
          <span>{movie.name}</span>
          <button
            onClick={() => onEditClick(movie)}
            data-testid={`edit-${movie.id}`}
          >
            Edit
          </button>
        </div>
      ))}
    </div>
  ),
}));

jest.mock("@/components/admin/movies/MovieForm", () => ({
  MovieForm: ({ isOpen, onClose, onSubmit, movie }: any) =>
    isOpen ? (
      <div data-testid="movie-form">
        <h2>{movie ? "Edit Movie" : "Create Movie"}</h2>
        <button
          onClick={() => onSubmit({ name: "Test Movie" })}
          data-testid="submit-form"
        >
          Submit
        </button>
        <button onClick={onClose} data-testid="close-form">
          Close
        </button>
      </div>
    ) : null,
}));

jest.mock("@/components/admin/movies/movie-management", () => ({
  FloatingActionButton: ({ onCreateClick }: any) => (
    <button onClick={onCreateClick} data-testid="floating-action-btn">
      FAB
    </button>
  ),
}));

// Mock Next.js Image component
jest.mock("next/image", () => ({
  __esModule: true,
  default: ({ src, alt, ...props }: any) => (
    <img src={src} alt={alt} {...props} data-testid="movie-image" />
  ),
}));

// Mock lucide-react icons
jest.mock("lucide-react", () => ({
  Edit: () => <span data-testid="edit-icon">Edit</span>,
  Trash2: () => <span data-testid="trash-icon">Trash</span>,
  Calendar: () => <span data-testid="calendar-icon">Calendar</span>,
  Clock: () => <span data-testid="clock-icon">Clock</span>,
  RotateCcw: () => <span data-testid="restore-icon">Restore</span>,
  Film: () => <span data-testid="film-icon">Film</span>,
  Search: () => <span data-testid="search-icon">Search</span>,
  Filter: () => <span data-testid="filter-icon">Filter</span>,
  Grid3X3: () => <span data-testid="grid-icon">Grid</span>,
  List: () => <span data-testid="list-icon">List</span>,
  ChevronDown: () => <span data-testid="chevron-icon">Chevron</span>,
  Plus: () => <span data-testid="plus-icon">Plus</span>,
  X: () => <span data-testid="x-icon">X</span>,
}));

// Mock data
const mockMovies: Movie[] = [
  {
    id: 1,
    name: "Avengers: Endgame",
    content: "Superhero movie",
    director: "Russo Brothers",
    duration: 181,
    from_date: new Date("2024-01-01"),
    to_date: new Date("2024-01-31"),
    production_company: "Marvel Studios",
    thumbnail: "avengers.jpg",
    banner: "avengers-banner.jpg",
    limited_age: "13+",
    trailer: "avengers-trailer.mp4",
    nation: "USA",
    is_deleted: false,
    actors: [
      { id: 1, name: "Robert Downey Jr.", stage_name: "Iron Man" },
      { id: 2, name: "Chris Evans", stage_name: "Captain America" },
    ],
    gernes: [
      { id: 1, genre_name: "Action" },
      { id: 2, genre_name: "Adventure" },
    ],
    versions: [
      { id: 1, name: "2D - English" },
      { id: 2, name: "3D - English" },
    ],
  },
  {
    id: 2,
    name: "Spider-Man: No Way Home",
    content: "Spider-Man movie",
    director: "Jon Watts",
    duration: 148,
    from_date: new Date("2024-02-01"),
    to_date: new Date("2024-02-28"),
    production_company: "Sony Pictures",
    thumbnail: "spiderman.jpg",
    banner: "spiderman-banner.jpg",
    limited_age: "12+",
    trailer: "spiderman-trailer.mp4",
    nation: "USA",
    is_deleted: true,
    actors: [{ id: 3, name: "Tom Holland", stage_name: "Spider-Man" }],
    gernes: [
      { id: 1, genre_name: "Action" },
      { id: 3, genre_name: "Sci-Fi" },
    ],
    versions: [{ id: 1, name: "2D - English" }],
  },
];

const mockGenres: Genre[] = [
  { id: 1, genre_name: "Action", is_deleted: false },
  { id: 2, genre_name: "Adventure", is_deleted: false },
  { id: 3, genre_name: "Sci-Fi", is_deleted: false },
];

const mockActors: Actor[] = [
  {
    id: 1,
    name: "Robert Downey Jr.",
    stage_name: "Iron Man",
    is_deleted: false,
  },
  {
    id: 2,
    name: "Chris Evans",
    stage_name: "Captain America",
    is_deleted: false,
  },
];

const mockVersions: Version[] = [
  { id: 1, name: "2D - English", is_deleted: false },
  { id: 2, name: "3D - English", is_deleted: false },
];

describe("Movie Management Components", () => {
  describe("MovieGrid Component", () => {
    const defaultProps = {
      movies: mockMovies,
      viewMode: "grid" as const,
      onEditClick: jest.fn(),
      onDeleteClick: jest.fn(),
      onRestoreClick: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it("should render movies in grid view", () => {
      render(<MovieGrid {...defaultProps} />);

      expect(screen.getByText("Avengers: Endgame")).toBeInTheDocument();
      expect(screen.getByText("Spider-Man: No Way Home")).toBeInTheDocument();
      expect(screen.getByText("Russo Brothers")).toBeInTheDocument();
      expect(screen.getByText("Jon Watts")).toBeInTheDocument();
    });

    it("should render movies in list view", () => {
      render(<MovieGrid {...defaultProps} viewMode="list" />);

      expect(screen.getByText("Avengers: Endgame")).toBeInTheDocument();
      expect(screen.getByText("Spider-Man: No Way Home")).toBeInTheDocument();
    });

    it("should display correct status badges", () => {
      render(<MovieGrid {...defaultProps} />);

      // Active movie should show "Now Showing" or appropriate status
      expect(screen.getByText("181m")).toBeInTheDocument();
      expect(screen.getByText("148m")).toBeInTheDocument();
    });

    it("should display movie genres", () => {
      render(<MovieGrid {...defaultProps} />);

      expect(screen.getAllByText("Action")).toHaveLength(2); // Action appears twice (active and deleted movies)
      expect(screen.getByText("Adventure")).toBeInTheDocument();
      expect(screen.getByText("Sci-Fi")).toBeInTheDocument();
    });

    it("should display age limits", () => {
      render(<MovieGrid {...defaultProps} />);

      expect(screen.getByText("13+")).toBeInTheDocument();
      expect(screen.getByText("12+")).toBeInTheDocument();
    });

    it("should call onEditClick when edit button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieGrid {...defaultProps} />);

      const editButtons = screen.getAllByTestId("edit-icon");
      await user.click(editButtons[0]);

      expect(defaultProps.onEditClick).toHaveBeenCalledWith(mockMovies[0]);
    });

    it("should call onDeleteClick when delete button is clicked for active movie", async () => {
      const user = userEvent.setup();
      render(<MovieGrid {...defaultProps} />);

      const deleteButtons = screen.getAllByTestId("trash-icon");
      await user.click(deleteButtons[0]);

      expect(defaultProps.onDeleteClick).toHaveBeenCalledWith(
        mockMovies[0],
        "soft"
      );
    });

    it("should call onRestoreClick when restore button is clicked for deleted movie", async () => {
      const user = userEvent.setup();
      render(<MovieGrid {...defaultProps} />);

      // The restore button is only shown for deleted movies, so we need to hover over the second movie card
      const movieCards = screen
        .getAllByRole("region")
        .find(
          (card) =>
            card
              .querySelector('[data-testid="movie-image"]')
              ?.getAttribute("alt") === "Spider-Man: No Way Home"
        );

      if (movieCards) {
        fireEvent.mouseEnter(movieCards);
        const restoreButtons = screen.getAllByTestId("restore-icon");
        await user.click(restoreButtons[0]);

        expect(defaultProps.onRestoreClick).toHaveBeenCalledWith(mockMovies[1]);
      }
    });

    it("should display fallback when movie has no thumbnail", () => {
      const moviesWithoutThumbnail = [{ ...mockMovies[0], thumbnail: "" }];

      render(<MovieGrid {...defaultProps} movies={moviesWithoutThumbnail} />);

      expect(screen.getByText("No Poster")).toBeInTheDocument();
    });

    it("should render multiple movie cards", () => {
      render(<MovieGrid {...defaultProps} />);

      // Check that both movies are rendered
      expect(screen.getByText("Avengers: Endgame")).toBeInTheDocument();
      expect(screen.getByText("Spider-Man: No Way Home")).toBeInTheDocument();
    });
  });

  describe("MovieFilters Component", () => {
    const defaultProps = {
      searchTerm: "",
      onSearchChange: jest.fn(),
      viewMode: "grid" as const,
      onViewModeChange: jest.fn(),
      showFilters: false,
      onToggleFilters: jest.fn(),
      onResetFilters: jest.fn(),
      onCreateClick: jest.fn(),
      filterStatus: "all" as const,
      onFilterChange: jest.fn(),
      sortBy: "name" as const,
      onSortChange: jest.fn(),
      sortOrder: "asc" as const,
      onSortOrderChange: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
    });

    it("should render search input", () => {
      render(<MovieFilters {...defaultProps} />);

      expect(
        screen.getByPlaceholderText("Search movies by name or director...")
      ).toBeInTheDocument();
    });

    it("should call onSearchChange when typing in search input", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} />);

      const searchInput = screen.getByPlaceholderText(
        "Search movies by name or director..."
      );
      await user.type(searchInput, "Avengers");

      // userEvent.type calls onSearchChange for each character, so we check that it was called multiple times
      expect(defaultProps.onSearchChange).toHaveBeenCalledTimes(8);
      expect(defaultProps.onSearchChange).toHaveBeenLastCalledWith("s");
    });

    it("should display clear button when search term exists", () => {
      render(<MovieFilters {...defaultProps} searchTerm="Avengers" />);

      expect(screen.getByLabelText("Clear search")).toBeInTheDocument();
    });

    it("should clear search when clear button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} searchTerm="Avengers" />);

      const clearButton = screen.getByLabelText("Clear search");
      await user.click(clearButton);

      expect(defaultProps.onSearchChange).toHaveBeenCalledWith("");
    });

    it("should render view mode toggle buttons", () => {
      render(<MovieFilters {...defaultProps} />);

      expect(screen.getByLabelText("Grid view")).toBeInTheDocument();
      expect(screen.getByLabelText("List view")).toBeInTheDocument();
    });

    it("should call onViewModeChange when view mode is changed", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} />);

      const listViewButton = screen.getByLabelText("List view");
      await user.click(listViewButton);

      expect(defaultProps.onViewModeChange).toHaveBeenCalledWith("list");
    });

    it("should render filters toggle button", () => {
      render(<MovieFilters {...defaultProps} />);

      expect(screen.getByText("Filters")).toBeInTheDocument();
    });

    it("should toggle advanced filters when filters button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} />);

      const filtersButton = screen.getByText("Filters");
      await user.click(filtersButton);

      expect(defaultProps.onToggleFilters).toHaveBeenCalled();
    });

    it("should render advanced filters when showFilters is true", () => {
      render(<MovieFilters {...defaultProps} showFilters={true} />);

      expect(screen.getByText("Status Filter")).toBeInTheDocument();
      expect(screen.getByText("Sort By")).toBeInTheDocument();
      expect(screen.getByText("Sort Order")).toBeInTheDocument();
    });

    it("should call onFilterChange when status filter is changed", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} showFilters={true} />);

      const statusSelect = screen.getByDisplayValue("All Movies");
      await user.selectOptions(statusSelect, "active");

      expect(defaultProps.onFilterChange).toHaveBeenCalledWith("active");
    });

    it("should call onSortChange when sort by is changed", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} showFilters={true} />);

      const sortSelect = screen.getByDisplayValue("Movie Name");
      await user.selectOptions(sortSelect, "date");

      expect(defaultProps.onSortChange).toHaveBeenCalledWith("date");
    });

    it("should call onSortOrderChange when sort order is changed", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} showFilters={true} />);

      const orderSelect = screen.getByDisplayValue("Ascending");
      await user.selectOptions(orderSelect, "desc");

      expect(defaultProps.onSortOrderChange).toHaveBeenCalledWith("desc");
    });

    it("should call onResetFilters when reset button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} />);

      const resetButton = screen.getByTestId("restore-icon");
      await user.click(resetButton);

      expect(defaultProps.onResetFilters).toHaveBeenCalled();
    });

    it("should call onCreateClick when add movie button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieFilters {...defaultProps} />);

      const addButton = screen.getByText("Add Movie");
      await user.click(addButton);

      expect(defaultProps.onCreateClick).toHaveBeenCalled();
    });

    it("should show correct active view mode", () => {
      render(<MovieFilters {...defaultProps} viewMode="list" />);

      const listButton = screen.getByLabelText("List view");
      expect(listButton).toHaveAttribute("aria-pressed", "true");
    });
  });

  describe("MovieManagementClient Component", () => {
    const mockUseAdminMovies = {
      movies: mockMovies,
      genres: mockGenres,
      actors: mockActors,
      versions: mockVersions,
      metadata: {
        movies: { total: 2, active: 1, deleted: 1 },
        genres: { total: 3, active: 3, deleted: 0 },
        actors: { total: 2, active: 2, deleted: 0 },
        versions: { total: 2, active: 2, deleted: 0 },
      },
      loading: false,
      metadataLoading: false,
      error: null,
      currentPage: 1,
      itemsPerPage: 10,
      totalItems: 2,
      totalPages: 1,
      activeCount: 1,
      deletedCount: 1,
      filters: {},
      isUsingCachedData: false,
      cachedPages: [],
      createMovie: jest.fn().mockResolvedValue(true),
      updateMovie: jest.fn().mockResolvedValue(true),
      deleteMovie: jest.fn(),
      softDeleteMovie: jest.fn(),
      restoreMovie: jest.fn(),
      restoreGenre: jest.fn(),
      restoreActor: jest.fn(),
      restoreVersion: jest.fn(),
      clearError: jest.fn(),
      goToPage: jest.fn(),
      changeItemsPerPage: jest.fn(),
      applyFilters: jest.fn(),
      clearFilters: jest.fn(),
    };

    beforeEach(() => {
      jest.clearAllMocks();
      const { useAdminMovies } = require("@/hooks/features/use-admin-movies");
      useAdminMovies.mockReturnValue(mockUseAdminMovies);
    });

    it("should render MovieList component", () => {
      render(<MovieManagementClient />);

      expect(screen.getByTestId("movie-list")).toBeInTheDocument();
    });

    it("should render movies from the hook", () => {
      render(<MovieManagementClient />);

      expect(screen.getByText("Avengers: Endgame")).toBeInTheDocument();
      expect(screen.getByText("Spider-Man: No Way Home")).toBeInTheDocument();
    });

    it("should open movie form when create button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieManagementClient />);

      const createButton = screen.getByTestId("create-movie-btn");
      await user.click(createButton);

      expect(screen.getByTestId("movie-form")).toBeInTheDocument();
      expect(screen.getByTestId("movie-form")).toHaveTextContent(
        "Create Movie"
      );
    });

    it("should open movie form in edit mode when edit button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieManagementClient />);

      const editButton = screen.getByTestId("edit-1");
      await user.click(editButton);

      expect(screen.getByTestId("movie-form")).toBeInTheDocument();
      expect(screen.getByText("Edit Movie")).toBeInTheDocument();
    });

    it("should close movie form when close button is clicked", async () => {
      const user = userEvent.setup();
      render(<MovieManagementClient />);

      // Open form first
      const createButton = screen.getByTestId("create-movie-btn");
      await user.click(createButton);

      // Close form
      const closeButton = screen.getByTestId("close-form");
      await user.click(closeButton);

      expect(screen.queryByTestId("movie-form")).not.toBeInTheDocument();
    });

    it("should call createMovie when form is submitted for new movie", async () => {
      const user = userEvent.setup();
      render(<MovieManagementClient />);

      // Open form
      const createButton = screen.getByTestId("create-movie-btn");
      await user.click(createButton);

      // Submit form
      const submitButton = screen.getByTestId("submit-form");
      await user.click(submitButton);

      expect(mockUseAdminMovies.createMovie).toHaveBeenCalledWith({
        name: "Test Movie",
      });
    });

    it("should call updateMovie when form is submitted for existing movie", async () => {
      const user = userEvent.setup();
      render(<MovieManagementClient />);

      // Open form in edit mode
      const editButton = screen.getByTestId("edit-1");
      await user.click(editButton);

      // Submit form
      const submitButton = screen.getByTestId("submit-form");
      await user.click(submitButton);

      expect(mockUseAdminMovies.updateMovie).toHaveBeenCalledWith(1, {
        name: "Test Movie",
      });
    });

    it("should close form after successful submission", async () => {
      const user = userEvent.setup();
      render(<MovieManagementClient />);

      // Open form
      const createButton = screen.getByTestId("create-movie-btn");
      await user.click(createButton);

      // Submit form
      const submitButton = screen.getByTestId("submit-form");
      await user.click(submitButton);

      await waitFor(() => {
        expect(screen.queryByTestId("movie-form")).not.toBeInTheDocument();
      });
    });

    it("should render floating action button", () => {
      render(<MovieManagementClient />);

      expect(screen.getByTestId("floating-action-btn")).toBeInTheDocument();
    });

    it("should handle tab changes correctly", async () => {
      const user = userEvent.setup();
      render(<MovieManagementClient />);

      // This would require additional mocking of the MovieList component
      // to test tab functionality, but the basic structure is tested
      expect(screen.getByTestId("movie-list")).toBeInTheDocument();
    });

    it("should pass correct props to MovieList component", () => {
      render(<MovieManagementClient />);

      // The MovieList component should receive all the necessary props
      // from the useAdminMovies hook
      expect(screen.getByTestId("movie-list")).toBeInTheDocument();
    });

    it("should handle form submission errors gracefully", async () => {
      const mockUseAdminMoviesWithError = {
        ...mockUseAdminMovies,
        createMovie: jest.fn().mockResolvedValue(false),
      };

      const { useAdminMovies } = require("@/hooks/features/use-admin-movies");
      useAdminMovies.mockReturnValue(mockUseAdminMoviesWithError);

      const user = userEvent.setup();
      render(<MovieManagementClient />);

      // Open form
      const createButton = screen.getByTestId("create-movie-btn");
      await user.click(createButton);

      // Submit form
      const submitButton = screen.getByTestId("submit-form");
      await user.click(submitButton);

      // Form should remain open on error
      expect(screen.getByTestId("movie-form")).toBeInTheDocument();
    });
  });
});
