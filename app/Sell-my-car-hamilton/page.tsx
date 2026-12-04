import {
  TradeInLocationPage,
  generateTradeInLocationMetadata,
} from "@/components/trade-in";

export async function generateMetadata() {
  return generateTradeInLocationMetadata("hamilton");
}

export default function SellMyCarHamiltonPage() {
  return <TradeInLocationPage cityKey="hamilton" />;
}
