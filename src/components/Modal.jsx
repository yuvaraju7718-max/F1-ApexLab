import React from 'react';
import { X } from 'lucide-react';
import { f1Audio } from '../utils/audio';
import { IconButton } from './ui/Button';

export default function Modal({ isOpen, onClose, title, children, size = 'md' }) {
  if (!isOpen) return null;

  const sizeClass = size === 'lg' ? 'apx-modal--lg' : size === 'sm' ? 'apx-modal--sm' : '';

  return (
    <div className="apx-modal-backdrop apx-fade-in" onClick={onClose} role="dialog" aria-modal="true">
      <div
        className={`apx-modal ${sizeClass}`.trim()}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="apx-modal-header">
          <h2 className="apx-modal-title">
            <span className="apx-live-dot" />
            <span>{title}</span>
          </h2>
          <IconButton
            onClick={() => {
              f1Audio.playClick();
              onClose();
            }}
            aria-label="Close dialog"
          >
            <X size={18} />
          </IconButton>
        </div>

        <div className="apx-modal-body">
          {children}
        </div>
      </div>
    </div>
  );
}
