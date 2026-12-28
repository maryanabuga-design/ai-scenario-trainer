const tints = ["bg-avatar-1", "bg-avatar-2", "bg-avatar-3", "bg-avatar-4", "bg-avatar-5", "bg-avatar-6", "bg-avatar-7"];

const sizes = { 28: "size-7 text-micro", 36: "size-9 text-caption font-semibold", 40: "size-10 text-caption font-semibold" };

export function initials(name: string) {
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words[0][0] + words[words.length - 1][0] : (words[0]?.[0] ?? "")).toUpperCase();
}

/** The same person always has the same tint. */
export function tintOf(name: string) {
  const sum = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return tints[sum % tints.length];
}

/** Decorative: the name is always written next to it. "dark" is for the instructor and for a group. */
export function Avatar({ name, size = 40, dark = false }: { name: string; size?: keyof typeof sizes; dark?: boolean }) {
  return (
    <span
      aria-hidden
      className={`flex shrink-0 items-center justify-center rounded-full ${sizes[size]} ${dark ? "bg-text text-text-on-dark" : `text-text-secondary ${tintOf(name)}`}`}
    >
      {initials(name)}
    </span>
  );
}
