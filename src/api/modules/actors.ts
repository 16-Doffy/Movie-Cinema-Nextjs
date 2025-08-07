//src/api/modules/actors.ts
import { buildUrl, fetcher } from "@/api/utils";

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
  getAllForUser: async (): Promise<Actor[]> => {
    return fetcher(buildUrl(`/actor/user`), {
      method: "GET",
    });
  },
  // Get all actors
  getAll: async (): Promise<Actor[]> => {
    return fetcher(buildUrl(`/actor`), {
      method: "GET",
    });
  },

  // Get all actors for admin with pagination and filters
  getAllActorsAdmin: async (
    filters: {
      page?: number;
      take?: number;
      search?: string;
      sortBy?: string;
      sortOrder?: "ASC" | "DESC";
      is_deleted?: boolean;
      name?: string;
      stage_name?: string;
      nationality?: string;
      date_of_birth?: string;
      gender?: string;
    } = {}
  ): Promise<{
    data: Actor[];
    meta: {
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
      activeCount?: number;
      deletedCount?: number;
    };
  }> => {
    try {
      const params = new URLSearchParams();

      if (filters.page) params.append("page", filters.page.toString());
      if (filters.take) params.append("take", filters.take.toString());
      if (filters.search) params.append("search", filters.search);
      if (filters.sortBy) params.append("sortBy", filters.sortBy);
      if (filters.sortOrder) params.append("sortOrder", filters.sortOrder);
      if (filters.name) params.append("name", filters.name);
      if (filters.stage_name) params.append("stage_name", filters.stage_name);
      if (filters.nationality)
        params.append("nationality", filters.nationality);
      if (filters.date_of_birth)
        params.append("date_of_birth", filters.date_of_birth);
      if (filters.gender) params.append("gender", filters.gender);
      if (filters.is_deleted !== undefined) params.append("is_deleted", filters.is_deleted.toString());

      const url = params.toString()
        ? `/actor/admin?${params.toString()}`
        : "/actor/admin";
      const data = await fetcher(buildUrl(url), {}, { auth: true });

      return {
        data: Array.isArray(data?.data) ? data.data : [],
        meta: {
          total: data?.meta?.total || 0,
          page: data?.meta?.page || 1,
          pageSize: data?.meta?.pageSize || 10,
          totalPages: data?.meta?.totalPages || 0,
          activeCount: data?.meta?.activeCount || 0,
          deletedCount: data?.meta?.deletedCount || 0,
        },
      };
    } catch (error) {
      console.error("Error fetching actors:", error);
      throw error;
    }
  },

  // Get all actors with pagination
  getAllWithPagination: async (
    page: number = 1,
    take: number = 10,
    name?: string // ✅ thêm name filter
  ): Promise<{
    data: Actor[];
    meta: {
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    };
  }> => {
    const params = new URLSearchParams();
    params.append("page", page.toString());
    params.append("take", take.toString());

    if (name) {
      params.append("name", name); // ✅ thêm nếu có name
    }

    const url = `/actor/admin?${params.toString()}`;
    const result = await fetcher(
      buildUrl(url),
      { method: "GET" },
      { auth: true }
    );

    return {
      data: Array.isArray(result?.data) ? result.data : [],
      meta: {
        total: result?.meta?.total || 0,
        page: result?.meta?.page || 1,
        pageSize: result?.meta?.pageSize || take,
        totalPages: result?.meta?.totalPages || 1,
      },
    };
  },
  // Get actor by ID
  getById: async (id: number): Promise<Actor> => {
    return fetcher(buildUrl(`/actor/${id}`), {
      method: "GET",
    });
  },

  // Search actors by name
  search: async (name: string): Promise<Actor[]> => {
    return fetcher(buildUrl(`/actor/search?name=${encodeURIComponent(name)}`), {
      method: "GET",
    });
  },

  // Create new actor
  create: async (data: CreateActorDto): Promise<Actor> => {
    return fetcher(
      buildUrl(`/actor`),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
      { auth: true }
    );
  },

  // Update actor
  update: async (id: number, data: UpdateActorDto): Promise<Actor> => {
    return fetcher(
      buildUrl(`/actor/${id}`),
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      },
      { auth: true }
    );
  },

  // Soft delete actor
  softDelete: async (id: number): Promise<{ message: string }> => {
    return fetcher(
      buildUrl(`/actor/${id}/soft-delete`),
      {
        method: "PATCH",
      },
      { auth: true }
    );
  },

  // Hard delete actor
  hardDelete: async (id: number): Promise<{ message: string }> => {
    return fetcher(
      buildUrl(`/actor/${id}`),
      {
        method: "DELETE",
      },
      { auth: true }
    );
  },

  // Restore actor
  restore: async (id: number): Promise<{ message: string }> => {
    return fetcher(
      buildUrl(`/actor/${id}/restore`),
      {
        method: "PATCH",
      },
      { auth: true }
    );
  },
};
export const actorApi = {
  getAllActors: async (page: number = 1, take: number = 12): Promise<{
    data: Actor[];
    meta: {
      total: number;
      page: number;
      pageSize: number;
      totalPages: number;
    };
  }> => {
    // Gọi user endpoint và tự handle pagination ở frontend
    const allActors = await actorsApi.getAllForUser();
    const startIndex = (page - 1) * take;
    const endIndex = startIndex + take;
    const paginatedActors = allActors.slice(startIndex, endIndex);
    
    return {
      data: paginatedActors,
      meta: {
        total: allActors.length,
        page: page,
        pageSize: take,
        totalPages: Math.ceil(allActors.length / take),
      },
    };
  },
  searchActorByName: async (name: string): Promise<Actor[]> => {
    return actorsApi.search(name);
  },
  // Gọi /actor/search
  getActorById: actorsApi.getById, // Gọi /actor/:id
};
