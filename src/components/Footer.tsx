import { FormEvent, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CollectionCategory, StoreSettings } from '../types';
import { DEFAULT_STORE_SETTINGS } from '../utils/admin';
import { validateEmail } from '../utils/store';

interface FooterProps {
  settings?: StoreSettings;
  onSelectCategory: (category: CollectionCategory) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenSizeGuide: () => void;
  onSubscribeNewsletter?: (email: string) => { added: boolean; error?: string };
  onOpenAdmin?: () => void;
}

export function Footer({
  settings = DEFAULT_STORE_SETTINGS,
  onSelectCategory,
  onNavigateSection,
  onOpenSizeGuide,
  onSubscribeNewsletter,
  onOpenAdmin,
}: FooterProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (onSubscribeNewsletter) {
      const result = onSubscribeNewsletter(email);
      if (result.error) {
        setError(result.error);
        return;
      }
    }
    setError('');
    setSubscribed(true);
    setEmail('');
  };

  return (
    <footer className="bg-[#141414] text-[#F6F3EE]">
      <div className="mx-auto max-w-[1440px] px-5 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Brand column */}
          <div className="lg:col-span-4">
            <span className="font-serif text-2xl font-medium tracking-[0.26em] text-[#F6F3EE]">
              VELMONT
            </span>
            <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-[#B8B0A3]">
              Built to be timeless. European genuine leather outerwear designed and finished in Cyprus.
            </p>
            <address className="mt-6 not-italic text-[13px] leading-relaxed text-[#B8B0A3]">
              {settings.atelierAddressLine1}<br />
              {settings.atelierAddressLine2}<br />
              {settings.conciergeEmail}
            </address>
          </div>

          {/* Navigation columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-2 lg:col-span-4">
            <div>
              <h3 className="font-sans text-[12px] font-medium tracking-[0.14em] uppercase text-[#CBB07A]">
                Collection
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#D9D2C6]">
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('all');
                      onNavigateSection('collection');
                    }}
                    className="cursor-pointer hover:text-[#F6F3EE] transition-colors"
                  >
                    All Outerwear
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('men');
                      onNavigateSection('collection');
                    }}
                    className="cursor-pointer hover:text-[#F6F3EE] transition-colors"
                  >
                    Men’s Leather
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectCategory('women');
                      onNavigateSection('collection');
                    }}
                    className="cursor-pointer hover:text-[#F6F3EE] transition-colors"
                  >
                    Women’s Leather
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-sans text-[12px] font-medium tracking-[0.14em] uppercase text-[#CBB07A]">
                House
              </h3>
              <ul className="mt-4 space-y-2.5 text-[13.5px] text-[#D9D2C6]">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigateSection('atelier')}
                    className="cursor-pointer hover:text-[#F6F3EE] transition-colors"
                  >
                    Limassol Atelier
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onOpenSizeGuide}
                    className="cursor-pointer hover:text-[#F6F3EE] transition-colors"
                  >
                    Size Guide
                  </button>
                </li>
                <li>
                  <span className="text-[#9E9689]">Currency: EUR (€)</span>
                </li>
                {onOpenAdmin && (
                  <li className="pt-1">
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className="cursor-pointer border-b border-[#59534A] pb-0.5 text-[12px] tracking-[0.08em] text-[#CBB07A] transition-colors hover:border-[#E0CFA8] hover:text-[#F6F3EE]"
                    >
                      House Admin
                    </button>
                  </li>
                )}
              </ul>
            </div>
          </div>

          {/* Private Dispatch newsletter */}
          <div className="lg:col-span-4">
            <h3 className="font-sans text-[12px] font-medium tracking-[0.14em] uppercase text-[#CBB07A]">
              Private Dispatch
            </h3>
            <p className="mt-4 text-[13.5px] leading-relaxed text-[#B8B0A3]">
              Receive quiet seasonal invitations when numbered small-batch leather editions leave the Limassol workshop.
            </p>

            {subscribed ? (
              <div className="mt-5 flex items-center gap-2 text-[13.5px] text-[#E0CFA8]">
                <Check className="h-4 w-4 shrink-0" strokeWidth={1.8} />
                <span>You are registered for VELMONT private releases.</span>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="mt-5">
                <div className="flex items-center border-b border-[#59534A] pb-2 focus-within:border-[#CBB07A]">
                  <label htmlFor="newsletter-email" className="sr-only">
                    Email address for private dispatch
                  </label>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="your.email@domain.eu"
                    className="w-full min-w-0 bg-transparent text-[16px] sm:text-[14px] text-[#F6F3EE] placeholder:text-[#8E8679] focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe to Private Dispatch"
                    className="ml-3 flex items-center gap-1 text-[12px] font-medium tracking-[0.08em] text-[#E0CFA8] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#F6F3EE]"
                  >
                    <span>Join</span>
                    <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </div>
                {error && (
                  <p role="alert" className="mt-2 text-[12px] text-[#E8A598]">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-[#2A2825] pt-6 text-[12px] text-[#9E9689] sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} VELMONT Cyprus. All rights reserved.</p>
          <p>Genuine Leather &middot; Exceptional Craftsmanship &middot; Timeless Style</p>
        </div>
      </div>
    </footer>
  );
}
