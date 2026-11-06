import React from 'react';
import Icon from '../ui/Icon';

export default function ErrorMessage({ error }) {
  if (!error) return null;
  return (
    <div className="mt-6 flex gap-3 border border-signal/60 bg-signal-tint/40 px-4 py-3" role="alert">
      <Icon name="alert" size={20} className="mt-0.5 text-signal-dark" />
      <p className="text-sm leading-relaxed text-ink-900">{error}</p>
    </div>
  );
}
