import React from 'react';
import Icon from '../ui/Icon';
import { btnPrimary } from '../ui/buttons';

/** Phone-only: open the rear camera to photograph a statement page. */
export default function CameraCapture({ onCapture }) {
  const handleFileChange = (e) => {
    const fileList = Array.from(e.target.files || []);
    if (fileList.length > 0) onCapture(fileList);
    e.target.value = '';
  };

  return (
    <div className="sm:hidden">
      <label className={`${btnPrimary} w-full cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-signal-dark`}>
        <Icon name="camera" size={20} />
        Photograph a statement
        <input type="file" accept="image/*" capture="environment" multiple onChange={handleFileChange} className="sr-only" />
      </label>
      <p className="mt-2 text-center text-xs text-ink-500">Opens your camera. One photo per page works best.</p>
      <div className="my-6 flex items-center gap-3 text-xs text-ink-500">
        <span className="h-px flex-1 bg-paper-rule" />
        or choose files
        <span className="h-px flex-1 bg-paper-rule" />
      </div>
    </div>
  );
}
