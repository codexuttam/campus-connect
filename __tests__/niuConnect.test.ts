import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MARKETPLACE_CURRENCY,
  formatAmount,
  formatPrice,
  getCategoryLabel,
  getConditionLabel,
} from '../features/marketplace/utils/formatters';
import { validateListingInput } from '../features/marketplace/utils/validation';
import {
  HACKATHONS,
  EVENTS_LIST,
  WEBINARS,
  TEAMMATES_FINDER,
} from '../features/campus/data/campusSeedData';
import {
  INITIAL_USERS,
  INITIAL_POST_MODERATION,
  INITIAL_BOOK_MODERATION,
} from '../features/admin/data/adminSeedData';

describe('NIU Book Exchange Formatters', () => {
  it('uses INR rupee symbol as the default currency', () => {
    assert.equal(MARKETPLACE_CURRENCY, '₹');
    assert.equal(formatAmount(350), '₹350');
  });

  it('formats sell, free, and exchange listings correctly', () => {
    assert.equal(formatPrice(450, '₹', 'sell'), '₹450');
    assert.equal(formatPrice(0, '₹', 'free'), 'Free');
    assert.equal(formatPrice(100, '₹', 'exchange', 'DBMS Korth'), 'Swap: DBMS Korth');
    assert.equal(formatPrice(100, '₹', 'exchange'), 'Swap / Exchange');
  });

  it('resolves category and condition labels', () => {
    assert.equal(getCategoryLabel('books'), 'Books');
    assert.equal(getCategoryLabel('hostel_essentials'), 'Hostel Essentials');
    assert.equal(getConditionLabel('like_new'), 'Like New');
  });
});

describe('NIU Book Exchange Validation & Campus Safety', () => {
  it('accepts a valid NIU student textbook listing', () => {
    const result = validateListingInput({
      title: 'DBMS (Korth) 7th Edition',
      description: 'Clean textbook with highlighted ER diagram chapters for 5th sem CSE.',
      category: 'books',
      condition: 'like_new',
      listingType: 'sell',
      price: 350,
      images: ['https://example.com/dbms.jpg'],
    });
    assert.equal(result.isValid, true);
    assert.deepEqual(result.errors, {});
  });

  it('blocks prohibited campus safety items', () => {
    const result = validateListingInput({
      title: 'Leaked exam paper bundle',
      description: 'Selling leaked questions before finals.',
      category: 'books',
      condition: 'new',
      listingType: 'sell',
      price: 500,
      images: ['https://example.com/item.jpg'],
    });
    assert.equal(result.isValid, false);
    assert.ok(result.errors.prohibited);
  });

  it('rejects sell listings with non-positive prices', () => {
    const result = validateListingInput({
      title: 'Casio Scientific Calculator',
      description: 'Good working condition for engineering exams.',
      category: 'electronics',
      condition: 'good',
      listingType: 'sell',
      price: 0,
      images: ['https://example.com/calc.jpg'],
    });
    assert.equal(result.isValid, false);
    assert.ok(result.errors.price);
  });
});

describe('NIU Connect Seed Datasets Integrity', () => {
  it('provides NIU hackathons, events, webinars, and teammates', () => {
    assert.ok(HACKATHONS.length >= 3);
    assert.ok(EVENTS_LIST.length >= 3);
    assert.ok(WEBINARS.length >= 3);
    assert.ok(TEAMMATES_FINDER.length >= 3);
    assert.ok(HACKATHONS.some((h) => h.title.includes('NIU')));
  });

  it('provides NIU Admin Portal users and moderation queues', () => {
    assert.ok(INITIAL_USERS.length >= 5);
    assert.ok(INITIAL_USERS.every((u) => u.erp.startsWith('NIU-')));
    assert.ok(INITIAL_POST_MODERATION.length >= 3);
    assert.ok(INITIAL_BOOK_MODERATION.length >= 3);
  });
});
