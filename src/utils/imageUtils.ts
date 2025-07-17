export const getImageUrl = (imagePath: string | null): string => {
  if (!imagePath) return "/default-avatar.png";
  
  // If it's already a full URL, return as is
  if (imagePath.startsWith('http')) return imagePath;
  
  // If it's a relative path, construct full URL
  return `${process.env.NEXT_PUBLIC_API_BASE_URL || ''}${imagePath}`;
};

export const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.target as HTMLImageElement;
  target.src = "/default-avatar.png";
};