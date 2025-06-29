import React, { useState } from "react";
import { Movie, MovieFormProps } from "./MovieForm.types";
import { movieFormStyles } from "./MovieForm.styles";

const movieTypes = ["Action", "Comedy", "Sci-Fi", "Romance"];
const timeSlots = [
  "08:00", "09:00", "10:00", "11:00", "13:30", "14:30", "15:00", "17:00", "18:30", "19:00", "20:00", "21:00",
];
const cinemaRooms = [
  "Cinema Room 1", "Cinema Room 2", "Cinema Room 3", "Cinema Room 4", "Cinema Room 5"
];
const ageRatings = ["All", "13+", "16+", "18+"];

const MovieForm = ({ initialMovie, onSave, onCancel }: MovieFormProps) => {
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
      ageRating: "All",
    }
  );

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setMovie((prev: Movie) => ({ ...prev, [name]: value }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setMovie((prev: Movie) => ({
      ...prev,
      type: checked ? [...prev.type, name] : prev.type.filter((t) => t !== name),
    }));
  };

  const handleScheduleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setMovie((prev: Movie) => ({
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

  return (
    <form
      onSubmit={handleSubmit}
      className={movieFormStyles.form}
    >
      <h2 className={movieFormStyles.title}>
        {initialMovie ? "🎬 Edit Movie" : "🎥 Add Movie"}
      </h2>
      <div className={movieFormStyles.grid}>
        {/* Basic fields */}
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
            <label className={movieFormStyles.label}>
              {field.label}*
            </label>
            <input
              type={field.type}
              name={field.name}
              value={movie[field.name as keyof Movie]}
              onChange={handleChange}
              placeholder={field.placeholder}
              required
              className={movieFormStyles.input}
            />
          </div>
        ))}

        {/* Type checkbox */}
        <div className="md:col-span-2">
          <label className={movieFormStyles.label}>Type*</label>
          <div className="flex flex-wrap gap-4">
            {movieTypes.map((type) => (
              <label key={type} className="flex items-center gap-1 text-sm text-white">
                <input
                  type="checkbox"
                  name={type}
                  checked={movie.type.includes(type)}
                  onChange={handleCheckboxChange}
                  className={movieFormStyles.checkbox}
                />
                {type}
              </label>
            ))}
          </div>
        </div>

        {/* Cinema Room select */}
        <div>
          <label className={movieFormStyles.label}>Cinema Room*</label>
          <select
            name="room"
            value={movie.room}
            onChange={handleChange}
            required
            className={movieFormStyles.select}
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
          <label className={movieFormStyles.label}>Schedule*</label>
          <div className="flex flex-wrap gap-4">
            {timeSlots.map((time) => (
              <label key={time} className="flex items-center gap-1 text-sm text-white">
                <input
                  type="checkbox"
                  value={time}
                  checked={movie.schedule.includes(time)}
                  onChange={handleScheduleChange}
                  className={movieFormStyles.checkbox}
                />
                {time}
              </label>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="md:col-span-2">
          <label className={movieFormStyles.label}>Content*</label>
          <textarea
            name="content"
            value={movie.content}
            onChange={handleChange}
            placeholder="Content"
            required
            className={movieFormStyles.textarea}
          />
        </div>

        {/* Image URL */}
        <div className="md:col-span-2">
          <label className={movieFormStyles.label}>Image URL*</label>
          <input
            type="text"
            name="image"
            value={movie.image}
            onChange={handleChange}
            placeholder="https://..."
            required
            className={movieFormStyles.input}
          />
        </div>

        {/* Age Rating */}
        <div>
          <label className={movieFormStyles.label}>Age Rating*</label>
          <select
            name="ageRating"
            value={movie.ageRating}
            onChange={handleChange}
            required
            className={movieFormStyles.select}
          >
            {ageRatings.map((age) => (
              <option key={age} value={age}>{age}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Action Buttons */}
      <div className={movieFormStyles.buttonGroup}>
        <button
          type="submit"
          className={movieFormStyles.saveButton}
        >
          Save
        </button>
        <button
          type="button"
          onClick={onCancel}
          className={movieFormStyles.cancelButton}
        >
          Cancel
        </button>
      </div>
    </form>
  );
};

export default MovieForm;
