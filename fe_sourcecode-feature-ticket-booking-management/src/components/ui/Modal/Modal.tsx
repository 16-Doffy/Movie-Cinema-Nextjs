import React, { useEffect } from 'react';
import { ModalProps } from './Modal.types';
import { modalStyles } from './Modal.styles';
import { XMarkIcon } from '@heroicons/react/24/outline';

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  className = ''
}) => {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const baseClassName = modalStyles.base;
  const contentClassName = [
    modalStyles.content,
    modalStyles.sizes[size],
    className
  ].join(' ');

  return (
    <div className={baseClassName}>
      <div className={modalStyles.overlay} onClick={onClose} />
      <div className={modalStyles.container}>
        <div className={contentClassName}>
          {(title || showCloseButton) && (
            <div className={modalStyles.header}>
              {title && <h3 className={modalStyles.title}>{title}</h3>}
              {showCloseButton && (
                <button
                  type="button"
                  className={modalStyles.closeButton}
                  onClick={onClose}
                  aria-label="Close"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              )}
            </div>
          )}
          <div className={modalStyles.body}>{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Modal; 