import { useEffect, useMemo, useState } from 'react';
import brandConfigRaw from './config/brand.config.json';
import productsRaw from './data/products.json';
import type { BrandConfig, CategoryFilter, Product } from './types/store';
import { useCart } from './hooks/useCart';
import { Navbar } from './components/Navbar';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';

const brand = brandConfigRaw as BrandConfig;
const products = productsRaw as Product[];

export function App() {
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const storageKey = `pod_cart_${brand.brandName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}`;
  const { items, addItem, updateQuantity, removeItem, totalCount, subtotal } = useCart(storageKey);

  // Apply brand config CSS variables & document title dynamically
  useEffect(() => {
    document.documentElement.style.setProperty('--brand-bg', brand.bgColor);
    document.documentElement.style.setProperty('--brand-accent', brand.accentColor);
    document.title = `${brand.brandName} — ${brand.tagline}`;
  }, []);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'all') return products;
    return products.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#121212] text-[#E6E0D4]">
      <Navbar
        brand={brand}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        cartCount={totalCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        {/* Minimal Editorial Hero */}
        <section className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] text-[#E6E0D4]/70">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              DROP 01 // PRINT-ON-DEMAND
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#E6E0D4] sm:text-3xl">
              {brand.tagline}
            </h1>
          </div>

          <div className="font-mono text-xs text-[#E6E0D4]/50">
            SHOWING {filteredProducts.length} OF {products.length} ITEMS
          </div>
        </section>

        {/* Product Grid */}
        <section
          aria-label="Products"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={(p) => setSelectedProduct(p)}
            />
          ))}
        </section>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-white/10 bg-[#121212] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-[#E6E0D4]/50 sm:flex-row sm:items-center sm:px-6">
          <div className="space-y-1">
            <p className="font-medium text-[#E6E0D4]/80">{brand.brandName}</p>
            <p className="font-mono text-[11px]">{brand.contactEmail}</p>
          </div>

          <div className="flex items-center gap-5 font-mono text-[11px]">
            <a
              href={brand.mainSiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition hover:text-[#E6E0D4]"
            >
              {brand.mainSiteUrl.replace(/^https?:\/\//, '')}
            </a>
            <span>{brand.socialHandle}</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={(product, color, size) => {
          addItem(product, color, size);
        }}
      />

      {/* Slide-out Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={items}
        subtotal={subtotal}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
      />
    </div>
  );
}

export default App;
