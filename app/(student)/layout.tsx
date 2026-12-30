/** The phone column: full width on a phone, centred and about 430px wide on wider screens. */
export default function StudentLayout({ children }: { children: React.ReactNode }) {
  return <div data-phone-column className="relative mx-auto flex min-h-dvh w-full max-w-phone flex-col bg-page">{children}</div>;
}
