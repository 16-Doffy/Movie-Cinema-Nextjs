"use client";

import { useState, useEffect } from "react";
import { X, User, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { UserManagement, Role } from "@/api/types";
import { useUpdateUser, useRoles } from "@/hooks/features/use-user-management";

interface EditUserModalProps {
  open: boolean;
  onClose: () => void;
  user: UserManagement | null;
}

export default function EditUserModal({ open, onClose, user }: EditUserModalProps) {
  const [roleId, setRoleId] = useState<number>(1);

  const updateUserMutation = useUpdateUser();
  const { data: roles = [] } = useRoles();

  // Update roleId when user changes
  useEffect(() => {
    if (user) {
      setRoleId(user.roleId);
    }
  }, [user]);

  if (!open || !user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await updateUserMutation.mutateAsync({
        id: user.id,
        data: { roleId: roleId },
      });
      onClose();
    } catch (error) {
      console.error("Failed to update user:", error);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="relative overflow-hidden rounded-2xl glass-effect border border-primary/30 shadow-2xl shadow-primary/10 backdrop-blur-2xl max-w-md w-full mx-4">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/15 via-transparent to-primary/8" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />
        
        <div className="relative p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-primary/20 rounded-xl">
                <User className="w-5 h-5 text-primary" />
              </div>
              <h2 className="text-xl font-semibold text-foreground">Edit User</h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-background/20 rounded-lg transition-colors"
            >
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* User Info Display */}
            <div className="space-y-4">
              <div className="p-4 bg-background/30 rounded-xl border border-primary/20">
                <div className="flex items-center gap-3 mb-2">
                  <img
                    src={user.avatar || "/placeholder-movie.png"}
                    alt={user.username}
                    className="w-10 h-10 rounded-full object-cover border border-primary/30"
                  />
                  <div>
                    <p className="font-medium text-foreground">{user.username}</p>
                    <p className="text-sm text-muted-foreground">{user.email}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Role Selection */}
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                <Shield className="w-4 h-4 text-primary" />
                Role
              </label>
              <select
                value={roleId}
                onChange={(e) => setRoleId(Number(e.target.value))}
                className="w-full px-4 py-3 bg-background/50 border border-primary/30 rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all backdrop-blur-sm"
                required
              >
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Form Actions */}
            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 bg-background/50 border-primary/30 text-foreground hover:bg-background/70 backdrop-blur-sm"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateUserMutation.isPending}
                className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-primary-foreground transition-all duration-300 hover:scale-105"
              >
                {updateUserMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
