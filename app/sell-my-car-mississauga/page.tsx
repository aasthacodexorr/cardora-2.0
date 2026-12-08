import {
  TradeInLocationPage,
  generateTradeInLocationMetadata,
} from "@/components/trade-in";

export async function generateMetadata() {
  return generateTradeInLocationMetadata("mississauga");
}

export default function SellMyCarMississaugaPage() {
  return <TradeInLocationPage cityKey="mississauga" />;
}
