/**
 * Build pagination metadata
 * @param {number} page
 * @param {number} limit
 * @param {number} total
 */
function paginationMeta(page = 1, limit = 10, total = 0) {
  const p = Math.max(1, parseInt(page, 10) || 1);
  const l = Math.max(1, parseInt(limit, 10) || 10);
  const pages = Math.ceil(total / l) || 1;
  return {
    page: p,
    limit: l,
    total,
    pages,
    hasNext: p < pages,
    hasPrev: p > 1,
  };
}

module.exports = paginationMeta;
