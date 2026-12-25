const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// the api sends prices in paise
export function formatPrice(paise) {
  return rupees.format(paise / 100);
}

export function formatDate(value) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

// "DELIVERED" -> "Delivered"
export function formatStatus(status) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}
