import { useEffect, useState } from 'react';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { CollectionCategory } from '../types';

interface HeaderProps {
  bagCount: number;
  wishlistCount: number;
  activeCategory: CollectionCategory;
  onSelectCategory: (category: CollectionCategory) => void;
  onNavigateSection: (sectionId: string) => void;
  onOpenSearch: () => void;
  onOpenWishlist: () => void;
  onOpenBag: () => void;
}

export function Header({
  bagCount,
  wishlistCount,
  activeCategory,
  onSelectCategory,
  onNavigateSection,
  onOpenSearch,
  onOpenWishlist,
  onOpenBag,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 36);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileMenuOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleNavCollection = (category: CollectionCategory) => {
    onSelectCategory(category);
    onNavigateSection('collection');
    setMobileMenuOpen(false);
  };

  const handleAtelierClick = () => {
    onNavigateSection('atelier');
    setMobileMenuOpen(false);
  };

  const headerTone = scrolled || mobileMenuOpen
    ? 'bg-[#F6F3EE]/95 text-[#141414] border-b border-[#DED7CC] backdrop-blur-md'
    : 'bg-gradient-to-b from-[#141414]/65 to-transparent text-[#F6F3EE] border-b border-transparent';

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-colors duration-200 ${headerTone}`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-2 sm:gap-8 px-4 sm:px-8 lg:px-12">
        {/* Zone 1: Minimal wordmark only */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: 'smooth' });
            setMobileMenuOpen(false);
          }}
          className="font-serif text-[17px] sm:text-xl font-medium tracking-[0.18em] sm:tracking-[0.26em] whitespace-nowrap shrink-0 transition-opacity hover:opacity-80"
        >
          VELMONT
        </a>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[13px] font-normal tracking-[0.06em]"
        >
          <button
            type="button"
            onClick={() => handleNavCollection('all')}
            className={`whitespace-nowrap shrink-0 cursor-pointer border-b pb-0.5 transition-colors ${
              activeCategory === 'all' && scrolled
                ? 'border-current'
                : 'border-transparent hover:border-current'
            }`}
          >
            Collection
          </button>
          <button
            type="button"
            onClick={() => handleNavCollection('men')}
            className={`whitespace-nowrap shrink-0 cursor-pointer border-b pb-0.5 transition-colors ${
              activeCategory === 'men'
                ? 'border-current'
                : 'border-transparent hover:border-current'
            }`}
          >
            Men
          </button>
          <button
            type="button"
            onClick={() => handleNavCollection('women')}
            className={`whitespace-nowrap shrink-0 cursor-pointer border-b pb-0.5 transition-colors ${
              activeCategory === 'women'
                ? 'border-current'
                : 'border-transparent hover:border-current'
            }`}
          >
            Women
          </button>
          <button
            type="button"
            onClick={handleAtelierClick}
            className="whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent pb-0.5 transition-colors hover:border-current"
          >
            Atelier
          </button>
        </nav>

        {/* Zone 3: Primary shopping utility actions */}
        <div className="flex items-center gap-1 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search collection"
            className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center cursor-pointer transition-opacity hover:opacity-75"
          >
            <Search className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.5} />
          </button>

          <button
            type="button"
            onClick={onOpenWishlist}
            aria-label={`Open wishlist, ${wishlistCount} saved`}
            className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center cursor-pointer transition-opacity hover:opacity-75"
          >
            <Heart className="h-[17px] w-[17px] sm:h-[18px] sm:w-[18px]" strokeWidth={1.5} />
            {wishlistCount > 0 && (
              <span className="absolute top-1 right-0.5 text-[10px] font-medium tabular-nums">
                {wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Open shopping bag, ${bagCount} items`}
            className={`flex h-9 sm:h-10 items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 text-[12px] sm:text-[13px] font-medium tracking-[0.04em] whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              scrolled || mobileMenuOpen
                ? 'bg-[#141414] text-[#F6F3EE] hover:bg-[#2B2927]'
                : 'bg-[#F6F3EE] text-[#141414] hover:bg-[#EFEAE1]'
            }`}
          >
            <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={1.5} />
            <span className="hidden sm:inline tabular-nums">Bag ({bagCount})</span>
            <span className="sm:hidden tabular-nums">{bagCount}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="flex h-9 w-9 items-center justify-center md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" strokeWidth={1.5} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile slide-down menu */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-[#DED7CC] bg-[#F6F3EE] px-5 py-5 text-[#141414] animate-fade-in"
        >
          <div className="flex flex-col gap-1">
            <button
              type="button"
              onClick={() => handleNavCollection('all')}
              className="py-3 text-left text-base font-medium border-b border-[#DED7CC]/70 cursor-pointer"
            >
              Full Collection
            </button>
            <button
              type="button"
              onClick={() => handleNavCollection('men')}
              className="py-3 text-left text-base font-medium border-b border-[#DED7CC]/70 cursor-pointer"
            >
              Men’s Leather
            </button>
            <button
              type="button"
              onClick={() => handleNavCollection('women')}
              className="py-3 text-left text-base font-medium border-b border-[#DED7CC]/70 cursor-pointer"
            >
              Women’s Leather
            </button>
            <button
              type="button"
              onClick={handleAtelierClick}
              className="py-3 text-left text-base font-medium cursor-pointer"
            >
              The Cyprus Atelier
            </button>
          </div>
        </nav>
      )}
    </header>
  );
}
