// Every category gets one of five background colours.
// The colour depends on the position of the category in the list,
// so it stays the same on every page.
const TINT_COUNT = 5;

export function getTintClass(categories, categoryId) {
  const index = categories.findIndex((category) => category.id === categoryId);
  if (index === -1) return "tint-0";
  return `tint-${index % TINT_COUNT}`;
}
