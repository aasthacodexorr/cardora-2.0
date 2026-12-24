/* =========================
   Vehicle Detail Page (VDP)
   Server component that fetches a single vehicle
   from Typesense by document ID
========================= */

import type { Metadata } from "next";

// Layout
import { Header, Footer } from "@/components/layout";

// Inventory components
import { FinanceCalculator, ImageGallery } from "@/components/inventory";

// Shared components
import { GetInTouch } from "@/components/common";

// Config, assets & services
import { getConstants } from "@/constants";
import { getVehicleById, getVehicleBySlug } from "@/lib/inventoryUrls";
import { stripHtml, parseImageUrls } from "@/utils/formatters";
import { getAppConfig, getSafeDealershipConfig } from "@/lib/appConfig";
import { generateMetadata as generateMetadataHelper } from "@/lib/metadataHelper";
import { headers } from "next/headers";

import doller from "@/assets/icons/doller-1.png";
import protectShield from "@/assets/icons/trade-shield.png";
import Image from "next/image";
import VehicleSpecificationsAccordion from "@/components/inventory/Faq";
import Terms from "@/components/inventory/Terms";
import AboutVehicle from "@/components/inventory/AboutVehicle";
import AskAnythingCard from "@/components/inventory/AskAnythingCard";
import { PriceAndCTA, VehicleHeader } from "@/components/inventory/VehicleInfo";
import VDPWishlistButton from "@/components/inventory/VDPWishlistButton";
import CoverageModal from "@/components/inventory/CoverageModal";
import TradeInLink from "@/components/inventory/TradeInLink";
import RecentlyViewedTracker from "@/components/inventory/RecentlyViewedTracker";
import { getEffectivePrice } from "@/utils/pricing";
import VehicleFeatures from "@/components/inventory/VehicleFeatures";
import VDPRecentlyViewed from "@/components/inventory/VDPRecentlyViewed";
import WarrantyStatus from "@/components/inventory/WarrantyStatus";
import VehicleReconditioning from "@/components/inventory/VehicleReconditioning";
import VehicleInspectionSection from "@/components/inventory/VehicleInspectionSection";
import StockNumber from "@/components/inventory/StockNumber";
import MetaVehicleViewContent from "@/components/MetaVehicleViewContent";
import {
    ENABLE_PHASE2_MOCK,
    mockWarrantyData,
} from "@/data/mockVehiclePhase2";
import FinancePromiseStrip from "@/components/inventory/FinancePromiseStrip";
import StickyVehicleSidebar from "@/components/inventory/StickyVehicleSidebar";
import VDPFinancingSection from "@/components/inventory/VDPFinancingSection";
import VehicleHighlights from "@/components/inventory/VehicleHighlights";

// Force dynamic rendering — vehicle data changes frequently
export const dynamic = "force-dynamic";

