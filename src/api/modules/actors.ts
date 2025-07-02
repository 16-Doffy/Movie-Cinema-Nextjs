import { fetcher } from "@/api/utils";

const BASE_URL = "https://benestjs-production.up.railway.app";

export enum Gender {
  MALE = "male",
  FEMALE = "female",
  OTHER = "other",
}

export interface Actor {
  id: number;
  name: string;
  stage_name?: string;
  gender: Gender;
  date_of_birth: Date;
  nationality: string;
  biography: string;
  profile_image: string;
  created_at: Date;
  updated_at: Date;
  is_deleted: boolean;
  movies?: any[];
}

export interface CreateActorDto {
  name: string;
  stage_name?: string;
  gender: Gender;
  date_of_birth: Date;
  nationality: string;
  biography: string;
  profile_image: string;
}

export interface UpdateActorDto {
  name?: string;
  stage_name?: string;
  gender?: Gender;
  date_of_birth?: Date;
  nationality?: string;
  biography?: string;
  profile_image?: string;
}

export const actorsApi = {
  // Get all actors
  getAll: async (): Promise<Actor[]> => {
    return fetcher(`${BASE_URL}/actor`, {
      method: "GET",
    });
  },

  // Get actor by ID
  getById: async (id: number): Promise<Actor> => {
    return fetcher(`${BASE_URL}/actor/${id}`, {
      method: "GET",
    });
  },

  // Search actors by name
  search: async (name: string): Promise<Actor[]> => {
    return fetcher(
      `${BASE_URL}/actor/search?name=${encodeURIComponent(name)}`,
      {
        method: "GET",
      }
    );
  },

  // Create new actor
  create: async (data: CreateActorDto): Promise<Actor> => {
    return fetcher(`${BASE_URL}/actor`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  // Update actor
  update: async (id: number, data: UpdateActorDto): Promise<Actor> => {
    return fetcher(`${BASE_URL}/actor/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });
  },

  // Soft delete actor
  softDelete: async (id: number): Promise<void> => {
    return fetcher(`${BASE_URL}/actor/${id}/soft-delete`, {
      method: "PATCH",
    });
  },

  // Hard delete actor
  hardDelete: async (id: number): Promise<void> => {
    return fetcher(`${BASE_URL}/actor/${id}`, {
      method: "DELETE",
    });
  },
};
