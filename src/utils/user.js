/** Return uppercase initials from a user object (`first_name`, `last_name`). */
export function getInitials(user, fallback = "") {
  const first = user?.first_name?.trim()?.[0] || "";
  const last = user?.last_name?.trim()?.[0] || "";
  return (first + last).toUpperCase() || fallback;
}
