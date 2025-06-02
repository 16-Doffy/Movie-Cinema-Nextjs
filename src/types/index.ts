export interface Movie {
  id: string | number;
  title: string;
  posterUrl: string;
  rating?: string;
  genre?: string;
  duration?: string;
  description?: string;
  // Add any other properties your Movie interface needs
}
