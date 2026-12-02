export interface TradeInLocationStep {
  title: string;
  description: string;
}

export interface TradeInLocationSectionBlock {
  heading: string;
  content: string;
}

export interface TradeInLocationFaq {
  q: string;
  a: string;
}

export interface TradeInLocationPageConfig {
  cityKey: string;
  city: string;
  province: string;
  slug: string;
  title: string;
  description: string;
  ogTitle: string;
  canonicalUrl: string;
  hero: {
    h1: string;
    subLine: string;
  };
  howItWorks: {
    heading: string;
    imageAlt: string;
    steps: TradeInLocationStep[];
  };
  localSection: {
    blocks: TradeInLocationSectionBlock[];
  };
  faq: {
    heading: string;
    items: TradeInLocationFaq[];
  };
  contactHeading: string;
}

function normalizeSchemaText(text: string): string {
  return text.replace(/\u2019/g, "'").replace(/\u00a0/g, " ");
}

export function buildTradeInSchemas(
  data: TradeInLocationPageConfig
): Record<string, unknown>[] {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Sell my car / car trade-in",
    name: `Sell My Car in ${data.city}`,
    url: data.canonicalUrl,
    areaServed: {
      "@type": "City",
      name: data.city,
      containedInPlace: {
        "@type": "State",
        name: data.province,
      },
    },
    provider: {
      "@type": "AutoDealer",
      name: "Cardora",
      url: "https://cardora.ca",
      telephone: "+1-855-514-5500",
      email: "info@cardora.ca",
      address: {
        "@type": "PostalAddress",
        streetAddress: "8050 Dixie Rd",
        addressLocality: "Brampton",
        addressRegion: "ON",
        postalCode: "L6T 4W6",
        addressCountry: "CA",
      },
    },
  };

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: data.faq.items.map((item) => ({
      "@type": "Question",
      name: normalizeSchemaText(item.q),
      acceptedAnswer: {
        "@type": "Answer",
        text: normalizeSchemaText(item.a),
      },
    })),
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: "https://cardora.ca/",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Sell/Trade",
        item: "https://cardora.ca/trade-in-my-car",
      },
      {
        "@type": "ListItem",
        position: 3,
        name: data.city,
        item: data.canonicalUrl,
      },
    ],
  };

  return [serviceSchema, faqSchema, breadcrumbSchema];
}

