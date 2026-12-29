import { FormEvent, useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { EU_COUNTRIES } from '../data/products';
import {
  CartItem,
  CheckoutErrors,
  CheckoutFormData,
  OrderReceipt,
} from '../types';
import {
  calculateCartSummary,
  formatEUR,
  FREE_SHIPPING_THRESHOLD_EUR,
  STANDARD_SHIPPING_EUR,
  validateCheckoutForm,
} from '../utils/store';
import { SafeImage } from './SafeImage';

type DrawerStep = 'bag' | 'checkout' | 'confirmation';

interface BagDrawerProps {
  open: boolean;
  items: CartItem[];
  lastReceipt: OrderReceipt | null;
  freeShippingThresholdEur?: number;
  standardShippingEur?: number;
  onClose: () => void;
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onCompleteOrder: (customer: CheckoutFormData) => OrderReceipt;
}

const INITIAL_FORM: CheckoutFormData = {
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  country: 'Cyprus',
  postalCode: '',
  paymentMethod: 'card',
  notes: '',
};

export function BagDrawer({
  open,
  items,
  lastReceipt,
  freeShippingThresholdEur = FREE_SHIPPING_THRESHOLD_EUR,
  standardShippingEur = STANDARD_SHIPPING_EUR,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCompleteOrder,
}: BagDrawerProps) {
  const [step, setStep] = useState<DrawerStep>('bag');
  const [form, setForm] = useState<CheckoutFormData>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [activeReceipt, setActiveReceipt] = useState<OrderReceipt | null>(null);

  useEffect(() => {
    if (!open && step === 'confirmation') {
      setStep('bag');
      setActiveReceipt(null);
    }
  }, [open, step]);

  if (!open) return null;

  const summary = calculateCartSummary(
    items,
    freeShippingThresholdEur,
    standardShippingEur
  );
  const progressPct =
    freeShippingThresholdEur <= 0
      ? 100
      : Math.min(100, Math.round((summary.subtotalEur / freeShippingThresholdEur) * 100));

  const handleClose = () => {
    if (step === 'confirmation') {
      setStep('bag');
      setActiveReceipt(null);
    }
    onClose();
  };

  const handleField = (field: keyof CheckoutFormData, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof CheckoutErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmitOrder = (e: FormEvent) => {
    e.preventDefault();
    const validation = validateCheckoutForm(form);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }

    const receipt = onCompleteOrder(form);
    setActiveReceipt(receipt);
    setErrors({});
    setForm(INITIAL_FORM);
    setStep('confirmation');
  };

  const displayReceipt = activeReceipt ?? lastReceipt;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141414]/55 backdrop-blur-[2px] animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-drawer-title"
      onClick={handleClose}
    >
      <div
        className="flex h-[100dvh] w-full max-w-[460px] flex-col bg-[#F6F3EE] text-[#141414] animate-drawer-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#DED7CC] px-6 py-5">
          <div className="flex items-center gap-3">
            {step === 'checkout' && (
              <button
                type="button"
                onClick={() => setStep('bag')}
                aria-label="Return to shopping bag"
                className="flex h-8 w-8 items-center justify-center cursor-pointer hover:opacity-70"
              >
                <ArrowLeft className="h-4 w-4" strokeWidth={1.6} />
              </button>
            )}
            <div>
              <h2 id="bag-drawer-title" className="font-serif text-xl font-normal">
                {step === 'bag' && 'Shopping Bag'}
                {step === 'checkout' && 'Private Checkout'}
                {step === 'confirmation' && 'Order Confirmed'}
              </h2>
              {step === 'bag' && (
                <p className="text-[12px] text-[#5C574F] tabular-nums">
                  {summary.itemCount} {summary.itemCount === 1 ? 'piece' : 'pieces'}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close shopping bag"
            className="flex h-9 w-9 items-center justify-center cursor-pointer hover:opacity-70"
          >
            <X className="h-5 w-5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Body */}
        {step === 'bag' && (
          <>
            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
                <ShoppingBag className="h-8 w-8 text-[#9E9588]" strokeWidth={1.2} />
                <p className="mt-4 font-serif text-2xl text-[#141414]">
                  Your bag is empty
                </p>
                <p className="mt-2 max-w-[30ch] text-[13.5px] leading-relaxed text-[#5C574F]">
                  Explore our small-batch leather jackets tailored in Cyprus with complimentary EU delivery over €{freeShippingThresholdEur}.
                </p>
                <button
                  type="button"
                  onClick={handleClose}
                  className="mt-6 bg-[#141414] px-7 py-3 text-[12px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927]"
                >
                  Continue Browsing
                </button>
              </div>
            ) : (
              <>
                {/* Free EU shipping bar */}
                <div className="border-b border-[#DED7CC] bg-[#EFEAE1] px-6 py-3.5">
                  <p className="text-[12px] text-[#4A463F]">
                    {summary.qualifiesForFreeShipping
                      ? 'Complimentary insured EU courier delivery unlocked.'
                      : `Add ${formatEUR(summary.amountToFreeShippingEur)} more for complimentary EU delivery.`}
                  </p>
                  <div className="mt-2 h-1 w-full bg-[#DDD5C7]">
                    <div
                      className="h-full bg-[#806739] transition-all duration-300"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Item list */}
                <div className="flex-1 overflow-y-auto px-6 py-5">
                  <ul className="divide-y divide-[#DED7CC]">
                    {items.map((item) => (
                      <li key={item.key} className="flex gap-4 py-5 first:pt-0">
                        <div className="h-28 w-[84px] shrink-0 overflow-hidden bg-[#EFEAE1]">
                          <SafeImage
                            src={item.image}
                            alt={item.name}
                            className={`h-full w-full ${
                              item.image.endsWith('.webp') ||
                              item.image.endsWith('.png') ||
                              item.image.startsWith('data:image/')
                                ? 'object-contain p-1 mix-blend-multiply'
                                : 'object-cover'
                            }`}
                          />
                        </div>

                        <div className="flex flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="font-serif text-[17px] leading-snug text-[#141414]">
                                {item.name}
                              </h3>
                              <p className="mt-0.5 text-[12px] text-[#5C574F]">
                                {item.colorwayName} &middot; Size {item.size}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name} size ${item.size}`}
                              className="text-[#5C574F] hover:text-[#141414] cursor-pointer"
                            >
                              <Trash2 className="h-4 w-4" strokeWidth={1.5} />
                            </button>
                          </div>

                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center border border-[#D1C9BC]">
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, -1)}
                                aria-label={`Decrease quantity of ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center cursor-pointer hover:bg-[#EFEAE1]"
                              >
                                <Minus className="h-3.5 w-3.5" strokeWidth={1.6} />
                              </button>
                              <span className="w-8 text-center text-[13px] tabular-nums">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => onUpdateQuantity(item.key, 1)}
                                aria-label={`Increase quantity of ${item.name}`}
                                className="flex h-8 w-8 items-center justify-center cursor-pointer hover:bg-[#EFEAE1]"
                              >
                                <Plus className="h-3.5 w-3.5" strokeWidth={1.6} />
                              </button>
                            </div>

                            <span className="text-[14px] font-medium tabular-nums">
                              {formatEUR(item.priceEur * item.quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Summary footer */}
                <div className="shrink-0 border-t border-[#DED7CC] bg-[#F6F3EE] px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
                  <div className="space-y-2 text-[13.5px]">
                    <div className="flex justify-between text-[#5C574F]">
                      <span>Subtotal</span>
                      <span className="tabular-nums text-[#141414]">
                        {formatEUR(summary.subtotalEur)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#5C574F]">
                      <span>Insured EU Courier</span>
                      <span className="tabular-nums text-[#141414]">
                        {summary.shippingEur === 0
                          ? 'Complimentary'
                          : formatEUR(summary.shippingEur)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#DED7CC] pt-3 text-[15px] font-medium text-[#141414]">
                      <span>Total (VAT incl.)</span>
                      <span className="tabular-nums">{formatEUR(summary.totalEur)}</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setStep('checkout')}
                    className="mt-5 w-full bg-[#141414] py-3.5 text-[13px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer transition-colors hover:bg-[#2B2927]"
                  >
                    Proceed to Checkout
                  </button>
                </div>
              </>
            )}
          </>
        )}

        {step === 'checkout' && (
          <form onSubmit={handleSubmitOrder} noValidate className="flex flex-1 flex-col overflow-hidden">
            <div className="flex-1 min-h-0 overflow-y-auto px-5 py-5 space-y-4 sm:px-6">
              <p className="text-[13px] text-[#5C574F]">
                Complete delivery details for insured dispatch from our Limassol, Cyprus atelier.
              </p>

              <div>
                <label htmlFor="checkout-name" className="block text-[12px] font-medium text-[#141414]">
                  Full Name
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => handleField('fullName', e.target.value)}
                  placeholder="Elena Papadopoulos"
                  className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2.5 text-[14px] focus:border-[#141414] focus:outline-none"
                />
                {errors.fullName && (
                  <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="checkout-email" className="block text-[12px] font-medium text-[#141414]">
                    Email
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleField('email', e.target.value)}
                    placeholder="client@domain.eu"
                    className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2.5 text-[14px] focus:border-[#141414] focus:outline-none"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                      {errors.email}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-[12px] font-medium text-[#141414]">
                    Telephone
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => handleField('phone', e.target.value)}
                    placeholder="+357 99 000 000"
                    className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2.5 text-[14px] focus:border-[#141414] focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-address" className="block text-[12px] font-medium text-[#141414]">
                  Street Address
                </label>
                <input
                  id="checkout-address"
                  type="text"
                  value={form.address}
                  onChange={(e) => handleField('address', e.target.value)}
                  placeholder="18 Arch. Makariou III Avenue"
                  className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2.5 text-[14px] focus:border-[#141414] focus:outline-none"
                />
                {errors.address && (
                  <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                    {errors.address}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="checkout-city" className="block text-[12px] font-medium text-[#141414]">
                    City
                  </label>
                  <input
                    id="checkout-city"
                    type="text"
                    value={form.city}
                    onChange={(e) => handleField('city', e.target.value)}
                    placeholder="Limassol"
                    className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2.5 text-[14px] focus:border-[#141414] focus:outline-none"
                  />
                  {errors.city && (
                    <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                      {errors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="checkout-postal" className="block text-[12px] font-medium text-[#141414]">
                    Postal Code
                  </label>
                  <input
                    id="checkout-postal"
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => handleField('postalCode', e.target.value)}
                    placeholder="3030"
                    className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2.5 text-[14px] focus:border-[#141414] focus:outline-none"
                  />
                  {errors.postalCode && (
                    <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                      {errors.postalCode}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="checkout-country" className="block text-[12px] font-medium text-[#141414]">
                  Destination Country
                </label>
                <select
                  id="checkout-country"
                  value={form.country}
                  onChange={(e) => handleField('country', e.target.value)}
                  className="mt-1.5 w-full border border-[#D1C9BC] bg-[#FFFFFF] px-3 py-2.5 text-[14px] focus:border-[#141414] focus:outline-none"
                >
                  {EU_COUNTRIES.map((country) => (
                    <option key={country} value={country}>
                      {country}
                    </option>
                  ))}
                </select>
                {errors.country && (
                  <p role="alert" className="mt-1 text-[12px] text-[#9E2A2B]">
                    {errors.country}
                  </p>
                )}
              </div>

              {/* Payment option */}
              <div className="pt-2">
                <p className="text-[12px] font-medium text-[#141414]">Payment Preference</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleField('paymentMethod', 'card')}
                    aria-pressed={form.paymentMethod === 'card'}
                    className={`border px-2 py-2.5 text-[11.5px] sm:text-[12px] font-medium leading-tight cursor-pointer transition-colors ${
                      form.paymentMethod === 'card'
                        ? 'border-[#141414] bg-[#141414] text-[#F6F3EE]'
                        : 'border-[#D1C9BC] text-[#141414] hover:border-[#141414]'
                    }`}
                  >
                    Card / Bank Transfer
                  </button>
                  <button
                    type="button"
                    onClick={() => handleField('paymentMethod', 'cod')}
                    aria-pressed={form.paymentMethod === 'cod'}
                    className={`border px-2 py-2.5 text-[11.5px] sm:text-[12px] font-medium leading-tight cursor-pointer transition-colors ${
                      form.paymentMethod === 'cod'
                        ? 'border-[#141414] bg-[#141414] text-[#F6F3EE]'
                        : 'border-[#D1C9BC] text-[#141414] hover:border-[#141414]'
                    }`}
                  >
                    Cash on Delivery
                  </button>
                </div>
                <p className="mt-1.5 text-[11.5px] text-[#5C574F]">
                  No payment is charged here; our concierge confirms your order reservation directly.
                </p>
              </div>
            </div>

            <div className="shrink-0 border-t border-[#DED7CC] bg-[#F6F3EE] px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-6">
              <div className="mb-4 flex items-center justify-between text-[15px] font-medium">
                <span>Order Total</span>
                <span className="tabular-nums">{formatEUR(summary.totalEur)}</span>
              </div>
              <button
                type="submit"
                className="w-full bg-[#141414] py-3.5 text-[13px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer transition-colors hover:bg-[#2B2927]"
              >
                Place Order Reservation
              </button>
            </div>
          </form>
        )}

        {step === 'confirmation' && displayReceipt && (
          <div className="flex flex-1 min-h-0 flex-col overflow-y-auto px-5 pt-8 pb-[max(2rem,env(safe-area-inset-bottom))] sm:px-6">
            <div className="flex items-center gap-3 text-[#785F34]">
              <CheckCircle2 className="h-6 w-6" strokeWidth={1.6} />
              <span className="text-[12px] font-medium tracking-[0.12em] uppercase">
                Preparing Atelier Shipment
              </span>
            </div>

            <h3 className="mt-3 font-serif text-3xl font-normal text-[#141414]">
              Thank you, {displayReceipt.customer.fullName.split(' ')[0]}.
            </h3>

            <p className="mt-2 text-[14px] leading-relaxed text-[#5C574F]">
              Order <strong className="font-medium tabular-nums text-[#141414]">{displayReceipt.orderNumber}</strong> is confirmed. A concierge dispatch summary has been prepared for {displayReceipt.customer.email}.
            </p>

            <div className="mt-6 border-y border-[#DED7CC] py-4 space-y-2.5 text-[13px]">
              {displayReceipt.items.map((item) => (
                <div key={item.key} className="flex justify-between gap-3">
                  <span className="text-[#4A463F]">
                    {item.name} &middot; {item.colorwayName} &middot; {item.size} &times; {item.quantity}
                  </span>
                  <span className="tabular-nums text-[#141414] shrink-0">
                    {formatEUR(item.priceEur * item.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between border-t border-[#DED7CC] pt-3 text-[15px] font-medium text-[#141414]">
                <span>Total</span>
                <span className="tabular-nums">{formatEUR(displayReceipt.totalEur)}</span>
              </div>
            </div>

            <div className="mt-5 text-[13px] leading-relaxed text-[#5C574F]">
              <p className="font-medium text-[#141414]">Delivery Address</p>
              <p className="mt-1">
                {displayReceipt.customer.address}, {displayReceipt.customer.city} {displayReceipt.customer.postalCode}, {displayReceipt.customer.country}
              </p>
              <p className="mt-1">
                Payment:{' '}
                {displayReceipt.customer.paymentMethod === 'cod'
                  ? 'Cash on Delivery (upon inspection)'
                  : 'Card / Bank Transfer (concierge invoice)'}
              </p>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="mt-auto w-full bg-[#141414] py-3.5 text-[13px] font-medium tracking-[0.08em] text-[#F6F3EE] cursor-pointer hover:bg-[#2B2927]"
            >
              Return to VELMONT
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
