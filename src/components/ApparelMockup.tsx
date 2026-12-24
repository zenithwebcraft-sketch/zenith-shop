import type { Product } from '../types/store';

interface ApparelMockupProps {
  product: Product;
  selectedColor?: string;
  compact?: boolean;
}

function getGarmentPalette(colorName?: string) {
  const normalized = (colorName ?? '').toLowerCase();
  if (normalized.includes('bone')) {
    return { fill: '#D8D1C5', stroke: '#A8A092', ink: '#161616', shade: '#C6BEB0' };
  }
  if (normalized.includes('slate') || normalized.includes('graphite') || normalized.includes('ash')) {
    return { fill: '#252629', stroke: '#3A3C42', ink: '#E6E0D4', shade: '#1C1D20' };
  }
  if (normalized.includes('charcoal')) {
    return { fill: '#202022', stroke: '#343438', ink: '#E6E0D4', shade: '#18181A' };
  }
  // Default dark obsidian / carbon / void black
  return { fill: '#171717', stroke: '#2C2C2C', ink: '#E6E0D4', shade: '#111111' };
}

export function ApparelMockup({ product, selectedColor, compact = false }: ApparelMockupProps) {
  if (product.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt={product.name}
        className="h-full w-full object-cover"
        loading="lazy"
      />
    );
  }

  const palette = getGarmentPalette(selectedColor ?? product.colors[0]);
  const lines = product.designCodeSnippet.split('\n');

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_center,rgba(230,224,212,0.06)_0%,rgba(18,18,18,0)_70%)] p-6">
      {/* Subtle grid backdrop */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #E6E0D4 1px, transparent 1px), linear-gradient(to bottom, #E6E0D4 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {product.category === 'tees' && (
        <svg
          viewBox="0 0 260 280"
          className={compact ? 'h-full w-full' : 'h-full max-h-[260px] w-full max-w-[240px] drop-shadow-2xl'}
          aria-label={product.name}
        >
          {/* Tee silhouette */}
          <path
            d="M78 28 L104 22 C112 36 148 36 156 22 L182 28 L236 68 L214 112 L188 96 L188 252 L72 252 L72 96 L46 112 L24 68 Z"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Collar rib */}
          <path
            d="M102 23 C112 42 148 42 158 23"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="2.5"
          />
          {/* Printed code snippet */}
          <g fill={palette.ink} fontFamily="'JetBrains Mono', monospace" textAnchor="middle">
            {lines.map((line, i) => (
              <text
                key={i}
                x="130"
                y={lines.length > 1 ? 116 + i * 16 : 122}
                fontSize={line.length > 18 ? '8.2' : line.length > 13 ? '9.8' : '11.5'}
                fontWeight="500"
                letterSpacing="0.01em"
              >
                {line}
              </text>
            ))}
          </g>
        </svg>
      )}

      {product.category === 'hoodies' && (
        <svg
          viewBox="0 0 260 280"
          className={compact ? 'h-full w-full' : 'h-full max-h-[260px] w-full max-w-[240px] drop-shadow-2xl'}
          aria-label={product.name}
        >
          {/* Hood */}
          <path
            d="M92 42 C92 14 168 14 168 42 L176 58 C154 68 106 68 84 58 Z"
            fill={palette.shade}
            stroke={palette.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Hoodie body & sleeves */}
          <path
            d="M84 54 L176 54 L232 88 L224 198 L194 198 L190 112 L188 248 L72 248 L70 112 L66 198 L36 198 L28 88 Z"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Drawstrings */}
          <line x1="118" y1="64" x2="118" y2="96" stroke={palette.stroke} strokeWidth="1.75" />
          <line x1="142" y1="64" x2="142" y2="96" stroke={palette.stroke} strokeWidth="1.75" />
          {/* Kangaroo pocket */}
          <path
            d="M88 182 L172 182 L180 232 L80 232 Z"
            fill={palette.shade}
            stroke={palette.stroke}
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Printed snippet */}
          <text
            x="130"
            y="132"
            fill={palette.ink}
            fontFamily="'JetBrains Mono', monospace"
            fontSize="11"
            fontWeight="500"
            letterSpacing="0.12em"
            textAnchor="middle"
          >
            {product.designCodeSnippet}
          </text>
        </svg>
      )}

      {product.category === 'caps' && (
        <svg
          viewBox="0 0 260 240"
          className={compact ? 'h-full w-full' : 'h-full max-h-[230px] w-full max-w-[240px] drop-shadow-2xl'}
          aria-label={product.name}
        >
          {/* Crown */}
          <path
            d="M46 138 C46 72 92 48 130 48 C168 48 214 72 214 138 Z"
            fill={palette.fill}
            stroke={palette.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Panel seams */}
          <path
            d="M130 48 C114 74 108 108 108 138"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="1.25"
            opacity="0.7"
          />
          <path
            d="M130 48 C146 74 152 108 152 138"
            fill="none"
            stroke={palette.stroke}
            strokeWidth="1.25"
            opacity="0.7"
          />
          {/* Top button */}
          <circle cx="130" cy="46" r="4" fill={palette.stroke} />
          {/* Curved brim */}
          <path
            d="M42 138 C78 124 182 124 226 146 C232 150 228 164 212 164 C166 154 94 154 46 162 C36 162 34 142 42 138 Z"
            fill={palette.shade}
            stroke={palette.stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          {/* Embroidered code snippet */}
          <text
            x="130"
            y="108"
            fill={palette.ink}
            fontFamily="'JetBrains Mono', monospace"
            fontSize="9.5"
            fontWeight="500"
            letterSpacing="0.03em"
            textAnchor="middle"
          >
            {product.designCodeSnippet}
          </text>
        </svg>
      )}
    </div>
  );
}
