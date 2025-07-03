import { useState, useEffect } from "react";
import { schedulesApi, CreateScheduleDto, UpdateScheduleDto } from "@/api/modules/schedules";
import { Schedule } from "@/api/types";

export function useAdminSchedules() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSchedules = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await schedulesApi.getAll();
      setSchedules(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch schedules");
      console.error("Error fetching schedules:", err);
    } finally {
      setLoading(false);
    }
  };

  const createSchedule = async (scheduleData: CreateScheduleDto) => {
    try {
      setLoading(true);
      setError(null);
      await schedulesApi.create(scheduleData);
      await fetchSchedules(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create schedule");
      console.error("Error creating schedule:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateSchedule = async (id: number, scheduleData: UpdateScheduleDto) => {
    try {
      setLoading(true);
      setError(null);
      await schedulesApi.update(id, scheduleData);
      await fetchSchedules(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update schedule");
      console.error("Error updating schedule:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const softDeleteSchedule = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await schedulesApi.softDelete(id);
      await fetchSchedules(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete schedule");
      console.error("Error deleting schedule:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const hardDeleteSchedule = async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await schedulesApi.delete(id);
      await fetchSchedules(); // Refresh the list
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to permanently delete schedule");
      console.error("Error permanently deleting schedule:", err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedules();
  }, []);

  return {
    schedules,
    loading,
    error,
    fetchSchedules,
    createSchedule,
    updateSchedule,
    softDeleteSchedule,
    hardDeleteSchedule,
  };
} 