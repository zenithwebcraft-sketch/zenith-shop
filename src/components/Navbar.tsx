import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import type { BrandConfig, CategoryFilter } from '../types/store';

interface NavbarProps {
  brand: BrandConfig;
  activeCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  cartCount: number;
  onOpenCart: () => void;
}

const CATEGORIES: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'ALL' },
  { key: 'tees', label: 'TEES' },
  { key: 'caps', label: 'CAPS' },
  { key: 'hoodies', label: 'HOODIES' },
];

export function Navbar({
  brand,
  activeCategory,
  onSelectCategory,
  cartCount,
  onOpenCart,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#121212]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        {/* Left: Brand & main site back-link */}
        <div className="flex items-center gap-4">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectCategory('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="text-sm font-semibold tracking-tight text-[#E6E0D4] sm:text-base"
          >
            {brand.brandName}
          </a>
          <a
            href={brand.mainSiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[11px] text-[#E6E0D4]/60 transition hover:border-white/25 hover:text-[#E6E0D4] sm:inline-flex"
          >
            <span>{brand.mainSiteUrl.replace(/^https?:\/\//, '')}</span>
            <ArrowUpRight className="h-3 w-3" />
          </a>
        </div>

        {/* Center: Category filters (desktop) */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Product categories">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => onSelectCategory(cat.key)}
                className={`cursor-pointer rounded-md px-3 py-1.5 font-mono text-xs tracking-wider transition ${
                  isActive
                    ? 'bg-[#E6E0D4] text-[#121212] font-semibold'
                    : 'text-[#E6E0D4]/65 hover:bg-white/5 hover:text-[#E6E0D4]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </nav>

        {/* Right: Cart button */}
        <button
          type="button"
          onClick={onOpenCart}
          aria-label="Open shopping cart"
          className="group relative flex cursor-pointer items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-sm text-[#E6E0D4] transition hover:border-white/25 hover:bg-white/[0.07]"
        >
          <ShoppingBag className="h-4 w-4 text-[#E6E0D4]/80 transition group-hover:text-[#E6E0D4]" />
          <span className="hidden font-mono text-xs sm:inline">CART</span>
          <span className="flex h-5 min-w-5 items-center justify-center rounded bg-[#E6E0D4] px-1.5 font-mono text-[11px] font-semibold text-[#121212]">
            {cartCount}
          </span>
        </button>
      </div>

      {/* Mobile category filter bar */}
      <div className="flex items-center justify-between gap-2 overflow-x-auto border-t border-white/5 px-4 py-2 md:hidden">
        <div className="flex items-center gap-1">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => onSelectCategory(cat.key)}
                className={`cursor-pointer whitespace-nowrap rounded-md px-2.5 py-1 font-mono text-[11px] tracking-wider transition ${
                  isActive
                    ? 'bg-[#E6E0D4] text-[#121212] font-semibold'
                    : 'text-[#E6E0D4]/65 hover:bg-white/5 hover:text-[#E6E0D4]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
        <a
          href={brand.mainSiteUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-[#E6E0D4]/55 hover:text-[#E6E0D4]"
        >
          <span>Site</span>
          <ArrowUpRight className="h-3 w-3" />
        </a>
      </div>
    </header>
  );
}
