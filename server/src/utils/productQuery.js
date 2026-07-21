import { CATEGORY_LIST } from '../models/Product.js';

export function parseProductQuery(query = {}) {
  const search = String(query.search || '').trim().toLowerCase();
  const category = String(query.category || 'Tout');
  const page = Number.parseInt(query.page, 10);
  const limit = Number.parseInt(query.limit, 10);

  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 12;
  const clampedLimit = Math.min(safeLimit, 24);

  return {
    search,
    category: CATEGORY_LIST.includes(category) ? category : 'Tout',
    page: safePage,
    limit: clampedLimit,
  };
}
