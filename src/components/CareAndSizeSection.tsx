import { Ruler, RotateCcw, ShieldCheck, Truck } from 'lucide-react';

interface CareAndSizeSectionProps {
  freeShippingThresholdEur?: number;
  onOpenSizeGuide: () => void;
}

export function CareAndSizeSection({
  freeShippingThresholdEur = 900,
  onOpenSizeGuide,
}: CareAndSizeSectionProps) {
  const assurances = [
    {
      icon: Truck,
      title: 'Insured EU Courier',
      detail: `Complimentary tracked delivery across Cyprus and the European Union on orders above €${freeShippingThresholdEur}.`,
    },
    {
      icon: RotateCcw,
      title: '30-Day Atelier Returns',
      detail: 'Try every silhouette calmly at home. Unworn pieces return free inside original garment packaging.',
    },
    {
      icon: ShieldCheck,
      title: 'Biennial Leather Care',
      detail: 'Original owners enjoy complimentary conditioning and hardware inspection at our Limassol house.',
    },
  ];

  return (
    <section
      aria-label="Client Services"
      className="border-b border-[#DED7CC] bg-[#EFEAE1] py-16 sm:py-20"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 lg:gap-14">
          {assurances.map(({ icon: Icon, title, detail }) => (
            <div key={title} className="flex flex-col">
              <Icon className="h-5 w-5 text-[#785F34]" strokeWidth={1.4} />
              <h3 className="mt-4 font-serif text-[19px] font-normal text-[#141414]">
                {title}
              </h3>
              <p className="mt-2 text-[14px] leading-relaxed text-[#5C574F]">
                {detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#D6CEC1] pt-8 sm:flex-row sm:items-center">
          <div>
            <p className="font-serif text-[20px] text-[#141414]">
              Unsure between European sizes?
            </p>
            <p className="mt-1 text-[13.5px] text-[#5C574F]">
              Consult our atelier measurements for men’s and women’s outerwear silhouettes.
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenSizeGuide}
            className="inline-flex items-center gap-2 border border-[#141414] px-5 py-2.5 text-[12px] font-medium tracking-[0.08em] text-[#141414] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:bg-[#141414] hover:text-[#F6F3EE]"
          >
            <Ruler className="h-3.5 w-3.5" strokeWidth={1.6} />
            <span>View Size Guide</span>
          </button>
        </div>
      </div>
    </section>
  );
}
