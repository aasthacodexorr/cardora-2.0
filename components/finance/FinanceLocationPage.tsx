import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  buildFinanceSchemas,
  getFinanceLocationPage,
} from "@/lib/financeLocationPages";
import { generateMetadata as generateMetadataHelper } from "@/lib/metadataHelper";
import FinanceLocationPageView from "./FinanceLocationPageView";

export async function generateFinanceLocationMetadata(
  cityKey: string
): Promise<Metadata> {
  const data = getFinanceLocationPage(cityKey);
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

export interface FinanceLocationPageProps {
  cityKey: string;
}

export default function FinanceLocationPage({
  cityKey,
}: FinanceLocationPageProps) {
  const data = getFinanceLocationPage(cityKey);

  if (!data) {
    notFound();
  }

  const schemas = buildFinanceSchemas(data);

  return (
    <>
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}
      <FinanceLocationPageView locationData={data} />
    </>
  );
}
