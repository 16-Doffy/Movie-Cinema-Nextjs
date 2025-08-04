import React from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { GenreManagement } from "../src/components/admin/movies/GenreManagement";
import { useGenreManagement } from "../src/hooks/features/useGenreManagement";
import { Genre } from "@/api/modules/movies";

// Mock the custom hook
jest.mock("../src/hooks/features/useGenreManagement");

// Simplified mock components
jest.mock(
  "../src/components/admin/movies/genre-management/GenreHeader",
  () => ({
    GenreHeader: ({ stats, onCreateClick }: any) => (
      <div data-testid="genre-header">
        <span data-testid="stats-total">{stats.total}</span>
        <span data-testid="stats-active">{stats.active}</span>
        <span data-testid="stats-deleted">{stats.deleted}</span>
        <button onClick={onCreateClick} data-testid="create-button">
          Create Genre
        </button>
      </div>
    ),
  })
);

jest.mock(
  "../src/components/admin/movies/genre-management/GenreFilters",
  () => ({
    GenreFilters: ({
      searchTerm,
      setSearchTerm,
      filterStatus,
      setFilterStatus,
      onResetFilters,
      onClearSearch,
    }: any) => (
      <div data-testid="genre-filters">
        <input
          data-testid="search-input"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Search genres..."
        />
        <select
          data-testid="filter-status"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="all">All</option>
          <option value="active">Active</option>
          <option value="deleted">Deleted</option>
        </select>
        <button onClick={onResetFilters} data-testid="reset-filters">
          Reset Filters
        </button>
        <button onClick={onClearSearch} data-testid="clear-search">
          Clear Search
        </button>
      </div>
    ),
  })
);

jest.mock("../src/components/admin/movies/genre-management/GenreForm", () => ({
  GenreForm: ({
    isCreating,
    formData,
    setFormData,
    onSubmit,
    onCancel,
    loading,
  }: any) => (
    <div data-testid="genre-form">
      <span data-testid="form-mode">{isCreating ? "creating" : "editing"}</span>
      <input
        data-testid="form-name-input"
        value={formData.name || ""}
        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        placeholder="Genre name"
      />
      <button onClick={onSubmit} data-testid="form-submit" disabled={loading}>
        {loading ? "Saving..." : "Save"}
      </button>
      <button onClick={onCancel} data-testid="form-cancel">
        Cancel
      </button>
    </div>
  ),
}));

jest.mock("../src/components/admin/movies/genre-management/GenreCard", () => ({
  GenreCard: ({ genre, onEdit, onDelete, onRestore }: any) => (
    <div data-testid={`genre-card-${genre.id}`}>
      <span data-testid={`genre-name-${genre.id}`}>{genre.name}</span>
      <span data-testid={`genre-status-${genre.id}`}>
        {genre.deletedAt ? "deleted" : "active"}
      </span>
      <button
        onClick={() => onEdit(genre)}
        data-testid={`edit-button-${genre.id}`}
      >
        Edit
      </button>
      {genre.deletedAt ? (
        <button
          onClick={() => onRestore(genre)}
          data-testid={`restore-button-${genre.id}`}
        >
          Restore
        </button>
      ) : (
        <button
          onClick={() => onDelete(genre)}
          data-testid={`delete-button-${genre.id}`}
        >
          Delete
        </button>
      )}
    </div>
  ),
}));

// Mock other components with minimal implementations
jest.mock(
  "../src/components/admin/movies/genre-management/GenreDeleteModal",
  () => ({
    GenreDeleteModal: ({ deleteDialog, onCancel, onConfirm, loading }: any) =>
      deleteDialog ? (
        <div data-testid="delete-modal">
          <span data-testid="delete-genre-name">{deleteDialog.name}</span>
          <button onClick={onCancel} data-testid="delete-cancel">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            data-testid="delete-confirm"
            disabled={loading}
          >
            {loading ? "Deleting..." : "Delete"}
          </button>
        </div>
      ) : null,
  })
);