export const tradeInLocationPages: Record<string, TradeInLocationPageConfig> = {
  toronto: {
    cityKey: "toronto",
    city: "Toronto",
    province: "Ontario",
    slug: "/trade-in-my-car-in-toronto",
    title: "Sell My Car Toronto | Get an Online Offer | Cardora",
    description:
      "Sell your car in Toronto without the dealership runaround. Enter your VIN, get Cardora’s offer within one business day, book an inspection and get paid.",
    ogTitle: "Sell My Car in Toronto | Cardora",
    canonicalUrl: "https://cardora.ca/trade-in-my-car-in-toronto",
    hero: {
      h1: "Sell My Car in Toronto, Without the Runaround",
      subLine:
        "Get an offer on your car from home, then book one inspection and get paid. Simple, secure and built for busy Toronto drivers.",
    },
    howItWorks: {
      heading: "How to Sell My Car in Toronto",
      imageAlt: "Toronto driver trading in their car at Cardora",
      steps: [
        {
          title: "Look up your car",
          description:
            "Type in your VIN or your car’s year, make and model to start your car trade-in in Toronto.",
        },
        {
          title: "Describe its condition",
          description:
            "Answer a few short questions about how the car looks and drives, and leave your contact details.",
        },
        {
          title: "Watch for your offer",
          description:
            "If we don’t need anything else, Cardora sends your offer within one business day.",
        },
        {
          title: "Inspect and get paid",
          description:
            "Like the number? Book an inspection to confirm the car’s condition, and get paid.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Sell My Car in Toronto: Skip the Showings",
          content:
            "Selling privately in Toronto usually means listing photos, endless messages and strangers asking to test drive your car from a condo garage or a side street. When you trade in your car with Cardora, you skip all of it. Start online from Etobicoke, North York, Scarborough, York or downtown, wait for your offer, and only make the trip once you’ve decided to accept. Our trade-in location is at 8050 Dixie Rd in Brampton, reachable from the city via Hwy 401 or Hwy 427. Whether it’s a vehicle trade-in in Toronto toward your next car or a straight sale, the process starts with the same short form.",
        },
        {
          heading: "What’s the Trade-In Value of My Car in Toronto?",
          content:
            "Your car trade-in value in Toronto starts with the details you share: the VIN or year, make and model, plus the car’s condition. Fill in the form above and we’ll send our offer, usually within one business day when no extra information is needed.",
        },
      ],
    },
    faq: {
      heading: "Sell My Car in Toronto: Your Questions",
      items: [
        {
          q: "How does a car trade-in in Toronto work with Cardora?",
          a: "Enter your VIN or vehicle details, answer a few questions about the car’s condition, and share your contact information. If nothing else is needed, we send our offer within one business day. If you accept, you book an inspection to confirm the condition and get paid.",
        },
        {
          q: "Can I start my auto trade-in with just a VIN?",
          a: "Yes. Choose the VIN tab on the form above to look up your car, or search by vehicle instead.",
        },
        {
          q: "Do I have to accept the offer?",
          a: "No. There’s no obligation to accept, and no pushy salespeople.",
        },
        {
          q: "When do I get paid for my trade-in?",
          a: "Once you accept the offer and the inspection confirms your car’s condition, you get paid on the spot.",
        },
        {
          q: "Can I trade in my car toward another vehicle instead of selling it?",
          a: "Yes. Cardora handles both selling and trading in, so you can put your car toward a vehicle from our inventory.",
        },
        {
          q: "Where do I bring my car for the inspection?",
          a: "To Cardora at 8050 Dixie Rd, Brampton, ON L6T 4W6. You can call us at (855) 514-5500 with any questions.",
        },
      ],
    },
    contactHeading:
      "Questions About Selling Your Car in Toronto? We’re Here to Help",
  },
  brampton: {
    cityKey: "brampton",
    city: "Brampton",
    province: "Ontario",
    slug: "/trade-in-my-car-in-brampton",
    title: "Sell My Car Brampton | Cardora, 8050 Dixie Rd",
    description:
      "Sell your car in Brampton at Cardora, 8050 Dixie Rd. Share your car’s details online, get an offer within one business day and get paid at inspection.",
    ogTitle: "Sell My Car in Brampton | Cardora",
    canonicalUrl: "https://cardora.ca/trade-in-my-car-in-brampton",
    hero: {
      h1: "Sell My Car in Brampton, Right Here on Dixie Rd",
      subLine:
        "Your local trade-in starts online and finishes a few minutes from home, at Cardora, 8050 Dixie Rd.",
    },
    howItWorks: {
      heading: "How to Sell My Car in Brampton",
      imageAlt: "Customer trading in their car at Cardora on Dixie Rd, Brampton",
      steps: [
        {
          title: "Start with your car",
          description:
            "Enter your VIN, or pick the year, make and model of the car you want to trade in.",
        },
        {
          title: "Share the details",
          description:
            "Tell us about the car’s condition in a few quick questions and add your contact information.",
        },
        {
          title: "Get your offer",
          description:
            "With no extra information needed, your offer arrives within one business day.",
        },
        {
          title: "Visit us on Dixie Rd",
          description:
            "Accept the offer, book an inspection at our Brampton location, and get paid.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Sell My Car in Brampton: Your Local Trade-In Dealership",
          content:
            "Cardora is based in Brampton, so a car trade-in in Brampton doesn’t mean a long drive. We’re at 8050 Dixie Rd, close to Bramalea, Springdale, Heart Lake, Castlemore, Mount Pleasant and Sandalwood, with Hwy 410 and Hwy 407 nearby. Start your vehicle trade-in in Brampton from your phone, then drop by for the inspection when it suits you. If you’d rather talk it through first, call, text or WhatsApp our team.",
        },
        {
          heading: "What’s the Trade-In Value of My Car in Brampton?",
          content:
            "Your car trade-in value in Brampton is based on what you tell us about the car: its VIN or year, make and model, and its condition. Send us those details through the form and our offer follows within one business day when nothing else is needed.",
        },
      ],
    },
    faq: {
      heading: "Sell My Car in Brampton: Common Questions",
      items: [
        {
          q: "Where is Cardora’s trade-in location in Brampton?",
          a: "Cardora is at 8050 Dixie Rd, Brampton, ON L6T 4W6. You can reach us at (855) 514-5500.",
        },
        {
          q: "What are your hours?",
          a: "Monday to Friday 10:00 AM to 8:00 PM, Saturday 10:00 AM to 6:00 PM and Sunday 12:00 PM to 5:00 PM.",
        },
        {
          q: "How long does it take to get my trade-in offer?",
          a: "If no additional information is required, you’ll receive our offer within one business day.",
        },
        {
          q: "Is there any pressure to accept?",
          a: "None. There are no obligations and no pushy salespeople. The decision is yours.",
        },
        {
          q: "How do I get paid for my auto trade-in in Brampton?",
          a: "After you accept, book an inspection to confirm your car’s condition and you get paid on the spot.",
        },
        {
          q: "Can I message you instead of calling?",
          a: "Yes. You can WhatsApp or text us at +1 905-595-1166, or email info@cardora.ca.",
        },
      ],
    },
    contactHeading: "Talk to Our Brampton Team About Selling Your Car",
  },
  mississauga: {
    cityKey: "mississauga",
    city: "Mississauga",
    province: "Ontario",
    slug: "/trade-in-my-car-in-mississauga",
    title: "Sell My Car Mississauga | Get an Online Offer | Cardora",
    description:
      "Sell your car in Mississauga, simplified. Send your car’s details to Cardora, receive an offer within one business day and get paid after a quick inspection.",
    ogTitle: "Sell My Car in Mississauga | Cardora",
    canonicalUrl: "https://cardora.ca/trade-in-my-car-in-mississauga",
    hero: {
      h1: "Sell My Car in Mississauga: A Simpler Way to Sell or Trade",
      subLine:
        "One form, one offer, one inspection. That’s the whole vehicle trade-in in Mississauga with Cardora.",
    },
    howItWorks: {
      heading: "How to Sell My Car in Mississauga",
      imageAlt: "Mississauga customer completing a vehicle trade-in at Cardora",
      steps: [
        {
          title: "Identify your vehicle",
          description:
            "Search by VIN or by year, make and model to begin your car trade-in in Mississauga.",
        },
        {
          title: "Tell us how it’s doing",
          description:
            "A handful of quick questions about condition, plus your contact details, is all we ask.",
        },
        {
          title: "Receive our offer",
          description:
            "When no additional information is required, your offer lands within one business day.",
        },
        {
          title: "Book, inspect, get paid",
          description:
            "Accept the offer, schedule an inspection to confirm condition, and get paid.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Car Trade-In Value in Mississauga: Start With Your Details",
          content:
            "Your car trade-in value in Mississauga starts with the information you give us: the VIN or year, make and model, and an honest picture of the car’s condition. The more complete your answers, the faster we can send an offer. Drivers from Meadowvale, Malton, Streetsville, Erin Mills, Port Credit and the City Centre can start the vehicle trade-in from home and visit Cardora at 8050 Dixie Rd, Brampton, only once they’ve accepted. From Mississauga, it’s a straightforward trip north on Hwy 410 or along Hwy 401.",
        },
        {
          heading: "Sell My Car in Mississauga, or Trade It In",
          content:
            "Not ready for another car yet? You can sell your car to Cardora instead. Either way, the steps are the same, and there’s no obligation to accept the offer.",
        },
      ],
    },
    faq: {
      heading: "Sell My Car in Mississauga: What Drivers Ask",
      items: [
        {
          q: "How do I find my car trade-in value in Mississauga?",
          a: "Fill in the form on this page with your VIN or vehicle details and your car’s condition. If nothing else is needed, Cardora sends you an offer within one business day.",
        },
        {
          q: "What does the inspection involve?",
          a: "The inspection confirms your car’s condition before you get paid. You book it after accepting the offer.",
        },
        {
          q: "Can I trade in toward a vehicle from your inventory?",
          a: "Yes. You can trade in your car toward another vehicle, or sell it outright.",
        },
        {
          q: "When is the money paid?",
          a: "On the spot, once the inspection confirms your car’s condition.",
        },
        {
          q: "Is there any commitment when I request an offer?",
          a: "No. There are no obligations and no pushy salespeople.",
        },
        {
          q: "How can I reach Cardora from Mississauga?",
          a: "Call (855) 514-5500, WhatsApp or text +1 905-595-1166, or email info@cardora.ca. Our address is 8050 Dixie Rd, Brampton.",
        },
      ],
    },
    contactHeading: "Planning to Sell Your Car in Mississauga? Get in Touch",
  },
  kitchener: {
    cityKey: "kitchener",
    city: "Kitchener",
    province: "Ontario",
    slug: "/trade-in-my-car-in-kitchener",
    title: "Sell My Car Kitchener | Get an Online Offer | Cardora",
    description:
      "Sell your car from Kitchener-Waterloo with Cardora. Get your offer online within one business day, then make one trip for the inspection and get paid.",
    ogTitle: "Sell My Car in Kitchener | Cardora",
    canonicalUrl: "https://cardora.ca/trade-in-my-car-in-kitchener",
    hero: {
      h1: "Sell My Car in Kitchener: Get Your Offer Before You Drive",
      subLine:
        "Know what Cardora will offer before you head down the 401. Start online and only travel once you’ve said yes.",
    },
    howItWorks: {
      heading: "How to Sell My Car in Kitchener",
      imageAlt:
        "Kitchener-Waterloo driver getting a trade-in offer from Cardora",
      steps: [
        {
          title: "Enter your car",
          description:
            "Use your VIN or the year, make and model to start a car trade-in from Kitchener.",
        },
        {
          title: "Answer a few questions",
          description:
            "Tell us about the car’s condition and leave your contact details.",
        },
        {
          title: "Get the offer first",
          description:
            "If we don’t need more information, you’ll have our offer within one business day.",
        },
        {
          title: "Make one trip",
          description:
            "Accept, book your inspection at a time that works, and get paid when it’s confirmed.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Sell My Car in Kitchener, One Trip Only",
          content:
            "Driving from Kitchener-Waterloo to the GTA only makes sense if you know the outcome. That’s why a Cardora trade-in starts online: you get your offer first, decide at home, and travel once. Drivers in Downtown Kitchener, Waterloo, Fairview Park, Doon, Forest Heights and across the Region of Waterloo can trade in their car with Cardora at 8050 Dixie Rd, Brampton, reached via Hwy 401 east. Whether you want a vehicle trade-in toward your next car or a straight sale, the same short form gets you started.",
        },
        {
          heading: "What’s the Trade-In Value of My Car in Kitchener?",
          content:
            "Your car trade-in value in Kitchener depends on the vehicle details and condition you share with us. Submit them through the form above, and our offer follows within one business day if nothing more is needed.",
        },
      ],
    },
    faq: {
      heading: "Sell My Car in Kitchener: Questions Answered",
      items: [
        {
          q: "Can I get a trade-in offer without leaving Kitchener?",
          a: "Yes. The whole offer step happens online. Enter your VIN or vehicle details and condition, and we’ll send our offer within one business day if nothing else is needed.",
        },
        {
          q: "When do I need to come in?",
          a: "Only after you accept the offer. You then book an inspection to confirm the car’s condition.",
        },
        {
          q: "How do I get paid?",
          a: "You get paid on the spot once the inspection confirms your car’s condition.",
        },
        {
          q: "Am I committed once I request an offer?",
          a: "No. There’s no obligation to accept, and no pushy salespeople.",
        },
        {
          q: "Can I trade in my car toward another vehicle?",
          a: "Yes. You can trade in your car toward a vehicle from Cardora’s inventory, or simply sell it.",
        },
        {
          q: "Where is Cardora located?",
          a: "At 8050 Dixie Rd, Brampton, ON L6T 4W6. Call (855) 514-5500 before your trip.",
        },
      ],
    },
    contactHeading:
      "Selling Your Car From Kitchener-Waterloo? Talk to Us First",
  },
  barrie: {
    cityKey: "barrie",
    city: "Barrie",
    province: "Ontario",
    slug: "/trade-in-my-car-in-barrie",
    title: "Sell My Car Barrie | Get an Online Offer | Cardora",
    description:
      "Sell your car from Barrie with Cardora. Send your vehicle details online, receive an offer within one business day and get paid after one inspection visit.",
    ogTitle: "Sell My Car in Barrie | Cardora",
    canonicalUrl: "https://cardora.ca/trade-in-my-car-in-barrie",
    hero: {
      h1: "Sell My Car in Barrie: Offer First, Drive Later",
      subLine:
        "From Simcoe County to a done deal: get Cardora’s offer online, then come down Hwy 400 only when you’re ready.",
    },
    howItWorks: {
      heading: "How to Sell My Car in Barrie",
      imageAlt: "Barrie customer trading in their vehicle at Cardora",
      steps: [
        {
          title: "Find your vehicle",
          description:
            "Enter the VIN or choose the year, make and model to start your car trade-in in Barrie.",
        },
        {
          title: "Fill in the details",
          description:
            "Answer quick questions about condition, then add your name and contact information.",
        },
        {
          title: "Check your inbox",
          description:
            "With no extra information needed, our offer reaches you within one business day.",
        },
        {
          title: "Inspect and get paid",
          description:
            "Accept the offer, book an inspection, and get paid once the condition is confirmed.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Sell My Car in Barrie Without Waiting on Private Buyers",
          content:
            "In Barrie, a private sale can mean weeks of waiting for the right buyer to make the trip. A Cardora trade-in starts on your phone instead. Drivers in Allandale, Painswick, Holly, Ardagh, Downtown Barrie and across Simcoe County can request an offer from home and drive down Hwy 400 to Cardora at 8050 Dixie Rd, Brampton, only after accepting it. Want a vehicle trade-in toward your next car, or just want to sell? The form above handles both.",
        },
        {
          heading: "What’s the Trade-In Value of My Car in Barrie?",
          content:
            "Your car trade-in value in Barrie comes from the details you provide: the VIN or year, make and model, and the car’s condition. Submit the form and our offer arrives within one business day when no additional information is needed.",
        },
      ],
    },
    faq: {
      heading: "Sell My Car in Barrie: What to Know",
      items: [
        {
          q: "How do I start a car trade-in from Barrie?",
          a: "Use the form on this page. Enter your VIN or vehicle details, answer the condition questions and add your contact details. If nothing else is required, you’ll get our offer within one business day.",
        },
        {
          q: "Do I have to drive down before I get an offer?",
          a: "No. The offer comes first, online. You only visit for the inspection after you accept.",
        },
        {
          q: "What happens at the inspection?",
          a: "We confirm your car’s condition, and then you get paid on the spot.",
        },
        {
          q: "Is there any obligation?",
          a: "No obligations and no pushy salespeople. You decide whether to accept.",
        },
        {
          q: "Can I put my trade-in toward another car?",
          a: "Yes. Trade in your car toward a vehicle from Cardora’s inventory, or sell it outright.",
        },
        {
          q: "How do I contact Cardora?",
          a: "Call (855) 514-5500, WhatsApp or text +1 905-595-1166, or email info@cardora.ca.",
        },
      ],
    },
    contactHeading: "Selling Your Car From Barrie? We’re a Call or Text Away",
  },
  hamilton: {
    cityKey: "hamilton",
    city: "Hamilton",
    province: "Ontario",
    slug: "/trade-in-my-car-in-hamilton",
    title: "Sell My Car Hamilton | Get an Online Offer | Cardora",
    description:
      "Sell your car in Hamilton the easy way. Get Cardora’s offer online within one business day, book one inspection and get paid on the spot.",
    ogTitle: "Sell My Car in Hamilton | Cardora",
    canonicalUrl: "https://cardora.ca/trade-in-my-car-in-hamilton",
    hero: {
      h1: "Sell My Car in Hamilton: Fast, Secure and Online",
      subLine:
        "Trade in your car in Hamilton without listing it, meeting strangers or haggling. Start with the form and let Cardora do the rest.",
    },
    howItWorks: {
      heading: "How to Sell My Car in Hamilton",
      imageAlt: "Hamilton driver trading in their car with Cardora",
      steps: [
        {
          title: "Pick your car",
          description:
            "Look it up by VIN, or by year, make and model, to start your car trade-in in Hamilton.",
        },
        {
          title: "Rate its condition",
          description:
            "Answer a few short questions about the car and share how to reach you.",
        },
        {
          title: "Get Cardora’s offer",
          description:
            "If no more information is needed, you’ll receive it within one business day.",
        },
        {
          title: "Finish in one visit",
          description:
            "Accept, book your inspection, and get paid once your car’s condition is confirmed.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Trade In Your Car in Hamilton Without Selling Privately",
          content:
            "From the Mountain to the lower city, selling a car privately in Hamilton means photos, listings and a stream of messages. With Cardora, you trade in your car in Hamilton by filling in one form. Drivers in Stoney Creek, Ancaster, Dundas, Waterdown, Hamilton Mountain and Downtown Hamilton can get an offer at home, then travel to Cardora at 8050 Dixie Rd, Brampton, via the QEW or Hwy 403 only once they’ve accepted. It works for a vehicle trade-in toward your next car, or a straight sale.",
        },
        {
          heading: "What’s the Trade-In Value of My Car in Hamilton?",
          content:
            "Your car trade-in value in Hamilton is built on the details you send: the VIN or year, make and model, and the car’s condition. Complete the form and our offer follows within one business day when no additional information is required.",
        },
      ],
    },
    faq: {
      heading: "Sell My Car in Hamilton: Frequently Asked Questions",
      items: [
        {
          q: "How do I trade in my car in Hamilton with Cardora?",
          a: "Enter your VIN or vehicle details, answer the condition questions and add your contact information. If nothing more is needed, we send our offer within one business day. Accept it, book an inspection, and get paid.",
        },
        {
          q: "Can I search by VIN?",
          a: "Yes. Use the VIN tab on the form, or search by vehicle details.",
        },
        {
          q: "How fast is payment on an auto trade-in?",
          a: "You get paid on the spot after the inspection confirms your car’s condition.",
        },
        {
          q: "Do I have to accept your offer?",
          a: "No. There are no obligations and no pushy salespeople.",
        },
        {
          q: "Can I trade in my car for another vehicle?",
          a: "Yes. Put your car toward a vehicle from Cardora’s inventory, or sell it to us outright.",
        },
        {
          q: "What are Cardora’s hours?",
          a: "Monday to Friday 10:00 AM to 8:00 PM, Saturday 10:00 AM to 6:00 PM and Sunday 12:00 PM to 5:00 PM.",
        },
      ],
    },
    contactHeading: "Ready to Sell Your Car in Hamilton? Reach Out",
  },
};

export function getTradeInLocationPage(
  cityKey: string
): TradeInLocationPageConfig | undefined {
  return tradeInLocationPages[cityKey.toLowerCase()];
}

export function getTradeInLocationByPathname(
  pathname: string | null | undefined
): TradeInLocationPageConfig | undefined {
  if (!pathname) return undefined;
  const normalized = pathname.replace(/\/+$/, "");
  return Object.values(tradeInLocationPages).find(
    (item) => item.slug === normalized
  );
}
