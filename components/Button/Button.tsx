import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

const looks = {
  primary: "bg-text text-text-on-dark hover:bg-text-hover",
  secondary: "bg-fill-secondary text-text hover:bg-border-strong",
  outline: "border border-border-strong bg-surface text-text hover:bg-surface-muted",
};

const sizes = {
  /** Student screens and dialogs. */
  phone: "h-12 px-4",
  /** Instructor screens. */
  desktop: "h-11 px-4",
};

type Look = {
  variant?: keyof typeof looks;
  size?: keyof typeof sizes;
  /** Fills the width of its container. */
  wide?: boolean;
  children: ReactNode;
};

type ButtonProps = Look & Omit<ComponentProps<"button">, "className">;
type ButtonLinkProps = Look & Omit<ComponentProps<typeof Link>, "className">;

function classes({ variant = "primary", size = "phone", wide = false }: Omit<Look, "children">) {
  return `inline-flex items-center justify-center gap-2 rounded-control text-body font-medium transition-colors disabled:cursor-not-allowed disabled:bg-fill-secondary disabled:text-text-subtle ${looks[variant]} ${sizes[size]} ${wide ? "w-full" : ""}`;
}

export function Button({ variant, size, wide, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={classes({ variant, size, wide })} {...props} />;
}

/** A link that looks like a button: it opens another screen. */
export function ButtonLink({ variant, size, wide, ...props }: ButtonLinkProps) {
  return <Link className={classes({ variant, size, wide })} {...props} />;
}
