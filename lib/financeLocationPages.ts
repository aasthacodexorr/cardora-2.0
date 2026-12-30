export interface FinanceLocationStep {
  title: string;
  description: string;
}

export interface FinanceLocationSectionBlock {
  heading: string;
  content: string;
}

export interface FinanceLocationFaq {
  q: string;
  a: string;
}

export interface FinanceLocationPageConfig {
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
    steps: FinanceLocationStep[];
  };
  localSection: {
    blocks: FinanceLocationSectionBlock[];
  };
  faq: {
    heading: string;
    items: FinanceLocationFaq[];
  };
}

function normalizeSchemaText(text: string): string {
  return text.replace(/\u2019/g, "'").replace(/\u00a0/g, " ");
}

export function buildFinanceSchemas(
  data: FinanceLocationPageConfig
): Record<string, unknown>[] {
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    serviceType: "Used car financing / auto loan pre-approval",
    name: `Car Financing in ${data.city}`,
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
        name: "Finance",
        item: "https://cardora.ca/finance",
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

export const financeLocationPages: Record<string, FinanceLocationPageConfig> = {
  brampton: {
    cityKey: "brampton",
    city: "Brampton",
    province: "Ontario",
    slug: "/financing-brampton",
    title: "Car Financing in Brampton | Fast Online Pre-Approval | Cardora",
    description:
      "Apply for used car financing in Brampton online. Cardora works with trusted Canadian lenders to help drivers get approved quickly with flexible payment options.",
    ogTitle: "Car Financing in Brampton | Cardora",
    canonicalUrl: "https://cardora.ca/financing-brampton",
    hero: {
      h1: "Car Financing in Brampton, Made Simple",
      subLine:
        "Get pre-approved online in minutes with Cardora’s trusted lender network. Flexible auto loan options for Brampton drivers—all credit profiles welcome.",
    },
    howItWorks: {
      heading: "How Car Financing Works in Brampton",
      steps: [
        {
          title: "Apply online in minutes",
          description:
            "Complete the secure financing application on this page from your phone or computer—no dealership visit required to get started.",
        },
        {
          title: "We match your profile",
          description:
            "Our smart approval system securely matches your application with trusted lenders to find competitive rates and flexible terms.",
        },
        {
          title: "Review your options",
          description:
            "A financing specialist follows up to walk you through clear payment terms with zero pressure or hidden surprises.",
        },
        {
          title: "Drive away in Brampton",
          description:
            "Pick your vehicle, finalize your paperwork at 8050 Dixie Rd, Brampton, and get on the road with confidence.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Flexible Auto Loans for Brampton Drivers",
          content:
            "Whether you commute along Hwy 410, Hwy 407, or live in Bramalea, Springdale, Heart Lake, Castlemore, or Mount Pleasant, getting approved for a car loan shouldn’t take all weekend. Cardora is right here at 8050 Dixie Rd in Brampton and works with a wide network of lenders to help first-time buyers, newcomers, and drivers rebuilding credit get competitive financing terms.",
        },
        {
          heading: "All Credit Situations Considered",
          content:
            "Good credit, new credit, or past credit challenges—our finance team looks at the full picture. Start your secure application above to see what financing options fit your budget before stepping into the showroom.",
        },
      ],
    },
    faq: {
      heading: "Car Financing in Brampton: Common Questions",
      items: [
        {
          q: "How fast can I get pre-approved for car financing in Brampton?",
          a: "Submitting the online application takes just a few minutes. Our system immediately begins matching your profile with our trusted lender network, and a specialist will follow up promptly with your approval options.",
        },
        {
          q: "Can I get approved with bad credit or no credit history?",
          a: "Yes. Cardora works with multiple prime and non-prime lenders across Canada to help Brampton drivers with good credit, limited credit, newcomer status, or past credit challenges secure auto financing.",
        },
        {
          q: "Is the online finance application secure?",
          a: "Yes. Your application is submitted through an encrypted, secure form and used solely to match you with suitable financing options.",
        },
        {
          q: "Do I need a down payment to finance a car in Brampton?",
          a: "In many cases, $0 down options are available depending on your approval profile and the vehicle you choose. Putting money down can help lower your monthly payment.",
        },
        {
          q: "Am I obligated to buy a vehicle after applying?",
          a: "No. Getting pre-approved lets you understand your budget and payment options with no obligation and no pushy sales tactics.",
        },
        {
          q: "Where is Cardora located in Brampton?",
          a: "Cardora is located at 8050 Dixie Rd, Brampton, ON L6T 4W6. You can start everything online and visit only when you are ready.",
        },
      ],
    },
  },
  london: {
    cityKey: "london",
    city: "London",
    province: "Ontario",
    slug: "/financing-london",
    title: "Car Financing in London, Ontario | Online Pre-Approval | Cardora",
    description:
      "Get pre-approved for used car financing in London, Ontario. Apply online in minutes through Cardora’s trusted lender network with flexible payment plans.",
    ogTitle: "Car Financing in London, Ontario | Cardora",
    canonicalUrl: "https://cardora.ca/financing-london",
    hero: {
      h1: "Car Financing in London, Ontario — Apply Online",
      subLine:
        "Skip hours at the dealership. Complete one secure online application and let Cardora match you with competitive auto loan options for London drivers.",
    },
    howItWorks: {
      heading: "How Car Financing Works in London, Ontario",
      steps: [
        {
          title: "Start from home",
          description:
            "Fill out the secure financing form right on this page from anywhere in London—takes just a few minutes.",
        },
        {
          title: "Smart lender matching",
          description:
            "We securely submit your profile to our trusted lender network to find flexible rates and payment terms tailored to you.",
        },
        {
          title: "Clear payment options",
          description:
            "A financing specialist connects with you to review your approval, monthly payments, and next steps transparently.",
        },
        {
          title: "Finalize with confidence",
          description:
            "Once your approval is locked in, choose your vehicle and complete the process with zero stress or pressure.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Convenient Auto Financing for London, ON Drivers",
          content:
            "Driving back and forth between dealerships across Downtown London, Masonville, Byron, Westmount, White Oaks, or North London can be exhausting. With Cardora, drivers across London and Middlesex County can apply once online and review real approval options before making a trip. Our team works to simplify every step so you know your budget upfront.",
        },
        {
          heading: "Financing Built Around Your Budget",
          content:
            "Whether you’re upgrading to a family SUV, financing your first commuter car, or rebuilding your credit score, our lender network offers flexible terms designed around comfortable weekly, bi-weekly, or monthly payments.",
        },
      ],
    },
    faq: {
      heading: "Car Financing in London, Ontario: Your Questions",
      items: [
        {
          q: "Can I apply for car financing from London, Ontario online?",
          a: "Yes. Complete the secure form on this page from home in London, and our team will match your profile with our trusted lender network.",
        },
        {
          q: "Do you work with all credit types in London?",
          a: "Yes. We work with lenders that support strong credit, first-time buyers, newcomers, and drivers working to rebuild their credit.",
        },
        {
          q: "How long does the application take?",
          a: "Most applicants finish the online form in under five minutes. Once submitted, we securely review and match your profile with available lenders.",
        },
        {
          q: "Is my personal information safe?",
          a: "Yes. The financing application uses encrypted transmission and is handled strictly for your auto loan approval.",
        },
        {
          q: "Can I choose weekly, bi-weekly, or monthly payments?",
          a: "Yes. Flexible payment frequencies and loan terms are available so you can align payments with your pay schedule and budget.",
        },
        {
          q: "Is there any commitment when I submit the form?",
          a: "No. Applying lets you explore your financing options with no obligation to purchase.",
        },
      ],
    },
  },
  kitchener: {
    cityKey: "kitchener",
    city: "Kitchener",
    province: "Ontario",
    slug: "/financing-kitchener",
    title: "Car Financing in Kitchener | Fast Online Pre-Approval | Cardora",
    description:
      "Apply for used car financing in Kitchener-Waterloo online. Cardora matches your profile with trusted lenders for competitive rates and flexible auto loans.",
    ogTitle: "Car Financing in Kitchener | Cardora",
    canonicalUrl: "https://cardora.ca/financing-kitchener",
    hero: {
      h1: "Car Financing in Kitchener, Without the Hassle",
      subLine:
        "Know your approval before you drive. Apply online in minutes and let Cardora match Kitchener-Waterloo drivers with flexible auto financing.",
    },
    howItWorks: {
      heading: "How Car Financing Works in Kitchener",
      steps: [
        {
          title: "Submit your form online",
          description:
            "Answer a few quick questions in our secure financing application—right from home in Kitchener-Waterloo.",
        },
        {
          title: "Get matched with lenders",
          description:
            "Our approval system compares options across trusted Canadian lenders to find terms that fit your profile.",
        },
        {
          title: "Review clear terms",
          description:
            "Our specialist reaches out with straightforward payment numbers and answers every question honestly.",
        },
        {
          title: "Get on the road",
          description:
            "With pre-approval in hand, pick your vehicle and finish smoothly with no back-and-forth surprises.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Online Auto Loans for Kitchener-Waterloo Drivers",
          content:
            "Instead of spending your Saturday visiting lot after lot across Downtown Kitchener, Waterloo, Fairview Park, Doon, or Forest Heights, get pre-approved first. Cardora helps drivers throughout the Region of Waterloo access competitive used car financing online—saving you time and giving you clear buying power before you head down Hwy 401.",
        },
        {
          heading: "Support for Every Credit Stage",
          content:
            "From students and young professionals buying their first vehicle to families upgrading or rebuilding credit, our lender network offers flexible auto loan structures designed to keep payments manageable.",
        },
      ],
    },
    faq: {
      heading: "Car Financing in Kitchener: Frequently Asked Questions",
      items: [
        {
          q: "Can I get pre-approved before leaving Kitchener?",
          a: "Yes. The entire application happens online so you can review your financing options from home in Kitchener-Waterloo.",
        },
        {
          q: "What credit scores do you approve?",
          a: "We work with a wide network of lenders covering excellent credit, good credit, limited credit history, and credit rebuilding situations.",
        },
        {
          q: "Is there any fee to apply for financing?",
          a: "No. Submitting your online financing application is free with zero obligation.",
        },
        {
          q: "Can I apply if I’m new to Canada or a first-time buyer?",
          a: "Yes. We have financing programs suited for newcomers and first-time car buyers in the Kitchener-Waterloo area.",
        },
        {
          q: "How secure is the online finance form?",
          a: "Your information is transmitted through an encrypted connection and kept strictly confidential for your financing review.",
        },
        {
          q: "Do I have to accept the financing offer?",
          a: "No. You are free to review your terms and decide what works best for your budget.",
        },
      ],
    },
  },
  hamilton: {
    cityKey: "hamilton",
    city: "Hamilton",
    province: "Ontario",
    slug: "/financing-hamilton",
    title: "Car Financing in Hamilton | Fast Online Pre-Approval | Cardora",
    description:
      "Get pre-approved for used car financing in Hamilton online. Cardora partners with trusted lenders to offer flexible auto loans and transparent terms.",
    ogTitle: "Car Financing in Hamilton | Cardora",
    canonicalUrl: "https://cardora.ca/financing-hamilton",
    hero: {
      h1: "Car Financing in Hamilton: Fast, Secure & Online",
      subLine:
        "Skip the dealership wait. Apply online in minutes and explore flexible auto loan options tailored for Hamilton drivers.",
    },
    howItWorks: {
      heading: "How Car Financing Works in Hamilton",
      steps: [
        {
          title: "Complete the quick form",
          description:
            "Fill out our secure online finance application from anywhere in Hamilton in just a few minutes.",
        },
        {
          title: "Trusted lender matching",
          description:
            "We match your profile with our network of Canadian lenders to uncover competitive rates and flexible terms.",
        },
        {
          title: "Talk through your options",
          description:
            "A Cardora specialist contacts you with transparent payment details—no pressure, no gimmicks.",
        },
        {
          title: "Drive with confidence",
          description:
            "Lock in your financing, choose the vehicle that fits your lifestyle, and complete everything seamlessly.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Simple Auto Financing for Hamilton Drivers",
          content:
            "From Hamilton Mountain and Stoney Creek to Ancaster, Dundas, Waterdown, and Downtown Hamilton, drivers want an easier way to finance their next car. With Cardora, you apply once online and review your options before making the trip up the QEW or Hwy 403—no wasted afternoons and no confusing paperwork.",
        },
        {
          heading: "Flexible Terms for Real Budgets",
          content:
            "We understand every buyer’s situation is different. Whether you’re looking for low bi-weekly payments, $0 down options, or a fresh start after credit bumps, our lender network works to find a plan that fits your life.",
        },
      ],
    },
    faq: {
      heading: "Car Financing in Hamilton: Questions Answered",
      items: [
        {
          q: "How do I apply for car financing in Hamilton?",
          a: "Simply complete the secure online application at the top of this page. Our team reviews your profile and matches you with suitable lenders.",
        },
        {
          q: "Do you approve drivers with past credit challenges?",
          a: "Yes. Cardora partners with multiple lenders that specialize in helping drivers with all credit backgrounds get back on the road.",
        },
        {
          q: "Is $0 down financing available?",
          a: "Many applicants qualify for $0 down financing depending on their approval profile and selected vehicle.",
        },
        {
          q: "How long does it take to hear back after applying?",
          a: "After you submit your application, our smart approval system gets to work immediately and a specialist reaches out promptly with your options.",
        },
        {
          q: "Will my information be kept private?",
          a: "Yes. Your application is encrypted and only used to match you with trusted financing partners.",
        },
        {
          q: "Am I obligated to buy after getting pre-approved?",
          a: "No. There is zero obligation and no pushy sales pressure—you decide how to proceed.",
        },
      ],
    },
  },
  barrie: {
    cityKey: "barrie",
    city: "Barrie",
    province: "Ontario",
    slug: "/financing-barrie",
    title: "Car Financing in Barrie | Fast Online Pre-Approval | Cardora",
    description:
      "Apply for used car financing in Barrie online. Get matched with trusted lenders through Cardora for flexible payment options across Simcoe County.",
    ogTitle: "Car Financing in Barrie | Cardora",
    canonicalUrl: "https://cardora.ca/financing-barrie",
    hero: {
      h1: "Car Financing in Barrie: Pre-Approved First, Drive Later",
      subLine:
        "From Simcoe County to a clear auto loan approval—apply online in minutes and discover flexible payment options built around your budget.",
    },
    howItWorks: {
      heading: "How Car Financing Works in Barrie",
      steps: [
        {
          title: "Apply from home",
          description:
            "Start your financing application online from Barrie in just a few minutes—no showroom visit needed.",
        },
        {
          title: "We match your profile",
          description:
            "Our system securely checks options across trusted lenders to find competitive rates and flexible terms.",
        },
        {
          title: "Review transparent numbers",
          description:
            "A financing specialist walks you through your approval and payment options clearly and honestly.",
        },
        {
          title: "Choose and drive",
          description:
            "Once approved, pick the vehicle that fits your needs and head down Hwy 400 knowing your financing is ready.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Online Auto Loans for Barrie & Simcoe County",
          content:
            "Whether you live in Allandale, Painswick, Holly, Ardagh, Downtown Barrie, or elsewhere in Simcoe County, getting pre-approved before driving down Hwy 400 saves you hours. Cardora makes it easy to apply online, compare clear financing options, and step forward only when you’re confident in the numbers.",
        },
        {
          heading: "Options for First-Time Buyers & Rebuilding Credit",
          content:
            "Our lender network supports a full range of credit situations—good credit, new credit, self-employed income, and past credit challenges—so Barrie drivers can finance reliably and comfortably.",
        },
      ],
    },
    faq: {
      heading: "Car Financing in Barrie: What to Know",
      items: [
        {
          q: "Can I get pre-approved for a car loan from Barrie?",
          a: "Yes. Complete the secure form on this page from home in Barrie and we’ll work to match you with our trusted lender network.",
        },
        {
          q: "Do I need to drive down before applying?",
          a: "No. Everything starts online so you know your financing options before making the trip.",
        },
        {
          q: "Do you work with bad credit or limited credit?",
          a: "Yes. We work with lenders across Canada who consider a wide variety of credit profiles and income situations.",
        },
        {
          q: "What payment schedules are available?",
          a: "Flexible weekly, bi-weekly, and monthly payment options are available depending on your approved lender and loan term.",
        },
        {
          q: "Is the online application safe?",
          a: "Yes. All details are submitted over an encrypted, secure connection strictly for your financing review.",
        },
        {
          q: "Is there any obligation when I apply?",
          a: "No. Submitting the form lets you see your options with no pressure and no obligation to buy.",
        },
      ],
    },
  },
  kingston: {
    cityKey: "kingston",
    city: "Kingston",
    province: "Ontario",
    slug: "/financing-kingston",
    title: "Car Financing in Kingston | Fast Online Pre-Approval | Cardora",
    description:
      "Apply for used car financing in Kingston, Ontario online. Cardora connects you with trusted Canadian lenders for flexible auto loans and clear terms.",
    ogTitle: "Car Financing in Kingston | Cardora",
    canonicalUrl: "https://cardora.ca/financing-kingston",
    hero: {
      h1: "Car Financing in Kingston, Made Easy Online",
      subLine:
        "Complete one secure online application from home in Kingston and let Cardora’s trusted lender network work to find your best possible approval.",
    },
    howItWorks: {
      heading: "How Car Financing Works in Kingston",
      steps: [
        {
          title: "Fill out the online form",
          description:
            "Take a few minutes to submit your secure financing application right from your phone or laptop in Kingston.",
        },
        {
          title: "Smart lender matching",
          description:
            "Our approval system securely connects your profile with trusted lenders to locate competitive auto loan options.",
        },
        {
          title: "Get clear answers",
          description:
            "A financing specialist reviews your options with you—clear payment terms, no confusing jargon, no pressure.",
        },
        {
          title: "Move forward with peace of mind",
          description:
            "Know your exact approval and budget before you pick your next vehicle and hit the road.",
        },
      ],
    },
    localSection: {
      blocks: [
        {
          heading: "Stress-Free Auto Financing for Kingston Drivers",
          content:
            "Whether you’re in Downtown Kingston, the West End, Sydenham, Portsmouth, or surrounding Frontenac County, shopping for a car loan shouldn’t feel overwhelming. Cardora’s online application lets Kingston drivers get pre-approved from home with transparent guidance every step of the way.",
        },
        {
          heading: "Flexible Approvals for All Credit Profiles",
          content:
            "From students and military families to commuters and drivers rebuilding credit, our wide network of trusted lenders helps you explore realistic monthly or bi-weekly payments tailored to your situation.",
        },
      ],
    },
    faq: {
      heading: "Car Financing in Kingston: Common Questions",
      items: [
        {
          q: "Can I apply for car financing from Kingston online?",
          a: "Yes. The application on this page is designed so Kingston drivers can apply securely from home in just a few minutes.",
        },
        {
          q: "Do you help drivers with no credit or rebuilding credit?",
          a: "Yes. Our lender network covers a wide range of credit profiles, including first-time buyers, newcomers, and credit rebuilding.",
        },
        {
          q: "Is applying online safe and confidential?",
          a: "Yes. Your details are transmitted securely over an encrypted connection and used strictly to explore your financing options.",
        },
        {
          q: "Are there any upfront fees to apply?",
          a: "No. Applying for pre-approval is free and comes with zero obligation.",
        },
        {
          q: "Can I tailor my payment schedule?",
          a: "Yes. Depending on lender approval, you can choose flexible terms and weekly, bi-weekly, or monthly payments.",
        },
        {
          q: "What happens after I submit the finance form?",
          a: "You’ll be taken to our confirmation page while our smart approval system matches your profile with trusted lenders, and a specialist will follow up shortly.",
        },
      ],
    },
  },
};

export function getFinanceLocationPage(
  cityKey: string
): FinanceLocationPageConfig | undefined {
  return financeLocationPages[cityKey.toLowerCase()];
}

export function getFinanceLocationByPathname(
  pathname: string | null | undefined
): FinanceLocationPageConfig | undefined {
  if (!pathname) return undefined;
  const normalized = pathname.replace(/\/+$/, "");
  return Object.values(financeLocationPages).find(
    (item) => item.slug === normalized
  );
}

export const HIDE_CHROME_COOKIE = "hide_chrome_thank_you";

export function isThankYouPath(
  pathname: string | null | undefined
): boolean {
  if (!pathname) return false;
  const normalized = pathname.replace(/\/+$/, "");
  return normalized === "/thank-you" || normalized === "/thank-you-finance";
}

/**
 * Returns true on /financing-{city} ad landing pages, and on /thank-you or
 * /thank-you-finance ONLY when redirected from a /financing-{city} page.
 */
export function isHeaderFooterHiddenPath(
  pathname: string | null | undefined,
  fromFinanceLocation = false
): boolean {
  if (!pathname) return false;
  const normalized = pathname.replace(/\/+$/, "");
  if (getFinanceLocationByPathname(normalized)) {
    return true;
  }
  if (isThankYouPath(normalized) && fromFinanceLocation) {
    return true;
  }
  return false;
}
