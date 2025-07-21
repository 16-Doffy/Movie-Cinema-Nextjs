import { Suspense } from "react";
import { Metadata } from "next";
import UserManagementClient from "./client";
import UserManagementSkeleton from "@/components/admin/user-management/UserManagementSkeleton";

export const metadata: Metadata = {
  title: "User Management | Schedule Management Admin",
  description: "Manage users, assign roles and track activities in the system",
};

export default function UserManagementPage() {
  return (
    <div className="min-h-screen ">
      <div className="container mx-auto px-4 py-8">
        {/* Main Content */}
        <Suspense fallback={<UserManagementSkeleton />}>
          <UserManagementClient />
        </Suspense>
      </div>
    </div>
  );
}
