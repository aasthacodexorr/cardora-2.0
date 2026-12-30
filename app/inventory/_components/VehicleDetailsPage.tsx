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
    import Link from "next/link";
    import { ArrowLeftRight } from "lucide-react";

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
    import PickupOrDelivery from "@/components/inventory/PickupOrDelivery";
    import VDPNextSteps from "@/components/inventory/VDPNextSteps";
    import VDPCustomerReviews from "@/components/inventory/VDPCustomerReviews";
    import MetaVehicleViewContent from "@/components/MetaVehicleViewContent";
    import {
        ENABLE_PHASE2_MOCK,
        mockWarrantyData,
    } from "@/data/mockVehiclePhase2";
    import StickyVehicleSidebar from "@/components/inventory/StickyVehicleSidebar";
    import VDPFinancingSection from "@/components/inventory/VDPFinancingSection";
    import VehicleHighlights from "@/components/inventory/VehicleHighlights";
    import VehicleDescriptionButton from "@/components/inventory/VehicleDescriptionButton";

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
                <section className="w-full bg-white lg:mt-24">
                    <div className="w-full pt-[2px] flex-1 mx-auto">
                        {/* Breadcrumb (Evercars style) */}
                        <div className="max-w-[1440px] xl:max-w-[1600px] mx-auto px-4 md:px-8 lg:px-10 2xl:px-0 pt-5 lg:pt-2 pb-3 flex items-center justify-between gap-4">
                            <nav aria-label="Breadcrumb" className="text-[13px] text-[#6B7280] flex items-center gap-1.5 min-w-0 truncate">
                                <Link href="/inventory" className="hover:text-[#111111] transition-colors shrink-0">
                                    All vehicles
                                </Link>
                                {vehicle.make && (
                                    <>
                                        <span className="text-[#D1D5DB]">/</span>
                                        <span className="shrink-0">{vehicle.make}</span>
                                    </>
                                )}
                                {vehicle.model && (
                                    <>
                                        <span className="text-[#D1D5DB]">/</span>
                                        <span className="font-medium text-[#111111] truncate">{vehicle.model}</span>
                                    </>
                                )}
                            </nav>
                            <div className="lg:hidden shrink-0">
                                <VDPWishlistButton vehicle={vehicle} />
                            </div>
                        </div>

                        {/* SECTION ROW: Controls the boundaries of the sticky sidebar */}
                        <div className="flex flex-col gap-10 lg:gap-12 max-w-[1440px] xl:max-w-[1600px] mx-auto lg:flex-row items-stretch px-4 md:px-8 lg:px-10 2xl:px-0 relative w-full min-w-0 box-border">
                            {/* Left column: exact requested order */}
                            <div className={`flex flex-col gap-12 items-start w-full min-w-0 ${showSidebar ? "lg:flex-1" : "mx-auto"}`}>
                                {/* 1. Photos */}
                                <div className="w-full">
                                    <ImageGallery
                                        images={images}
                                        title={titleText}
                                        inventoryId={id}
                                        isSold={isSold}
                                        centered={!showSidebar}
                                    />
                                </div>

                                {/* Vehicle header on mobile */}
                                <div className="flex justify-center w-full lg:hidden -mt-6">
                                    <div className="w-full space-y-5">
                                        <div className="shadow-lg rounded-xl bg-white overflow-hidden">
                                            <VehicleHeader vehicle={vehicle} />
                                            <PriceAndCTA vehicle={vehicle} />
                                        </div>
                                        <AskAnythingCard vehicle={vehicle} vehicleUrl={vehicleUrl} />
                                    </div>
                                </div>

                                {/* 2. Vehicle specs (about the vehicle) */}
                                <div className="w-full">
                                    <AboutVehicle
                                        vehicle={vehicle}
                                        hasExtraSpecs={Boolean(
                                            vehicle.standard ||
                                            vehicle.technical_specification ||
                                            vehicle.optional
                                        )}
                                    />
                                </div>

                                {/* 3. Highlights */}
                                {/* <div className="w-full">
                                    <VehicleHighlights
                                        dealershipName={SITE_CONFIG?.dealership?.name || "Cardora"}
                                        odometer={vehicle.odometer}
                                    />
                                </div> */}

                                {/* 4. Popular features */}
                                <div className="w-full lg:mb-8">
                                    <VehicleFeatures vehicle={vehicle} />
                                </div>

                                {/* 5. Pickup or delivery */}
                                <div className="w-full -mt-12">
                                    <PickupOrDelivery
                                        city={safeD.city_1}
                                        province={safeD.province_1}
                                        dealershipName={SITE_CONFIG?.dealership?.name || "Cardora"}
                                    />
                                </div>

                                {/* 6. Inspection */}
                                {/* <div className="w-full">
                                    <VehicleInspectionSection
                                        vehicle={vehicle}
                                        dealershipName={SITE_CONFIG?.dealership?.name || "Cardora"}
                                    />
                                </div> */}

                                {/* Essential Package (4 blocks after Inspection) */}
                                <div className="w-full">
                                    <Terms vehicle={vehicle} />
                                </div>

                                {/* 7. Reconditioning */}
                                {/* <div className="w-full">
                                    <VehicleReconditioning vehicle={vehicle} />
                                </div> */}

                                {/* Vehicle Description button & right-side drawer */}
                                <VehicleDescriptionButton
                                    description={description}
                                    vehicle={vehicle}
                                />

                                {/* 8. Cardora Transparent pricing (Bi weekly / cash) */}
                                <div className="w-full">
                                    <VDPFinancingSection vehicle={vehicle} />
                                </div>

                                {/* 9. Trade in your car (Evercars mint-glow banner, centered on mobile) */}
                                <div className="w-full -mt-20 lg:-mt-10">
                                    <div
                                        className="flex flex-col items-center text-center sm:flex-row sm:items-center sm:text-left justify-between gap-4 sm:gap-5 rounded-[20px] p-6 sm:p-6 w-full box-border font-sans"
                                        style={{
                                            background:
                                                "radial-gradient(ellipse 65% 130% at 92% 110%, rgba(16, 185, 129, 0.28) 0%, rgba(110, 231, 183, 0.14) 42%, #F5F5F6 75%)",
                                        }}
                                    >
                                        <div className="flex flex-col items-center sm:flex-row sm:items-center gap-3 sm:gap-4 min-w-0">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[#111111] text-white">
                                                <ArrowLeftRight className="h-5 w-5" strokeWidth={2} />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="m-0 text-[16px] font-semibold text-[#111111] leading-snug">
                                                    Trade in your car
                                                </h4>
                                                <p className="m-0 mt-1 text-[13.5px] sm:text-[14px] text-[#4B5563] leading-snug max-w-[260px] sm:max-w-none">
                                                    Unlock the value of your old car. Get a quick quote today and upgrade to your dream car.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="shrink-0 w-auto">
                                            <TradeInLink vehicleId={vehicle.id} variant="pill" />
                                        </div>
                                    </div>
                                </div>

                                {/* 10. Next steps */}
                                <div className="w-full">
                                    <VDPNextSteps />
                                </div>

                                {/* Supporting Cardora Info (Warranty, Coverage, Description, Specs Accordion) */}
                                <div className="w-full space-y-6">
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
                                </div>
                            </div>

                            {/* Right column: sticky sidebar (desktop) */}
                            {showSidebar && (
                                <div className="hidden lg:block w-full lg:w-[450px] xl:w-[400px] 2xl:w-[520px] shrink-0 min-w-0">
                                    <StickyVehicleSidebar>
                                        <div className="shadow-lg rounded-2xl bg-white overflow-hidden">
                                            <VehicleHeader vehicle={vehicle} />
                                            <PriceAndCTA vehicle={vehicle} />
                                        </div>
                                        <AskAnythingCard vehicle={vehicle} vehicleUrl={vehicleUrl} />
                                    </StickyVehicleSidebar>
                                </div>
                            )}
                        </div>

                        {/* 11. Hundreds of happy customers */}
                        <div className="lg:mt-16 w-full">
                            <VDPCustomerReviews />
                        </div>

                        {/* 12. Recently viewed */}
                        <div className="mt-12 w-full">
                            <VDPRecentlyViewed currentVehicleId={id} />
                        </div>

                        {/* Finance Calculator */}
                        {/* <div className="mt-8 w-full">
                            <FinanceCalculator
                                vehiclePrice={getEffectivePrice(vehicle.price, vehicle.special_price) ?? undefined}
                                inventoryId={id}
                                vehicle={vehicle}
                            />
                        </div> */}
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
