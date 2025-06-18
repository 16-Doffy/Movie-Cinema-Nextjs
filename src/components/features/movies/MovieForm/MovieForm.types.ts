export interface Movie {
  id: number;
  nameEN: string;
  nameVN: string;
  fromDate: string;
  toDate: string;
  actor: string;
  production: string;
  director: string;
  duration: number;
  version: string;
  type: string[];
  room: string;
  schedule: string[];
  content: string;
  image: string;
  ageRating: string;
}

export interface MovieFormProps {
  initialMovie?: Movie;
  onSave: (movie: Movie) => void;
  onCancel: () => void;
}
