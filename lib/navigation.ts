/** True on the item's own page and on every page below it. A home page is only active on itself. */
export function isActive(pathname: string, href: string, home: string) {
  if (href === home) return pathname === home;
  return pathname === href || pathname.startsWith(`${href}/`);
}
