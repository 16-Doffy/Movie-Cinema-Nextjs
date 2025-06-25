import { useState, useEffect } from "react";
import { EmployeeBookingSchedule, API_URL } from "@/constants/employee-booking";

export function useSchedules(movieId: number | null) {
  const [schedules, setSchedules] = useState<EmployeeBookingSchedule[]>([]);
  const [allSchedules, setAllSchedules] = useState<EmployeeBookingSchedule[]>([]);
  const [selectedSchedule, setSelectedSchedule] = useState<EmployeeBookingSchedule | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [availableDates, setAvailableDates] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [timeout, setTimeout] = useState(false);

  const fetchSchedules = async (movieId: number) => {
    try {
      setLoading(true);
      setTimeout(false);
      
      const token = sessionStorage.getItem("access_token");
      const response = await fetch(`${API_URL}/schedules`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const responseData = await response.json();

      const data = Array.isArray(responseData) ? responseData : responseData.data || [];

      if (!Array.isArray(data)) {
        console.error("Schedules data is not an array:", responseData);
        setSchedules([]);
        return;
      }

      // Filter schedules for the selected movie
      const movieSchedules = data.filter(
        (schedule: EmployeeBookingSchedule) =>
          schedule.movie && schedule.movie.id === movieId
      );

      setAllSchedules(movieSchedules);

      // Extract unique dates
      const uniqueDates = Array.from(
        new Set(
          movieSchedules.map((schedule: EmployeeBookingSchedule) =>
            new Date(schedule.start_movie_time).toDateString()
          )
        )
      ).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

      setAvailableDates(uniqueDates);

      // Set first available date if none selected
      if (uniqueDates.length > 0 && !selectedDate) {
        const firstDate = uniqueDates[0];
        setSelectedDate(firstDate);
        filterSchedulesByDate(movieSchedules, firstDate);
      } else if (selectedDate) {
        filterSchedulesByDate(movieSchedules, selectedDate);
      } else {
        setSchedules(movieSchedules);
      }

      if (movieSchedules.length > 0) {
        setTimeout(false);
      }
    } catch (error) {
      console.error("Error fetching schedules:", error);
    } finally {
      setLoading(false);
    }
  };

  const filterSchedulesByDate = (movieSchedules: EmployeeBookingSchedule[], date: string) => {
    const filteredSchedules = movieSchedules.filter(
      (schedule: EmployeeBookingSchedule) =>
        new Date(schedule.start_movie_time).toDateString() === date
    );
    setSchedules(filteredSchedules);
  };

  const handleDateSelection = (date: string) => {
    setSelectedDate(date);
    filterSchedulesByDate(allSchedules, date);
    setSelectedSchedule(null);
  };

  useEffect(() => {
    if (movieId) {
      setTimeout(false);
      
      const timeoutId = window.setTimeout(() => {
        if (schedules.length === 0) {
          setTimeout(true);
        }
      }, 3000);

      fetchSchedules(movieId);

      return () => clearTimeout(timeoutId);
    } else {
      setSchedules([]);
      setTimeout(false);
      setSelectedDate(null);
      setAvailableDates([]);
      setAllSchedules([]);
    }
  }, [movieId]);

  const resetSchedule = () => {
    setSelectedSchedule(null);
    setSelectedDate(null);
    setSchedules([]);
    setAllSchedules([]);
    setAvailableDates([]);
  };

  return {
    schedules,
    selectedSchedule,
    setSelectedSchedule,
    selectedDate,
    availableDates,
    loading,
    timeout,
    handleDateSelection,
    resetSchedule,
  };
} 