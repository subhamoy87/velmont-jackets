import { useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';
import { CollectionCategory, Product, SortOption } from '../types';
import { formatCountWord } from '../utils/admin';
import { ProductCard } from './ProductCard';

interface CollectionSectionProps {
  products: Product[];
  totalCount: number;
  introCopy?: string;
  category: CollectionCategory;
  searchQuery: string;
  searchOpen: boolean;
  sortOption: SortOption;
  wishlistIds: string[];
  onCategoryChange: (category: CollectionCategory) => void;
  onSearchChange: (value: string) => void;
  onToggleSearch: (open: boolean) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onResetFilters: () => void;
}

export function CollectionSection({
  products,
  totalCount,
  introCopy,
  category,
  searchQuery,
  searchOpen,
  sortOption,
  wishlistIds,
  onCategoryChange,
  onSearchChange,
  onToggleSearch,
  onSortChange,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
  onResetFilters,
}: CollectionSectionProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      searchInputRef.current?.focus();
    }
  }, [searchOpen]);

  const categories: { id: CollectionCategory; label: string }[] = [
    { id: 'all', label: 'All Pieces' },
    { id: 'men', label: 'Men' },
    { id: 'women', label: 'Women' },
  ];

  const gridClass =
    products.length <= 2
      ? 'grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:max-w-[920px] lg:mx-auto'
      : products.length === 9
      ? 'grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3'
      : products.length >= 7
      ? 'grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      : 'grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3';

  return (
    <section
      id="collection"
      aria-labelledby="collection-heading"
      className="bg-[#F6F3EE] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">
        {/* Section editorial header */}
        <div className="flex flex-col gap-5 border-b border-[#DED7CC] pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[12px] font-medium tracking-[0.16em] uppercase text-[#785F34]">
              Signature Collection
            </p>
            <h2
              id="collection-heading"
              className="mt-2 font-serif text-[clamp(2rem,3.4vw,2.75rem)] font-normal leading-[1.12] text-[#141414]"
            >
              Tailored Leather Outerwear
            </h2>
          </div>

          <p className="max-w-[44ch] text-[14px] leading-relaxed text-[#5C574F]">
            {introCopy && introCopy.trim()
              ? introCopy
              : `${formatCountWord(totalCount)} foundational ${totalCount === 1 ? 'silhouette' : 'silhouettes'} produced in numbered runs from full-grain European hides and solid brushed hardware.`}
          </p>
        </div>

        {/* Clean interactive filter & sort toolbar */}
        <div className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div
            role="tablist"
            aria-label="Filter collection by department"
            className="flex items-center gap-6"
          >
            {categories.map((tab) => {
              const isActive = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onCategoryChange(tab.id)}
                  className={`pb-1.5 text-[13px] tracking-[0.06em] whitespace-nowrap shrink-0 cursor-pointer border-b transition-colors ${
                    isActive
                      ? 'border-[#141414] font-medium text-[#141414]'
                      : 'border-transparent text-[#5C574F] hover:text-[#141414]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            {/* Inline expandable search */}
            <div className={`relative flex items-center ${searchOpen || searchQuery ? 'w-full sm:w-auto' : ''}`}>
              {searchOpen || searchQuery ? (
                <div className="flex w-full sm:w-auto items-center border-b border-[#141414] pb-1">
                  <Search
                    className="mr-2 h-3.5 w-3.5 text-[#5C574F] shrink-0"
                    strokeWidth={1.6}
                  />
                  <label htmlFor="collection-search" className="sr-only">
                    Search leather jackets
                  </label>
                  <input
                    ref={searchInputRef}
                    id="collection-search"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Search jacket or leather..."
                    className="w-full min-w-0 sm:w-52 bg-transparent text-[16px] sm:text-[13px] text-[#141414] placeholder:text-[#787268] focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => {
                      onSearchChange('');
                      onToggleSearch(false);
                    }}
                    className="ml-1 shrink-0 text-[#5C574F] hover:text-[#141414] cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.6} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => onToggleSearch(true)}
                  className="inline-flex items-center gap-1.5 text-[13px] text-[#5C574F] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#141414]"
                >
                  <Search className="h-3.5 w-3.5" strokeWidth={1.6} />
                  <span>Search</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="sort-select"
                className="text-[12px] tracking-[0.04em] text-[#5C574F] whitespace-nowrap"
              >
                Sort:
              </label>
              <select
                id="sort-select"
                value={sortOption}
                onChange={(e) => onSortChange(e.target.value as SortOption)}
                className="bg-transparent border-b border-[#DED7CC] pb-0.5 pr-1 text-[13px] text-[#141414] cursor-pointer focus:border-[#141414] focus:outline-none"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>

            <span className="text-[12px] tabular-nums text-[#5C574F] whitespace-nowrap">
              {products.length} of {totalCount} pieces
            </span>
          </div>
        </div>

        {/* Product Grid or Empty State */}
        {products.length > 0 ? (
          <div className={`mt-6 ${gridClass}`}>
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistIds.includes(product.id)}
                onSelect={onSelectProduct}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        ) : (
          <div className="my-12 border-y border-[#DED7CC] py-16 text-center">
            <p className="font-serif text-2xl text-[#141414]">
              No pieces match your current filter.
            </p>
            <p className="mt-2 text-[14px] text-[#5C574F]">
              Try searching for &ldquo;lambskin&rdquo;, &ldquo;aviator&rdquo;, or &ldquo;trench&rdquo;.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-6 bg-[#141414] px-6 py-2.5 text-[12px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer transition-colors hover:bg-[#2B2927]"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
