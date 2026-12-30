import {
  FinanceLocationPage,
  generateFinanceLocationMetadata,
} from "@/components/finance";

export async function generateMetadata() {
  return generateFinanceLocationMetadata("barrie");
}

export default function FinanceBarriePage() {
  return <FinanceLocationPage cityKey="barrie" />;
}
