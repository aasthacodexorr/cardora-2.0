import {
  TradeInLocationPage,
  generateTradeInLocationMetadata,
} from "@/components/trade-in";

export async function generateMetadata() {
  return generateTradeInLocationMetadata("kitchener");
}

export default function SellMyCarKitchenerPage() {
  return <TradeInLocationPage cityKey="kitchener" />;
}
