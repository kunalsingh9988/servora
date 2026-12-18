import { QrResolver } from "@/components/guest/qr-resolver";

export default async function QrPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <QrResolver token={token} />;
}
