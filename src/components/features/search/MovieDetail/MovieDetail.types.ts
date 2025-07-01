// search/MovieDetail/MovieDetail.types.ts
export interface Actor {
  id: number;
  name: string;
}

export interface Genre {
  id: number;
  genre_name: string;
}

export interface Version {
  id: number;
  name: string;
}

export interface Movie {
  id: number;
  name: string;
  content: string;
  director: string;
  duration: number;
  from_date: string;
  limited_age: number;
  trailer: string;
  nation: string;
  to_date: string;
  production_company: string;
  thumbnail: string;
  banner: string;
  is_deleted: boolean;
  actors: Actor[];
  gernes: Genre[]; // Note: Typo in API ("gernes" instead of "genres")
  versions: Version[];
}

export interface Cast {
  id: number;
  name: string;
  character?: string;
  image?: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  type: string;
}