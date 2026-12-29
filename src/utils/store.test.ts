import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import {
  addOrIncrementItem,
  calculateCartSummary,
  createOrderReceipt,
  filterAndSortProducts,
  formatEUR,
  removeItemFromCart,
  updateItemQuantity,
  validateCheckoutForm,
  validateEmail,
} from './store';

test('formatEUR formats integer Euro prices cleanly', () => {
  assert.equal(formatEUR(1280), '€1,280');
  assert.equal(formatEUR(0), '€0');
  assert.equal(formatEUR(1850), '€1,850');
});

test('filterAndSortProducts filters by category, query, and sort order', () => {
  const men = filterAndSortProducts(PRODUCTS, 'men', '', 'featured');
  assert.equal(men.length, 10);
  assert.ok(men.every((p) => p.category === 'men'));
  const kourion = men.find((p) => p.id === 'kourion-espresso-racer');
  assert.ok(kourion);
  assert.equal(kourion.gallery?.length, 3);
  const ayiaNapa = men.find((p) => p.id === 'ayia-napa-cafe-racer');
  assert.ok(ayiaNapa);
  assert.equal(ayiaNapa.gallery?.length, 3);
  const lefkara = men.find((p) => p.id === 'lefkara-espresso-bomber');
  assert.ok(lefkara);
  assert.equal(lefkara.gallery?.length, 2);
  const akamas = men.find((p) => p.id === 'akamas-suede-bomber');
  assert.ok(akamas);
  assert.equal(akamas.gallery?.length, 3);
  const famagusta = men.find((p) => p.id === 'famagusta-amber-blouson');
  assert.ok(famagusta);
  assert.equal(famagusta.gallery?.length, 3);
  const larnaca = men.find((p) => p.id === 'larnaca-chestnut-blouson');
  assert.ok(larnaca);
  assert.equal(larnaca.gallery?.length, 3);
  const oxblood = men.find((p) => p.id === 'commandaria-oxblood-blouson');
  assert.ok(oxblood);
  assert.equal(oxblood.gallery?.length, 3);
  const kyrenia = men.find((p) => p.id === 'kyrenia-heritage-biker');
  assert.ok(kyrenia);
  assert.equal(kyrenia.gallery?.length, 3);

  const women = filterAndSortProducts(PRODUCTS, 'women', '', 'featured');
  assert.equal(women.length, 4);
  assert.ok(women.every((p) => p.category === 'women'));
  const protaras = women.find((p) => p.id === 'protaras-cognac-trench');
  assert.ok(protaras);
  assert.equal(protaras.gallery?.length, 3);
  const omodos = women.find((p) => p.id === 'omodos-cypress-blouson');
  assert.ok(omodos);
  assert.equal(omodos.gallery?.length, 3);

  const searched = filterAndSortProducts(PRODUCTS, 'all', 'shearling', 'featured');
  assert.equal(searched.length, 1);
  assert.equal(searched[0].id, 'troodos-shearling-aviator');

  const ascending = filterAndSortProducts(PRODUCTS, 'all', '', 'price-asc');
  assert.ok(ascending[0].priceEur <= ascending[ascending.length - 1].priceEur);

  const descending = filterAndSortProducts(PRODUCTS, 'all', '', 'price-desc');
  assert.ok(descending[0].priceEur >= descending[descending.length - 1].priceEur);
});

test('cart mutations add, increment, decrement, and remove items', () => {
  const biker = PRODUCTS[0];
  let items = addOrIncrementItem([], biker, biker.colorways[0], 'M');
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 1);

  items = addOrIncrementItem(items, biker, biker.colorways[0], 'M');
  assert.equal(items.length, 1);
  assert.equal(items[0].quantity, 2);

  items = addOrIncrementItem(items, biker, biker.colorways[0], 'L');
  assert.equal(items.length, 2);

  items = updateItemQuantity(items, items[0].key, -2);
  assert.equal(items.length, 1);
  assert.equal(items[0].size, 'L');

  items = removeItemFromCart(items, items[0].key);
  assert.equal(items.length, 0);
});

test('calculateCartSummary computes complimentary EU shipping accurately', () => {
  const empty = calculateCartSummary([]);
  assert.equal(empty.itemCount, 0);
  assert.equal(empty.subtotalEur, 0);
  assert.equal(empty.shippingEur, 0);

  const biker = PRODUCTS[0]; // Protaras Cognac Trench €1,690 (> €900 threshold)
  const items = addOrIncrementItem([], biker, biker.colorways[0], 'M');
  const summary = calculateCartSummary(items);
  assert.equal(summary.itemCount, 1);
  assert.equal(summary.subtotalEur, biker.priceEur);
  assert.equal(summary.qualifiesForFreeShipping, true);
  assert.equal(summary.shippingEur, 0);
  assert.equal(summary.totalEur, biker.priceEur);
});

test('validateCheckoutForm rejects empty/invalid fields and accepts valid EU orders', () => {
  const invalidErrors = validateCheckoutForm({
    fullName: 'A',
    email: 'invalid-email',
    phone: '123',
    address: '12',
    city: '',
    country: '',
    postalCode: '1',
    paymentMethod: 'card',
    notes: '',
  });
  assert.ok(invalidErrors.fullName);
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.phone);
  assert.ok(invalidErrors.address);
  assert.ok(invalidErrors.city);
  assert.ok(invalidErrors.country);
  assert.ok(invalidErrors.postalCode);

  const validCustomer = {
    fullName: 'Elena Papadopoulos',
    email: 'elena@example.cy',
    phone: '+357 99 123 456',
    address: '18 Arch. Makariou III Avenue',
    city: 'Limassol',
    country: 'Cyprus',
    postalCode: '3030',
    paymentMethod: 'cod' as const,
    notes: 'Deliver before 17:00',
  };
  assert.equal(Object.keys(validateCheckoutForm(validCustomer)).length, 0);
  assert.equal(validateEmail('client@velmont.eu'), true);
  assert.equal(validateEmail('bad@'), false);

  const biker = PRODUCTS[0];
  const receipt = createOrderReceipt(
    addOrIncrementItem([], biker, biker.colorways[0], 'M'),
    validCustomer,
    42
  );
  assert.match(receipt.orderNumber, /^VM-\d{4}-0042$/);
  assert.equal(receipt.totalEur, biker.priceEur);
});
