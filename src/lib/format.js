// Wix names some collections in lowercase or with dashes ("all-products")
export const categoryLabel = (name = "") => {
  // Only slug-style names (all lowercase) lose their dashes, so "T-shirts" stays as it is
  const text = (name === name.toLowerCase() ? name.replace(/-/g, " ") : name).trim();
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

export const formatMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(+value) ? 0 : 2,
  }).format(+value || 0);

// Short order number shown to customers; same everywhere (list, order page, emails)
export const orderNumber = (id = "") => String(id).slice(-8).toUpperCase();
