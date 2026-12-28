import React from 'react';
import { Search, X } from 'lucide-react';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  shortcutHint?: string;
  scopeOptions?: Array<{ label: string; value: string }>;
  scopeValue?: string;
  onScopeChange?: (scope: string) => void;
  size?: 'sm' | 'md';
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  onSubmit,
  placeholder = 'Search...',
  shortcutHint,
  scopeOptions,
  scopeValue,
  onScopeChange,
  size = 'sm',
  className = '',
}) => {
  const heightCls = size === 'sm' ? 'h-9 text-xs' : 'h-11 text-sm';

  return (
    <div
      className={`flex items-center bg-white border border-slate-200 rounded-xl overflow-hidden focus-within:border-lime-500 focus-within:ring-2 focus-within:ring-lime-500/20 transition ${heightCls} ${className}`}
    >
      {scopeOptions && scopeOptions.length > 0 && onScopeChange && (
        <select
          aria-label="Search scope"
          value={scopeValue}
          onChange={(e) => onScopeChange(e.target.value)}
          className="h-full pl-3 pr-2 bg-slate-50 border-r border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none cursor-pointer"
        >
          {scopeOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      )}

      <span className="pl-3 pr-2 text-slate-400 shrink-0 flex items-center">
        <Search className="w-4 h-4" />
      </span>

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && onSubmit) {
            onSubmit(value);
          }
        }}
        placeholder={placeholder}
        className="flex-1 min-w-0 h-full bg-transparent text-slate-900 placeholder:text-slate-400 focus:outline-none pr-2"
      />

      {value ? (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="mr-2 p-1 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      ) : (
        shortcutHint && (
          <kbd className="hidden sm:inline-flex mr-2.5 px-1.5 py-0.5 text-[10px] font-bold text-slate-400 bg-slate-100 border border-slate-200 rounded-md">
            {shortcutHint}
          </kbd>
        )
      )}
    </div>
  );
};