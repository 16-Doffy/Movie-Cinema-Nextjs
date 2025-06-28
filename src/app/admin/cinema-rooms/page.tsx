import { Metadata } from "next";
import CinemaRoomsManagementClient from "./CinemaRoomsManagementClient";

export const metadata: Metadata = {
  title: "Cinema Rooms Management | Admin",
  description: "Manage cinema rooms and seats",
};

export default function CinemaRoomsManagementPage() {
  return <CinemaRoomsManagementClient />;
} 
