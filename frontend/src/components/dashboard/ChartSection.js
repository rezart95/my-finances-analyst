import React from 'react';
import { Legend } from './chartKit';

/**
 * One analysis block: heading, a plain-language description, an optional
 * finding, then the chart on a ruled plate. Blocks are divided by hairlines,
 * never boxed as floating cards.
 */
export default function ChartSection({ title, description, finding, series, children, aside, id }) {
  return (
    <section id={id} className="border-t border-paper-rule pt-6 pb-10" aria-labelledby={id ? `${id}-h` : undefined}>
      <div className="flex flex-col gap-1">
        <h2 id={id ? `${id}-h` : undefined} className="text-lg font-semibold leading-snug tracking-[-0.01em] text-ink-900 [text-wrap:balance]">
          {title}
        </h2>
        {description && <p className="max-w-[62ch] text-sm leading-relaxed text-ink-600">{description}</p>}
      </div>
      {finding && (
        <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ink-800">
          {finding}
        </p>
      )}
      <div className={aside ? 'mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_15rem]' : 'mt-5'}>
        <div className="min-w-0 border border-paper-rule bg-paper-light px-3 pb-3 pt-4 sm:px-5">
          {series && (
            <div className="mb-3 px-1">
              <Legend series={series} />
            </div>
          )}
          {children}
        </div>
        {aside}
      </div>
    </section>
  );
}
