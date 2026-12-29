import { Heart, Trash2, X } from 'lucide-react';
import { Product } from '../types';
import { formatEUR } from '../utils/store';
import { SafeImage } from './SafeImage';

interface WishlistDrawerProps {
  open: boolean;
  products: Product[];
  onClose: () => void;
  onRemove: (productId: string) => void;
  onMoveToBag: (product: Product) => void;
  onSelectProduct: (product: Product) => void;
}

export function WishlistDrawer({
  open,
  products,
  onClose,
  onRemove,
  onMoveToBag,
  onSelectProduct,
}: WishlistDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141414]/55 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="wishlist-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-[100dvh] w-full max-w-[420px] flex-col bg-[#F6F3EE] text-[#141414] animate-drawer-right"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#DED7CC] px-6 py-5">
          <div>
            <h2 id="wishlist-drawer-title" className="font-serif text-xl font-normal">
              Saved Pieces
            </h2>
            <p className="text-[12px] text-[#5C574F] tabular-nums">
              {products.length} {products.length === 1 ? 'silhouette' : 'silhouettes'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close wishlist"
            className="flex h-9 w-9 items-center justify-center cursor-pointer hover:opacity-70"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">
          {products.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <Heart className="h-8 w-8 text-[#9E9588]" strokeWidth={1.2} />
              <p className="mt-4 font-serif text-xl text-[#141414]">
                Your saved list is empty
              </p>
              <p className="mt-2 max-w-[28ch] text-[13.5px] leading-relaxed text-[#5C574F]">
                Save leather silhouettes you wish to revisit or compare across seasons.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 border border-[#141414] px-6 py-2.5 text-[12px] font-medium tracking-[0.08em] text-[#141414] cursor-pointer hover:bg-[#141414] hover:text-[#F6F3EE] transition-colors"
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#DED7CC]">
              {products.map((product) => (
                <li key={product.id} className="flex gap-4 py-5 first:pt-0">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onSelectProduct(product);
                    }}
                    className="h-28 w-[84px] shrink-0 overflow-hidden bg-[#EFEAE1] cursor-pointer"
                  >
                    <SafeImage
                      src={product.image}
                      alt={product.imageAlt}
                      className={`h-full w-full ${
                        product.imageFit === 'contain'
                          ? 'object-contain p-1'
                          : 'object-cover'
                      } ${product.blendMode === 'multiply' ? 'mix-blend-multiply' : ''}`}
                    />
                  </button>

                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectProduct(product);
                          }}
                          className="text-left font-serif text-[17px] leading-snug text-[#141414] cursor-pointer hover:text-[#785F34]"
                        >
                          {product.name}
                        </button>
                        <p className="mt-0.5 text-[12px] text-[#5C574F]">
                          {product.leatherType}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemove(product.id)}
                        aria-label={`Remove ${product.name} from wishlist`}
                        className="text-[#5C574F] hover:text-[#141414] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <span className="text-[14px] font-medium tabular-nums">
                        {formatEUR(product.priceEur)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onMoveToBag(product)}
                        className="bg-[#141414] px-3.5 py-1.5 text-[11px] font-medium tracking-[0.06em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927]"
                      >
                        Move to Bag
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
