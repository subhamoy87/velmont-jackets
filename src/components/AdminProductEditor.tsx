import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  ImagePlus,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  JacketSize,
  Product,
  ProductColorway,
  ProductGalleryItem,
  ProductSpec,
} from '../types';
import {
  generateNextSku,
  ProductValidationErrors,
  slugifyProductId,
  validateProductDraft,
} from '../utils/admin';
import { compressImageFileToDataUrl } from '../utils/imageUpload';
import { formatEUR } from '../utils/store';
import { SafeImage } from './SafeImage';

const ALL_SIZES: JacketSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const SCALE_PRESETS = [
  { label: 'Default (100%)', value: '' },
  { label: 'Subtle Zoom (106%)', value: 'scale-[1.06]' },
  { label: 'Balanced (110%)', value: 'scale-[1.1]' },
  { label: 'Close (118%)', value: 'scale-[1.18]' },
  { label: 'Wide Cutout (134%)', value: 'scale-[1.34]' },
];

const FILTER_PRESETS = [
  { label: 'Natural', value: '' },
  { label: 'Darker Espresso', value: 'brightness(0.8) contrast(1.06)' },
  { label: 'Slate Graphite', value: 'brightness(1.14) contrast(0.92)' },
  { label: 'Warm Sepia', value: 'sepia(0.28) saturate(1.1) brightness(0.95)' },
];

interface AdminProductEditorProps {
  open: boolean;
  product: Product | null;
  existingProducts: Product[];
  onClose: () => void;
  onSave: (draft: Product, isNew: boolean) => void;
}

function createBlankProduct(existingProducts: Product[]): Product {
  return {
    id: '',
    sku: generateNextSku(existingProducts, 'men'),
    name: '',
    subtitle: '',
    category: 'men',
    priceEur: 1390,
    image: '',
    imageAlt: '',
    blendMode: 'multiply',
    imageFit: 'contain',
    imageScaleClass: '',
    gallery: [],
    leatherType: 'Full-Grain Cowhide',
    fitNotes: 'Structured European silhouette; take your usual size.',
    availability: 'In Stock',
    description: '',
    editorialNote: 'Finished individually at our Limassol workshop.',
    featuredRank: 1,
    colorways: [{ id: 'obsidian-noir', name: 'Obsidian Black', swatchHex: '#18181A' }],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    specs: [
      { label: 'Hide', value: '1.1 mm full-grain European leather' },
      { label: 'Hardware', value: 'Brushed stainless steel zippers' },
      { label: 'Origin', value: 'Finished & inspected in Limassol, Cyprus' },
    ],
    care: [
      'Condition annually with neutral colorless leather balm.',
      'Store on a wide wooden hanger away from direct sunlight.',
    ],
  };
}

const INPUT_CLASS =
  'mt-0.5 w-full min-w-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2.5 py-1 text-[12.5px] text-[#141414] focus:border-[#141414] focus:outline-none';

const LABEL_CLASS = 'block text-[11px] font-medium tracking-[0.04em] text-[#4A463F]';

const SECTION_HEAD_CLASS =
  'font-serif text-[16.5px] font-normal text-[#141414] border-b border-[#DED7CC] pb-1';