jest.mock(
  "../src/components/admin/movies/genre-management/GenreEmptyState",
  () => ({
    GenreEmptyState: ({ searchTerm, filterStatus, onCreateClick }: any) => (
      <div data-testid="empty-state">
        <span data-testid="empty-search-term">{searchTerm}</span>
        <span data-testid="empty-filter-status">{filterStatus}</span>
        <button onClick={onCreateClick} data-testid="empty-create-button">
          Create First Genre
        </button>
      </div>
    ),
  })
);

jest.mock(
  "../src/components/admin/movies/genre-management/GenreErrorAlert",
  () => ({
    GenreErrorAlert: ({ error, onDismiss }: any) =>
      error ? (
        <div data-testid="error-alert">
          <span data-testid="error-message">{error}</span>
          <button onClick={onDismiss} data-testid="error-dismiss">
            Dismiss
          </button>
        </div>
      ) : null,
  })
);

jest.mock(
  "../src/components/admin/movies/genre-management/GenreLoadingSkeleton",
  () => ({
    GenreLoadingSkeleton: () => <div data-testid="loading-skeleton" />,
  })
);

jest.mock("@/components/ui/pagination", () => ({
  Pagination: ({
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange,
  }: any) => (
    <div data-testid="pagination">
      <span data-testid="current-page">{currentPage}</span>
      <span data-testid="total-pages">{totalPages}</span>
      <span data-testid="total-items">{totalItems}</span>
      <span data-testid="items-per-page">{itemsPerPage}</span>
      <button
        onClick={() => onPageChange(currentPage + 1)}
        data-testid="next-page"
        disabled={currentPage >= totalPages}
      >
        Next
      </button>
      <select
        data-testid="items-per-page-select"
        value={itemsPerPage}
        onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
      >
        <option value={9}>9</option>
        <option value={12}>12</option>
        <option value={18}>18</option>
        <option value={36}>36</option>
      </select>
    </div>
  ),
}));

jest.mock("@/components/ui/card", () => ({
  Card: ({ children, className }: any) => (
    <div data-testid="card" className={className}>
      {children}
    </div>
  ),
}));

jest.mock("lucide-react", () => ({
  TrendingUp: () => <div data-testid="trending-up-icon" />,
}));

// Test data
const mockGenres: Genre[] = [
  {
    id: "1",
    name: "Action",
    slug: "action",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    deletedAt: null,
  },
  {
    id: "2",
    name: "Comedy",
    slug: "comedy",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    deletedAt: null,
  },
  {
    id: "3",
    name: "Drama",
    slug: "drama",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-01-01T00:00:00Z",
    deletedAt: "2024-01-02T00:00:00Z",
  },
];

const mockStats = { total: 3, active: 2, deleted: 1 };

const mockUseGenreManagement = useGenreManagement as jest.MockedFunction<
  typeof useGenreManagement
>;

// Helper function for default mock return
const createMockReturn = (overrides = {}) => ({
  searchTerm: "",
  setSearchTerm: jest.fn(),
  filterStatus: "all",
  setFilterStatus: jest.fn(),
  editingGenre: null,
  isCreating: false,
  formData: {},
  setFormData: jest.fn(),
  loading: false,
  error: null,
  showDeleteDialog: null,
  setShowDeleteDialog: jest.fn(),
  currentPage: 1,
  itemsPerPage: 9,
  totalItems: 3,
  totalPages: 1,
  goToPage: jest.fn(),
  changeItemsPerPage: jest.fn(),
  genres: mockGenres,
  stats: mockStats,
  handleCreateClick: jest.fn(),
  handleEditClick: jest.fn(),
  handleCancelEdit: jest.fn(),
  handleSubmit: jest.fn(),
  handleDeleteClick: jest.fn(),
  confirmDelete: jest.fn(),
  handleRestoreClick: jest.fn(),
  handleResetFilters: jest.fn(),
  clearSearch: jest.fn(),
  dismissError: jest.fn(),
  ...overrides,
});

