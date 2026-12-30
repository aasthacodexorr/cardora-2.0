import {
  FinanceLocationPage,
  generateFinanceLocationMetadata,
} from "@/components/finance";

export async function generateMetadata() {
  return generateFinanceLocationMetadata("hamilton");
}

export default function FinanceHamiltonPage() {
  return <FinanceLocationPage cityKey="hamilton" />;
}
