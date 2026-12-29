
"use client";

import { useState } from "react";
import {
    ShieldCheck,
    Award,
    CarFront,
    RefreshCw,
    X,
    Truck,
    ClipboardCheck,
    Disc3,
    MoveHorizontal,
    Droplet,
    FlaskConical,
    Sparkles,
    FileText,
} from "lucide-react";
import { createPortal } from "react-dom";

const Terms = ({ vehicle }: any) => {
    const [showEssentialModal, setShowEssentialModal] = useState(false);

    const essentialBlocks = [
        {
            id: "safety-certification",
            title: "Optimum Safety Certification",
            description: "Complete inspection for your peace of mind",
            icon: <ShieldCheck className="h-8 w-8 text-white" strokeWidth={2} />,
        },
        {
            id: "warranty",
            title: "6-Month / 10,000 km Warranty",
            description: "Coverage when you need it most",
            icon: <Award className="h-8 w-8 text-white" strokeWidth={2} />,
        },
        {
            id: "roadside",
            title: "24-Hour Roadside Assistance",
            description: "Help anytime, anywhere",
            icon: <CarFront className="h-8 w-8 text-white" strokeWidth={2} />,
        },
        {
            id: "exchange",
            title: "10-Day Exchange Program",
            description: "Drive with confidence",
            icon: <RefreshCw className="h-8 w-8 text-white" strokeWidth={2} />,
        },
    ];

    return (
        <>
            <section
                aria-labelledby="essential-package-heading"
                className="w-full font-sans"
            >
                <div className="flex flex-col gap-6">
                    {/* Heading row */}
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="min-w-0">
                            <h2
                                id="essential-package-heading"
                                className="text-[20px] font-semibold tracking-[-0.015em] text-[#111111] leading-tight"
                            >
                                <span className="text-[#00A651]">Essential</span> Package
                            </h2>
                            <p className="mt-1 text-[14px] font-normal text-[#6B7280] leading-snug">
                                Added protection, confidence, and value.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setShowEssentialModal(true)}
                            className="inline-flex h-12 w-fit shrink-0 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[#F3F4F6] px-4 text-[14px] font-medium text-[#111111] transition-colors hover:bg-[#E5E7EB]"
                        >
                            <span>Learn More</span>
                            <span className="relative -top-[1px] inline-block text-[16px] leading-none">
                                →
                            </span>
                        </button>
                    </div>

                    {/* 4 Evercars-style blocks */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
                        {essentialBlocks.map((item) => (
                            <div
                                key={item.id}
                                className="flex flex-col gap-6 rounded-[18px] bg-[#F5F5F6] p-4 sm:p-5 min-w-0"
                            >
                                <div className="flex h-12 w-12 items-center justify-center rounded-[10px] text-white bg-[#111111] shrink-0">
                                    {item.icon}
                                </div>
                                <div className="min-w-0">
                                    <h3 className="text-[14px] sm:text-[15px] font-semibold text-[#111111] leading-snug">
                                        {item.title}
                                    </h3>
                                    <p className="mt-0.5 text-[13px] font-normal text-[#6B7280] leading-snug">
                                        {item.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Essential Package Modal */}
            {showEssentialModal &&
                createPortal(
                    <div
                        className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/70 px-2 sm:px-4 py-3 sm:py-6"
                        onClick={() => setShowEssentialModal(false)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="essential-package-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-[660px] max-h-[94vh] overflow-y-auto rounded-[14px] bg-white p-3  shadow-2xl"
                        >
                            {/* Title and Price */}
                            <div className="flex flex-col sm:flex-row sm:justify-between gap-3 mb-4 sm:mb-5">
                                <div className="min-w-0">
                                    <h2
                                        id="essential-package-title"
                                        className="text-[19px] sm:text-[23px] lg:text-[26px] font-extrabold tracking-tight leading-tight text-[#10213A]"
                                    >
                                        Cardora <span className="text-[#00A651]">Essential Package</span>
                                    </h2>

                                    <p className="text-[10px] sm:text-[11px] text-[#526071] mt-1 leading-relaxed">
                                        More than just a safety certification. A professionally prepared vehicle,
                                        <br className="hidden sm:block" />
                                        with added protection, reliability, and peace of mind from day one.
                                    </p>
                                </div>

                                <div className="shrink-0 self-start sm:self-center flex items-center justify-center gap-3 bg-[#E3F7ED] rounded-xl px-4 py-2">
                                    <div className="text-[13px] font-extrabold text-[#10213A]">
                                        FROM
                                        <div className="h-[2px] w-full bg-[#00A651] mt-1" />
                                    </div>

                                    <div className="w-px h-9 bg-gray-300" />

                                    <span className="text-[25px] sm:text-[29px] font-black tracking-tight text-[#10213A]">
                                        $1,799
                                    </span>
                                </div>

                                {/* Header */}
                                <div className="flex items-start justify-start gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowEssentialModal(false)}
                                        className="w-8 h-8 shrink-0 flex cursor-pointer items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700"
                                        aria-label="Close modal"
                                    >
                                        <X size={19} />
                                    </button>
                                </div>
                            </div>

                            {/* Package Features */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-4">

                                {/* Row 1 */}
                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <ShieldCheck size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            Optimum Safety Certification
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Enhanced safety standards for peace of mind. Beyond Ontario's minimum.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <Award size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            6-Month / 10,000 km Warranty
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Coverage and reliability with confidence and protection.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <Truck size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            24-Hour Roadside Assistance
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Help when you need it, anytime, anywhere.
                                        </p>
                                    </div>
                                </div>

                                {/* Row 2 */}
                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <ClipboardCheck size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            150+ Point Vehicle Inspection
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            A detailed multi-point inspection for quality and reliability.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <Disc3 size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            Brake & Tire Service, as Required
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Brakes, rotors, and tires replaced if worn beyond our standards.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <MoveHorizontal size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            4-Wheel Alignment Check
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Alignment inspection for a smoother, safer drive.
                                        </p>
                                    </div>
                                </div>

                                {/* Row 3 */}
                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <Droplet size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            Fresh Oil & Filter Change
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            A new oil and filter for a clean, healthy engine.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <FlaskConical size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            All Fluids Topped Up
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Key fluids checked and topped up for optimal performance.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 border-b border-gray-200 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <Sparkles size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            Complete Interior & Exterior Detailing
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            A clean, refreshed vehicle inside and out.
                                        </p>
                                    </div>
                                </div>

                                {/* Row 4 */}
                                <div className="flex items-start gap-2 py-2.5 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <FileText size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            CARFAX Vehicle History Report
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Know your vehicle's history with a full CARFAX report.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <Sparkles size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            Standard Cosmetic Reconditioning*
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Minor cosmetic touch-ups to enhance the vehicle's condition.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-start gap-2 py-2.5 min-w-0">
                                    <div className="w-[42px] h-[35px] shrink-0 rounded-lg bg-[#E7F8EE] flex items-center justify-center">
                                        <RefreshCw size={24} className="text-[#00A651]" />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-[10px] font-extrabold text-[#10213A] leading-tight">
                                            10-Day / 1,000 km Worry-Free Exchange Program*
                                        </h4>
                                        <p className="text-[10px] text-gray-600 leading-[1.3] mt-0.5">
                                            Love it or exchange it within 10 days (up to 1,000 km).
                                        </p>
                                    </div>
                                </div>

                            </div>

                            {/* Safety Standards */}
                            <div className="mt-3 rounded-xl bg-[#EFF8F3] p-2 sm:p-3">
                                <div className="grid grid-cols-2 lg:grid-cols-[1fr_1.2fr_1.2fr] items-center gap-2">

                                    <div className="col-span-2 lg:col-span-1 border-b lg:border-b-0 lg:border-r border-gray-300 pb-2 lg:pb-0 lg:pr-2">
                                        <h3 className="text-[12px] sm:text-[13px] lg:text-[14px] font-black leading-[1.2] text-[#10213A] text-center lg:text-left">
                                            SAFETY STANDARDS THAT GO FURTHER.
                                        </h3>
                                    </div>

                                    <div className="min-w-0">
                                        <div className="min-h-7 flex items-center justify-center rounded-t-md bg-[#8C9AA5] text-white text-[9px] sm:text-[10px] font-bold text-center px-1 py-1">
                                            Ontario Safety Minimum
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 bg-white px-1.5 sm:px-2 py-2 border-b border-gray-200">
                                            <span className="text-[9px] font-bold text-[#10213A]">Tires</span>
                                            <span className="text-[8px] sm:text-[9px] text-[#10213A] whitespace-nowrap">2 mm minimum</span>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 bg-white px-1.5 sm:px-2 py-2">
                                            <span className="text-[9px] font-bold text-[#10213A]">Brakes</span>
                                            <span className="text-[8px] sm:text-[9px] text-[#10213A] whitespace-nowrap">1.5 mm minimum</span>
                                        </div>
                                    </div>

                                    <div className="min-w-0">
                                        <div className="min-h-7 flex items-center justify-center rounded-t-md bg-[#00A651] text-white text-[9px] sm:text-[10px] font-bold text-center px-1 py-1">
                                            Cardora Optimum Safety Standard
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 bg-[#DDF8D4] px-1.5 sm:px-2 py-2 border-b border-white">
                                            <span className="text-[9px] font-bold text-[#10213A]">Tires</span>
                                            <span className="text-[8px] sm:text-[10px] font-extrabold text-[#008D40] whitespace-nowrap">4 mm minimum</span>
                                        </div>

                                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 bg-[#DDF8D4] px-1.5 sm:px-2 py-2">
                                            <span className="text-[9px] font-bold text-[#10213A]">Brakes</span>
                                            <span className="text-[8px] sm:text-[10px] font-extrabold text-[#008D40] whitespace-nowrap">4 mm minimum</span>
                                        </div>
                                    </div>

                                </div>
                            </div>

                            {/* Disclaimer */}
                            <p className="mt-2 text-center text-[9px] sm:text-[10px] leading-[1.4] italic text-gray-500 px-1 sm:px-2">
                                *Standard cosmetic reconditioning is included. Additional cosmetic requests may be subject to extra charges.
                                Warranty, roadside assistance and exchange program are subject to applicable terms and conditions.
                            </p>

                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
};

export default Terms;