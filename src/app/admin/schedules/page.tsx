import { Metadata } from "next";
import ScheduleManagementClient from "./ScheduleManagementClient";

export const metadata: Metadata = {
  title: "Schedule Management | Admin",
  description: "Manage movie schedules",
};

export default function ScheduleManagementPage() {
  return <ScheduleManagementClient />;
} 