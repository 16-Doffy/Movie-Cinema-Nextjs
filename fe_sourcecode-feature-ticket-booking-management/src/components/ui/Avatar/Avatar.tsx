import React, { useState } from 'react';
import Image from 'next/image';
import { AvatarProps } from './Avatar.types';
import { avatarStyles } from './Avatar.styles';
import { UserIcon } from '@heroicons/react/outline';

const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = '',
  size = 'md',
  className = ''
}) => {
  const [error, setError] = useState(false);

  const baseClassName = avatarStyles.base;
  const sizeClassName = avatarStyles.sizes[size];

  const avatarClassName = [
    baseClassName,
    sizeClassName,
    className
  ].join(' ');

  const handleError = () => {
    setError(true);
  };

  return (
    <div className={avatarClassName}>
      {src && !error ? (
        <Image
          src={src}
          alt={alt}
          className={avatarStyles.image}
          onError={handleError}
          width={size === 'sm' ? 32 : size === 'md' ? 40 : size === 'lg' ? 48 : 56}
          height={size === 'sm' ? 32 : size === 'md' ? 40 : size === 'lg' ? 48 : 56}
        />
      ) : (
        <div className={avatarStyles.fallback}>
          <UserIcon className="h-1/2 w-1/2" />
        </div>
      )}
    </div>
  );
};

export default Avatar; 