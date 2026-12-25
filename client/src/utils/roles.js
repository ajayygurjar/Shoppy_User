// Store admins and super admins can open the admin area.
export function isAdmin(user) {
  return user?.role === "STORE_ADMIN" || user?.role === "SUPER_ADMIN";
}
