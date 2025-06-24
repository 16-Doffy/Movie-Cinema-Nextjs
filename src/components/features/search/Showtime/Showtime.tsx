"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./Showtime.styles";
import { ShowtimeProps } from "./Showtime.types";

const Showtime = ({ movieId }: ShowtimeProps) => {
  const router = useRouter();
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTime, setSelectedTime] = useState<string>("");

  const availableDates = Array.from({ length: 5 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return date.toISOString().split("T")[0]; //convert day to iso form/ tách T là ptu đầu tiên là ngày
    //2023-06-24T00:00:00.000Z
  });

  const availableTimes = ["10:00", "14:00", "18:00", "21:00"];

  const handleBooking = () => {
    if (!selectedDate && !selectedTime) {
      alert("Vui lòng chọn ngày và giờ chiếu");
      return;
    }
    if (!selectedDate) {
      alert("Vui lòng chọn ngày chiếu");
      return;
    }
    if (!selectedTime) {
      alert("Vui lòng chọn giờ chiếu");
      return;
    }
    
    router.push(`/seat?movieId=${movieId}&date=${selectedDate}&time=${selectedTime}`);
  };

  return (
    <div className={styles.container}>
      <h2 className={styles.title}>Lịch Chiếu Phim</h2>

      <div className={styles.cinemaInfo}>
        <h3 className={styles.title}>Galaxy TixCiné Cinema</h3>

        <div className={styles.dateSelector}>
          {availableDates.map((date) => (
            <button
              key={date}
              className={`${styles.dateButton} ${
                selectedDate === date ? styles.active : ""
              }`}
              onClick={() => setSelectedDate((prev) => (prev === date ? "" : date))}
            >
              {new Date(date).toLocaleDateString("vi-VN", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
              })}
            </button>
          ))}
        </div>

        <div className={styles.timeSelector}>
          {availableTimes.map((time) => (
            <button
              key={time}
              className={`${styles.timeButton} ${
                selectedTime === time ? styles.active : ""
              }`}
              onClick={() => setSelectedTime((prev) => (prev === time ? "" : time))}
            >
              {time}
            </button>
          ))}
        </div>
      </div>

      <button
      style={{ margin: "auto" }}
        className={styles.bookButton}
        onClick={handleBooking}
      >
        <h1 className={styles.buttonTicket}>Đặt Vé Ngay</h1>
      </button>
    </div>
  );
};

export default Showtime;