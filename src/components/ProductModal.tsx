import { useEffect, useState } from 'react';
import { Check, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types/store';
import { ApparelMockup } from './ApparelMockup';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, color: string, size: string) => void;
}

export function ProductModal({ product, onClose, onAddToCart }: ProductModalProps) {
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedColor(product.colors[0] ?? '');
      setSelectedSize(product.sizes.includes('L') ? 'L' : product.sizes[0] ?? '');
      setAddedFeedback(false);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product, selectedColor, selectedSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="relative grid w-full max-w-3xl overflow-hidden rounded-2xl border border-white/15 bg-[#161616] shadow-2xl md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-3 right-3 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-[#121212]/80 text-[#E6E0D4]/70 transition hover:border-white/25 hover:text-[#E6E0D4]"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Garment preview */}
        <div className="relative flex min-h-[280px] flex-col justify-between border-b border-white/10 bg-[#121212] md:border-r md:border-b-0">
          <ApparelMockup product={product} selectedColor={selectedColor} />
          <div className="flex items-center justify-between border-t border-white/10 px-4 py-2.5 font-mono text-[11px] text-[#E6E0D4]/45">
            <span>SKU: {product.id}</span>
            <span>POD: {product.printProviderId}</span>
          </div>
        </div>

        {/* Right: Configurator */}
        <div className="flex flex-col justify-between gap-6 p-6">
          <div className="space-y-4">
            <div className="space-y-1">
              <span className="font-mono text-[11px] uppercase tracking-widest text-[#E6E0D4]/50">
                {product.category}
              </span>
              <div className="flex items-baseline justify-between gap-4">
                <h2 id="modal-product-title" className="text-lg font-semibold text-[#E6E0D4]">
                  {product.name}
                </h2>
                <span className="font-mono text-lg font-semibold text-[#E6E0D4]">
                  ${product.price}
                </span>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-[#E6E0D4]/70">{product.description}</p>

            {/* Print snippet */}
            <div className="rounded-lg border border-white/10 bg-[#121212] px-3.5 py-2.5">
              <div className="mb-1 font-mono text-[10px] uppercase tracking-wider text-[#E6E0D4]/40">
                Print Spec
              </div>
              <pre className="font-mono text-xs text-[#E6E0D4]">{product.designCodeSnippet}</pre>
            </div>

            {/* Color selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#E6E0D4]/60">COLOR</span>
                <span className="text-[#E6E0D4]">{selectedColor}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => {
                  const active = color === selectedColor;
                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`cursor-pointer rounded-lg border px-3 py-1.5 font-mono text-xs transition ${
                        active
                          ? 'border-[#E6E0D4] bg-[#E6E0D4]/10 text-[#E6E0D4]'
                          : 'border-white/10 bg-white/[0.02] text-[#E6E0D4]/60 hover:border-white/25 hover:text-[#E6E0D4]'
                      }`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Size selector */}
            <div className="space-y-2">
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="text-[#E6E0D4]/60">SIZE</span>
                <span className="text-[#E6E0D4]">{selectedSize}</span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {product.sizes.map((size) => {
                  const active = size === selectedSize;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`cursor-pointer rounded-lg border py-2 font-mono text-xs transition ${
                        active
                          ? 'border-[#E6E0D4] bg-[#E6E0D4] font-semibold text-[#121212]'
                          : 'border-white/10 bg-white/[0.02] text-[#E6E0D4]/70 hover:border-white/25 hover:text-[#E6E0D4]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Add to cart */}
          <button
            type="button"
            onClick={handleAdd}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E6E0D4] px-5 py-3 font-mono text-sm font-semibold text-[#121212] transition hover:bg-[#f2ede4] active:scale-[0.99]"
          >
            {addedFeedback ? (
              <>
                <Check className="h-4 w-4" />
                ADDED TO CART
              </>
            ) : (
              <>
                <ShoppingBag className="h-4 w-4" />
                ADD TO CART — ${product.price}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
