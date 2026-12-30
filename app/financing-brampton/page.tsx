import {
  FinanceLocationPage,
  generateFinanceLocationMetadata,
} from "@/components/finance";

export async function generateMetadata() {
  return generateFinanceLocationMetadata("brampton");
}

export default function FinanceBramptonPage() {
  return <FinanceLocationPage cityKey="brampton" />;
}
