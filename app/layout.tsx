import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import { ScriptLoader } from "@/components/ScriptLoader";
import { getAppConfig, getSafeDealershipConfig, getSafeSchemaOrgConfig } from "@/lib/appConfig";
import { generateMetadata as generateMetadataHelper } from "@/lib/metadataHelper";
import { CSS_VARIABLES } from "@/lib/colors";
import { headers } from "next/headers";
import { Footer, Header } from "@/components/layout";
import { MainContent } from "@/components/layout/MainContent";
import { GoogleAnalytics } from "@next/third-parties/google";

export async function generateMetadata(): Promise<Metadata> {
  const appConfig = await getAppConfig();
  const metadata = await generateMetadataHelper({
    title: appConfig.site.home_page_title,
    description: appConfig.site.home_page_description,
    canonicalPath: "",
  });

  return metadata;
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const appConfig = await getAppConfig();
  const safeD = getSafeDealershipConfig(appConfig.dealership);
  const safeSO = getSafeSchemaOrgConfig(appConfig.schema_org);

  let host = "www.cardora.ca";
  try {
    const headersList = await headers();
    const headerHost = headersList.get("host");
    if (headerHost) {
      host = headerHost;
    }
  } catch (e) {
    // Fallback for static generation
  }

  const protocol = host.includes("localhost") || host.includes("127.0.0.1") ? "http" : "https";
  const baseUrl = `${protocol}://${host}`;

  const schemaOrgData = {
    "@context": "https://schema.org",
    "@type": safeSO.entity_type || "AutoDealer",
    "name": safeD.dealership_name,
    "image": safeD.dealership_logo || safeD.default_placeholder_image,
    "telephone": safeD.sales_number_1 || safeD.toll_free_number_1 || "",
    "email": safeD.email_1 || "",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": safeD.full_address_1,
      "addressLocality": safeD.city_1,
      "addressRegion": safeD.province_1,
      "postalCode": safeD.postal_code_1,
      "addressCountry": safeD.country_1,
    },
    "url": baseUrl,
    "priceRange": safeSO.price_range || "$$",
    "openingHours": safeSO.opening_hours || "Mo-Su 09:00-18:00",
  };

  return (
    <html
      lang="en"
      className="h-full antialiased"
      style={CSS_VARIABLES as React.CSSProperties}
    >
      <head>
        <meta
          name="google-site-verification"
          content="rf-0li2a6v8SphmNA4iVPMqPbMQSAUS5LTgdQF2y3dU"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KWBXWHG5"
        />
        {/* Synchronously check returning visitor before paint to prevent flash of initial text */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var v=localStorage.getItem("cardora_recently_viewed");if(v){var p=JSON.parse(v);if(Array.isArray(p)&&p.length>0&&p.some(function(item){return Boolean(item&&((item.vehicle&&(item.vehicle.inventory_id||item.vehicle.id))||item.inventory_id||item.inventoryId||item.id));})){document.documentElement.classList.add("is-returning-visitor");}}}catch(e){}})();`,
          }}
        />
        {/* Load form validation script before any interactive content */}
        <ScriptLoader />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaOrgData) }}
        />
        {/* Meta Pixel Code */}
        <script
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '832054423027972');
fbq('track', 'PageView');`,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: 'none' }}
            src="https://www.facebook.com/tr?id=832054423027972&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {/* End Meta Pixel Code */}
      </head>
      <body className="min-h-full flex flex-col">
        <Providers config={appConfig}>
          <Header />
          <MainContent>{children}</MainContent>
          <Footer />
        </Providers>

        <GoogleAnalytics gaId="G-VCP4JG16RP" />
      </body>
    </html>
  );
}