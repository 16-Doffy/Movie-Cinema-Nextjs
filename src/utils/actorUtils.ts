import { Gender } from "@/api/modules/actors";

// Enhanced gender badge with better colors and icons
export const getGenderInfo = (gender: string | Gender) => {
  switch (gender) {
    case Gender.MALE:
    case "male":
      return {
        color:
          "bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-300 border-blue-500/40",
        icon: "👨",
        label: "Male",
      };
    case Gender.FEMALE:
    case "female":
      return {
        color:
          "bg-gradient-to-r from-pink-500/20 to-pink-600/20 text-pink-300 border-pink-500/40",
        icon: "👩",
        label: "Female",
      };
    case Gender.OTHER:
    case "other":
      return {
        color:
          "bg-gradient-to-r from-purple-500/20 to-purple-600/20 text-purple-300 border-purple-500/40",
        icon: "🏳️‍⚧️",
        label: "Other",
      };
    default:
      return {
        color:
          "bg-gradient-to-r from-gray-500/20 to-gray-600/20 text-gray-300 border-gray-500/40",
        icon: "👤",
        label: "Unknown",
      };
  }
};

// Enhanced nationality flag emoji selector with more countries
export const getNationalityFlag = (nationality: string) => {
  const flagMap: { [key: string]: string } = {
    // North America
    usa: "🇺🇸",
    "united states": "🇺🇸",
    america: "🇺🇸",
    american: "🇺🇸",
    canada: "🇨🇦",
    canadian: "🇨🇦",
    mexico: "🇲🇽",
    mexican: "🇲🇽",

    // Europe
    uk: "🇬🇧",
    "united kingdom": "🇬🇧",
    britain: "🇬🇧",
    british: "🇬🇧",
    england: "🇬🇧",
    english: "🇬🇧",
    france: "🇫🇷",
    french: "🇫🇷",
    germany: "🇩🇪",
    german: "🇩🇪",
    italy: "🇮🇹",
    italian: "🇮🇹",
    spain: "🇪🇸",
    spanish: "🇪🇸",
    russia: "🇷🇺",
    russian: "🇷🇺",
    netherlands: "🇳🇱",
    dutch: "🇳🇱",
    poland: "🇵🇱",
    polish: "🇵🇱",
    switzerland: "🇨🇭",
    swiss: "🇨🇭",
    sweden: "🇸🇪",
    swedish: "🇸🇪",
    norway: "🇳🇴",
    norwegian: "🇳🇴",
    denmark: "🇩🇰",
    danish: "🇩🇰",

    // Asia
    japan: "🇯🇵",
    japanese: "🇯🇵",
    china: "🇨🇳",
    chinese: "🇨🇳",
    "south korea": "🇰🇷",
    korea: "🇰🇷",
    korean: "🇰🇷",
    vietnam: "🇻🇳",
    vietnamese: "🇻🇳",
    india: "🇮🇳",
    indian: "🇮🇳",
    thailand: "🇹🇭",
    thai: "🇹🇭",
    singapore: "🇸🇬",
    singaporean: "🇸🇬",
    malaysia: "🇲🇾",
    malaysian: "🇲🇾",
    philippines: "🇵🇭",
    filipino: "🇵🇭",
    indonesia: "🇮🇩",
    indonesian: "🇮🇩",

    // Oceania
    australia: "🇦🇺",
    australian: "🇦🇺",
    "new zealand": "🇳🇿",

    // South America
    brazil: "🇧🇷",
    brazilian: "🇧🇷",
    argentina: "🇦🇷",
    argentinian: "🇦🇷",

    // Africa
    "south africa": "🇿🇦",
    nigeria: "🇳🇬",
    nigerian: "🇳🇬",
    egypt: "🇪🇬",
    egyptian: "🇪🇬",
  };

  const key = nationality.toLowerCase().trim();
  return flagMap[key] || "🌍";
};

