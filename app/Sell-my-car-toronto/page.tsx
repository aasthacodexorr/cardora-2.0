import {
  TradeInLocationPage,
  generateTradeInLocationMetadata,
} from "@/components/trade-in";

export async function generateMetadata() {
  return generateTradeInLocationMetadata("toronto");
}

export default function SellMyCarTorontoPage() {
  return <TradeInLocationPage cityKey="toronto" />;
}
