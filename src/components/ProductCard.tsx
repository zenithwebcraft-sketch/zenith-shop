import { Eye } from 'lucide-react';
import type { Product } from '../types/store';
import { ApparelMockup } from './ApparelMockup';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <article
      onClick={() => onSelect(product)}
      className="group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] transition-all duration-300 hover:border-white/25 hover:bg-white/[0.04]"
    >
      {/* Visual Mockup Container */}
      <div className="relative aspect-[4/4.2] w-full overflow-hidden border-b border-white/10 bg-[#151515]">
        <ApparelMockup product={product} />

        {/* Category pill */}
        <span className="absolute top-3 left-3 rounded border border-white/10 bg-[#121212]/80 px-2 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#E6E0D4]/70 backdrop-blur-sm">
          {product.category}
        </span>

        {/* Quick-view hover badge */}
        <div className="pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#121212]/80 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#121212]/90 px-3.5 py-1.5 font-mono text-xs text-[#E6E0D4] backdrop-blur-md">
            <Eye className="h-3.5 w-3.5" />
            QUICK VIEW
          </span>
        </div>
      </div>

      {/* Product Info */}
      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-sm font-medium leading-snug text-[#E6E0D4] group-hover:text-white">
              {product.name}
            </h2>
            <span className="shrink-0 font-mono text-sm font-semibold text-[#E6E0D4]">
              ${product.price}
            </span>
          </div>
          <p className="line-clamp-2 text-xs leading-relaxed text-[#E6E0D4]/55">
            {product.description}
          </p>
        </div>

        <div className="flex items-center justify-between border-t border-white/5 pt-3">
          <code className="truncate font-mono text-[11px] text-[#E6E0D4]/45">
            {product.designCodeSnippet.replace(/\n/g, ' ')}
          </code>
          <span className="shrink-0 font-mono text-[11px] text-[#E6E0D4]/45">
            {product.sizes.length} {product.sizes.length === 1 ? 'size' : 'sizes'}
          </span>
        </div>
      </div>
    </article>
  );
}
