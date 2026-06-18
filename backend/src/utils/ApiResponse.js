/**
 * Standard API response wrapper
 */
function ApiResponse({ success = true, message = '', data = null, pagination = null } = {}) {
  return {
    success,
    message,
    data,
    pagination,
  };
}

module.exports = ApiResponse;
