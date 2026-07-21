import test from 'node:test';
import assert from 'node:assert/strict';
import { parseProductQuery } from '../src/utils/productQuery.js';

test('parseProductQuery applies search, category, pagination and defaults', () => {
  const parsed = parseProductQuery({ search: 'lampe', category: 'Maison', page: '2', limit: '4' });

  assert.equal(parsed.search, 'lampe');
  assert.equal(parsed.category, 'Maison');
  assert.equal(parsed.page, 2);
  assert.equal(parsed.limit, 4);
});

test('parseProductQuery clamps invalid pagination values', () => {
  const parsed = parseProductQuery({ search: '   ', category: 'Tout', page: '0', limit: '999' });

  assert.equal(parsed.search, '');
  assert.equal(parsed.category, 'Tout');
  assert.equal(parsed.page, 1);
  assert.equal(parsed.limit, 24);
});
