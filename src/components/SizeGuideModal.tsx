import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SIZE_GUIDE_MEN, SIZE_GUIDE_WOMEN } from '../data/products';

interface SizeGuideModalProps {
  open: boolean;
  initialTab: 'men' | 'women';
  onClose: () => void;
}

export function SizeGuideModal({ open, initialTab, onClose }: SizeGuideModalProps) {
  const [tab, setTab] = useState<'men' | 'women'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#141414]/65 p-4 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="size-guide-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90dvh] w-full max-w-[640px] overflow-y-auto bg-[#F6F3EE] p-5 sm:p-9 text-[#141414] animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close size guide"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 flex h-9 w-9 items-center justify-center text-[#141414] cursor-pointer hover:opacity-70"
        >
          <X className="h-5 w-5" strokeWidth={1.5} />
        </button>

        <p className="pr-10 text-[12px] tracking-[0.16em] uppercase text-[#785F34]">
          Atelier Measurements
        </p>
        <h2 id="size-guide-title" className="mt-1.5 pr-10 font-serif text-2xl sm:text-3xl font-normal">
          European Size Guide
        </h2>
        <p className="mt-2 text-[13.5px] text-[#5C574F]">
          Measure over a lightweight knit. Full-grain lambskin relaxes slightly across the chest and shoulder after the first dozen wears.
        </p>

        <div className="mt-6 flex gap-6 border-b border-[#DED7CC]">
          <button
            type="button"
            onClick={() => setTab('men')}
            className={`pb-2.5 text-[13px] tracking-[0.06em] cursor-pointer border-b transition-colors ${
              tab === 'men'
                ? 'border-[#141414] font-medium text-[#141414]'
                : 'border-transparent text-[#5C574F] hover:text-[#141414]'
            }`}
          >
            Men’s Outerwear
          </button>
          <button
            type="button"
            onClick={() => setTab('women')}
            className={`pb-2.5 text-[13px] tracking-[0.06em] cursor-pointer border-b transition-colors ${
              tab === 'women'
                ? 'border-[#141414] font-medium text-[#141414]'
                : 'border-transparent text-[#5C574F] hover:text-[#141414]'
            }`}
          >
            Women’s Outerwear
          </button>
        </div>

        <div className="mt-4 overflow-x-auto">
          {tab === 'men' ? (
            <table className="w-full min-w-[430px] text-left text-[13px] tabular-nums whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#DED7CC] text-[11px] tracking-[0.1em] uppercase text-[#5C574F]">
                  <th className="py-3 pr-3 font-medium">Size</th>
                  <th className="py-3 pr-3 font-medium">Chest</th>
                  <th className="py-3 pr-3 font-medium">Shoulder</th>
                  <th className="py-3 pr-3 font-medium">Sleeve</th>
                  <th className="py-3 font-medium">Back Length</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D8]">
                {SIZE_GUIDE_MEN.map((row) => (
                  <tr key={row.size}>
                    <td className="py-3 pr-3 font-medium text-[#141414]">{row.size}</td>
                    <td className="py-3 pr-3 text-[#4A463F]">{row.chest}</td>
                    <td className="py-3 pr-3 text-[#4A463F]">{row.shoulder}</td>
                    <td className="py-3 pr-3 text-[#4A463F]">{row.sleeve}</td>
                    <td className="py-3 text-[#4A463F]">{row.length}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table className="w-full min-w-[430px] text-left text-[13px] tabular-nums whitespace-nowrap">
              <thead>
                <tr className="border-b border-[#DED7CC] text-[11px] tracking-[0.1em] uppercase text-[#5C574F]">
                  <th className="py-3 pr-3 font-medium">Size</th>
                  <th className="py-3 pr-3 font-medium">Bust</th>
                  <th className="py-3 pr-3 font-medium">Shoulder</th>
                  <th className="py-3 pr-3 font-medium">Sleeve</th>
                  <th className="py-3 font-medium">Waist</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EAE3D8]">
                {SIZE_GUIDE_WOMEN.map((row) => (
                  <tr key={row.size}>
                    <td className="py-3 pr-3 font-medium text-[#141414]">{row.size}</td>
                    <td className="py-3 pr-3 text-[#4A463F]">{row.bust}</td>
                    <td className="py-3 pr-3 text-[#4A463F]">{row.shoulder}</td>
                    <td className="py-3 pr-3 text-[#4A463F]">{row.sleeve}</td>
                    <td className="py-3 text-[#4A463F]">{row.waist}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
