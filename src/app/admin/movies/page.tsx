"use client";

import { useEffect, useState } from "react";
import {
  Film, Languages, CalendarDays, Users, Video, Clapperboard,
  Timer, FilmIcon, LayoutList, AlarmClock, StickyNote, Image, Save, XCircle 
} from "lucide-react"
// 1️⃣ Movie Type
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
}

// 2️⃣ Main Component
export default function MovieManagementPage() {
  const [movies, setMovies] = useState<Movie[]>([
    {
      id: 1,
      nameEN: "Avengers: Infinity War",
      nameVN: "Avengers: Cuộc Chiến Vô Cực",
      fromDate: "2025-05-01",
      toDate: "2025-05-31",
      actor: "Iron Man, Thor, Captain America, Doctor Strange, Black Panther, Rocket, Groot, Thanos",
      production: "Marvel Cinematic Universe",
      director: "Joe Russo, Anthony Russo",
      duration: 160,
      version: "2D, 3D",
      type: ["Action", "Sci-Fi"],
      room: "Cinema Room 1",
      schedule: ["10:00", "13:30", "18:30"],
      content: "A group of heroes must unite to stop Thanos from collecting all Infinity Stones.",
      image: "https://image.tmdb.org/t/p/w200/7WsyChQLEftFiDOVTGkv3hFpyyt.jpg",
    },
    {
      id: 2,
      nameEN: "Doctor Strange",
      nameVN: "Doctor Strange: Phù Thủy Tối Thượng",
      fromDate: "2025-05-01",
      toDate: "2025-05-30",
      actor: "Benedict Cumberbatch, Chiwetel Ejiofor",
      production: "Marvel Cinematic Universe",
      director: "Scott Derrickson",
      duration: 115,
      version: "2D",
      type: ["Action", "Fantasy"],
      room: "Cinema Room 2",
      schedule: ["09:00", "15:00", "20:00"],
      content: "A neurosurgeon turned sorcerer battles dark forces in the multiverse.",
      image: "https://image.tmdb.org/t/p/w200/uGBVj3bEbCoobtGZjuPjLg0rUa.jpg",
    },
    {
      id: 3,
      nameEN: "Black Panther",
      nameVN: "Black Panther: Chiến Binh Báo Đen",
      fromDate: "2025-05-02",
      toDate: "2025-05-29",
      actor: "Chadwick Boseman, Michael B. Jordan",
      production: "Marvel Cinematic Universe",
      director: "Ryan Coogler",
      duration: 134,
      version: "3D",
      type: ["Action", "Adventure"],
      room: "Cinema Room 1",
      schedule: ["11:00", "17:00", "21:00"],
      content: "T'Challa returns to Wakanda to take his place as king and protect his nation.",
      image: "https://image.tmdb.org/t/p/w200/uxzzxijgPIYpTJvgCB6mQwVmgm.jpg",
    },
    {
      id: 4,
      nameEN: "The Matrix Resurrections",
      nameVN: "Ma Trận: Hồi Sinh",
      fromDate: "2025-06-01",
      toDate: "2025-06-30",
      actor: "Keanu Reeves, Carrie-Anne Moss",
      production: "Warner Bros.",
      director: "Lana Wachowski",
      duration: 148,
      version: "2D, IMAX",
      type: ["Action", "Sci-Fi"],
      room: "Cinema Room 1",
      schedule: ["09:30", "14:00", "19:00"],
      content: "Neo and Trinity return to the Matrix to fight a new enemy threatening their reality.",
      image: "https://image.tmdb.org/t/p/w200/8c4a8kE7PizaGQQnditMmI1MRC.jpg",
    },
    {
      id: 5,
      nameEN: "Dune: Part Two",
      nameVN: "Hành Tinh Cát: Phần Hai",
      fromDate: "2025-06-05",
      toDate: "2025-07-05",
      actor: "Timothée Chalamet, Zendaya",
      production: "Legendary Pictures",
      director: "Denis Villeneuve",
      duration: 165,
      version: "3D, IMAX",
      type: ["Sci-Fi", "Adventure"],
      room: "Cinema Room 2",
      schedule: ["10:30", "15:30", "20:30"],
      content: "Paul Atreides unites with the Fremen to wage war against the forces threatening Arrakis.",
      image: "https://image.tmdb.org/t/p/w200/mFbS5TwNUSXd0M0JKzS3xOMfIk.jpg",
    },
    {
      id: 6,
      nameEN: "Mission: Impossible - Fallout",
      nameVN: "Nhiệm Vụ Bất Khả Thi: Sụp Đổ",
      fromDate: "2025-06-10",
      toDate: "2025-07-10",
      actor: "Tom Cruise, Henry Cavill",
      production: "Paramount Pictures",
      director: "Christopher McQuarrie",
      duration: 147,
      version: "2D",
      type: ["Action", "Thriller"],
      room: "Cinema Room 1",
      schedule: ["08:00", "13:00", "18:00"],
      content: "Ethan Hunt and his team race against time to prevent a global catastrophe.",
      image: "https://image.tmdb.org/t/p/w200/AkJQpZp9WoNdj7pLYSj1L0RcMM.jpg",
    },
    {
      id: 7,
      nameEN: "The Batman",
      nameVN: "Người Dơi",
      fromDate: "2025-06-15",
      toDate: "2025-07-15",
      actor: "Robert Pattinson, Zoë Kravitz",
      production: "DC Films",
      director: "Matt Reeves",
      duration: 176,
      version: "2D, 3D",
      type: ["Action", "Crime"],
      room: "Cinema Room 2",
      schedule: ["11:30", "16:30", "21:30"],
      content: "Batman uncovers corruption in Gotham City while pursuing the Riddler.",
      image: "https://image.tmdb.org/t/p/w200/74xTEgt7R36FAMt8rJFWjdZq2Pe.jpg",
    },
    {
      id: 8,
      nameEN: "La La Land",
      nameVN: "Miền Đất Hứa",
      fromDate: "2025-06-01",
      toDate: "2025-06-30",
      actor: "Ryan Gosling, Emma Stone",
      production: "Summit Entertainment",
      director: "Damien Chazelle",
      duration: 128,
      version: "2D",
      type: ["Romance", "Musical"],
      room: "Cinema Room 1",
      schedule: ["09:00", "14:30", "20:00"],
      content: "A musician and an actress fall in love while pursuing their dreams in Los Angeles.",
      image: "https://image.tmdb.org/t/p/w200/uDO8zWDhfWwoFdKS4fzkUJt0Rf.jpg",
    },
    {
      id: 9,
      nameEN: "Spider-Man: No Way Home",
      nameVN: "Người Nhện: Không Còn Nhà",
      fromDate: "2025-06-20",
      toDate: "2025-07-20",
      actor: "Tom Holland, Zendaya, Benedict Cumberbatch",
      production: "Marvel Cinematic Universe",
      director: "Jon Watts",
      duration: 148,
      version: "2D, 3D",
      type: ["Action", "Adventure"],
      room: "Cinema Room 2",
      schedule: ["10:00", "15:00", "20:00"],
      content: "Spider-Man seeks Doctor Strange's help to fix his exposed identity, leading to multiversal chaos.",
      image: "https://image.tmdb.org/t/p/w200/1g0dhYtq4irTY1GPXvft6k4YLjm.jpg",
    },
    {
      id: 10,
      nameEN: "Inception",
      nameVN: "Kẻ Đánh Cắp Giấc Mơ",
      fromDate: "2025-06-01",
      toDate: "2025-06-30",
      actor: "Leonardo DiCaprio, Joseph Gordon-Levitt",
      production: "Warner Bros.",
      director: "Christopher Nolan",
      duration: 148,
      version: "2D",
      type: ["Sci-Fi", "Thriller"],
      room: "Cinema Room 1",
      schedule: ["08:30", "13:30", "18:30"],
      content: "A thief who steals secrets through dreams is tasked with planting an idea in a target's mind.",
      image: "https://image.tmdb.org/t/p/w200/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    },
    {
      id: 11,
      nameEN: "The Secret Garden",
      nameVN: "Khu Vườn Bí Mật",
      fromDate: "2025-06-05",
      toDate: "2025-07-05",
      actor: "Dixie Egerickx, Colin Firth",
      production: "StudioCanal",
      director: "Marc Munden",
      duration: 99,
      version: "2D",
      type: ["Family", "Fantasy"],
      room: "Cinema Room 2",
      schedule: ["09:00", "14:00", "19:00"],
      content: "A young girl discovers a magical garden that helps her heal and bring her family together.",
      image: "https://image.tmdb.org/t/p/w200/w6eGnnWzkAD8twduTxH6z6zSV.jpg",
    },
    {
      id: 12,
      nameEN: "Jurassic World: Dominion",
      nameVN: "Thế Giới Khủng Long: Lãnh Địa",
      fromDate: "2025-06-10",
      toDate: "2025-07-10",
      actor: "Chris Pratt, Bryce Dallas Howard",
      production: "Universal Pictures",
      director: "Colin Trevorrow",
      duration: 146,
      version: "3D, IMAX",
      type: ["Action", "Adventure"],
      room: "Cinema Room 1",
      schedule: ["10:30", "15:30", "20:30"],
      content: "Dinosaurs now live among humans, and Owen Grady must protect them from exploitation.",
      image: "https://image.tmdb.org/t/p/w200/kAVRgw7GgKqIeNIq8JTXJROgS.jpg",
    },
    {
      id: 13,
      nameEN: "The Grand Budapest Hotel",
      nameVN: "Khách Sạn Grand Budapest",
      fromDate: "2025-06-15",
      toDate: "2025-07-15",
      actor: "Ralph Fiennes, Tony Revolori",
      production: "Fox Searchlight Pictures",
      director: "Wes Anderson",
      duration: 99,
      version: "2D",
      type: ["Comedy", "Drama"],
      room: "Cinema Room 2",
      schedule: ["08:00", "13:00", "18:00"],
      content: "A concierge and his lobby boy embark on an adventure after inheriting a valuable painting.",
      image: "https://image.tmdb.org/t/p/w200/eWdyYQreja6JGCzqHWXpWHDnr.jpg",
    },
  ]);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [formMode, setFormMode] = useState<"add" | "edit" | null>(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState<boolean>(false);

  // Load movies from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("movies");
    if (stored) {
      setMovies(JSON.parse(stored));
    }
  }, []);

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
    } else if (formMode === "edit" && selectedMovie) {
      const updated = movies.map((m) => (m.id === selectedMovie.id ? { ...movie, id: selectedMovie.id } : m));
      saveMovies(updated);
    }
    resetForm();
  };

  // Handle deleting a movie
  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this record?")) {
      saveMovies(movies.filter((m) => m.id !== id));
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

  return (
    <div className="max-w-7xl mx-auto bg-gradient-to-b from-[#0A0A0A] to-[#1A1013] rounded-xl shadow-lg overflow-hidden">
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-4xl font-bold text-foreground bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  Movie Management
                </h1>
          <button
            className="flex items-center border border-[#33FF33] text-white px-3 py-1.5 rounded-md hover:bg-[#33FF33] hover:text-black transition-colors duration-200 text-sm font-medium shadow-glow-green"
            onClick={() => setFormMode("add")}
          >
            <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Movie
          </button>
        </div>

        {formMode ? (
          <MovieForm
            initialMovie={formMode === "edit" && selectedMovie ? selectedMovie : undefined}
            onSave={handleSave}
            onCancel={resetForm}
          />
        ) : (
          <div className="overflow-x-auto max-h-[70vh] relative">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 bg-[#0A0A0A] z-10 shadow-sm">
                <tr>
                  {[
                    "ID",
                    "EN Name",
                    "VN Name",
                    "From Date",
                    "To Date",
                    "Duration",
                    "Version",
                    "Actions",
                  ].map((header) => (
                    <th
                      key={header}
                      className="p-3 text-xs font-medium text-white uppercase tracking-wider text-shadow-glow"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {movies.map((m) => (
                  <tr
                    key={m.id}
                    className="border-b border-[#29161D] hover:bg-[#2A1C20] transition-colors duration-200"
                  >
                    <td className="p-3 text-white text-sm">{m.id}</td>
                    <td className="p-3 text-white text-sm font-medium">{m.nameEN}</td>
                    <td className="p-3 text-white text-sm">{m.nameVN}</td>
                    <td className="p-3 text-white text-sm">{m.fromDate}</td>
                    <td className="p-3 text-white text-sm">{m.toDate}</td>
                    <td className="p-3 text-white text-sm">{m.duration} min</td>
                    <td className="p-3 text-white text-sm">{m.version}</td>
                    <td className="p-3 flex space-x-2">
                      <button
                        className="flex items-center border border-[#FFFF33] text-white px-2 py-1 rounded-md hover:bg-[#FFFF33] hover:text-black transition-colors duration-200 text-xs font-medium shadow-glow-yellow"
                        onClick={() => openDetailsModal(m)}
                      >
                        <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                          />
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                          />
                        </svg>
                        Details
                      </button>
                      <button
                        className="flex items-center border border-[#33FF33] text-white px-2 py-1 rounded-md hover:bg-[#33FF33] hover:text-black transition-colors duration-200 text-xs font-medium shadow-glow-green"
                        onClick={() => {
                          setSelectedMovie(m);
                          setFormMode("edit");
                        }}
                      >
                        <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.536L16.732 3.732z"
                          />
                        </svg>
                        Edit
                      </button>
                      <button
                        className="flex items-center border border-[#FF3333] text-white px-2 py-1 rounded-md hover:bg-[#FF3333] hover:text-white transition-colors duration-200 text-xs font-medium shadow-glow-red"
                        onClick={() => handleDelete(m.id)}
                      >
                        <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5-4h4M4 7h16"
                          />
                        </svg>
                        Delete
                      </button>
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
        )}
      </div>



      {/* Details Modal */}  
{isDetailsModalOpen && selectedMovie && (
  <div className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50">
    <div className="bg-gradient-to-br from-[#0f0f0f] via-[#220d12] to-[#0f0f0f] rounded-2xl shadow-2xl p-6 max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto border border-[#FF3333]">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 border-b border-[#333] pb-3">
        <h2 className="text-2xl font-extrabold text-[#FFFF33] tracking-widest uppercase drop-shadow-glow flex items-center gap-2">
          <Film className="w-6 h-6 text-[#FFFF33]" />
          Movie Details
        </h2>
        <button
          className="text-white hover:text-[#FF3333] transition"
          onClick={closeDetailsModal}
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Info */}
      <div className="space-y-4 text-[#f0f0f0] text-base">
        {[
          { label: "English Name", icon: <Languages />, value: selectedMovie.nameEN },
          { label: "Vietnamese Name", icon: <Languages />, value: selectedMovie.nameVN },
          { label: "From Date", icon: <CalendarDays />, value: selectedMovie.fromDate },
          { label: "To Date", icon: <CalendarDays />, value: selectedMovie.toDate },
          { label: "Actors", icon: <Users />, value: selectedMovie.actor },
          { label: "Production Company", icon: <Clapperboard />, value: selectedMovie.production },
          { label: "Director", icon: <Video />, value: selectedMovie.director },
          { label: "Duration", icon: <Timer />, value: `${selectedMovie.duration} min` },
          { label: "Version", icon: <FilmIcon />, value: selectedMovie.version },
          { label: "Type", icon: <LayoutList />, value: selectedMovie.type.join(", ") },
          { label: "Cinema Room", icon: <AlarmClock />, value: selectedMovie.room },
          { label: "Schedule", icon: <AlarmClock />, value: selectedMovie.schedule.join(", ") },
          { label: "Content", icon: <StickyNote />, value: selectedMovie.content },
          {
            label: "Image URL",
            icon: <Image />,
            value: (
              <a
                href={selectedMovie.image}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#FFFF33] hover:underline break-words"
              >
                {selectedMovie.image}
              </a>
            ),
          },
        ].map((item, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="mt-1 text-[#FF3333]">{item.icon}</span>
            <div>
              <strong className="text-white uppercase font-semibold text-sm tracking-wide">{item.label}:</strong>{" "}
              {item.value}
            </div>
          </div>
        ))}

        {/* Image preview */}
        {selectedMovie.image && (
          <div>
            <div className="flex items-center gap-2 mt-6">
              <Image className="text-[#FF3333]" />
              <strong className="text-white uppercase font-semibold text-sm tracking-wide">
                Image Preview:
              </strong>
            </div>
            <div className="mt-2">
              <img
                src={selectedMovie.image}
                alt={selectedMovie.nameEN}
                className="w-full h-60 object-cover rounded-lg border border-[#FF3333] shadow-md"
                onError={(e) => {
                  e.currentTarget.src = "https://via.placeholder.com/150?text=Image+Not+Found";
                }}
              />
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 flex justify-end">
        <button
          className="border border-[#FFFF33] text-[#FFFF33] px-4 py-2 rounded-md hover:bg-[#FFFF33] hover:text-black transition-colors duration-200 font-semibold shadow-md"
          onClick={closeDetailsModal}
        >
          Close
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}

// 3️⃣ Form Component
interface MovieFormProps {
  initialMovie?: Movie;
  onSave: (movie: Movie) => void;
  onCancel: () => void;
}

function MovieForm({ initialMovie, onSave, onCancel }: MovieFormProps) {
  const [movie, setMovie] = useState<Movie>(
    initialMovie || {
      id: 0,
      nameEN: "",
      nameVN: "",
      fromDate: "",
      toDate: "",
      actor: "",
      production: "",
      director: "",
      duration: 0,
      version: "",
      type: [],
      room: "",
      schedule: [],
      content: "",
      image: "",
    }
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setMovie((prev) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setMovie((prev) => ({
      ...prev,
      type: checked ? [...prev.type, name] : prev.type.filter((t) => t !== name),
    }));
  };

  const handleScheduleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setMovie((prev) => ({
      ...prev,
      schedule: checked ? [...prev.schedule, value] : prev.schedule.filter((s) => s !== value),
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (movie.type.length === 0) {
      alert("Please select at least one movie type.");
      return;
    }
    if (movie.schedule.length === 0) {
      alert("Please select at least one schedule time.");
      return;
    }
    onSave(movie);
  };

  const movieTypes = ["Action", "Comedy", "Sci-Fi", "Romance"];
  const timeSlots = [
    "08:00",
    "09:00",
    "10:00",
    "11:00",
    "13:30",
    "14:30",
    "15:00",
    "17:00",
    "18:30",
    "19:00",
    "20:00",
    "21:00",
  ];
  const cinemaRooms = ["Cinema Room 1", "Cinema Room 2", "Cinema Room 3", "Cinema Room 4", "Cinema Room 5"];

   return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6 p-6 bg-gradient-to-b from-[#0A0A0A] to-[#1A1013] rounded-xl border border-[#FF3333] shadow-2xl shadow-[#FF3333]/20"
    >
      <h2 className="text-xl font-bold text-[#FFFF33] tracking-wider uppercase drop-shadow-glow">
        {initialMovie ? "🎬 Edit Movie" : "🎥 Add Movie"}
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { name: "nameEN", label: "English Name", type: "text", placeholder: "English Name" },
          { name: "nameVN", label: "Vietnamese Name", type: "text", placeholder: "Vietnamese Name" },
          { name: "fromDate", label: "From Date", type: "date" },
          { name: "toDate", label: "To Date", type: "date" },
          { name: "actor", label: "Actors", type: "text", placeholder: "Actors" },
          { name: "production", label: "Production Company", type: "text", placeholder: "Production Company" },
          { name: "director", label: "Director", type: "text", placeholder: "Director" },
          { name: "duration", label: "Duration (minutes)", type: "number", placeholder: "e.g. 120" },
          { name: "version", label: "Version", type: "text", placeholder: "e.g. 2D, 3D" },
        ].map((field) => (
          <div key={field.name}>
            <label className="block mb-1 text-xs font-semibold text-white uppercase tracking-wider text-shadow-glow">
              {field.label}*
            </label>
            <input
              type={field.type}
              name={field.name}
              value={movie[field.name as keyof Movie]}
              onChange={handleChange}
              placeholder={field.placeholder}
              required
              className="w-full p-2 border border-[#FF3333] rounded-md bg-[#1A1013] text-white placeholder-[#AAAAAA] focus:ring-1 focus:ring-[#FF3333] focus:outline-none shadow-glow text-sm"
            />
          </div>
        ))}

        {/* Type checkbox */}
        <div className="md:col-span-2">
          <label className="block mb-1 text-xs font-semibold text-white uppercase tracking-wider text-shadow-glow">
            Type*
          </label>
          <div className="flex flex-wrap gap-4">
            {movieTypes.map((type) => (
              <label key={type} className="flex items-center gap-1 text-sm text-white">
                <input
                  type="checkbox"
                  name={type}
                  checked={movie.type.includes(type)}
                  onChange={handleCheckboxChange}
                  className="h-4 w-4 text-[#FF3333] bg-[#1A1013] border-[#FF3333] rounded-sm focus:ring-[#FF3333]"
                />
                {type}
              </label>
            ))}
          </div>
        </div>

        {/* Cinema Room select */}
        <div>
          <label className="block mb-1 text-xs font-semibold text-white uppercase tracking-wider text-shadow-glow">
            Cinema Room*
          </label>
          <select
            name="room"
            value={movie.room}
            onChange={handleChange}
            required
            className="w-full p-2 bg-[#1A1013] text-white border border-[#FF3333] rounded-md focus:ring-1 focus:ring-[#FF3333] text-sm"
          >
            <option value="" className="text-[#888]">
              Select Room
            </option>
            {cinemaRooms.map((room) => (
              <option key={room} value={room}>
                {room}
              </option>
            ))}
          </select>
        </div>

        {/* Schedule checkbox */}
        <div className="md:col-span-2">
          <label className="block mb-1 text-xs font-semibold text-white uppercase tracking-wider text-shadow-glow">
            Schedule*
          </label>
          <div className="flex flex-wrap gap-4">
            {timeSlots.map((time) => (
              <label key={time} className="flex items-center gap-1 text-sm text-white">
                <input
                  type="checkbox"
                  value={time}
                  checked={movie.schedule.includes(time)}
                  onChange={handleScheduleChange}
                  className="h-4 w-4 text-[#FF3333] bg-[#1A1013] border-[#FF3333] rounded-sm focus:ring-[#FF3333]"
                />
                {time}
              </label>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="md:col-span-2">
          <label className="block mb-1 text-xs font-semibold text-white uppercase tracking-wider text-shadow-glow">
            Content*
          </label>
          <textarea
            name="content"
            value={movie.content}
            onChange={handleChange}
            placeholder="Content"
            required
            className="w-full p-2 h-28 resize-none border border-[#FF3333] rounded-md bg-[#1A1013] text-white placeholder-[#AAAAAA] focus:ring-1 focus:ring-[#FF3333] shadow-glow text-sm"
          />
        </div>

        {/* Image URL */}
        <div className="md:col-span-2">
          <label className="block mb-1 text-xs font-semibold text-white uppercase tracking-wider text-shadow-glow">
            Image URL*
          </label>
          <input
            type="text"
            name="image"
            value={movie.image}
            onChange={handleChange}
            placeholder="https://..."
            required
            className="w-full p-2 border border-[#FF3333] rounded-md bg-[#1A1013] text-white placeholder-[#AAAAAA] focus:ring-1 focus:ring-[#FF3333] shadow-glow text-sm"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 justify-end pt-2">
        <button
          type="submit"
          className="flex items-center gap-2 border border-[#33FF33] text-[#33FF33] px-4 py-2 rounded-md hover:bg-[#33FF33] hover:text-black transition duration-200 font-semibold shadow-md shadow-[#33FF33]/30"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="flex items-center gap-2 border border-[#FF3333] text-[#FF3333] px-4 py-2 rounded-md hover:bg-[#FF3333] hover:text-white transition duration-200 font-semibold shadow-md shadow-[#FF3333]/30"
        >
          <XCircle className="w-4 h-4" />
          Cancel
        </button>
      </div>
    </form>
  );
}