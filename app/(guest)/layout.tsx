import { LanguageProvider } from "@/lib/i18n";
import { GuestShell } from "@/components/guest/guest-shell";

export default function GuestLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LanguageProvider>
      <GuestShell>{children}</GuestShell>
    </LanguageProvider>
  );
}
