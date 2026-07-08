type UserLike = {
  email?: string | null;
  user_metadata?: Record<string, any> | null;
};

/**
 * Resolves a display name in priority order:
 * 1. first_name + last_name (set via the profile edit dialog)
 * 2. display_name (set at sign-up, or before this field existed)
 * 3. the local part of the email address
 */
export function getDisplayName(user: UserLike): string {
  const meta = user.user_metadata || {};
  const first = (meta.first_name || "").trim();
  const last = (meta.last_name || "").trim();
  if (first || last) return [first, last].filter(Boolean).join(" ");
  if (meta.display_name) return meta.display_name;
  const emailPrefix = user.email?.split("@")[0] || "there";
  return emailPrefix.replace(/^\w/, (c) => c.toUpperCase());
}

export function getProfileFields(user: UserLike) {
  const meta = user.user_metadata || {};
  return {
    firstName: meta.first_name || "",
    lastName: meta.last_name || "",
    mobileNumber: meta.mobile_number || "",
  };
}
