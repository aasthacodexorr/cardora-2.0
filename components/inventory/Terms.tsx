
"use client";

import { useAppConfig } from "@/app/providers";
import { fallbackValue, defaultAppConfig } from "@/lib/appConfig";
import { useState, useRef, useEffect } from "react";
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
    const appConfig = useAppConfig();
    const defaultD = defaultAppConfig.dealership;
    const [showEssentialModal, setShowEssentialModal] = useState(false);

    const safeD = {
        dealership_name: fallbackValue(
            appConfig.dealership.dealership_name,
            defaultD.dealership_name
        ),
        city_1: fallbackValue(
            appConfig.dealership.city_1,
            defaultD.city_1
        ),
    };

    const [showTermsTooltip, setShowTermsTooltip] = useState(false);
    const termsTooltipRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                termsTooltipRef.current &&
                !termsTooltipRef.current.contains(event.target as Node)
            ) {
                setShowTermsTooltip(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    return (
        <>
            <div className="w-full font-sans mt-5 sm:mt-6 lg:mt-8">

                {/* Main Container Card */}
                <div className="bg-white border border-gray-200 rounded-2xl p-3 sm:p-4 lg:p-5 text-gray-800">

                    {/* Essential Package */}
                    <div className="border-t border-gray-200 pt-3 sm:pt-4 mt-2">

                        {/* Heading */}
                        <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-5">
                            <ShieldCheck
                                size={66}
                                strokeWidth={1.8}
                                className="text-[#00A651] shrink-0 w-11 h-11 sm:w-14 sm:h-14 lg:w-[66px] lg:h-[66px]"
                            />

                            <div className="w-px h-8 sm:h-9 bg-gray-200 shrink-0" />

                            <div className="min-w-0">
                                <h3 className="text-[21px] sm:text-[25px] lg:text-[30px] font-extrabold tracking-tight text-[#10213A] leading-tight">
                                    <span className="text-[#00A651]">Essential</span> Package
                                </h3>

                                <p className="text-[12px] sm:text-[14px] lg:text-[16px] text-[#526071] mt-0.5 leading-snug">
                                    Added protection, confidence, and value.
                                </p>
                            </div>
                        </div>

                        {/* Package Features */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-2 gap-y-5 lg:gap-2">

                            <div className="flex flex-row lg:flex-col items-center lg:text-center gap-1">
                                <ShieldCheck
                                    size={45}
                                    strokeWidth={2}
                                    className="text-[#00A651] w-9 h-9 sm:w-10 sm:h-10 lg:w-[45px] lg:h-[45px]"
                                />
                                <p className="text-[11px] sm:text-[12px] lg:text-[14px] font-bold text-[#10213A] leading-[1.25]">
                                    Optimum
                                    <br />
                                    Safety
                                    <br />
                                    Certification
                                </p>
                            </div>

                            <div className="flex flex-row lg:flex-col items-center lg:text-center gap-1">
                                <Award
                                    size={45}
                                    strokeWidth={2}
                                    className="text-[#00A651] w-9 h-9 sm:w-10 sm:h-10 lg:w-[45px] lg:h-[45px]"
                                />
                                <p className="text-[11px] sm:text-[12px] lg:text-[14px] font-bold text-[#10213A] leading-[1.25]">
                                    5-Month /
                                    <br />
                                    10,000 km
                                    <br />
                                    Warranty
                                </p>
                            </div>

                            <div className="flex flex-row lg:flex-col items-center lg:text-center gap-1">
                                <CarFront
                                    size={45}
                                    strokeWidth={2}
                                    className="text-[#00A651] w-9 h-9 sm:w-10 sm:h-10 lg:w-[45px] lg:h-[45px]"
                                />
                                <p className="text-[11px] sm:text-[12px] lg:text-[14px] font-bold text-[#10213A] leading-[1.25]">
                                    24-Hour
                                    <br />
                                    Roadside
                                    <br />
                                    Assistance
                                </p>
                            </div>

                            <div className="flex flex-row lg:flex-col items-center lg:text-center gap-1">
                                <RefreshCw
                                    size={45}
                                    strokeWidth={2}
                                    className="text-[#00A651] w-9 h-9 sm:w-10 sm:h-10 lg:w-[45px] lg:h-[45px]"
                                />
                                <p className="text-[11px] sm:text-[12px] lg:text-[14px] font-bold text-[#10213A] leading-[1.25]">
                                    10-Day
                                    <br />
                                    Exchange
                                    <br />
                                    Program
                                </p>
                            </div>

                        </div>

                        {/* Learn More */}
                        <div className="mt-3 sm:mt-4 text-center">
                            <button
                                type="button"
                                onClick={() => setShowEssentialModal(true)}
                                className="flex shadow-sm w-full py-3 sm:py-4 justify-center rounded-lg text-[13px] sm:text-[14px] lg:text-[15px] cursor-pointer items-center gap-1 font-bold text-[#00A651] hover:text-[#008D40] transition-colors"
                            >
                                Learn More
                                <span className="text-base leading-none">→</span>
                            </button>
                        </div>

                    </div>

                    {/* View Terms Tooltip */}
                    <div
                        ref={termsTooltipRef}
                        className="mt-4 sm:mt-5 text-center flex items-center justify-center relative group"
                        onClick={(e) => {
                            if (e.target === e.currentTarget) {
                                setShowTermsTooltip(false);
                            }
                        }}
                    >
                        <button
                            type="button"
                            onClick={() => setShowTermsTooltip(!showTermsTooltip)}
                            className="inline-flex items-center gap-1 cursor-pointer py-1"
                        >
                            <span className="text-[12px] sm:text-[13px] lg:text-[14px] text-gray-500 font-medium underline underline-offset-2">
                                View terms
                            </span>

                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="w-3.5 h-3.5 text-gray-400"
                                viewBox="0 0 20 20"
                                fill="currentColor"
                            >
                                <path
                                    fillRule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                                    clipRule="evenodd"
                                />
                            </svg>
                        </button>

                        <div
                            className={`absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-[calc(100vw-40px)] sm:w-[420px] text-white text-[11px] sm:text-[12px] py-3 rounded-lg shadow-xl z-50 transition-all duration-200 bg-dark-gray ${
                                showTermsTooltip
                                    ? "opacity-100 visible"
                                    : "opacity-0 invisible"
                            } md:group-hover:opacity-100 md:group-hover:visible`}
                            style={{ backgroundColor: "#222222" }}
                        >
                            <div className="lg:text-center text-start px-3 sm:px-4 lg:px-0">
                                <p className="font-bold underline mb-1 text-center">
                                    Buy with confidence.
                                </p>

                                <p>
                                    Every {safeD.dealership_name} vehicle includes a 6-month powertrain warranty,
                                </p>
                                <p>
                                    10-day exchange policy, 150-point inspection,
                                </p>
                                <p>
                                    complimentary CARFAX® vehicle history report,
                                </p>
                                <p>
                                    inspection report, and roadside assistance.
                                    Certain conditions, limitations,
                                </p>
                                <p>
                                    and exclusions may apply. Please visit the dealership for complete details.
                                </p>
                            </div>

                            <div className="absolute top-full left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 -mt-1.5 bg-dark-gray" />
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="my-3 sm:my-4 border-t border-gray-200 w-full" />

                    {/* Google Reviews */}
                    <div className="flex items-center justify-center gap-2">
                        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z" />
                        </svg>

                        <div className="flex gap-0.5 text-amber-400">
                            {[...Array(5)].map((_, i) => (
                                <svg
                                    key={i}
                                    xmlns="http://www.w3.org/2000/svg"
                                    className="w-4 h-4"
                                    viewBox="0 0 20 20"
                                    fill="currentColor"
                                >
                                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                </svg>
                            ))}
                        </div>

                        <span className="text-[14px] sm:text-[15px] font-black tracking-tight text-gray-900 ml-0.5">
                            4.8
                        </span>
                    </div>

                </div>

                {/* Geolocation Tag */}
                <div className="mt-4 sm:mt-5 flex items-center justify-center gap-2 text-gray-700 font-medium text-[12px] sm:text-[14px] text-center">
                    <div className="w-7 h-7 sm:w-8 sm:h-8 shrink-0 rounded-full border border-emerald-500 bg-white flex items-center justify-center shadow-sm">
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-4 h-4 text-emerald-500"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                    </div>

                    <span className="min-w-0 break-words">
                        {vehicle?.location || `${safeD.dealership_name} ${safeD.city_1}`}
                    </span>
                </div>
            </div>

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
                            className="relative w-full max-w-[660px] max-h-[94vh] overflow-y-auto rounded-[14px] bg-white p-3 sm:p-4 shadow-2xl"
                        >

                            {/* Header */}
                            <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <img
                                        src="/cardora-logo.png"
                                        alt="Cardora Logo"
                                        className="w-[125px] h-11 sm:w-[150px] sm:h-14 lg:w-full lg:h-14 object-contain object-left"
                                    />
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setShowEssentialModal(false)}
                                    className="w-8 h-8 shrink-0 flex cursor-pointer items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700"
                                    aria-label="Close modal"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            {/* Title and Price */}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 sm:mb-5">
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
