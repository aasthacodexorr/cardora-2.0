import {
  TradeInLocationPage,
  generateTradeInLocationMetadata,
} from "@/components/trade-in";

export async function generateMetadata() {
  return generateTradeInLocationMetadata("brampton");
}

export default function SellMyCarBramptonPage() {
  return <TradeInLocationPage cityKey="brampton" />;
}
