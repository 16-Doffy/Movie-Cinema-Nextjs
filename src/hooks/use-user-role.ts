import { useState, useEffect } from 'react';
import { getRoleFromToken } from '@/lib/getRoleFromToken';

export type UserRole = "admin" | "employee" | "staff" | "user" | null;

// Role constants - Must match backend Role enum
export const ROLES = {
  USER: 1,
  EMPLOYEE: 2,
  STAFF: 2, // Same as employee
  ADMIN: 3,
} as const;

// Helper function to convert role_id to role string
function getRoleFromRoleId(role_id: number): UserRole {
  switch (role_id) {
    case ROLES.USER:
      return "user";
    case ROLES.EMPLOYEE:
      return "employee";
    case ROLES.ADMIN:
      return "admin";
    default:
      return null;
  }
}

export function useUserRole() {
  const [role, setRole] = useState<UserRole>(null);
  const [roleId, setRoleId] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkRole = () => {
      try {
        const roleIdFromToken = getRoleFromToken();
        if (roleIdFromToken) {
          setRoleId(roleIdFromToken);
          setRole(getRoleFromRoleId(roleIdFromToken));
        } else {
          setRoleId(null);
          setRole(null);
        }
      } catch (error) {
        console.error('Error getting role from token:', error);
        setRoleId(null);
        setRole(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkRole();
  }, []);

  return {
    role,
    roleId,
    isLoading,
    isAdmin: role === 'admin',
    isEmployee: role === 'employee',
    isUser: role === 'user',
  };
} 