// Enhanced age calculation with validation
export const calculateAge = (dateOfBirth: string | Date): number => {
  if (!dateOfBirth) return 0;

  const birth = new Date(dateOfBirth);

  // Validate date
  if (isNaN(birth.getTime())) return 0;

  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }

  return Math.max(0, age); // Ensure age is not negative
};

// New utility: Format date for display
export const formatDate = (
  date: string | Date,
  locale: string = "en-US"
): string => {
  if (!date) return "";

  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) return "";

  return dateObj.toLocaleDateString(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

// New utility: Get age group
export const getAgeGroup = (age: number): string => {
  if (age < 18) return "Child";
  if (age < 30) return "Young Adult";
  if (age < 50) return "Adult";
  if (age < 65) return "Middle-aged";
  return "Senior";
};

// New utility: Validate profile image URL
export const validateImageUrl = (url: string): boolean => {
  if (!url) return false;

  try {
    const urlObj = new URL(url);
    return ["http:", "https:"].includes(urlObj.protocol);
  } catch {
    return false;
  }
};

// New utility: Generate actor display name
export const getActorDisplayName = (actor: {
  name: string;
  stage_name?: string;
}): string => {
  if (actor.stage_name && actor.stage_name.trim()) {
    return `${actor.stage_name} (${actor.name})`;
  }
  return actor.name;
};

// New utility: Get actor initials for avatar fallback
export const getActorInitials = (name: string): string => {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .toUpperCase()
    .slice(0, 2);
};

// New utility: Format biography excerpt
export const formatBiographyExcerpt = (
  biography: string,
  maxLength: number = 100
): string => {
  if (!biography || biography.length <= maxLength) return biography;

  const excerpt = biography.substring(0, maxLength);
  const lastSpace = excerpt.lastIndexOf(" ");

  if (lastSpace > 0) {
    return excerpt.substring(0, lastSpace) + "...";
  }

  return excerpt + "...";
};

// New utility: Sort actors by various criteria
export const sortActors = (
  actors: any[],
  sortBy: string,
  sortOrder: "ASC" | "DESC" = "ASC"
) => {
  return [...actors].sort((a, b) => {
    let aValue: any;
    let bValue: any;

    switch (sortBy) {
      case "name":
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
        break;
      case "age":
        aValue = calculateAge(a.date_of_birth);
        bValue = calculateAge(b.date_of_birth);
        break;
      case "nationality":
        aValue = a.nationality.toLowerCase();
        bValue = b.nationality.toLowerCase();
        break;
      case "created_at":
        aValue = new Date(a.created_at);
        bValue = new Date(b.created_at);
        break;
      default:
        aValue = a[sortBy];
        bValue = b[sortBy];
    }

    if (aValue < bValue) return sortOrder === "ASC" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "ASC" ? 1 : -1;
    return 0;
  });
};

// New utility: Filter actors by multiple criteria
export const filterActors = (
  actors: any[],
  filters: {
    search?: string;
    gender?: Gender;
    nationality?: string;
    ageRange?: { min: number; max: number };
    isDeleted?: boolean;
  }
) => {
  return actors.filter((actor) => {
    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      const matchesName = actor.name.toLowerCase().includes(searchTerm);
      const matchesStageName = actor.stage_name
        ?.toLowerCase()
        .includes(searchTerm);
      const matchesNationality = actor.nationality
        .toLowerCase()
        .includes(searchTerm);

      if (!matchesName && !matchesStageName && !matchesNationality) {
        return false;
      }
    }

    // Gender filter
    if (filters.gender && actor.gender !== filters.gender) {
      return false;
    }

    // Nationality filter
    if (
      filters.nationality &&
      actor.nationality.toLowerCase() !== filters.nationality.toLowerCase()
    ) {
      return false;
    }

    // Age range filter
    if (filters.ageRange) {
      const age = calculateAge(actor.date_of_birth);
      if (age < filters.ageRange.min || age > filters.ageRange.max) {
        return false;
      }
    }

    // Deleted status filter
    if (
      filters.isDeleted !== undefined &&
      actor.is_deleted !== filters.isDeleted
    ) {
      return false;
    }

    return true;
  });
};
