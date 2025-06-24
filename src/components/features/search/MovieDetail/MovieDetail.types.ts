// search/MovieDetail/MovieDetail.types.ts
export interface Movie {
  id: number;
  title: string;
  poster_path: string;
  original_title: string;
  vote_average: number;
  release_date: string;
  overview: string;
  backdrop_path: string;
  genres: {
    id: number;
    name: string;
  }[];
}

export interface Cast {
  id: number;
  name: string;
  profile_path: string | null;
  character: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}