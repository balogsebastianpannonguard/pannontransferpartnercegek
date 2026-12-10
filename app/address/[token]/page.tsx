import type { Metadata } from "next";
import AddressPageClient from "./AddressPageClient";

export const metadata: Metadata = {
  title: "Pontos cím megadása · Pannon Transfer",
  robots: { index: false, follow: false },
};

export default async function AddressPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <AddressPageClient token={token} />;
}
