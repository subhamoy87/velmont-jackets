import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTS } from '../data/products';
import { AdminOrder, Product } from '../types';
import {
  addSubscriber,
  buildSubscribersCsv,
  calculateAdminMetrics,
  DEFAULT_STORE_SETTINGS,
  deleteProduct,
  duplicateProduct,
  generateNextSku,
  moveProductRank,
  removeSubscriber,
  slugifyProductId,
  toggleProductAvailability,
  updateOrderStatus,
  upsertProduct,
  validateProductDraft,
  validateStoreSettings,
} from './admin';

test('slugifyProductId and generateNextSku create clean identifiers', () => {
  assert.equal(slugifyProductId('Ayia Napa Café Racer'), 'ayia-napa-cafe-racer');
  assert.equal(generateNextSku(PRODUCTS, 'men'), 'VM-M11');
  assert.equal(generateNextSku(PRODUCTS, 'women'), 'VM-W05');
});

test('upsertProduct, duplicateProduct, moveProductRank, toggleAvailability, deleteProduct', () => {
  const draft: Product = {
    ...PRODUCTS[0],
    id: 'test-quilted-racer',
    sku: 'vm-m11',
    name: 'Test Quilted Racer',
    priceEur: 1380,
    availability: 'In Stock',
    featuredRank: 1,
  };

  assert.equal(Object.keys(validateProductDraft(draft)).length, 0);
  assert.ok(validateProductDraft({ ...draft, name: '', priceEur: 0 }).name);
  assert.ok(validateProductDraft({ ...draft, name: '', priceEur: 0 }).priceEur);

  let catalog = upsertProduct(PRODUCTS, draft, true);
  assert.equal(catalog.length, PRODUCTS.length + 1);
  assert.equal(catalog[0].id, 'test-quilted-racer');
  assert.equal(catalog[0].sku, 'VM-M11');
  assert.equal(catalog[0].featuredRank, 1);

  // Edit price
  catalog = upsertProduct(catalog, { ...catalog[0], priceEur: 1495 }, false);
  assert.equal(catalog[0].priceEur, 1495);

  // Move down
  catalog = moveProductRank(catalog, 'test-quilted-racer', 'down');
  assert.equal(catalog[1].id, 'test-quilted-racer');
  assert.equal(catalog[1].featuredRank, 2);

  // Toggle availability
  catalog = toggleProductAvailability(catalog, 'test-quilted-racer');
  assert.equal(catalog[1].availability, 'Limited Run');

  // Duplicate
  catalog = duplicateProduct(catalog, 'test-quilted-racer');
  assert.equal(catalog.length, PRODUCTS.length + 2);
  assert.match(catalog[0].name, /\(Copy\)$/);

  // Delete copy and original
  catalog = deleteProduct(catalog, catalog[0].id);
  catalog = deleteProduct(catalog, 'test-quilted-racer');
  assert.equal(catalog.length, PRODUCTS.length);
});

test('orders, subscribers, CSV export, metrics, and store settings validation', () => {
  const sampleOrder: AdminOrder = {
    orderNumber: 'VM-2026-0101',
    createdAt: '2026-12-28T10:00:00.000Z',
    items: [],
    subtotalEur: 1290,
    shippingEur: 0,
    totalEur: 1290,
    status: 'Pending',
    customer: {
      fullName: 'Andreas Michael',
      email: 'andreas@example.cy',
      phone: '+357 99 111 222',
      address: '10 Coastal Road',
      city: 'Limassol',
      country: 'Cyprus',
      postalCode: '3030',
      paymentMethod: 'card',
      notes: '',
    },
  };

  const confirmed = updateOrderStatus([sampleOrder], 'VM-2026-0101', 'Confirmed', 'VIP wrap');
  assert.equal(confirmed[0].status, 'Confirmed');
  assert.equal(confirmed[0].conciergeNotes, 'VIP wrap');

  const subRes = addSubscriber([], 'CLIENT@EXAMPLE.EU', 'footer');
  assert.equal(subRes.added, true);
  assert.equal(subRes.list[0].email, 'client@example.eu');

  const dupRes = addSubscriber(subRes.list, 'client@example.eu', 'admin');
  assert.equal(dupRes.added, false);

  const csv = buildSubscribersCsv(subRes.list);
  assert.ok(csv.includes('Email,Source,Subscribed Date'));
  assert.ok(csv.includes('"client@example.eu",footer'));

  const metrics = calculateAdminMetrics(PRODUCTS, confirmed, subRes.list);
  assert.equal(metrics.totalProducts, PRODUCTS.length);
  assert.equal(metrics.totalRevenueEur, 1290);
  assert.equal(metrics.activeOrders, 1);
  assert.equal(metrics.totalSubscribers, 1);

  assert.equal(removeSubscriber(subRes.list, subRes.list[0].id).length, 0);
  assert.equal(Object.keys(validateStoreSettings(DEFAULT_STORE_SETTINGS)).length, 0);
  assert.ok(validateStoreSettings({ ...DEFAULT_STORE_SETTINGS, conciergeEmail: 'bad' }).conciergeEmail);
});
