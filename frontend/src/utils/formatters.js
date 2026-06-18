/**
 * Format ISO date string to readable date
 * @param {string} iso
 */
export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleString();
}

export function formatRating(n) {
  if (n == null) return '0.0';
  return Number(n).toFixed(1);
}

export function truncateText(str, len = 100) {
  if (!str) return '';
  if (str.length <= len) return str;
  return str.slice(0, len - 1) + '…';
}

export default { formatDate, formatRating, truncateText };
