const wholeRupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const rupeesAndPaise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
});

// The api sends prices in paise.
// 699900 -> ₹6,999 and 999950 -> ₹9,999.50
export function formatPrice(paise) {
  const formatter = paise % 100 === 0 ? wholeRupees : rupeesAndPaise;
  return formatter.format(paise / 100);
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
