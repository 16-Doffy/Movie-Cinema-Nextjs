export interface MovieSearchResult {
  id: number;
  name: string;
  content: string;
  director: string;
  duration: number;
  from_date: string;
  to_date: string;
  limited_age: string;
  trailer: string;
  nation: string;
  production_company: string;
  thumbnail: string;
  banner: string;
  is_deleted: boolean;
  actors: {
    id: number;
    name: string;
  }[];
  gernes: {
    id: number;
    genre_name: string;
  }[];
  versions: {
    id: number;
    name: string;
  }[];
}

// Định nghĩa SearchParams
export interface SearchParams {
  query?: string;
  genre?: number;
  from_date?: string;
  to_date?: string;
  limit_age?: number; // 👈 chuyển từ string sang number để dùng an toàn
}