export function AdminProductEditor({
  open,
  product,
  existingProducts,
  onClose,
  onSave,
}: AdminProductEditorProps) {
  const isNew = !product;
  const [draft, setDraft] = useState<Product>(() => createBlankProduct(existingProducts));
  const [errors, setErrors] = useState<ProductValidationErrors>({});
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const primaryFileRef = useRef<HTMLInputElement>(null);
  const angleFileRef = useRef<HTMLInputElement>(null);
  const [newAngleLabel, setNewAngleLabel] = useState('Profile');
  const [newAngleUrl, setNewAngleUrl] = useState('');

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setUploadError(null);
    if (product) {
      setDraft({
        ...product,
        colorways: product.colorways.map((c) => ({ ...c })),
        sizes: [...product.sizes],
        specs: product.specs.map((s) => ({ ...s })),
        care: [...product.care],
        gallery: product.gallery ? product.gallery.map((g) => ({ ...g })) : [],
      });
    } else {
      setDraft(createBlankProduct(existingProducts));
    }
  }, [open, product, existingProducts]);

  if (!open) return null;

  const setField = <K extends keyof Product>(key: K, value: Product[K]) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    if (errors[key as keyof ProductValidationErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleCategoryChange = (nextCategory: 'men' | 'women') => {
    setDraft((prev) => ({
      ...prev,
      category: nextCategory,
      sku: isNew ? generateNextSku(existingProducts, nextCategory) : prev.sku,
    }));
  };

  const handlePrimaryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setDraft((prev) => {
        const nextGallery = prev.gallery ? [...prev.gallery] : [];
        if (nextGallery.length > 0 && nextGallery[0].label === 'Front') {
          nextGallery[0] = { ...nextGallery[0], src: dataUrl };
        }
        return {
          ...prev,
          image: dataUrl,
          gallery: nextGallery,
        };
      });
      setErrors((prev) => ({ ...prev, image: undefined }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAngleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      const label = newAngleLabel.trim() || `View ${(draft.gallery?.length ?? 0) + 1}`;
      const newItem: ProductGalleryItem = {
        label,
        src: dataUrl,
        alt: `${draft.name || 'VELMONT jacket'} — ${label} view`,
        blendMode: draft.blendMode ?? 'normal',
        imageFit: draft.imageFit ?? 'contain',
        imageScaleClass: draft.imageScaleClass ?? '',
      };
      setDraft((prev) => {
        const base =
          prev.gallery && prev.gallery.length > 0
            ? [...prev.gallery]
            : prev.image
            ? [{ label: 'Front', src: prev.image, alt: `${prev.name || 'VELMONT jacket'} — Front view` }]
            : [];
        return { ...prev, gallery: [...base, newItem] };
      });
      setNewAngleLabel(label === 'Profile' ? 'Back' : label === 'Back' ? 'Lining' : 'Detail');
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Angle upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleAddAngleUrl = () => {
    if (!newAngleUrl.trim()) return;
    const label = newAngleLabel.trim() || `View ${(draft.gallery?.length ?? 0) + 1}`;
    const item: ProductGalleryItem = {
      label,
      src: newAngleUrl.trim(),
      alt: `${draft.name || 'VELMONT jacket'} — ${label} view`,
      blendMode: draft.blendMode ?? 'normal',
      imageFit: draft.imageFit ?? 'contain',
      imageScaleClass: draft.imageScaleClass ?? '',
    };
    setDraft((prev) => {
      const base =
        prev.gallery && prev.gallery.length > 0
          ? [...prev.gallery]
          : prev.image
          ? [{ label: 'Front', src: prev.image, alt: `${prev.name || 'VELMONT jacket'} — Front view` }]
          : [];
      return { ...prev, gallery: [...base, item] };
    });
    setNewAngleUrl('');
    setNewAngleLabel(label === 'Profile' ? 'Back' : 'Detail');
  };

  const updateGalleryItem = (index: number, patch: Partial<ProductGalleryItem>) => {
    setDraft((prev) => ({
      ...prev,
      gallery: (prev.gallery ?? []).map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }));
  };

  const removeGalleryItem = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      gallery: (prev.gallery ?? []).filter((_, i) => i !== index),
    }));
  };

  const toggleSize = (size: JacketSize) => {
    setDraft((prev) => {
      const exists = prev.sizes.includes(size);
      const next = exists
        ? prev.sizes.filter((s) => s !== size)
        : ALL_SIZES.filter((s) => prev.sizes.includes(s) || s === size);
      return { ...prev, sizes: next };
    });
    if (errors.sizes) setErrors((prev) => ({ ...prev, sizes: undefined }));
  };

  const updateColorway = (index: number, patch: Partial<ProductColorway>) => {
    setDraft((prev) => ({
      ...prev,
      colorways: prev.colorways.map((c, i) => (i === index ? { ...c, ...patch } : c)),
    }));
  };

  const addColorway = () => {
    setDraft((prev) => ({
      ...prev,
      colorways: [
        ...prev.colorways,
        { id: `shade-${prev.colorways.length + 1}`, name: '', swatchHex: '#3A2820' },
      ],
    }));
  };

  const removeColorway = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      colorways: prev.colorways.filter((_, i) => i !== index),
    }));
  };

  const updateSpec = (index: number, patch: Partial<ProductSpec>) => {
    setDraft((prev) => ({
      ...prev,
      specs: prev.specs.map((s, i) => (i === index ? { ...s, ...patch } : s)),
    }));
  };

  const addSpec = () => {
    setDraft((prev) => ({ ...prev, specs: [...prev.specs, { label: '', value: '' }] }));
  };

  const removeSpec = (index: number) => {
    setDraft((prev) => ({ ...prev, specs: prev.specs.filter((_, i) => i !== index) }));
  };

  const updateCare = (index: number, value: string) => {
    setDraft((prev) => ({
      ...prev,
      care: prev.care.map((c, i) => (i === index ? value : c)),
    }));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateProductDraft(draft);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const finalDraft: Product = {
      ...draft,
      id: isNew ? slugifyProductId(draft.name) : draft.id,
      gallery:
        draft.gallery && draft.gallery.length > 0
          ? draft.gallery.map((g, idx) =>
              idx === 0 && g.label === 'Front' ? { ...g, src: draft.image } : g
            )
          : undefined,
    };

    onSave(finalDraft, isNew);
    onClose();
  };

  const previewFitClass =
    draft.imageFit === 'contain' ? 'object-contain p-2' : 'object-cover object-center';
  const previewBlendClass = draft.blendMode === 'multiply' ? 'mix-blend-multiply' : '';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-stretch justify-center bg-[#141414]/60 backdrop-blur-[2px] animate-fade-in xl:p-2"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-editor-title"
      onClick={onClose}
    >
      <div
        className="flex h-[100dvh] xl:h-full w-full max-w-[1680px] flex-col overflow-hidden bg-[#F6F3EE] text-[#141414] border-[#DED7CC] xl:border shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Editor header */}
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-[#DED7CC] bg-[#F6F3EE] px-4 sm:px-6 py-2.5">
          <div className="flex items-baseline gap-3 min-w-0">
            <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-[#785F34] shrink-0">
              Catalog Studio
            </p>
            <span className="hidden sm:inline text-[#CFC7BA]" aria-hidden="true">
              |
            </span>
            <h2
              id="admin-editor-title"
              className="truncate font-serif text-[22px] font-normal text-[#141414]"
            >
              {isNew ? 'Add New Silhouette' : `Edit ${product.name}`}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close product editor"
            className="flex h-8 w-8 shrink-0 items-center justify-center cursor-pointer hover:opacity-70"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Full-width 3-column workspace — zero scroll on desktop */}
        <form
          id="admin-product-form"
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden px-4 sm:px-6 py-3"
        >
          <div className="grid grid-cols-1 gap-5 xl:grid-cols-12 xl:items-start">
            {/* Column 1: Card Preview, Primary Photo & Framing, European Sizes */}
            <div className="min-w-0 space-y-3 xl:col-span-3">
              <div>
                <p className={SECTION_HEAD_CLASS}>Card Preview</p>
                <div className="mt-2 flex flex-col items-center border border-[#DED7CC] bg-[#EFEAE1] p-2">
                  <div className="h-[195px] 2xl:h-[260px] w-full overflow-hidden">
                    {draft.image ? (
                      <SafeImage
                        src={draft.image}
                        alt={draft.name || 'Preview'}
                        className={`h-full w-full ${previewFitClass} ${previewBlendClass} ${draft.imageScaleClass ?? ''}`}
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-center text-[#787268]">
                        <ImagePlus className="h-7 w-7" strokeWidth={1.2} />
                        <span className="mt-2 text-[12px]">Upload primary photo</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="mt-1.5 flex items-baseline justify-between gap-2">
                  <p className="truncate font-serif text-[15px] text-[#141414]">
                    {draft.name || 'Untitled Silhouette'}
                  </p>
                  <p className="shrink-0 text-[12px] tabular-nums text-[#5C574F]">
                    {formatEUR(Number.isFinite(draft.priceEur) ? draft.priceEur : 0)}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <label htmlFor="prod-image" className={LABEL_CLASS}>
                  Primary Front Photo
                </label>
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    id="prod-image"
                    type="text"
                    value={draft.image}
                    onChange={(e) => setField('image', e.target.value)}
                    placeholder="/assets/... or https://..."
                    className="flex-1 min-w-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2.5 py-1.5 text-[12px] text-[#141414] focus:border-[#141414] focus:outline-none"
                  />
                  <input
                    ref={primaryFileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handlePrimaryUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => primaryFileRef.current?.click()}
                    className="inline-flex shrink-0 items-center gap-1.5 border border-[#141414] bg-[#F6F3EE] px-2.5 py-1.5 text-[11.5px] font-medium tracking-[0.04em] whitespace-nowrap cursor-pointer hover:bg-[#141414] hover:text-[#F6F3EE] transition-colors disabled:opacity-50"
                  >
                    <Upload className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>{uploading ? '…' : 'Upload'}</span>
                  </button>
                </div>
                {errors.image && <p role="alert" className="text-[11px] text-[#9E2A2B]">{errors.image}</p>}
                {uploadError && <p role="alert" className="text-[11px] text-[#9E2A2B]">{uploadError}</p>}

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="prod-blend" className={LABEL_CLASS}>
                      Backdrop
                    </label>
                    <select
                      id="prod-blend"
                      value={draft.blendMode === 'multiply' ? 'multiply' : 'normal'}
                      onChange={(e) =>
                        setField(
                          'blendMode',
                          e.target.value === 'multiply' ? 'multiply' : undefined
                        )
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="multiply">White Cutout</option>
                      <option value="normal">Full Photo</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="prod-fit" className={LABEL_CLASS}>
                      Image Fit
                    </label>
                    <select
                      id="prod-fit"
                      value={draft.imageFit ?? 'cover'}
                      onChange={(e) =>
                        setField('imageFit', e.target.value as 'contain' | 'cover')
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="contain">Contain</option>
                      <option value="cover">Cover</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="prod-scale" className={LABEL_CLASS}>
                    Framing Scale
                  </label>
                  <select
                    id="prod-scale"
                    value={draft.imageScaleClass ?? ''}
                    onChange={(e) => setField('imageScaleClass', e.target.value)}
                    className={INPUT_CLASS}
                  >
                    {SCALE_PRESETS.map((opt) => (
                      <option key={opt.label} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <p className={LABEL_CLASS}>European Sizes</p>
                <div className="mt-1.5 grid grid-cols-6 gap-1.5">
                  {ALL_SIZES.map((size) => {
                    const selected = draft.sizes.includes(size);
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => toggleSize(size)}
                        aria-pressed={selected}
                        className={`h-8 border text-[11.5px] font-medium cursor-pointer transition-colors ${
                          selected
                            ? 'border-[#141414] bg-[#141414] text-[#F6F3EE]'
                            : 'border-[#D1C9BC] bg-[#FFFFFF] text-[#141414] hover:border-[#141414]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                {errors.sizes && <p role="alert" className="mt-1 text-[11px] text-[#9E2A2B]">{errors.sizes}</p>}
              </div>
            </div>

            {/* Column 2: Product Identity, Editorial Copy & Multi-Angle Gallery */}
            <div className="min-w-0 space-y-2.5 xl:col-span-5 xl:border-x xl:border-[#DED7CC] xl:px-5">
              <div className="space-y-1.5">
                <h3 className={SECTION_HEAD_CLASS}>Identity &amp; Copy</h3>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label htmlFor="prod-name" className={LABEL_CLASS}>
                      Product Name
                    </label>
                    <input
                      id="prod-name"
                      type="text"
                      value={draft.name}
                      onChange={(e) => setField('name', e.target.value)}
                      placeholder="e.g. Nicosia Quilted Café Racer"
                      className={INPUT_CLASS}
                    />
                    {errors.name && <p role="alert" className="mt-0.5 text-[11px] text-[#9E2A2B]">{errors.name}</p>}
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="prod-sku" className={LABEL_CLASS}>
                      SKU Code
                    </label>
                    <input
                      id="prod-sku"
                      type="text"
                      value={draft.sku}
                      onChange={(e) => setField('sku', e.target.value.toUpperCase())}
                      placeholder="VM-M10"
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                    {errors.sku && <p role="alert" className="mt-0.5 text-[11px] text-[#9E2A2B]">{errors.sku}</p>}
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="prod-price" className={LABEL_CLASS}>
                      Price (EUR €)
                    </label>
                    <input
                      id="prod-price"
                      type="number"
                      min={50}
                      step={10}
                      value={Number.isFinite(draft.priceEur) ? draft.priceEur : ''}
                      onChange={(e) => setField('priceEur', Number(e.target.value))}
                      className={`${INPUT_CLASS} tabular-nums`}
                    />
                    {errors.priceEur && <p role="alert" className="mt-0.5 text-[11px] text-[#9E2A2B]">{errors.priceEur}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
                  <div className="sm:col-span-6">
                    <label htmlFor="prod-subtitle" className={LABEL_CLASS}>
                      Short Subtitle
                    </label>
                    <input
                      id="prod-subtitle"
                      type="text"
                      value={draft.subtitle}
                      onChange={(e) => setField('subtitle', e.target.value)}
                      placeholder="Minimalist band-collar moto jacket"
                      className={INPUT_CLASS}
                    />
                    {errors.subtitle && <p role="alert" className="mt-0.5 text-[11px] text-[#9E2A2B]">{errors.subtitle}</p>}
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="prod-category" className={LABEL_CLASS}>
                      Department
                    </label>
                    <select
                      id="prod-category"
                      value={draft.category}
                      onChange={(e) => handleCategoryChange(e.target.value as 'men' | 'women')}
                      className={INPUT_CLASS}
                    >
                      <option value="men">Men</option>
                      <option value="women">Women</option>
                    </select>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="prod-availability" className={LABEL_CLASS}>
                      Availability
                    </label>
                    <select
                      id="prod-availability"
                      value={draft.availability}
                      onChange={(e) =>
                        setField('availability', e.target.value as 'In Stock' | 'Limited Run')
                      }
                      className={INPUT_CLASS}
                    >
                      <option value="In Stock">In Stock</option>
                      <option value="Limited Run">Limited Run</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="prod-leather" className={LABEL_CLASS}>
                    Leather Hide Type
                  </label>
                  <input
                    id="prod-leather"
                    type="text"
                    value={draft.leatherType}
                    onChange={(e) => setField('leatherType', e.target.value)}
                    placeholder="Full-Grain Lambskin"
                    className={INPUT_CLASS}
                  />
                  {errors.leatherType && <p role="alert" className="mt-0.5 text-[11px] text-[#9E2A2B]">{errors.leatherType}</p>}
                </div>

                <div>
                  <label htmlFor="prod-desc" className={LABEL_CLASS}>
                    Editorial Description
                  </label>
                  <textarea
                    id="prod-desc"
                    rows={4}
                    value={draft.description}
                    onChange={(e) => setField('description', e.target.value)}
                    className={`${INPUT_CLASS} resize-none leading-snug`}
                  />
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="prod-fitnotes" className={LABEL_CLASS}>
                      Fit Notes
                    </label>
                    <input
                      id="prod-fitnotes"
                      type="text"
                      value={draft.fitNotes}
                      onChange={(e) => setField('fitNotes', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label htmlFor="prod-editorial" className={LABEL_CLASS}>
                      Atelier Note
                    </label>
                    <input
                      id="prod-editorial"
                      type="text"
                      value={draft.editorialNote}
                      onChange={(e) => setField('editorialNote', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              {/* Gallery Angles */}
              <div className="space-y-2">
                <h3 className={SECTION_HEAD_CLASS}>
                  Gallery Angles ({draft.gallery?.length ?? 0})
                </h3>

                {(draft.gallery ?? []).length > 0 && (
                  <ul className="space-y-1">
                    {(draft.gallery ?? []).map((item, idx) => (
                      <li
                        key={`${item.label}-${idx}`}
                        className="flex min-w-0 items-center gap-2 border border-[#DED7CC] bg-[#EFEAE1]/60 p-1"
                      >
                        <div className="h-8 w-7 shrink-0 overflow-hidden bg-[#EFEAE1]">
                          <SafeImage
                            src={item.src}
                            alt={item.alt}
                            className={`h-full w-full ${
                              (item.imageFit ?? draft.imageFit) === 'contain'
                                ? 'object-contain p-0.5'
                                : 'object-cover'
                            } ${
                              (item.blendMode ?? draft.blendMode) === 'multiply'
                                ? 'mix-blend-multiply'
                                : ''
                            }`}
                          />
                        </div>
                        <input
                          type="text"
                          aria-label={`Angle label ${idx + 1}`}
                          value={item.label}
                          onChange={(e) => updateGalleryItem(idx, { label: e.target.value })}
                          className="w-20 shrink-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2 py-1 text-[12px]"
                        />
                        <select
                          aria-label={`Angle blend mode ${idx + 1}`}
                          value={item.blendMode ?? draft.blendMode ?? 'normal'}
                          onChange={(e) =>
                            updateGalleryItem(idx, {
                              blendMode: e.target.value as 'multiply' | 'normal',
                              imageFit: e.target.value === 'multiply' ? 'contain' : 'cover',
                            })
                          }
                          className="shrink-0 border border-[#D1C9BC] bg-[#FFFFFF] px-1.5 py-1 text-[11.5px]"
                        >
                          <option value="multiply">Cutout</option>
                          <option value="normal">Full</option>
                        </select>
                        <span className="flex-1 min-w-0 truncate text-[11px] text-[#5C574F]">
                          {item.src.startsWith('data:') ? 'Uploaded image' : item.src}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeGalleryItem(idx)}
                          aria-label={`Remove angle ${item.label}`}
                          className="shrink-0 p-1 text-[#5C574F] hover:text-[#9E2A2B] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap">
                  <input
                    type="text"
                    value={newAngleLabel}
                    onChange={(e) => setNewAngleLabel(e.target.value)}
                    placeholder="Label"
                    className="w-20 shrink-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2 py-1.5 text-[12px]"
                  />
                  <input
                    type="text"
                    value={newAngleUrl}
                    onChange={(e) => setNewAngleUrl(e.target.value)}
                    placeholder="Angle URL or upload file"
                    className="flex-1 min-w-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2 py-1.5 text-[12px]"
                  />
                  <button
                    type="button"
                    onClick={handleAddAngleUrl}
                    className="shrink-0 border border-[#D1C9BC] px-2.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap cursor-pointer hover:border-[#141414]"
                  >
                    Add
                  </button>
                  <input
                    ref={angleFileRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleAngleUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => angleFileRef.current?.click()}
                    className="inline-flex shrink-0 items-center gap-1 border border-[#141414] px-2.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap cursor-pointer hover:bg-[#141414] hover:text-[#F6F3EE] transition-colors"
                  >
                    <Upload className="h-3 w-3" strokeWidth={1.6} />
                    <span>Upload</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Column 3: Shades, Craft Specifications & Leather Care */}
            <div className="min-w-0 space-y-5 xl:col-span-4">
              {/* Colorways */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-[#DED7CC] pb-1.5">
                  <h3 className="font-serif text-[17px] font-normal text-[#141414]">
                    Shades / Colorways
                  </h3>
                  <button
                    type="button"
                    onClick={addColorway}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#785F34] cursor-pointer hover:text-[#141414]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Add Shade</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {draft.colorways.map((colorway, idx) => (
                    <div key={idx} className="flex min-w-0 items-center gap-1.5">
                      <input
                        type="color"
                        aria-label={`Color swatch ${idx + 1}`}
                        value={colorway.swatchHex}
                        onChange={(e) => updateColorway(idx, { swatchHex: e.target.value })}
                        className="h-8 w-8 shrink-0 border border-[#D1C9BC] bg-transparent p-0.5 cursor-pointer"
                      />
                      <input
                        type="text"
                        placeholder="Shade name"
                        value={colorway.name}
                        onChange={(e) =>
                          updateColorway(idx, {
                            name: e.target.value,
                            id: slugifyProductId(e.target.value),
                          })
                        }
                        className="flex-1 min-w-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2.5 py-1.5 text-[12.5px]"
                      />
                      <select
                        aria-label={`Tone filter ${idx + 1}`}
                        value={colorway.imageFilter ?? ''}
                        onChange={(e) =>
                          updateColorway(idx, {
                            imageFilter: e.target.value || undefined,
                          })
                        }
                        className="w-28 shrink-0 border border-[#D1C9BC] bg-[#FFFFFF] px-1.5 py-1.5 text-[11.5px]"
                      >
                        {FILTER_PRESETS.map((opt) => (
                          <option key={opt.label} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      {draft.colorways.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeColorway(idx)}
                          aria-label={`Remove shade ${colorway.name || idx + 1}`}
                          className="shrink-0 p-1 text-[#5C574F] hover:text-[#9E2A2B] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
                {errors.colorways && <p role="alert" className="text-[11px] text-[#9E2A2B]">{errors.colorways}</p>}
              </div>

              {/* Specifications */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-[#DED7CC] pb-1.5">
                  <h3 className="font-serif text-[17px] font-normal text-[#141414]">
                    Craft Specifications
                  </h3>
                  <button
                    type="button"
                    onClick={addSpec}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#785F34] cursor-pointer hover:text-[#141414]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Add Row</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {draft.specs.map((spec, idx) => (
                    <div key={idx} className="flex min-w-0 items-center gap-1.5">
                      <input
                        type="text"
                        placeholder="Label"
                        value={spec.label}
                        onChange={(e) => updateSpec(idx, { label: e.target.value })}
                        className="w-24 shrink-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2 py-1.5 text-[12px]"
                      />
                      <input
                        type="text"
                        placeholder="Detail"
                        value={spec.value}
                        onChange={(e) => updateSpec(idx, { value: e.target.value })}
                        className="flex-1 min-w-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2 py-1.5 text-[12px]"
                      />
                      <button
                        type="button"
                        onClick={() => removeSpec(idx)}
                        aria-label={`Remove specification ${spec.label || idx + 1}`}
                        className="shrink-0 p-1 text-[#5C574F] hover:text-[#9E2A2B] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Leather Care Tips */}
              <div className="space-y-2">
                <div className="flex items-center justify-between border-b border-[#DED7CC] pb-1.5">
                  <h3 className="font-serif text-[17px] font-normal text-[#141414]">
                    Leather Care Tips
                  </h3>
                  <button
                    type="button"
                    onClick={() => setDraft((prev) => ({ ...prev, care: [...prev.care, ''] }))}
                    className="inline-flex items-center gap-1 text-[11.5px] font-medium text-[#785F34] cursor-pointer hover:text-[#141414]"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                    <span>Add Tip</span>
                  </button>
                </div>

                <div className="space-y-1.5">
                  {draft.care.map((tip, idx) => (
                    <div key={idx} className="flex min-w-0 items-center gap-1.5">
                      <input
                        type="text"
                        value={tip}
                        onChange={(e) => updateCare(idx, e.target.value)}
                        placeholder="Care guideline"
                        className="flex-1 min-w-0 border border-[#D1C9BC] bg-[#FFFFFF] px-2.5 py-1.5 text-[12px]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            care: prev.care.filter((_, i) => i !== idx),
                          }))
                        }
                        aria-label={`Remove care tip ${idx + 1}`}
                        className="shrink-0 p-1 text-[#5C574F] hover:text-[#9E2A2B] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </form>

        {/* Footer action bar */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#DED7CC] bg-[#EFEAE1] px-4 sm:px-6 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={onClose}
            className="border border-[#CFC7BA] px-5 py-2 text-[12px] font-medium tracking-[0.06em] text-[#141414] cursor-pointer hover:border-[#141414]"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="admin-product-form"
            className="bg-[#141414] px-7 py-2 text-[12px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927] transition-colors"
          >
            {isNew ? 'Publish Silhouette' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
