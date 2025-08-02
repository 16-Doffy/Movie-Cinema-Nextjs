import { actorsApi, actorApi, Gender, Actor, CreateActorDto, UpdateActorDto } from "@/api/modules/actors";
import * as utils from "@/api/utils";

jest.mock("@/api/utils", () => ({
  buildUrl: jest.fn((url: string) => url),
  fetcher: jest.fn(),
}));

const mockActor: Actor = {
  id: 1,
  name: "John Doe",
  gender: Gender.MALE,
  date_of_birth: new Date(),
  nationality: "USA",
  biography: "Test",
  profile_image: "img.jpg",
  created_at: new Date(),
  updated_at: new Date(),
  is_deleted: false,
  movies: [],
};

describe("Actor API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("actorsApi", () => {
    it("should fetch all actors", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue([mockActor]);
      const result = await actorsApi.getAll();
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/user");
      expect(utils.fetcher).toHaveBeenCalled();
      expect(result).toEqual([mockActor]);
    });

    it("should fetch actor by id", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue(mockActor);
      const result = await actorsApi.getById(1);
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/1");
      expect(utils.fetcher).toHaveBeenCalled();
      expect(result).toEqual(mockActor);
    });

    it("should create a new actor", async () => {
      const dto: CreateActorDto = {
        name: "Jane",
        gender: Gender.FEMALE,
        date_of_birth: new Date(),
        nationality: "UK",
        biography: "Bio",
        profile_image: "img2.jpg",
      };
      (utils.fetcher as jest.Mock).mockResolvedValue(mockActor);
      const result = await actorsApi.create(dto);
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor");
      expect(utils.fetcher).toHaveBeenCalledWith(
        "/actor",
        expect.objectContaining({ method: "POST" }),
        expect.any(Object)
      );
      expect(result).toEqual(mockActor);
    });

    it("should update an actor", async () => {
      const dto: UpdateActorDto = { name: "Updated" };
      (utils.fetcher as jest.Mock).mockResolvedValue(mockActor);
      const result = await actorsApi.update(1, dto);
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/1");
      expect(utils.fetcher).toHaveBeenCalledWith(
        "/actor/1",
        expect.objectContaining({ method: "PUT" }),
        expect.any(Object)
      );
      expect(result).toEqual(mockActor);
    });

    it("should soft delete an actor", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue({ message: "deleted" });
      const result = await actorsApi.softDelete(1);
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/1/soft-delete");
      expect(utils.fetcher).toHaveBeenCalledWith(
        "/actor/1/soft-delete",
        expect.objectContaining({ method: "PATCH" }),
        expect.any(Object)
      );
      expect(result).toEqual({ message: "deleted" });
    });

    it("should hard delete an actor", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue({ message: "deleted" });
      const result = await actorsApi.hardDelete(1);
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/1");
      expect(utils.fetcher).toHaveBeenCalledWith(
        "/actor/1",
        expect.objectContaining({ method: "DELETE" }),
        expect.any(Object)
      );
      expect(result).toEqual({ message: "deleted" });
    });

    it("should restore an actor", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue({ message: "restored" });
      const result = await actorsApi.restore(1);
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/1/restore");
      expect(utils.fetcher).toHaveBeenCalledWith(
        "/actor/1/restore",
        expect.objectContaining({ method: "PATCH" }),
        expect.any(Object)
      );
      expect(result).toEqual({ message: "restored" });
    });

    it("should search actors by name", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue([mockActor]);
      const result = await actorsApi.search("John");
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/search?name=John");
      expect(utils.fetcher).toHaveBeenCalledWith("/actor/search?name=John", { method: "GET" });
      expect(result).toEqual([mockActor]);
    });

    it("should fetch all actors for user", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue([mockActor]);
      const result = await actorsApi.getAllForUser();
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/user");
      expect(utils.fetcher).toHaveBeenCalledWith("/actor/user", { method: "GET" });
      expect(result).toEqual([mockActor]);
    });

    it("should fetch all actors for admin with pagination", async () => {
      const mockResponse = {
        data: [mockActor],
        meta: { total: 1, page: 1, pageSize: 10, totalPages: 1 },
      };
      (utils.fetcher as jest.Mock).mockResolvedValue(mockResponse);
      const result = await actorsApi.getAllActorsAdmin({ page: 1, take: 10, name: "John" });
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/admin?page=1&take=10&name=John");
      expect(utils.fetcher).toHaveBeenCalled();
      expect(result).toEqual(mockResponse);
    });

    it("should fetch all actors with pagination", async () => {
      const mockResult = {
        data: [mockActor],
        meta: { total: 1, page: 1, pageSize: 10, totalPages: 1 },
      };
      (utils.fetcher as jest.Mock).mockResolvedValue(mockResult);
      const result = await actorsApi.getAllWithPagination(1, 10, "John");
      expect(utils.buildUrl).toHaveBeenCalledWith("/actor/admin?page=1&take=10&name=John");
      expect(utils.fetcher).toHaveBeenCalled();
      expect(result).toEqual(mockResult);
    });
  });

  describe("actorApi wrapper", () => {
    it("should get all actors using actorApi", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue({
        data: [mockActor],
        meta: { total: 1, page: 1, pageSize: 10, totalPages: 1 },
      });
      const result = await actorApi.getAllActors(1, 10, "John");
      expect(result.data).toEqual([mockActor]);
    });

    it("should search actor by name using actorApi", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue({
        data: [mockActor],
        meta: { total: 1, page: 1, pageSize: 10, totalPages: 1 },
      });
      const result = await actorApi.searchActorByName("John");
      expect(result).toEqual([mockActor]);
    });

    it("should get actor by id using actorApi", async () => {
      (utils.fetcher as jest.Mock).mockResolvedValue(mockActor);
      const result = await actorApi.getActorById(1);
      expect(result).toEqual(mockActor);
    });
  });

  // Test error handling
  describe("Error Handling", () => {
    it("should handle API error", async () => {
      (utils.fetcher as jest.Mock).mockRejectedValue(new Error("API error"));
      await expect(actorsApi.getAll()).rejects.toThrow("API error");
    });
  });
});