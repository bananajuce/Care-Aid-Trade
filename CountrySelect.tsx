import { useState, useMemo } from 'react';
import { Search, Check } from 'lucide-react';
import { COUNTRIES } from '@/lib/i18n';

export default function CountrySelect({ value, onChange, lang }: {
  value: string;
  onChange: (v: string) => void;
  lang: 'ar' | 'en';
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.en.toLowerCase().includes(q) || c.ar.includes(q) || c.code.toLowerCase() === q,
    );
  }, [query]);

  const selected = COUNTRIES.find((c) => c.code === value);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-2 rounded-2xl border-2 border-neutral-200 focus:border-crimson outline-none px-4 py-3 text-start bg-white transition"
      >
        <span className="font-medium text-ink">
          {selected ? `${selected.code === 'PS' ? '🇵🇸' : flagFor(selected.code)} ${lang === 'ar' ? selected.ar : selected.en}` : lang === 'ar' ? 'اختر دولتك' : 'Select your country'}
        </span>
        <Search className="w-4 h-4 text-neutral-400" />
      </button>
      {open && (
        <div className="absolute z-30 mt-2 w-full bg-white rounded-2xl shadow-2xl border border-neutral-200 max-h-64 overflow-hidden">
          <div className="p-2 border-b border-neutral-100">
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={lang === 'ar' ? 'ابحث…' : 'Search…'}
              className="w-full rounded-xl bg-neutral-100 px-3 py-2 outline-none focus:ring-2 focus:ring-crimson/40"
            />
          </div>
          <ul className="max-h-48 overflow-y-auto">
            {filtered.map((c) => (
              <li key={c.code}>
                <button
                  type="button"
                  onClick={() => { onChange(c.code); setOpen(false); setQuery(''); }}
                  className="w-full flex items-center justify-between px-4 py-2.5 hover:bg-crimson/5 transition text-start"
                >
                  <span className="text-ink">{flagFor(c.code)} {lang === 'ar' ? c.ar : c.en}</span>
                  {value === c.code && <Check className="w-4 h-4 text-crimson" />}
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-3 text-sm text-neutral-500">{lang === 'ar' ? 'لا نتائج' : 'No results'}</li>
            )}
          </ul>
        </div>
      )}
    </div>
  );
}

function flagFor(code: string): string {
  // Regional indicator symbols from ISO code — avoids an external flag lib.
  return code
    .toUpperCase()
    .split('')
    .map((ch) => String.fromCodePoint(0x1f1e6 + ch.charCodeAt(0) - 65))
    .join('');
}
