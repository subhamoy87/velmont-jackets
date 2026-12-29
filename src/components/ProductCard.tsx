import { Heart, Plus } from 'lucide-react';
import { Product } from '../types';
import { formatEUR } from '../utils/store';
import { SafeImage } from './SafeImage';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelect: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelect,
  onToggleWishlist,
  onQuickAdd,
}: ProductCardProps) {
  const isMultiply = product.blendMode === 'multiply';
  const fitClass =
    product.imageFit === 'contain'
      ? 'object-contain p-3 sm:p-4'
      : 'object-cover object-center';
  const blendClass = isMultiply ? 'mix-blend-multiply' : '';
  const scaleClass = product.imageScaleClass ?? '';
  const secondaryImage = product.gallery?.[1];
  const secondaryFit = secondaryImage?.imageFit ?? product.imageFit;
  const secondaryFitClass =
    secondaryFit === 'contain'
      ? 'object-contain p-3 sm:p-4'
      : `object-cover ${secondaryImage?.objectPositionClass ?? 'object-center'}`;
  const secondaryBlendClass =
    (secondaryImage?.blendMode ?? product.blendMode) === 'multiply'
      ? 'mix-blend-multiply'
      : '';
  const secondaryScaleClass = secondaryImage?.imageScaleClass ?? product.imageScaleClass ?? '';

  return (
    <article className="group flex flex-col">
      {/* Studio portrait frame */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFEAE1]">
        <button
          type="button"
          onClick={() => onSelect(product)}
          aria-label={`View details for ${product.name}`}
          className="relative block h-full w-full cursor-pointer text-left"
        >
          <SafeImage
            src={product.image}
            alt={product.imageAlt}
            className={`h-full w-full ${fitClass} ${blendClass} ${scaleClass} transition-all duration-500 ease-out ${
              secondaryImage
                ? 'group-hover:opacity-0'
                : 'group-hover:scale-[1.03]'
            }`}
            fallbackLabel={product.name}
          />
          {secondaryImage && (
            <SafeImage
              src={secondaryImage.src}
              alt={secondaryImage.alt}
              className={`absolute inset-0 h-full w-full ${secondaryFitClass} ${secondaryBlendClass} ${secondaryScaleClass} opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100`}
              fallbackLabel={product.name}
            />
          )}
        </button>

        {/* Quiet wishlist action */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Save ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute top-3.5 right-3.5 flex h-10 w-10 items-center justify-center bg-[#F6F3EE]/85 text-[#141414] backdrop-blur-xs cursor-pointer transition-colors duration-200 hover:bg-[#141414] hover:text-[#F6F3EE]"
        >
          <Heart
            className="h-4 w-4"
            strokeWidth={1.5}
            fill={isWishlisted ? 'currentColor' : 'none'}
          />
        </button>

        {/* Subtle bottom quick-add affordance */}
        <div className="absolute inset-x-0 bottom-0 p-3.5 opacity-100 md:opacity-0 md:translate-y-1.5 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0">
          <button
            type="button"
            onClick={() => onQuickAdd(product)}
            aria-label={`Quick add ${product.name} to bag`}
            className="flex w-full items-center justify-center gap-2 bg-[#141414]/92 py-2.5 text-[12px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer transition-colors hover:bg-[#141414]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={1.7} />
            <span>Quick Add &middot; Size M</span>
          </button>
        </div>
      </div>

      {/* Uniform unboxed editorial metadata */}
      <div className="mt-4 flex flex-1 flex-col">
        <p className="text-[12px] tracking-[0.05em] text-[#5C574F]">
          <span className="capitalize">{product.category}</span>
          <span aria-hidden="true"> &middot; </span>
          <span>{product.leatherType}</span>
          {product.availability === 'Limited Run' && (
            <>
              <span aria-hidden="true"> &middot; </span>
              <span className="text-[#785F34]">Limited Run</span>
            </>
          )}
        </p>

        <div className="mt-1.5 flex items-baseline justify-between gap-3">
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-left font-serif text-[17.5px] xl:text-[17px] 2xl:text-[19px] font-normal leading-snug text-[#141414] cursor-pointer transition-colors hover:text-[#785F34]"
          >
            {product.name}
          </button>
          <span className="text-[15px] font-medium tabular-nums text-[#141414] whitespace-nowrap shrink-0">
            {formatEUR(product.priceEur)}
          </span>
        </div>

        <p className="mt-1 text-[13px] leading-relaxed text-[#5C574F]">
          {product.subtitle}
        </p>

        {/* Quiet color swatch & angle summary */}
        <div className="mt-auto pt-3 flex items-center gap-2">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {product.colorways.map((colorway) => (
              <span
                key={colorway.id}
                className="h-2.5 w-2.5 rounded-full border border-[#141414]/20"
                style={{ backgroundColor: colorway.swatchHex }}
                title={colorway.name}
              />
            ))}
          </div>
          <span className="text-[12px] text-[#5C574F]">
            {product.colorways.length} shades
            {product.gallery && product.gallery.length > 1 && (
              <>
                <span aria-hidden="true"> &middot; </span>
                <span>{product.gallery.length} views</span>
              </>
            )}
          </span>
        </div>
      </div>
    </article>
  );
}
