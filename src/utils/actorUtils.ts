import { Gender } from "@/api/modules/actors";

// Enhanced gender badge with better colors and icons
export const getGenderInfo = (gender: string) => {
  switch (gender) {
    case "male":
      return {
        color:
          "bg-gradient-to-r from-blue-500/20 to-blue-600/20 text-blue-300 border-blue-500/40",
        icon: "👨",
        label: "Male",
      };
    case "female":
      return {
        color:
          "bg-gradient-to-r from-pink-500/20 to-pink-600/20 text-pink-300 border-pink-500/40",
        icon: "👩",
        label: "Female",
      };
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

// Enhanced nationality flag emoji selector
export const getNationalityFlag = (nationality: string) => {
  const flagMap: { [key: string]: string } = {
    usa: "🇺🇸",
    "united states": "🇺🇸",
    america: "🇺🇸",
    uk: "🇬🇧",
    "united kingdom": "🇬🇧",
    britain: "🇬🇧",
    england: "🇬🇧",
    france: "🇫🇷",
    french: "🇫🇷",
    germany: "🇩🇪",
    german: "🇩🇪",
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
    canada: "🇨🇦",
    canadian: "🇨🇦",
    australia: "🇦🇺",
    australian: "🇦🇺",
    brazil: "🇧🇷",
    brazilian: "🇧🇷",
    italy: "🇮🇹",
    italian: "🇮🇹",
    spain: "🇪🇸",
    spanish: "🇪🇸",
    russia: "🇷🇺",
    russian: "🇷🇺",
  };

  const key = nationality.toLowerCase();
  return flagMap[key] || "🌍";
};

// Enhanced age calculation
export const calculateAge = (dateOfBirth: string | Date) => {
  const birth = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();

  if (
    monthDiff < 0 ||
    (monthDiff === 0 && today.getDate() < birth.getDate())
  ) {
    age--;
  }

  return age;
}; 