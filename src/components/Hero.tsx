import { ArrowRight } from 'lucide-react';
import { HERO_MEDIA } from '../data/products';
import { StoreSettings } from '../types';
import { DEFAULT_STORE_SETTINGS } from '../utils/admin';
import { SafeImage } from './SafeImage';

interface HeroProps {
  settings?: StoreSettings;
  onExploreCollection: () => void;
  onExploreAtelier: () => void;
}

export function Hero({
  settings = DEFAULT_STORE_SETTINGS,
  onExploreCollection,
  onExploreAtelier,
}: HeroProps) {
  return (
    <section
      id="top"
      aria-label="VELMONT Campaign"
      className="relative flex min-h-[88svh] lg:min-h-[90vh] max-h-[980px] w-full items-end lg:items-center overflow-hidden bg-[#141414] text-[#F6F3EE]"
    >
      {/* Full-bleed campaign image */}
      <div className="absolute inset-0">
        <SafeImage
          src={HERO_MEDIA.image}
          alt={HERO_MEDIA.alt}
          loading="eager"
          className="h-full w-full object-cover object-[72%_center] lg:object-center"
        />
        {/* Measured contrast scrim across left text area and lower edge */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#141414]/84 via-[#141414]/48 to-[#141414]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#141414]/88 via-[#141414]/45 to-[#141414]/35 md:from-[#141414]/75 md:via-transparent md:to-[#141414]/35"
        />
      </div>

      {/* Editorial foreground content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pt-28 pb-14 sm:px-8 lg:px-12 lg:py-24">
        <div className="max-w-[580px]">
          <p className="text-[11px] sm:text-[12px] font-medium tracking-[0.14em] sm:tracking-[0.2em] uppercase text-[#E6D6B2]">
            {settings.heroEyebrow}
          </p>

          <h1 className="mt-5 font-serif text-[clamp(2.65rem,5.2vw,4.5rem)] font-normal leading-[1.06] tracking-[-0.015em] text-[#F6F3EE] text-balance">
            {settings.heroTitle}
          </h1>

          <p className="mt-6 max-w-[46ch] text-[15px] sm:text-[16px] leading-[1.68] font-light text-[#ECE6DC]">
            {settings.heroSubtitle}
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onExploreCollection}
              className="group inline-flex items-center gap-3 bg-[#F6F3EE] px-7 py-3.5 text-[13px] font-medium tracking-[0.08em] text-[#141414] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 hover:bg-[#E7D8B9]"
            >
              <span>Explore Collection</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                strokeWidth={1.6}
              />
            </button>

            <button
              type="button"
              onClick={onExploreAtelier}
              className="border-b border-[#E0CFA8]/70 pb-1 text-[13px] font-normal tracking-[0.06em] text-[#F6F3EE] whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-200 hover:border-[#F6F3EE] hover:text-[#E0CFA8]"
            >
              Discover the Atelier
            </button>
          </div>
        </div>
      </div>

      {/* Subtle bottom hairline editorial note */}
      <div className="hidden lg:flex absolute bottom-7 left-0 right-0 z-10 mx-auto max-w-[1440px] items-center justify-between px-12 text-[12px] tracking-[0.08em] text-[#DDD5C8]/90">
        <span>{settings.seasonNote}</span>
        <span>
          Complimentary EU Delivery Over €{settings.freeShippingThresholdEur}
        </span>
      </div>
    </section>
  );
}
