import { AvatarSize } from './Avatar.types';

const baseStyles = 'inline-block rounded-full overflow-hidden bg-gray-100';

const sizes: Record<AvatarSize, string> = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-12 w-12',
  xl: 'h-14 w-14'
};

const imageStyles = 'h-full w-full object-cover';

const fallbackStyles = 'h-full w-full flex items-center justify-center text-gray-500';

export const avatarStyles = {
  base: baseStyles,
  sizes,
  image: imageStyles,
  fallback: fallbackStyles
}; 