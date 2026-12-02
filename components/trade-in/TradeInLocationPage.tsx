import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  buildTradeInSchemas,
  getTradeInLocationPage,
} from "@/lib/tradeInLocationPages";
import { generateMetadata as generateMetadataHelper } from "@/lib/metadataHelper";
import TradeInPageView from "./TradeInPageView";

export async function generateTradeInLocationMetadata(
  cityKey: string
): Promise<Metadata> {
  const data = getTradeInLocationPage(cityKey);
  if (!data) {
    return {
      title: "Location Not Found",
    };
  }

  return generateMetadataHelper({
    title: data.title,
    ogTitle: data.ogTitle,
    description: data.description,
    canonicalUrl: data.canonicalUrl,
    siteName: "Cardora",
    locale: "en_CA",
    robots: {
      index: true,
      follow: true,
    },
  });
}

export interface TradeInLocationPageProps {
  cityKey: string;
}

export default function TradeInLocationPage({
  cityKey,
}: TradeInLocationPageProps) {
  const data = getTradeInLocationPage(cityKey);

  if (!data) {
    notFound();
  }

  const schemas = buildTradeInSchemas(data);

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <TradeInPageView locationData={data} />
    </>
  );
}
