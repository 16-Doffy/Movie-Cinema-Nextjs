import { ReactNode } from "react";

export interface Movie {
  id: string | number;
  name: string;
  thumbnail?: string;
  duration?: number;
  limited_age?: string | null;
  from_date?: string;
  to_date?: string;
  nation?: string;
  trailer?: string;
  content?: string;
  director?: string;
  production_company?: string;
  actors?: Array<{ id: number; name: string }>;
  gernes?: Array<{
    name: string; id: number; genre_name: string 
}>;
  versions?: Array<{ id: number; name: string }>;
}
