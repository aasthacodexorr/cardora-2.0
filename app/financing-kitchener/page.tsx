import {
  FinanceLocationPage,
  generateFinanceLocationMetadata,
} from "@/components/finance";

export async function generateMetadata() {
  return generateFinanceLocationMetadata("kitchener");
}

export default function FinanceKitchenerPage() {
  return <FinanceLocationPage cityKey="kitchener" />;
}
