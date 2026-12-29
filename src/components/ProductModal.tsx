import { useEffect, useState } from 'react';
import { ChevronDown, Heart, Ruler, X } from 'lucide-react';
import { JacketSize, Product, ProductColorway } from '../types';
import { formatEUR } from '../utils/store';
import { SafeImage } from './SafeImage';

interface ProductModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onAddToBag: (product: Product, colorway: ProductColorway, size: JacketSize) => void;
  onToggleWishlist: (productId: string) => void;
  onOpenSizeGuide: (tab: 'men' | 'women') => void;
}

export function ProductModal({
  product,
  isWishlisted,
  onClose,
  onAddToBag,
  onToggleWishlist,
  onOpenSizeGuide,
}: ProductModalProps) {
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<JacketSize>('M');
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [openSection, setOpenSection] = useState<'specs' | 'care' | 'delivery' | null>('specs');

  useEffect(() => {
    if (!product) return;
    setSelectedColorId(product.colorways[0].id);
    setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0]);
    setActiveGalleryIndex(0);
    setOpenSection('specs');
  }, [product]);

  if (!product) return null;

  const selectedColor =
    product.colorways.find((c) => c.id === selectedColorId) ?? product.colorways[0];

  const galleryItems = product.gallery?.length
    ? product.gallery
    : [{ label: 'Front', src: product.image, alt: product.imageAlt }];
  const activeImage = galleryItems[activeGalleryIndex] ?? galleryItems[0];
  const resolvedBlendMode = activeImage.blendMode ?? product.blendMode;
  const resolvedFit = activeImage.imageFit ?? product.imageFit;
  const isMultiply = resolvedBlendMode === 'multiply';
  const fitClass =
    resolvedFit === 'contain'
      ? 'object-contain p-6 sm:p-8'
      : `object-cover ${activeImage.objectPositionClass ?? 'object-center'}`;
  const blendClass = isMultiply ? 'mix-blend-multiply' : '';
  const scaleClass = activeImage.imageScaleClass ?? product.imageScaleClass ?? '';

  const handleAdd = () => {
    onAddToBag(product, selectedColor, selectedSize);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141414]/65 p-0 sm:p-6 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      onClick={onClose}
    >
      <div
        className="relative flex h-full w-full max-w-[1120px] flex-col overflow-y-auto bg-[#F6F3EE] text-[#141414] sm:h-auto sm:max-h-[90vh] md:grid md:h-[min(86vh,780px)] md:grid-cols-12 md:overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center bg-[#F6F3EE]/90 text-[#141414] cursor-pointer transition-colors hover:bg-[#141414] hover:text-[#F6F3EE]"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        {/* Left: Sticky studio gallery */}
        <div className="relative flex min-h-0 flex-col bg-[#EFEAE1] md:col-span-6 md:h-full md:overflow-hidden">
          <div className="relative min-h-0 flex-1 aspect-[3/4] w-full overflow-hidden md:aspect-auto">
            <SafeImage
              src={activeImage.src}
              alt={`${product.name} — ${activeImage.label} view in ${selectedColor.name}`}
              className={`h-full w-full ${fitClass} ${blendClass} ${scaleClass} transition-all duration-300`}
              style={
                selectedColor.imageFilter
                  ? { filter: selectedColor.imageFilter }
                  : undefined
              }
              fallbackLabel={product.name}
            />
            <p className="absolute top-4 left-4 bg-[#F6F3EE]/88 px-3 py-1 text-[11px] tracking-[0.08em] uppercase text-[#141414]">
              {product.sku} &middot; {activeImage.label} &middot; {selectedColor.name}
            </p>
          </div>

          {galleryItems.length > 1 && (
            <div
              role="group"
              aria-label="Product angle views"
              className="flex items-center justify-center gap-3 border-t border-[#DED7CC] bg-[#EFEAE1] px-4 py-3"
            >
              {galleryItems.map((item, index) => {
                const isActive = index === activeGalleryIndex;
                const thumbBlendClass =
                  (item.blendMode ?? product.blendMode) === 'multiply'
                    ? 'mix-blend-multiply'
                    : '';
                const thumbFitClass =
                  (item.imageFit ?? product.imageFit) === 'contain'
                    ? 'object-contain p-1'
                    : `object-cover ${item.objectPositionClass ?? 'object-center'}`;
                const thumbScaleClass =
                  item.imageScaleClass ?? product.imageScaleClass ?? '';
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => setActiveGalleryIndex(index)}
                    aria-pressed={isActive}
                    aria-label={`View ${item.label} angle of ${product.name}`}
                    className={`group flex flex-col items-center gap-1 cursor-pointer transition-opacity ${
                      isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <div
                      className={`h-16 w-12 overflow-hidden border bg-[#EFEAE1] ${
                        isActive ? 'border-[#141414]' : 'border-[#D1C9BC]'
                      }`}
                    >
                      <SafeImage
                        src={item.src}
                        alt={item.alt}
                        className={`h-full w-full ${thumbFitClass} ${thumbBlendClass} ${thumbScaleClass}`}
                      />
                    </div>
                    <span className="text-[11px] tracking-[0.06em] text-[#141414]">
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Contiguous editorial purchase module */}
        <div className="flex flex-col p-6 sm:p-8 md:col-span-6 md:h-full md:overflow-y-auto">
          <p className="text-[12px] tracking-[0.12em] uppercase text-[#785F34]">
            {product.category === 'men' ? 'Men’s Collection' : 'Women’s Collection'}
            <span aria-hidden="true"> &middot; </span>
            {product.availability}
          </p>

          <h2
            id="pdp-title"
            className="mt-2 pr-8 font-serif text-[clamp(1.75rem,2.6vw,2.25rem)] font-normal leading-tight text-[#141414]"
          >
            {product.name}
          </h2>

          <p className="mt-2 text-[20px] font-medium tabular-nums text-[#141414]">
            {formatEUR(product.priceEur)}
            <span className="ml-2 text-[12px] font-normal text-[#5C574F]">
              VAT included
            </span>
          </p>

          <p className="mt-4 text-[14px] leading-[1.68] text-[#4A463F]">
            {product.description}
          </p>

          <p className="mt-2 text-[13px] italic text-[#5C574F]">
            {product.editorialNote}
          </p>

          {/* Leather Shade Selector */}
          <div className="mt-5 border-t border-[#DED7CC] pt-5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium tracking-[0.08em] uppercase text-[#141414]">
                Shade
              </span>
              <span className="text-[#5C574F]">{selectedColor.name}</span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              {product.colorways.map((colorway) => {
                const isSelected = colorway.id === selectedColor.id;
                return (
                  <button
                    key={colorway.id}
                    type="button"
                    onClick={() => setSelectedColorId(colorway.id)}
                    aria-label={`Select shade ${colorway.name}`}
                    aria-pressed={isSelected}
                    className={`flex h-9 w-9 items-center justify-center rounded-full border cursor-pointer transition-all ${
                      isSelected
                        ? 'border-[#141414] ring-1 ring-[#141414] ring-offset-2 ring-offset-[#F6F3EE]'
                        : 'border-[#CBC3B6] hover:border-[#141414]'
                    }`}
                  >
                    <span
                      className="h-6 w-6 rounded-full"
                      style={{ backgroundColor: colorway.swatchHex }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-5">
            <div className="flex items-center justify-between text-[12px]">
              <span className="font-medium tracking-[0.08em] uppercase text-[#141414]">
                European Size
              </span>
              <button
                type="button"
                onClick={() => onOpenSizeGuide(product.category)}
                className="inline-flex items-center gap-1.5 border-b border-[#806739]/60 pb-0.5 text-[#785F34] cursor-pointer hover:text-[#141414] hover:border-[#141414]"
              >
                <Ruler className="h-3.5 w-3.5" strokeWidth={1.6} />
                <span>Size Guide</span>
              </button>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
              {product.sizes.map((size) => {
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    aria-pressed={active}
                    className={`h-11 border text-[13px] font-medium cursor-pointer transition-colors ${
                      active
                        ? 'border-[#141414] bg-[#141414] text-[#F6F3EE]'
                        : 'border-[#D1C9BC] bg-transparent text-[#141414] hover:border-[#141414]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            <p className="mt-2.5 text-[12.5px] text-[#5C574F]">{product.fitNotes}</p>
          </div>

          {/* Primary Actions */}
          <div className="mt-6 flex items-center gap-3">
            <button
              type="button"
              onClick={handleAdd}
              className="flex-1 bg-[#141414] py-3.5 text-[13px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer transition-colors hover:bg-[#2B2927]"
            >
              Add to Bag &mdash; {formatEUR(product.priceEur)}
            </button>

            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={
                isWishlisted
                  ? `Remove ${product.name} from wishlist`
                  : `Save ${product.name} to wishlist`
              }
              aria-pressed={isWishlisted}
              className={`flex h-12 w-12 items-center justify-center border cursor-pointer transition-colors shrink-0 ${
                isWishlisted
                  ? 'border-[#141414] bg-[#EFEAE1] text-[#141414]'
                  : 'border-[#D1C9BC] text-[#141414] hover:border-[#141414]'
              }`}
            >
              <Heart
                className="h-4.5 w-4.5"
                strokeWidth={1.5}
                fill={isWishlisted ? 'currentColor' : 'none'}
              />
            </button>
          </div>

          {/* Editorial Accordions */}
          <div className="mt-6 divide-y divide-[#DED7CC] border-t border-b border-[#DED7CC]">
            <div>
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'specs' ? null : 'specs')}
                aria-expanded={openSection === 'specs'}
                className="flex w-full items-center justify-between py-3.5 text-left text-[13px] font-medium tracking-[0.05em] text-[#141414] cursor-pointer"
              >
                <span>Materials &amp; Craftsmanship</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openSection === 'specs' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {openSection === 'specs' && (
                <dl className="pb-4 space-y-1.5 text-[13px]">
                  {product.specs.map((spec) => (
                    <div key={spec.label} className="grid grid-cols-3 gap-2">
                      <dt className="text-[#5C574F]">{spec.label}</dt>
                      <dd className="col-span-2 text-[#141414]">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'care' ? null : 'care')}
                aria-expanded={openSection === 'care'}
                className="flex w-full items-center justify-between py-3.5 text-left text-[13px] font-medium tracking-[0.05em] text-[#141414] cursor-pointer"
              >
                <span>Leather Care</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openSection === 'care' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {openSection === 'care' && (
                <ul className="pb-4 space-y-1.5 text-[13px] leading-relaxed text-[#4A463F]">
                  {product.care.map((tip) => (
                    <li key={tip}>&middot; {tip}</li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenSection(openSection === 'delivery' ? null : 'delivery')}
                aria-expanded={openSection === 'delivery'}
                className="flex w-full items-center justify-between py-3.5 text-left text-[13px] font-medium tracking-[0.05em] text-[#141414] cursor-pointer"
              >
                <span>Cyprus &amp; EU Delivery</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${openSection === 'delivery' ? 'rotate-180' : ''}`}
                  strokeWidth={1.5}
                />
              </button>
              {openSection === 'delivery' && (
                <p className="pb-4 text-[13px] leading-relaxed text-[#4A463F]">
                  Complimentary insured DHL Express delivery across Cyprus (1–2 business days) and all EU destinations (3–5 business days) on orders above €900. Delivered inside a breathable cotton VELMONT garment cover with cedar hanger.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
