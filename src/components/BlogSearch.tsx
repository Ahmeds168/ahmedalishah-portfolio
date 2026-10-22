import { useEffect, useRef, useState } from 'react';

interface Props {
  total: number;
}

/**
 * Search bar above the article list. It only publishes the query; the page's
 * applyFilters() decides which cards match (title, summary, tags and topic)
 * and reports the visible count back with a `blogfilter:count` event.
 */
export default function BlogSearch({ total }: Props) {
  const [query, setQuery] = useState('');
  const [shown, setShown] = useState(total);
  const inputRef = useRef<HTMLInputElement>(null);

  function publish(value: string) {
    setQuery(value);
    document.documentElement.dataset.blogSearch = value;
    window.dispatchEvent(new CustomEvent('blogfilter:change'));
  }

  useEffect(() => {
    const onCount = (e: Event) => setShown((e as CustomEvent<number>).detail);
    // The "no results" message on the page has its own clear button.
    const onClear = () => publish('');
    // "/" focuses search, unless the visitor is already typing somewhere.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      inputRef.current?.focus();
    };
    window.addEventListener('blogfilter:count', onCount);
    window.addEventListener('blogsearch:clear', onClear);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('blogfilter:count', onCount);
      window.removeEventListener('blogsearch:clear', onClear);
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const filtered = shown !== total;

  return (
    <div role="search" className="flex flex-col gap-2.5">
      <label htmlFor="post-search" className="sr-only">Search articles</label>
      <div className="relative flex items-center">
        <svg className="absolute left-3.5 text-muted pointer-events-none" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <input
          ref={inputRef}
          id="post-search"
          type="search"
          autoComplete="off"
          enterKeyHint="search"
          placeholder="Search titles, topics, tools…"
          value={query}
          onChange={(e) => publish(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape' && query) { e.preventDefault(); publish(''); } }}
          aria-describedby="post-search-count"
          className={`blog-search-input w-full bg-card text-ink placeholder:text-muted font-body text-[15.5px] pl-11 ${query ? 'pr-11' : 'pr-4 md:pr-11'} py-3 rounded-xl border border-line outline-none transition-[border-color,box-shadow] focus:border-accent focus:shadow-[0_0_0_3px_#DBEAFE]`}
        />
        {query ? (
          <button
            type="button"
            onClick={() => { publish(''); inputRef.current?.focus(); }}
            aria-label="Clear search"
            className="absolute right-2.5 w-7 h-7 rounded-full bg-[#F1F5F9] text-[#475569] hover:bg-[#E2E8F0] inline-flex items-center justify-center text-[16px] leading-none"
          >
            ×
          </button>
        ) : (
          <kbd className="hidden md:inline-block absolute right-3 font-mono text-[11px] text-muted bg-card border border-line rounded-[5px] px-1.5 py-px" aria-hidden="true">/</kbd>
        )}
      </div>
      <p id="post-search-count" className="m-0 px-0.5 text-[13.5px] text-muted" aria-live="polite">
        {filtered ? (
          <><b className="text-ink font-semibold">{shown}</b> of {total} articles match</>
        ) : (
          <>Showing <b className="text-ink font-semibold">{total}</b> articles</>
        )}
      </p>
    </div>
  );
}
