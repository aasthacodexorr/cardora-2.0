import {
  FinanceLocationPage,
  generateFinanceLocationMetadata,
} from "@/components/finance";

export async function generateMetadata() {
  return generateFinanceLocationMetadata("london");
}

export default function FinanceLondonPage() {
  return <FinanceLocationPage cityKey="london" />;
}
