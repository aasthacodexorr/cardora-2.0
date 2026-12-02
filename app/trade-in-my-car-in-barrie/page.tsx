import {
  TradeInLocationPage,
  generateTradeInLocationMetadata,
} from "@/components/trade-in";

export async function generateMetadata() {
  return generateTradeInLocationMetadata("barrie");
}

export default function TradeInBarriePage() {
  return <TradeInLocationPage cityKey="barrie" />;
}