describe("GenreManagement", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockUseGenreManagement.mockReturnValue(createMockReturn());
  });

  describe("Basic Rendering", () => {
    it("renders the component with initial props", () => {
      render(
        <GenreManagement initialGenres={mockGenres} initialStats={mockStats} />
      );
      expect(screen.getByTestId("genre-header")).toBeInTheDocument();
      expect(screen.getByTestId("genre-filters")).toBeInTheDocument();
      expect(screen.getByTestId("stats-total")).toHaveTextContent("3");
      expect(screen.getByTestId("stats-active")).toHaveTextContent("2");
      expect(screen.getByTestId("stats-deleted")).toHaveTextContent("1");
    });

    it("renders genre cards when genres are available", () => {
      render(<GenreManagement />);
      expect(screen.getByTestId("genre-card-1")).toBeInTheDocument();
      expect(screen.getByTestId("genre-name-1")).toHaveTextContent("Action");
      expect(screen.getByTestId("genre-name-2")).toHaveTextContent("Comedy");
      expect(screen.getByTestId("genre-name-3")).toHaveTextContent("Drama");
    });
  });

  describe("External Create Trigger", () => {
    it("handles external create trigger", () => {
      const handleCreateClick = jest.fn();
      const onCreateTriggerReset = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({ handleCreateClick })
      );

      render(
        <GenreManagement
          externalCreateTrigger={true}
          onCreateTriggerReset={onCreateTriggerReset}
        />
      );

      expect(handleCreateClick).toHaveBeenCalledTimes(1);
      expect(onCreateTriggerReset).toHaveBeenCalledTimes(1);
    });
  });

  describe("Form States", () => {
    it("renders create form when isCreating is true", () => {
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          isCreating: true,
          formData: { name: "New Genre" },
        })
      );

      render(<GenreManagement />);

      expect(screen.getByTestId("genre-form")).toBeInTheDocument();
      expect(screen.getByTestId("form-mode")).toHaveTextContent("creating");
      expect(screen.getByTestId("form-name-input")).toHaveValue("New Genre");
    });

    it("renders edit form when editingGenre is set", () => {
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          editingGenre: mockGenres[0],
          formData: { name: "Action Updated" },
        })
      );

      render(<GenreManagement />);

      expect(screen.getByTestId("genre-form")).toBeInTheDocument();
      expect(screen.getByTestId("form-mode")).toHaveTextContent("editing");
    });
  });

  describe("Loading and Empty States", () => {
    it("renders loading skeleton when loading and not in form mode", () => {
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          loading: true,
          genres: [],
        })
      );

      render(<GenreManagement />);
      expect(screen.getByTestId("loading-skeleton")).toBeInTheDocument();
    });

    it("renders empty state when no genres and not loading", () => {
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          genres: [],
          loading: false,
        })
      );

      render(<GenreManagement />);
      expect(screen.getByTestId("empty-state")).toBeInTheDocument();
    });
  });

  describe("Error Handling", () => {
    it("renders error alert when error is present", () => {
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          error: "Failed to load genres",
        })
      );

      render(<GenreManagement />);
      expect(screen.getByTestId("error-alert")).toBeInTheDocument();
      expect(screen.getByTestId("error-message")).toHaveTextContent(
        "Failed to load genres"
      );
    });

    it("calls dismissError when error dismiss button is clicked", async () => {
      const dismissError = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          error: "Some error",
          dismissError,
        })
      );

      render(<GenreManagement />);
      await userEvent.click(screen.getByTestId("error-dismiss"));
      expect(dismissError).toHaveBeenCalledTimes(1);
    });
  });

  describe("Pagination", () => {
    it("renders pagination when there are multiple pages", () => {
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          totalPages: 3,
          currentPage: 2,
          totalItems: 25,
          itemsPerPage: 9,
        })
      );

      render(<GenreManagement />);
      expect(screen.getByTestId("pagination")).toBeInTheDocument();
      expect(screen.getByTestId("current-page")).toHaveTextContent("2");
    });

    it("handles page change", async () => {
      const goToPage = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          totalPages: 3,
          currentPage: 1,
          goToPage,
        })
      );

      render(<GenreManagement />);
      await userEvent.click(screen.getByTestId("next-page"));
      expect(goToPage).toHaveBeenCalledWith(2);
    });
  });

  describe("Delete Modal", () => {
    it("renders delete modal when showDeleteDialog is set", () => {
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          showDeleteDialog: mockGenres[0],
        })
      );

      render(<GenreManagement />);
      expect(screen.getByTestId("delete-modal")).toBeInTheDocument();
      expect(screen.getByTestId("delete-genre-name")).toHaveTextContent(
        "Action"
      );
    });

    it("handles delete confirmation", async () => {
      const confirmDelete = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          showDeleteDialog: mockGenres[0],
          confirmDelete,
        })
      );

      render(<GenreManagement />);
      await userEvent.click(screen.getByTestId("delete-confirm"));
      expect(confirmDelete).toHaveBeenCalledTimes(1);
    });
  });

  describe("User Actions", () => {
    it("handles genre creation", async () => {
      const handleCreateClick = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({ handleCreateClick })
      );

      render(<GenreManagement />);
      await userEvent.click(screen.getByTestId("create-button"));
      expect(handleCreateClick).toHaveBeenCalledTimes(1);
    });

    it("handles genre editing", async () => {
      const handleEditClick = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({ handleEditClick })
      );

      render(<GenreManagement />);
      await userEvent.click(screen.getByTestId("edit-button-1"));
      expect(handleEditClick).toHaveBeenCalledWith(mockGenres[0]);
    });

    it("handles search term change", async () => {
      const setSearchTerm = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({ setSearchTerm })
      );

      render(<GenreManagement />);
      const searchInput = screen.getByTestId("search-input");

      // Fix: Clear the input first, then type the full value
      await userEvent.clear(searchInput);
      await userEvent.type(searchInput, "action");

      // Fix: Check that setSearchTerm was called with each character
      expect(setSearchTerm).toHaveBeenCalledWith("a");
      expect(setSearchTerm).toHaveBeenCalledWith("c");
      expect(setSearchTerm).toHaveBeenLastCalledWith("n");
    });

    it("handles filter status change", async () => {
      const setFilterStatus = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({ setFilterStatus })
      );

      render(<GenreManagement />);
      await userEvent.selectOptions(
        screen.getByTestId("filter-status"),
        "active"
      );
      expect(setFilterStatus).toHaveBeenCalledWith("active");
    });

    it("handles form data change", async () => {
      const setFormData = jest.fn();
      mockUseGenreManagement.mockReturnValue(
        createMockReturn({
          isCreating: true,
          formData: { name: "" },
          setFormData,
        })
      );

      render(<GenreManagement />);
      const nameInput = screen.getByTestId("form-name-input");

      // Fix: Clear the input first, then type
      await userEvent.clear(nameInput);
      await userEvent.type(nameInput, "Horror");

      // Fix: Check that setFormData was called with each character update
      expect(setFormData).toHaveBeenCalledWith({ name: "H" });
      expect(setFormData).toHaveBeenCalledWith({ name: "o" });
      expect(setFormData).toHaveBeenLastCalledWith({ name: "r" });
    });
  });

  describe("Integration with useGenreManagement hook", () => {
    it("passes initial props to the hook", () => {
      render(
        <GenreManagement initialGenres={mockGenres} initialStats={mockStats} />
      );
      expect(mockUseGenreManagement).toHaveBeenCalledWith({
        initialGenres: mockGenres,
        initialStats: mockStats,
      });
    });

    it("uses default values when no initial props provided", () => {
      render(<GenreManagement />);
      expect(mockUseGenreManagement).toHaveBeenCalledWith({
        initialGenres: [],
        initialStats: { total: 0, active: 0, deleted: 0 },
      });
    });
  });
});
