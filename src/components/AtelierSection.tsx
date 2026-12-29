import { ATELIER_MEDIA, CRAFT_PILLARS } from '../data/products';
import { SafeImage } from './SafeImage';

export function AtelierSection() {
  return (
    <section
      id="atelier"
      aria-labelledby="atelier-heading"
      className="bg-[#141414] py-20 sm:py-24 lg:py-28 text-[#F6F3EE]"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Editorial craft photograph */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full overflow-hidden bg-[#1F1E1C] lg:aspect-auto lg:h-full lg:min-h-[420px]">
              <SafeImage
                src={ATELIER_MEDIA.image}
                alt={ATELIER_MEDIA.alt}
                className="h-full w-full object-cover object-center"
                fallbackLabel="VELMONT Atelier"
              />
            </div>
          </div>

          {/* Craftsmanship narrative */}
          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-[12px] font-medium tracking-[0.18em] uppercase text-[#CBB07A]">
              The Limassol Atelier &middot; Cyprus
            </p>

            <h2
              id="atelier-heading"
              className="mt-4 font-serif text-[clamp(1.95rem,3.1vw,2.65rem)] font-normal leading-[1.15] text-[#F6F3EE] text-balance"
            >
              Quiet precision, cut one hide at a time.
            </h2>

            <p className="mt-5 text-[15px] leading-[1.7] font-light text-[#D9D2C6]">
              Founded along the Mediterranean coast of Cyprus, VELMONT exists as an alternative to disposable seasonal fashion. Every jacket is patterned for balanced movement, matched by hand for natural grain, and assembled to be worn for decades rather than months.
            </p>

            <div className="mt-10 divide-y divide-[#2E2C29] border-t border-b border-[#2E2C29]">
              {CRAFT_PILLARS.map((pillar) => (
                <div key={pillar.index} className="py-5">
                  <div className="flex items-baseline gap-3">
                    <span className="text-[12px] tabular-nums tracking-[0.1em] text-[#CBB07A]">
                      {pillar.index}
                    </span>
                    <h3 className="font-serif text-[18px] font-normal text-[#F6F3EE]">
                      {pillar.title}
                    </h3>
                  </div>
                  <p className="mt-2 pl-7 text-[13.5px] leading-[1.65] text-[#B8B0A3]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
