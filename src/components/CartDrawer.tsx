import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem } from '../types/store';
import { ApparelMockup } from './ApparelMockup';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  subtotal: number;
  onUpdateQuantity: (productId: string, color: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, color: string, size: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  items,
  subtotal,
  onUpdateQuantity,
  onRemoveItem,
}: CartDrawerProps) {
  const [checkoutNotice, setCheckoutNotice] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setCheckoutNotice(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <aside
        className="flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#141414] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4 text-[#E6E0D4]" />
            <h2 className="font-mono text-sm font-semibold tracking-wider text-[#E6E0D4]">
              YOUR CART
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 text-[#E6E0D4]/70 transition hover:border-white/25 hover:text-[#E6E0D4]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cart items */}
        <div className="flex-1 overflow-y-auto p-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                <ShoppingBag className="h-5 w-5 text-[#E6E0D4]/40" />
              </div>
              <p className="text-sm text-[#E6E0D4]/65">Your cart is empty.</p>
              <p className="font-mono text-xs text-[#E6E0D4]/40">
                Select any item to configure size &amp; color.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => {
                const key = `${item.product.id}-${item.selectedColor}-${item.selectedSize}`;
                return (
                  <li
                    key={key}
                    className="flex gap-3.5 rounded-xl border border-white/10 bg-white/[0.02] p-3"
                  >
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#121212]">
                      <ApparelMockup
                        product={item.product}
                        selectedColor={item.selectedColor}
                        compact
                      />
                    </div>

                    <div className="flex flex-1 flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-xs font-medium text-[#E6E0D4]">
                            {item.product.name}
                          </h3>
                          <p className="mt-0.5 font-mono text-[11px] text-[#E6E0D4]/50">
                            {item.selectedColor} / {item.selectedSize}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            onRemoveItem(item.product.id, item.selectedColor, item.selectedSize)
                          }
                          aria-label={`Remove ${item.product.name}`}
                          className="cursor-pointer p-1 text-[#E6E0D4]/40 transition hover:text-[#E6E0D4]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-2 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-md border border-white/10 bg-[#121212]">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.product.id,
                                item.selectedColor,
                                item.selectedSize,
                                -1
                              )
                            }
                            aria-label="Decrease quantity"
                            className="cursor-pointer p-1.5 text-[#E6E0D4]/70 hover:text-[#E6E0D4]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-6 text-center font-mono text-xs text-[#E6E0D4]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateQuantity(
                                item.product.id,
                                item.selectedColor,
                                item.selectedSize,
                                1
                              )
                            }
                            aria-label="Increase quantity"
                            className="cursor-pointer p-1.5 text-[#E6E0D4]/70 hover:text-[#E6E0D4]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="font-mono text-xs font-semibold text-[#E6E0D4]">
                          ${item.product.price * item.quantity}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="space-y-4 border-t border-white/10 p-5">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-[#E6E0D4]/60">SUBTOTAL</span>
                <span className="font-mono text-base font-semibold text-[#E6E0D4]">
                  ${subtotal}
                </span>
              </div>
              <p className="font-mono text-[11px] text-[#E6E0D4]/40">
                Shipping &amp; taxes calculated at checkout.
              </p>
            </div>

            {checkoutNotice && (
              <div className="rounded-lg border border-[#E6E0D4]/25 bg-[#E6E0D4]/5 p-3 font-mono text-xs text-[#E6E0D4]/90">
                Stripe Checkout integration is stubbed for Phase 3. Cart state is ready for session
                creation.
              </div>
            )}

            <button
              type="button"
              onClick={() => setCheckoutNotice(true)}
              className="w-full cursor-pointer rounded-xl bg-[#E6E0D4] px-5 py-3 font-mono text-sm font-semibold text-[#121212] transition hover:bg-[#f2ede4]"
            >
              CHECKOUT — ${subtotal}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