export async function generateMetadata({
    params,
}: {
    params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
    try {
        const { slug } = await params;
        const vehicleParam = slug?.[0] || "";
        const firstDash = vehicleParam.indexOf("-");

        if (firstDash === -1) {
            throw new Error("Invalid vehicle param");
        }

        const appConfig = await getAppConfig();
        const id = vehicleParam.substring(0, firstDash);
        const vehicle = await getVehicleById(id, appConfig);

        if (!vehicle) {
            throw new Error("Vehicle not found");
        }

        const titleTemplate = appConfig.site.vdp_page_title_template;
        const descriptionTemplate = appConfig.site.vdp_page_description_template;

        return generateMetadataHelper({
            title: titleTemplate,
            description: descriptionTemplate,
            additionalReplacements: {
                year: String(vehicle.year),
                make: vehicle.make,
                model: vehicle.model,
                trim: vehicle.trim || "",
                dynamic_price_placeholder: "$" + ((getEffectivePrice(vehicle.price, vehicle.special_price) ?? 0).toLocaleString()),
            },
        });
    } catch (error) {
        // Fallback to default VDP metadata from config
        const appConfig = await getAppConfig();
        return generateMetadataHelper({
            title: appConfig.site.vdp_page_title_template,
            description: appConfig.site.vdp_page_description_template,
        });
    }
}
const showSidebar = true;

/* Page Component */
export default async function VehicleDetailsPage({
    vehicleParam,
}: {
    vehicleParam: string;
}) {
    const firstDash = vehicleParam.indexOf("-");
    if (firstDash === -1) return null;

    const appConfig = await getAppConfig();
    const safeD = getSafeDealershipConfig(appConfig.dealership);
    const { SITE_CONFIG, DEFAULT_PLACEHOLDER_IMAGE } = getConstants(appConfig);

    const id = vehicleParam.substring(0, firstDash);

    // Use the shared utility to fetch vehicle by ID
    const vehicle = await getVehicleById(id, appConfig);
    if (!vehicle) return null;

    const description = vehicle?.vehicle_description?.replace(/_{10,}/g, "<hr />");

    const titleText = vehicle.title
        ? stripHtml(vehicle.title)
        : `${vehicle.year} ${vehicle.make} ${vehicle.model} ${vehicle.trim}`;

    const parsedImages = vehicle.image_urls
        ? parseImageUrls(vehicle.image_urls, SITE_CONFIG.urls.assetBaseUrl)
        : [];
    const images = parsedImages.length > 0
        ? parsedImages
        : [DEFAULT_PLACEHOLDER_IMAGE || `${SITE_CONFIG.urls.assetBaseUrl}/image/default-placeholder.jpg`];

    const isSold = vehicle.status?.toLowerCase() !== "instock";

    let host = "www.cardora.ca";
    try {
        const headersList = await headers();
        const headerHost = headersList.get("host");
        if (headerHost) {
            host = headerHost;
        }
    } catch (e) { }

    const protocol = host.includes("localhost") || host.includes("127.0.0.1") ? "http" : "https";
    const baseUrl = `${protocol}://${host}`;
    const vehicleUrl = `${baseUrl}/inventory/${vehicleParam}`;

    const carSchema = {
        "@context": "https://schema.org",
        "@type": appConfig.schema_org?.vdp_entity_type || "Car",
        "name": titleText,
        "image": images,
        "description": vehicle.vehicle_description ? stripHtml(vehicle.vehicle_description) : titleText,
        "brand": {
            "@type": "Brand",
            "name": vehicle.make,
        },
        "model": vehicle.model,
        "vehicleModelDate": vehicle.year,
        "color": vehicle.exterior_color || undefined,
        "mileageFromOdometer": vehicle.odometer ? {
            "@type": "QuantitativeValue",
            "value": Number(vehicle.odometer),
            "unitCode": "KMT",
        } : undefined,
        "offers": {
            "@type": "Offer",
            "price": getEffectivePrice(vehicle.price, vehicle.special_price) ?? "0",
            "priceCurrency": appConfig.schema_org?.currencies_accepted || "CAD",
            "availability": isSold ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
            "itemCondition": "https://schema.org/UsedCondition",
            "url": vehicleUrl,
            "seller": {
                "@type": appConfig.schema_org?.entity_type || "AutoDealer",
                "name": safeD.dealership_name,
                "telephone": safeD.sales_number_1 || safeD.toll_free_number_1 || "",
                "address": {
                    "@type": "PostalAddress",
                    "streetAddress": safeD.full_address_1,
                    "addressLocality": safeD.city_1,
                    "addressRegion": safeD.province_1,
                    "postalCode": safeD.postal_code_1,
                    "addressCountry": safeD.country_1,
                },
            },
        },
    };
    return (
        <main className="min-h-screen bg-background flex flex-col items-center font-sans">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(carSchema) }}
            />
            <RecentlyViewedTracker inventoryId={id} vehicle={vehicle} />

            <MetaVehicleViewContent vehicleId={id} stockNo={vehicle.stock_no} />
            {/* Header spanning 100% viewport, inside contents are usually centered natively */}
            <div className="w-full bg-hero-bg">
                {/* <Header /> */}
            </div>

            {/* CRITICAL FIX: 
        We added 'max-w-[1440px] xl:max-w-[1600px] w-full mx-auto' to control the core structure 
        so that on large monitors the entire layout centers like the design.
      */}
            <section className="w-full bg-background lg:mt-24">
                <div className="w-full pt-[2px] flex-1  mx-auto">
                    {/* SECTION ROW: Controls the boundaries of the sticky sidebar */}
                    <div className="flex flex-col gap-8 max-w-[1440px] xl:max-w-[1600px] mt-7 lg:mt-2 mx-auto lg:flex-row items-stretch px-4 md:px-8 lg:px-10 2xl:px-0 relative w-full min-w-0 box-border">                        {/* Left column: gallery + specs + description */}
                        <div className={`flex flex-col gap-8 items-start w-full ${showSidebar ? "lg:flex-1" : "mx-auto"}`}>
                            {/* Image gallery */}
                            <div className="w-full">
                                <div className="flex justify-end lg:hidden">
                                    <VDPWishlistButton vehicle={vehicle} className="!pb-2" />
                                </div>
                                <ImageGallery
                                    images={images}
                                    title={titleText}
                                    inventoryId={id}
                                    isSold={isSold}
                                    centered={!showSidebar}
                                />
                            </div>

                            <div className="text-[12px] font-light border-b border-gray-200">
                                <p>
                                    <strong className="font-medium">STOCK #</strong>:{" "}
                                    <StockNumber stockNumber={vehicle?.stock_no} className="font-semibold" />
                                </p>
                            </div>

                            <div className="-mt-4 mb-2">
                                <FinancePromiseStrip />
                            </div>

                            {/* vehicle header on mobile */}
                            <div className={`flex justify-center w-full lg:hidden -mt-4`}>
                                <div className="w-full space-y-5">
                                    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden">
                                        <VehicleHeader vehicle={vehicle} />
                                        <PriceAndCTA vehicle={vehicle} />
                                    </div>
                                    <AskAnythingCard vehicle={vehicle} vehicleUrl={vehicleUrl} />
                                    <Terms vehicle={vehicle} />
                                </div>
                            </div>

                            {/* Trade In Banner */}
                            <div className="w-full max-w-[925px] -mt-3 lg:-mt-0">
                                <div className="flex flex-col md:flex-row items-center justify-between border border-gray-200 rounded-2xl p-6 bg-white w-full gap-6 box-border font-sans">
                                    <div className="flex sm:flex-row md:gap- flex-1">
                                        <div className="flex-shrink-0">
                                            <Image src={doller} alt="Trade Icon" className="w-[65px] h-auto block" />
                                        </div>
                                        <div className="flex flex-col gap-1.5">
                                            <h4 className="m-0 text-xl md:text-2xl font-semibold text-gray-900">Trade and Upgrade</h4>
                                            <p className="m-0 text-[14px] text-black/70 md:leading-relaxed">Unlock the value of your old car. Get a quick quote today and upgrade to your dream car.</p>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-full md:w-auto text-center">
                                        <div>
                                            <TradeInLink vehicleId={vehicle.id} />
                                        </div>
                                    </div>
                                </div>
                            </div>


                             {/* Highlights */}
                            {/* <div className="w-full max-w-[925px]">
                                <VehicleHighlights />
                            </div> */}


                            {/* Specs grid & Extended Coverage */}
                            <div className="w-full max-w-[925px] px-2 lg:px-0">
                                <AboutVehicle vehicle={vehicle} />

                                <div className="w-full max-w-[925px] ">
                                    <VDPFinancingSection vehicle={vehicle} />
                                </div>

                                <div className="w-full border-t border-gray-200 mt-6">
                                    <div className="flex flex-col sm:flex-row items-center border border-gray-200 rounded-2xl px-6 py-4  mt-4 bg-white w-full mx-auto gap-5 box-border font-sans">
                                        <div className="flex items-center sm:text-left gap-3">
                                            <div className="flex-shrink-0">
                                                <Image src={protectShield} alt="Protection Shield" className="w-[50px] h-auto block" />
                                            </div>
                                            <div>
                                                <div className="m-0 text-[15px] text-gray-800 font-normal leading-relaxed">
                                                    Get mechanical protection plus 24/7 roadside assistance with {SITE_CONFIG?.dealership.name} Extended Coverage.
                                                    <a data-toggle="modal" data-target="#exampleModalCenter"
                                                        className="font-semibold text-black underline cursor-pointer hover:text-emerald-500 transition-colors duration-150">
                                                        <CoverageModal />
                                                    </a>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 150-Point Inspection & CARFAX Report */}
                                {/* <VehicleInspectionSection
                                    vehicle={vehicle}
                                    dealershipName={SITE_CONFIG?.dealership?.name || "Cardora"}
                                /> */}

                                {/* Vehicle Reconditioning */}
                                {/* <VehicleReconditioning vehicle={vehicle} /> */}

                                

                                {/* Manufacturer Warranty Status */}
                                <WarrantyStatus
                                    vehicle={
                                        ENABLE_PHASE2_MOCK
                                            ? {
                                                ...vehicle,
                                                show_manufacturer_warranty_details:
                                                    mockWarrantyData.show_manufacturer_warranty_details,
                                                in_service_date: mockWarrantyData.in_service_date,
                                                manufacturer_warranty_details:
                                                    mockWarrantyData.manufacturer_warranty_details,
                                            }
                                            : vehicle
                                    }
                                />

                                {/* Popular features in responsive */}
                                <div className="block lg:hidden w-full mt-6">
                                    <VehicleFeatures vehicle={vehicle} isMobileInline />
                                </div>

                                {/* Vehicle description */}
                                {vehicle.vehicle_description && (
                                    <div className="bg-card border-none rounded-xl p-0 mt-6 mb-0 lg:mt-[45px] lg:mb-0 flex-wrap">
                                        <h2 className="text-[22px] font-semibold text-black mb-[15px]">
                                            Vehicle Description
                                        </h2>
                                        <div
                                            className="prose prose-sm md:prose-base dark:prose-invert max-w-none text-foreground/80 leading-relaxed"
                                            dangerouslySetInnerHTML={{ __html: description }}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Accordion list */}
                            {(vehicle.standard || vehicle.technical_specification || vehicle.optional) && (
                                <div className="w-full flex justify-start lg:mt-4 mt-0 max-w-[860px]">
                                    <VehicleSpecificationsAccordion
                                        standardJson={vehicle.standard}
                                        techSpecsJson={vehicle.technical_specification}
                                        optionalJson={vehicle.optional}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Right column: sticky sidebar (desktop) */}
                        {showSidebar && (
                            <div className="hidden lg:block w-full lg:w-[450px] xl:w-[400px] 2xl:w-[520px] shrink-0 min-w-0">
                                <StickyVehicleSidebar>
                                    <div>
                                        <div className="border border-gray-200 rounded-t-xl bg-white overflow-hidden">
                                            <VehicleHeader vehicle={vehicle} />
                                        </div>
                                        <div className="border border-t-0 border-gray-200 rounded-b-xl bg-white overflow-hidden">
                                            <PriceAndCTA vehicle={vehicle} />
                                        </div>
                                    </div>
                                    <AskAnythingCard vehicle={vehicle} vehicleUrl={vehicleUrl} />
                                    <Terms vehicle={vehicle} />
                                </StickyVehicleSidebar>
                            </div>
                        )}
                    </div>



                    {/* Finance Calculator - Now spans full responsive width within the centralized container bounds */}
                    <div className="lg:mt-12 w-full">
                        {/* CarMax-Style Vehicle Features Showcase (Desktop) */}
                        <div className="hidden lg:block">
                            <VehicleFeatures vehicle={vehicle} />
                        </div>

                        {/* Recently Viewed Vehicles (excluding current open vehicle) */}
                        <VDPRecentlyViewed currentVehicleId={id} />

                        <FinanceCalculator
                            vehiclePrice={getEffectivePrice(vehicle.price, vehicle.special_price) ?? undefined}
                            inventoryId={id}
                            vehicle={vehicle}
                        />

                    </div>

                </div>
            </section>

            {/* Disclaimers & Info banner footer base */}
            <div className="w-full text-left text-xs md:text-[12px] px-3 md:px-10 bg-neutral-mediumDarkGray/10 pt-10 pb-16 md:pb-16 italic text-black">
                <div className="max-w-[1440px] xl:max-w-[1600px] mx-auto">
                    Every reasonable effort is made to ensure the accuracy of the information listed above. Vehicle pricing, incentives, options (including standard equipment), and technical specifications listed for the {vehicle.year} {vehicle.make} {vehicle.model} {vehicle.trim} may not match the exact vehicle displayed. {appConfig.site.inventory_pricing_verbage} Please confirm with a sales representative the accuracy of this information.
                </div>
            </div>

            {/* <div className="w-full bg-black mb-18 md:mb-0">
                <div className="max-w-[1440px] xl:max-w-[1600px] 2xl:max-w-full  mx-auto w-full">
                    <Footer />
                </div>
            </div> */}
        </main>
    );
}
