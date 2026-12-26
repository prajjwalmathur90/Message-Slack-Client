// Deterministic, restrained neutral/botanical palette for monogram avatars
const AVATAR_PALETTE = [
  { bg: "#176B4A", fg: "#FFFFFF" },
  { bg: "#2B3630", fg: "#FFFFFF" },
  { bg: "#3B5E50", fg: "#FFFFFF" },
  { bg: "#49565C", fg: "#FFFFFF" },
  { bg: "#5A4D3E", fg: "#FFFFFF" },
  { bg: "#2D4F5C", fg: "#FFFFFF" },
  { bg: "#525C44", fg: "#FFFFFF" },
  { bg: "#4C4B5C", fg: "#FFFFFF" },
];

export function getInitials(label, fallback = "?") {
  const cleaned = String(label || "")
    .trim()
    .replace(/[-_]+/g, " ");

  if (!cleaned) {
    return fallback;
  }

  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return parts[0].slice(0, 2).toUpperCase();
}

export function getAvatarColors(seed) {
  const str = String(seed || "relay");
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
}
