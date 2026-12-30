import {
  FinanceLocationPage,
  generateFinanceLocationMetadata,
} from "@/components/finance";

export async function generateMetadata() {
  return generateFinanceLocationMetadata("kingston");
}

export default function FinanceKingstonPage() {
  return <FinanceLocationPage cityKey="kingston" />;
}
