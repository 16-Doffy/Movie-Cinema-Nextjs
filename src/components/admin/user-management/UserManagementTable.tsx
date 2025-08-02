"use client";

import React, { useState, useRef, useEffect } from "react";
import { Edit2, MoreHorizontal, Shield, ShieldOff, Star } from "lucide-react";
import { UserManagement, Role } from "@/api/types";
import { useToggleUserStatus } from "@/hooks/features/use-user-management";
import { Pagination } from "@/components/ui/pagination";
import EditUserModal from "./EditUserModal";
import { UserManagementEmptyState } from "./UserManagementEmptyState";
import Image from "next/image";
import { createPortal } from "react-dom";

interface UserManagementTableProps {
  users: UserManagement[];
  roles: Role[];
  isLoading: boolean;
  totalUsers: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  searchTerm?: string;
  onPageChange: (page: number) => void;
  onSortChange: (sortBy: string, sortOrder: string) => void;
  onClearSearch?: () => void;
}

// PortalDropdown component
interface PortalDropdownProps {
  anchorRef: React.RefObject<HTMLButtonElement | null>;
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}
function PortalDropdown({
  anchorRef,
  open,
  onClose,
  children,
}: PortalDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node) &&
        anchorRef.current &&
        !anchorRef.current.contains(e.target as Node)
      ) {
        onClose();
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open, onClose, anchorRef]);

  const [coords, setCoords] = useState({ top: 0, left: 0 });
  useEffect(() => {
    if (open && anchorRef.current) {
      const rect = anchorRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + window.scrollY,
        left: rect.right + window.scrollX - 192, // 192 = dropdown width
      });
    }
  }, [open, anchorRef]);

  if (!open) return null;
  return createPortal(
    <div
      ref={dropdownRef}
      className="absolute z-50 w-48 bg-background/95 border border-primary/30 rounded-lg shadow-xl backdrop-blur-sm"
      style={{
        position: "absolute",
        top: coords.top,
        left: coords.left,
      }}
    >
      {children}
    </div>,
    document.body
  );
}

// UserAvatar component for robust fallback
function UserAvatar({ avatar, alt }: { avatar?: string; alt?: string }) {
  const [hasImageError, setHasImageError] = React.useState(false);
  if (avatar && !hasImageError) {
    return (
      <Image
        src={avatar}
        alt={alt || "User avatar"}
        width={40}
        height={40}
        className="h-10 w-10 rounded-full object-cover border border-primary/30"
        onError={() => setHasImageError(true)}
      />
    );
  }
  return (
    <div className="h-10 w-10 rounded-full flex items-center justify-center  text-muted-foreground border border-primary/30 select-none">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={1.5}
        stroke="currentColor"
        className="w-6 h-6"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15.75 7.5a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.5 19.5a7.5 7.5 0 0115 0v.75a.75.75 0 01-.75.75h-13.5a.75.75 0 01-.75-.75V19.5z"
        />
      </svg>
    </div>
  );
}

// UserScore component
function UserScore({ score }: { score?: number }) {
  const scoreValue = score || 0;

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
        <span className="text-sm font-medium text-foreground">
          {scoreValue.toLocaleString()}
        </span>
      </div>
      <span className="text-xs text-muted-foreground">points</span>
    </div>
  );
}

export default function UserManagementTable({
  users,
  roles,
  isLoading,
  totalUsers,
  currentPage,
  totalPages,
  pageSize,
  searchTerm,
  onPageChange,
  onSortChange,
  onClearSearch,
}: UserManagementTableProps) {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [editingUser, setEditingUser] = useState<UserManagement | null>(null);

  // Mutations
  const toggleStatusMutation = useToggleUserStatus();

  const handleEditUser = (user: UserManagement) => {
    setEditingUser(user);
    setActiveDropdown(null);
  };

  const handleToggleStatus = async (userId: string) => {
    await toggleStatusMutation.mutateAsync(userId);
    setActiveDropdown(null);
  };

  // Use useRef for buttonRefs
  const buttonRefs = useRef<{
    [key: string]: React.RefObject<HTMLButtonElement | null>;
  }>({});
  users.forEach((user) => {
    if (!buttonRefs.current[user.id]) {
      buttonRefs.current[user.id] = React.createRef<HTMLButtonElement>();
    }
  });

  if (isLoading && users.length === 0) {
    return (
      <div className="bg-gradient-to-br from-gray-800/40 to-gray-900/40 backdrop-blur-sm border border-gray-700/30 rounded-xl p-8">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
          <span className="ml-3 text-gray-400">Loading data...</span>
        </div>
      </div>
    );
  }

  if (users.length === 0) {
    return (
      <UserManagementEmptyState
        searchTerm={searchTerm}
        onClearSearch={onClearSearch}
      />
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/30 shadow-lg shadow-primary/5 backdrop-blur-xl">
      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-primary/20">
              <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground uppercase tracking-wider">
                User
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Role
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Score
              </th>
              <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-right text-sm font-medium text-muted-foreground uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-primary/10">
            {users.map((user) => {
              return (
                <tr
                  key={user.id}
                  className="hover:bg-background/30 transition-colors"
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <UserAvatar avatar={user.avatar} alt={user.username} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-foreground">
                          {user.fullName || user.username}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {user.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full border ${
                        user.role.name === "ADMIN"
                          ? "bg-purple-500/20 text-purple-300 border-purple-500/30"
                          : user.role.name === "EMPLOYEE"
                          ? "bg-blue-500/20 text-blue-300 border-blue-500/30"
                          : "bg-gray-500/20 text-gray-300 border-gray-500/30" // USER role
                      }`}
                    >
                      {user.role.name.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <UserScore score={user.score} />
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`px-3 py-1 text-xs font-medium rounded-full border ${
                        user.isActive
                          ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/30"
                          : "bg-red-500/20 text-red-300 border-red-500/30"
                      }`}
                    >
                      {user.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="relative">
                      <button
                        ref={buttonRefs.current[user.id]}
                        onClick={() =>
                          setActiveDropdown(
                            activeDropdown === user.id ? null : user.id
                          )
                        }
                        className="p-2 text-muted-foreground hover:text-foreground hover:bg-background/20 rounded-lg transition-colors"
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </button>
                      <PortalDropdown
                        anchorRef={buttonRefs.current[user.id]}
                        open={activeDropdown === user.id}
                        onClose={() => setActiveDropdown(null)}
                      >
                        <div className="py-1">
                          <button
                            onClick={() => handleEditUser(user)}
                            className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-primary/10 hover:text-primary flex items-center transition-colors"
                          >
                            <Edit2 className="w-4 h-4 mr-3" />
                            Edit Role
                          </button>
                          <button
                            onClick={() => handleToggleStatus(user.id)}
                            className="w-full px-4 py-2 text-left text-sm text-foreground hover:bg-primary/10 hover:text-primary flex items-center transition-colors"
                          >
                            {user.isActive ? (
                              <>
                                <ShieldOff className="w-4 h-4 mr-3" />
                                Block Account
                              </>
                            ) : (
                              <>
                                <Shield className="w-4 h-4 mr-3" />
                                Unblock Account
                              </>
                            )}
                          </button>
                        </div>
                      </PortalDropdown>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="px-6 py-4 border-t border-primary/20 bg-background/30">
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalUsers}
          itemsPerPage={pageSize}
          onPageChange={onPageChange}
          showItemsPerPage={false}
        />
      </div>

      {/* Edit User Modal */}
      <EditUserModal
        open={!!editingUser}
        onClose={() => setEditingUser(null)}
        user={editingUser}
      />
    </div>
  );
}
