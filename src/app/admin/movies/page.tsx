import { MovieManagementClient } from "./MovieManagementClient";
import { movieServerApi } from "@/api/modules/movies-server";

<<<<<<< HEAD
import { useEffect, useState } from "react";
import {Film, Languages, CalendarDays, Users, Video, Clapperboard, Timer, FilmIcon, LayoutList, AlarmClock, StickyNote, Image, ShieldCheck} from "lucide-react";
import MovieForm from "@/components/features/movies/MovieForm";
import { Button } from "@/components/ui/button";
import Modal from "@/components/ui/Modal/Modal";
import DeleteMovieModal from "@/components/features/movies/MovieConfirmation/DeleteMovieModal";
import SuccessToast from "@/components/features/movies/MovieSuccess/SuccessToast";
// Movie Type
interface Movie {
  id: number;
  nameEN: string;
  nameVN: string;
  fromDate: string;
  toDate: string;
  actor: string;
  production: string;
  director: string;
  duration: number;
  version: string;
  type: string[];
  room: string;
  schedule: string[];
  content: string;
  image: string;
  ageRating: string;
}

// Main Component
export default function MovieManagementPage() {
  const [movies, setMovies] = useState<Movie[]>([
    {
      id: 1,
      nameEN: "Avengers: Infinity War",
      nameVN: "Avengers: Cuộc Chiến Vô Cực",
      fromDate: "2025-05-01",
      toDate: "2025-05-31",
      actor: "Robert Downey Jr., Chris Hemsworth, Chris Evans, Benedict Cumberbatch, Chadwick Boseman",
      production: "Marvel Studios",
      director: "Joe Russo, Anthony Russo",
      duration: 160,
      version: "2D, 3D, IMAX",
      type: ["Action", "Sci-Fi", "Adventure"],
      room: "Cinema Room 1",
      schedule: ["10:00", "13:30", "18:30"],
      content: "The Avengers unite to stop Thanos from collecting the Infinity Stones.",
      image: "https://cdn-images.vtv.vn/2018/4/25/avengers-infinity-war-2018-8k-uhd-15246293531031621984231.jpg",
      ageRating: "13+",
    },
    {
      id: 2,
      nameEN: "The Grand Budapest Hotel",
      nameVN: "Khách Sạn Grand Budapest",
      fromDate: "2025-06-15",
      toDate: "2025-07-15",
      actor: "Ralph Fiennes, Tony Revolori, Saoirse Ronan",
      production: "Fox Searchlight Pictures",
      director: "Wes Anderson",
      duration: 99,
      version: "2D",
      type: ["Comedy", "Drama"],
      room: "Cinema Room 2",
      schedule: ["08:00", "13:00", "18:00"],
      content: "A concierge and his lobby boy embark on an adventure after inheriting a painting.",
      image: "https://wallpapers.com/images/featured/avengers-infinity-war-4yngzhbhqmtam73j.jpg",
      ageRating: "16+",
    },
    {
      id: 3,
      nameEN: "Dune: Part Two",
      nameVN: "Duna: Phần Hai",
      fromDate: "2025-06-01",
      toDate: "2025-06-30",
      actor: "Timothée Chalamet, Zendaya, Florence Pugh",
      production: "Warner Bros.",
      director: "Denis Villeneuve",
      duration: 166,
      version: "2D, IMAX",
      type: ["Sci-Fi", "Adventure"],
      room: "Cinema Room 3",
      schedule: ["11:00", "14:30", "20:00"],
      content: "Paul Atreides continues his journey to lead the Fremen against the empire.",
      image: "https://image.tmdb.org/t/p/w500/8b8R8l88Qje9dn9OE8v3J9vr0p.jpg",
      ageRating: "13+",
    },
    {
      id: 4,
      nameEN: "Spider-Man: Across the Spider-Verse",
      nameVN: "Người Nhện: Du Hành Vũ Trụ Nhện",
      fromDate: "2025-05-15",
      toDate: "2025-06-15",
      actor: "Shameik Moore, Hailee Steinfeld, Oscar Isaac",
      production: "Sony Pictures Animation",
      director: "Joaquim Dos Santos",
      duration: 140,
      version: "2D, 3D",
      type: ["Animation", "Action"],
      room: "Cinema Room 1",
      schedule: ["09:30", "12:30", "17:30"],
      content: "Miles Morales embarks on a multiversal adventure with new Spider-People.",
      image: "https://image.tmdb.org/t/p/w500/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
      ageRating: "7+",
    },
    {
      id: 5,
      nameEN: "Oppenheimer",
      nameVN: "Oppenheimer",
      fromDate: "2025-07-01",
      toDate: "2025-07-31",
      actor: "Cillian Murphy, Emily Blunt, Matt Damon",
      production: "Universal Pictures",
      director: "Christopher Nolan",
      duration: 180,
      version: "2D, IMAX",
      type: ["Biography", "Drama", "History"],
      room: "Cinema Room 4",
      schedule: ["10:30", "15:00", "19:30"],
      content: "The story of J. Robert Oppenheimer and the creation of the atomic bomb.",
      image: "https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
      ageRating: "16+",
    },
    {
      id: 6,
      nameEN: "Barbie",
      nameVN: "Barbie",
      fromDate: "2025-06-10",
      toDate: "2025-07-10",
      actor: "Margot Robbie, Ryan Gosling",
      production: "Warner Bros.",
      director: "Greta Gerwig",
      duration: 114,
      version: "2D",
      type: ["Comedy", "Fantasy"],
      room: "Cinema Room 2",
      schedule: ["09:00", "14:00", "18:30"],
      content: "Barbie ventures into the real world to find the source of her existential crisis.",
      image: "https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg",
      ageRating: "7+",
    },
    {
      id: 7,
      nameEN: "Black Panther: Wakanda Forever",
      nameVN: "Chiến Binh Báo Đen: Wakanda Muôn Năm",
      fromDate: "2025-05-20",
      toDate: "2025-06-20",
      actor: "Letitia Wright, Lupita Nyong'o, Danai Gurira",
      production: "Marvel Studios",
      director: "Ryan Coogler",
      duration: 161,
      version: "2D, 3D",
      type: ["Action", "Adventure"],
      room: "Cinema Room 3",
      schedule: ["11:30", "15:30", "20:30"],
      content: "Wakanda faces new threats while honoring the legacy of King T'Challa.",
      image: "https://image.tmdb.org/t/p/w500/sv1xJUazXeYqALzczSZ3O6nkH75.jpg",
      ageRating: "13+",
    },
    {
      id: 8,
      nameEN: "The Batman",
      nameVN: "Người Dơi",
      fromDate: "2025-06-05",
      toDate: "2025-07-05",
      actor: "Robert Pattinson, Zoë Kravitz, Paul Dano",
      production: "Warner Bros.",
      director: "Matt Reeves",
      duration: 176,
      version: "2D, IMAX",
      type: ["Action", "Crime", "Drama"],
      room: "Cinema Room 1",
      schedule: ["10:00", "14:00", "19:00"],
      content: "Batman uncovers corruption in Gotham while hunting a serial killer.",
      image: "https://image.tmdb.org/t/p/w500/74xTEgt7R36FQSVAO7rfaMkr9Nj.jpg",
      ageRating: "16+",
    },
    {
      id: 9,
      nameEN: "Everything Everywhere All at Once",
      nameVN: "Mọi Thứ Ở Mọi Nơi Cùng Một Lúc",
      fromDate: "2025-07-10",
      toDate: "2025-08-10",
      actor: "Michelle Yeoh, Stephanie Hsu, Jamie Lee Curtis",
      production: "A24",
      director: "Daniel Kwan, Daniel Scheinert",
      duration: 139,
      version: "2D",
      type: ["Action", "Comedy", "Sci-Fi"],
      room: "Cinema Room 2",
      schedule: ["08:30", "13:30", "18:30"],
      content: "A woman discovers she must connect with parallel universes to save reality.",
      image: "https://image.tmdb.org/t/p/w500/w3LxiVYdWWRvEVdn5RYq6j4VY0.jpg",
      ageRating: "16+",
    },
    {
      id: 10,
      nameEN: "Top Gun: Maverick",
      nameVN: "Phi Công Siêu Đẳng Maverick",
      fromDate: "2025-06-20",
      toDate: "2025-07-20",
      actor: "Tom Cruise, Miles Teller, Jennifer Connelly",
      production: "Paramount Pictures",
      director: "Joseph Kosinski",
      duration: 130,
      version: "2D, IMAX",
      type: ["Action", "Drama"],
      room: "Cinema Room 3",
      schedule: ["10:30", "15:00", "20:00"],
      content: "Maverick trains a new generation of pilots for a dangerous mission.",
      image: "https://image.tmdb.org/t/p/w500/62HCnUTziyWcpDaBO2i1DX17ljH.jpg",
      ageRating: "13+",
    },
    {
      id: 11,
      nameEN: "Parasite",
      nameVN: "Ký Sinh Trùng",
      fromDate: "2025-05-25",
      toDate: "2025-06-25",
      actor: "Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong",
      production: "CJ Entertainment",
      director: "Bong Joon-ho",
      duration: 132,
      version: "2D",
      type: ["Drama", "Thriller"],
      room: "Cinema Room 4",
      schedule: ["09:00", "14:00", "19:00"],
      content: "A poor family schemes to infiltrate a wealthy household, with unexpected consequences.",
      image: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
      ageRating: "18+",
    },
    {
      id: 12,
      nameEN: "Coco",
      nameVN: "Hành Trình Của Miguel",
      fromDate: "2025-06-01",
      toDate: "2025-07-01",
      actor: "Anthony Gonzalez, Gael García Bernal",
      production: "Pixar Animation Studios",
      director: "Lee Unkrich",
      duration: 105,
      version: "2D, 3D",
      type: ["Animation", "Family"],
      room: "Cinema Room 1",
      schedule: ["08:30", "12:30", "16:30"],
      content: "A boy journeys to the Land of the Dead to uncover his family's musical legacy.",
      image: "https://image.tmdb.org/t/p/w500/gGEsBPAijhVUFoiNpgZXqRVWJt2.jpg",
      ageRating: "7+",
    },
    {
      id: 13,
      nameEN: "Interstellar",
      nameVN: "Hố Đen Tử Thần",
      fromDate: "2025-07-15",
      toDate: "2025-08-15",
      actor: "Matthew McConaughey, Anne Hathaway, Jessica Chastain",
      production: "Paramount Pictures",
      director: "Christopher Nolan",
      duration: 169,
      version: "2D, IMAX",
      type: ["Sci-Fi", "Drama"],
      room: "Cinema Room 2",
      schedule: ["10:00", "14:30", "19:30"],
      content: "A team of astronauts travels through a wormhole to find a new home for humanity.",
      image: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
      ageRating: "13+",
    },
  ]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);
  const [showSuccess, setShowSuccess] = useState<{ open: boolean; message: string }>({ open: false, message: "" });
  const [confirmDelete, setConfirmDelete] = useState<Movie | null>(null);
=======
// Server Component - fetches data on the server
export default async function AdminMoviesPage() {
  try {
    // Fetch initial data on the server (public endpoints only)
    const [moviesData, genresData, actorsData] = await Promise.all([
      movieServerApi.getAllMovies(),
      movieServerApi.getAllGenres(),
      movieServerApi.getAllActors(),
    ]);

    // Filter active data
    const activeGenres = genresData.filter((genre) => !genre.is_deleted);
    const activeActors = actorsData.filter((actor) => !actor.is_deleted);
>>>>>>> feature/ticket-booking-management

    // Versions require authentication, so we'll fetch them on the client-side
    const activeVersions: any[] = [];

<<<<<<< HEAD
  // Save movies to localStorage and update state
  const saveMovies = (movies: Movie[]) => {
    localStorage.setItem("movies", JSON.stringify(movies));
    setMovies(movies);
  };

  // Handle saving a movie (add or edit)
  const handleSave = (movie: Movie) => {
    if (formMode === "add") {
      movie.id = Date.now();
      saveMovies([...movies, movie]);
      setShowSuccess({ open: true, message: "Movie added successfully!" });
    } else if (formMode === "edit" && selectedMovie) {
      const updated = movies.map((m) => (m.id === selectedMovie.id ? { ...movie, id: selectedMovie.id } : m));
      saveMovies(updated);
      setShowSuccess({ open: true, message: "Movie updated successfully!" });
    }
    resetForm();
  };

  // Handle deleting a movie
  const handleDelete = (movie: Movie) => {
    setConfirmDelete(movie);
  };

  const confirmDeleteMovie = () => {
    if (confirmDelete) {
      saveMovies(movies.filter((m) => m.id !== confirmDelete.id));
      setShowSuccess({ open: true, message: "Movie deleted successfully!" });
      setConfirmDelete(null);
    }
  };

  // Reset form state
  const resetForm = () => {
    setFormMode(null);
    setSelectedMovie(null);
  };

  // Open details modal for a movie
  const openDetailsModal = (movie: Movie) => {
    setSelectedMovie(movie);
    setIsDetailsModalOpen(true);
  };

  // Close details modal
  const closeDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedMovie(null);
  };

  // Convert Movie[] to MovieListProps['movies']
  const movieListData = movies.map((m) => ({
    id: m.id.toString(),
    title: m.nameEN,
    poster: m.image,
    rating: 5, // hoặc lấy từ dữ liệu nếu có
    duration: m.duration + ' min',
    genre: m.type,
    releaseDate: m.fromDate,
    description: m.content,
    showtimes: m.schedule,
  }));

  // Table header for admin
  const renderAdminTable = () => (
    <div className="overflow-x-auto max-h-[70vh] relative">
      <table className="w-full border-collapse text-left">
        <thead className="sticky top-0 bg-[#0A0A0A] z-10 shadow-sm">
          <tr>
            {["ID", "EN Name", "VN Name", "From Date", "To Date", "Duration", "Version", "Age", "Actions"].map(
              (header) => (
                <th
                  key={header}
                  className="p-3 text-xs font-medium text-white uppercase tracking-wider text-shadow-glow"
                >
                  {header}
                </th>
              )
            )}
          </tr>
        </thead>
        <tbody>
          {movies.map((m) => (
            <tr
              key={m.id}
              className="group border-b border-[#29161D] hover:bg-[#2A1C20] transition-colors duration-200"
            >
              <td className="p-3 text-white text-sm">{m.id}</td>
              <td className="p-3 text-white text-sm font-medium">{m.nameEN}</td>
              <td className="p-3 text-white text-sm">{m.nameVN}</td>
              <td className="p-3 text-white text-sm">{m.fromDate}</td>
              <td className="p-3 text-white text-sm">{m.toDate}</td>
              <td className="p-3 text-white text-sm">{m.duration} min</td>
              <td className="p-3 text-white text-sm">{m.version}</td>
              <td className="p-3 text-white text-sm">{m.ageRating}</td>
              <td className="p-3">
                <div className="flex space-x-2 opacity-0 group-hover:opacity-100 group-hover:pointer-events-auto pointer-events-none transition-opacity duration-200">
                  <Button
                    className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg shadow"
                    onClick={() => openDetailsModal(m)}
                  >
                    Details
                  </Button>
                  <Button
                    className="bg-pink-600 hover:bg-pink-700 text-white font-semibold px-4 py-2 rounded-lg shadow"
                    onClick={() => {
                      setSelectedMovie(m);
                      setFormMode('edit');
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2 rounded-xl shadow transition"
                    onClick={() => handleDelete(m)}
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
          {movies.length === 0 && (
            <tr>
              <td colSpan={8} className="text-center py-10 text-white text-lg">
                No movies found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );

  useEffect(() => {
    if (showSuccess.open) {
      const timer = setTimeout(() => setShowSuccess({ open: false, message: "" }), 2500);
      return () => clearTimeout(timer);
    }
  }, [showSuccess.open]);

  return (
    <div className="max-w-7xl mx-auto bg-gradient-to-b from-[#0A0A0A] to-[#1A1013] rounded-xl shadow-lg overflow-hidden">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            Movie Management
          </h1>
          <Button
            className="flex items-center gap-1 bg-gradient-to-r from-[#FF3366] via-[#FF3333] to-[#1A1013] hover:from-[#FF5F8F] hover:to-[#2A1C20] text-white font-bold border-none shadow-lg px-4 py-2 text-base rounded-lg transition-all duration-200"
            onClick={() => setFormMode('add')}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Movie
          </Button>
        </div>

        {formMode ? (
          <MovieForm
            initialMovie={formMode === "edit" && selectedMovie ? selectedMovie : undefined}
            onSave={handleSave}
            onCancel={resetForm}
          />
        ) : (
          renderAdminTable()
        )}
      </div>

      {isDetailsModalOpen && selectedMovie && (
        <Modal isOpen={isDetailsModalOpen} onClose={closeDetailsModal}>
          <div className="fixed inset-0 w-full h-full z-50 bg-gradient-to-br from-[#18122B] via-[#2D0B13] to-[#18122B] flex items-center justify-center overflow-y-auto">
            <div className="relative w-full h-full max-w-6xl max-h-[95vh] bg-gradient-to-br from-[#18122B] via-[#2D0B13] to-[#18122B] border-4 border-[#FF3333] shadow-2xl rounded-lg mx-auto flex flex-col p-0 sm:p-8 overflow-y-auto">
              {/* Nút đóng */}
              <Button variant="ghost" className="absolute top-4 right-6 text-[#FF3333] hover:text-[#FFD6D6] p-2 z-10" onClick={closeDetailsModal}>
                <svg className="h-8 w-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </Button>
              {/* Header */}
              <div className="flex items-center gap-4 mb-6 border-b-2 border-[#FF3333] pb-4 pt-6 px-4">
                <Film className="w-10 h-10 text-[#FF3333] flex-shrink-0" />
                <h2 className="text-3xl font-extrabold text-[#FF3333] tracking-widest uppercase drop-shadow-glow">Movie Details</h2>
              </div>
              {/* Age Rating badge */}
              <div className="flex items-center gap-3 mb-6 px-4">
                <ShieldCheck className="w-7 h-7 text-[#FF3333]" />
                <span className="uppercase font-bold text-base text-white">Age Rating:</span>
                <span
                  className={`
                    inline-block px-4 py-1.5 rounded-full font-bold text-base ml-2 border border-white shadow
                    ${selectedMovie.ageRating === '18+' ? 'bg-red-600 text-white'
                      : selectedMovie.ageRating === '16+' ? 'bg-orange-500 text-white'
                      : selectedMovie.ageRating === '13+' ? 'bg-blue-600 text-white'
                      : selectedMovie.ageRating === 'All' ? 'bg-green-600 text-white'
                      : 'bg-gray-400 text-white'}
                  `}
                >
                  {selectedMovie.ageRating || 'N/A'}
                </span>
              </div>
              {/* Thông tin phim */}
              <div className="space-y-4 text-[#f0f0f0] text-base px-4 flex-1 overflow-y-auto">
                {[ 
                  { label: "English Name", icon: <Languages className="text-[#FF3333]" />, value: selectedMovie.nameEN },
                  { label: "Vietnamese Name", icon: <Languages className="text-[#FF3333]" />, value: selectedMovie.nameVN },
                  { label: "From Date", icon: <CalendarDays className="text-[#FF3333]" />, value: selectedMovie.fromDate },
                  { label: "To Date", icon: <CalendarDays className="text-[#FF3333]" />, value: selectedMovie.toDate },
                  { label: "Actors", icon: <Users className="text-[#33FF33]" />, value: selectedMovie.actor },
                  { label: "Production Company", icon: <Clapperboard className="text-[#33FF33]" />, value: selectedMovie.production },
                  { label: "Director", icon: <Video className="text-[#33FF33]" />, value: selectedMovie.director },
                  { label: "Duration", icon: <Timer className="text-[#FF3333]" />, value: `${selectedMovie.duration} min` },
                  { label: "Version", icon: <FilmIcon className="text-[#FF3333]" />, value: selectedMovie.version },
                  { label: "Type", icon: <LayoutList className="text-[#FF3333]" />, value: selectedMovie.type.join(", ") },
                  { label: "Cinema Room", icon: <AlarmClock className="text-[#FF3333]" />, value: selectedMovie.room },
                  { label: "Schedule", icon: <AlarmClock className="text-[#FF3333]" />, value: selectedMovie.schedule.join(", ") },
                  { label: "Content", icon: <StickyNote className="text-[#FF3333]" />, value: selectedMovie.content },
                  {
                    label: "Image URL",
                    icon: <Image className="text-[#FF3333]" />,
                    value: (
                      <a
                        href={selectedMovie.image}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#FF3333] hover:underline break-words"
                      >
                        {selectedMovie.image}
                      </a>
                    ),
                  },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-start gap-4">
                    <span className="mt-1">{item.icon}</span>
                    <div>
                      <strong className="text-white uppercase font-semibold text-base tracking-wide">{item.label}:</strong>{" "}
                      <span className="text-[#f0f0f0]">{item.value}</span>
                    </div>
                  </div>
                ))}
                {/* Image preview */}
                {selectedMovie.image && (
                  <div>
                    <div className="flex items-center gap-2 mt-6">
                      <Image className="text-[#FF3333]" />
                      <strong className="text-white uppercase font-semibold text-base tracking-wide">
                        Image Preview:
                      </strong>
                    </div>
                    <div className="mt-2">
                      <img
                        src={selectedMovie.image}
                        alt={selectedMovie.nameEN}
                        className="w-full h-[300px] object-cover rounded-xl border-2 border-[#FF3333] shadow-lg"
                        onError={(e) => {
                          e.currentTarget.src = 'https://via.placeholder.com/150?text=Image+Not+Found';
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>
              {/* Footer */}
              <div className="mt-8 flex justify-end px-4 pb-6">
                <Button
                  variant="outline"
                  className="border-[#FF3333] text-[#FF3333] hover:bg-[#FF3333] hover:text-white font-semibold shadow-md px-6 py-2 text-base rounded-lg"
                  onClick={closeDetailsModal}
                >
                  Close
                </Button>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* DeleteMovieModal cho xác nhận xóa */}
      <DeleteMovieModal
        open={!!confirmDelete}
        movie={confirmDelete}
        onConfirm={confirmDeleteMovie}
        onCancel={() => setConfirmDelete(null)}
      />

      {/* SuccessToast cho thông báo thành công */}
      <SuccessToast open={showSuccess.open} message={showSuccess.message} />
    </div>
  );
=======
    return (
      <div className="container mx-auto px-4 py-8">
        <MovieManagementClient
          initialMovies={moviesData}
          initialGenres={activeGenres}
          initialActors={activeActors}
          initialVersions={activeVersions}
        />
      </div>
    );
  } catch (error) {
    // Error boundary for server-side errors
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="p-4 bg-red-900/20 border border-red-500/30 rounded-lg">
              <h2 className="text-xl font-semibold text-red-200 mb-2">
                Failed to Load Movies
              </h2>
              <p className="text-red-300">
                {error instanceof Error
                  ? error.message
                  : "An unexpected error occurred"}
              </p>
              <p className="text-red-400 text-sm mt-2">
                Please refresh the page or contact support if the issue
                persists.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }
>>>>>>> feature/ticket-booking-management
}
