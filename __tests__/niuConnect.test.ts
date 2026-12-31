import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  MARKETPLACE_CURRENCY,
  formatAmount,
  formatPrice,
  getCategoryLabel,
  getConditionLabel,
  getStatusLabel,
} from '../features/marketplace/utils/formatters';
import {
  validateListingInput,
  MAX_LISTING_PRICE,
} from '../features/marketplace/utils/validation';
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
import { buildCsvString } from '../features/admin/utils/csvFormat';
import { parseCapacityRatio } from '../features/campus/utils/capacity';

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

  it('resolves category, condition, and status labels', () => {
    assert.equal(getCategoryLabel('books'), 'Books');
    assert.equal(getCategoryLabel('hostel_essentials'), 'Hostel Essentials');
    assert.equal(getConditionLabel('like_new'), 'Like New');
    assert.equal(getStatusLabel('active'), 'Available');
    assert.equal(getStatusLabel('sold'), 'Sold');
    assert.equal(getStatusLabel('reserved'), 'Reserved');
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

  it('accepts free giveaways with zero price', () => {
    const result = validateListingInput({
      title: 'Classmate A4 Notebooks Pack',
      description: 'Giving away 3 unused grid notebooks at NIU Central Library.',
      category: 'stationery',
      condition: 'new',
      listingType: 'free',
      price: 0,
      images: ['https://example.com/notebooks.jpg'],
    });
    assert.equal(result.isValid, true);
  });

  it('accepts valid exchange listings with desired swap item', () => {
    const result = validateListingInput({
      title: 'Operating Systems (Silberschatz) 10th Ed',
      description: 'Clean copy looking to swap for Computer Networks.',
      category: 'books',
      condition: 'good',
      listingType: 'exchange',
      price: 0,
      exchangeFor: 'Computer Networks (Tanenbaum)',
      images: ['https://example.com/os-book.jpg'],
    });
    assert.equal(result.isValid, true);
  });

  it('rejects sell listings exceeding the campus maximum price cap', () => {
    const result = validateListingInput({
      title: 'Gaming Laptop Workstation',
      description: 'High spec laptop for sale on campus.',
      category: 'electronics',
      condition: 'like_new',
      listingType: 'sell',
      price: MAX_LISTING_PRICE + 500,
      images: ['https://example.com/laptop.jpg'],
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

describe('NIU Admin CSV Export Formatter', () => {
  it('formats headers and rows with RFC-4180 quote escaping', () => {
    const csv = buildCsvString(
      ['Event', 'Registered', 'Notes'],
      [["NIU CodeSprint '26", '412', 'Venue: "Auditorium, Block A"']]
    );
    assert.equal(
      csv,
      '"Event","Registered","Notes"\n"NIU CodeSprint \'26","412","Venue: ""Auditorium, Block A"""'
    );
  });
});

describe('NIU Campus Hub Capacity Parser', () => {
  it('parses standard and comma-formatted registration ratios', () => {
    assert.deepEqual(parseCapacityRatio('412 / 500'), {
      current: 412,
      capacity: 500,
      percent: 82,
    });
    assert.deepEqual(parseCapacityRatio('745 / 1,000'), {
      current: 745,
      capacity: 1000,
      percent: 75,
    });
  });

  it('clamps overflow percentages to 100 and handles malformed input safely', () => {
    assert.equal(parseCapacityRatio('550 / 500').percent, 100);
    assert.deepEqual(parseCapacityRatio('Open'), {
      current: 0,
      capacity: 0,
      percent: 0,
    });
  });
});
