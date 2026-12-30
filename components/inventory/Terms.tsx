
"use client";

import { useState } from "react";
import {
    ShieldCheck,
    Award,
    CarFront,
    RefreshCw,
    X,
    Check,
} from "lucide-react";
import { createPortal } from "react-dom";

const ESSENTIAL_INCLUDED_LEFT = [
    "Optimum Safety Certification",
    "150+ Point Vehicle Inspection",
    "Brake & Tire Service (as Required)",
    "Fresh Oil & Filter Change",
    "CARFAX Vehicle History Report",
    "Standard Cosmetic Reconditioning",
];

const ESSENTIAL_INCLUDED_RIGHT = [
    "6-Month / 10,000 km Warranty",
    "24-Hour Roadside Assistance",
    "4-Wheel Alignment Check",
    "All Fluids Topped Up",
    "Complete Interior & Exterior Detailing",
    "10-Day / 1,000 km Exchange",
];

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
                                Essential Package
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
                        className="fixed inset-0 z-[100000] flex items-center justify-center bg-black/65 px-3 sm:px-5 py-3 backdrop-blur-[2px]"
                        onClick={() => setShowEssentialModal(false)}
                    >
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="essential-package-title"
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-full max-w-[780px] max-h-[96vh] overflow-y-auto rounded-[18px] sm:rounded-[20px] bg-white p-4 sm:p-6 shadow-2xl"
                        >
                            {/* Close Button */}
                            <button
                                type="button"
                                onClick={() => setShowEssentialModal(false)}
                                className="absolute right-3.5 top-3.5 sm:right-5 sm:top-5 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F3F4F6] text-[#111827] transition-colors hover:bg-[#E5E7EB]"
                                aria-label="Close modal"
                            >
                                <X size={16} strokeWidth={2.2} />
                            </button>

                            {/* Title */}
                            <div className="pr-10">
                                <h2
                                    id="essential-package-title"
                                    className="text-[20px] sm:text-[26px] font-extrabold tracking-[-0.025em] leading-[1.1] text-[#0B1B2B]"
                                >
                                    Cardora Essential Package
                                </h2>
                                <div className="mt-2 h-[3px] w-10 rounded-full bg-[#00A651]" />
                            </div>

                            {/* Subheading */}
                            <h3 className="mt-4 text-[17px] sm:text-[19px] font-bold tracking-[-0.02em] text-[#0F172A]">
                                What&apos;s included?
                            </h3>

                            {/* Two-column Checklist */}
                            <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                                <ul className="divide-y divide-[#E5E7EB] border-b border-[#E5E7EB] sm:border-b-0">
                                    {ESSENTIAL_INCLUDED_LEFT.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-center gap-2.5 py-2 text-[13px] sm:text-[13.5px] font-medium text-[#111827]"
                                        >
                                            <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-[#00A651] text-white">
                                                <Check size={12} strokeWidth={3} />
                                            </span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>

                                <ul className="divide-y divide-[#E5E7EB]">
                                    {ESSENTIAL_INCLUDED_RIGHT.map((item) => (
                                        <li
                                            key={item}
                                            className="flex items-center gap-2.5 py-2 text-[13px] sm:text-[13.5px] font-medium text-[#111827]"
                                        >
                                            <span className="flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full bg-[#00A651] text-white">
                                                <Check size={12} strokeWidth={3} />
                                            </span>
                                            <span>{item}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            {/* Disclaimer */}
                            <p className="mt-3 text-center text-[10px] sm:text-[10.5px] leading-[1.4] italic text-[#6B7280] px-1">
                                *Standard cosmetic reconditioning is included. Additional cosmetic requests may be subject to extra charges.
                                Warranty, roadside assistance and exchange program are subject to applicable terms and conditions.
                            </p>

                            {/* Safety Standards Comparison */}
                            <div className="mt-3 rounded-[14px] bg-[#EEF9F2] p-3 sm:p-4">
                                <div className="flex flex-col lg:flex-row lg:items-center gap-3 lg:gap-5">
                                    {/* Left Badge + Heading */}
                                    <div className="flex items-center gap-2.5 shrink-0 lg:w-[205px]">
                                        <ShieldCheck
                                            className="h-9 w-9 shrink-0 text-[#00A651]"
                                            strokeWidth={1.9}
                                        />
                                        <h4 className="text-[15px] sm:text-[16px] font-extrabold leading-[1.15] tracking-[-0.015em] text-[#0F172A]">
                                            Safety Standards
                                            <br />
                                            That Go Further
                                        </h4>
                                    </div>

                                    {/* Right Comparison Table */}
                                    <div className="flex-1 overflow-x-auto">
                                        <table className="w-full min-w-[320px] border-separate border-spacing-0 overflow-hidden rounded-[10px] bg-white text-[12px] sm:text-[12.5px] shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                                            <thead>
                                                <tr className="bg-[#DCE1E5] text-[#0F172A]">
                                                    <th className="w-[74px] bg-[#EEF9F2] px-2.5 py-1.5 text-left font-bold" />
                                                    <th className="rounded-tl-[8px] border-r border-white/60 px-2.5 py-2 text-center text-[11px] sm:text-[12px] font-bold">
                                                        Ontario Safety Minimum
                                                    </th>
                                                    <th className="rounded-tr-[8px] px-2.5 py-2 text-center text-[11px] sm:text-[12px] font-bold">
                                                        Cardora Optimum Safety Standard
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                <tr className="border-t border-[#E5E7EB]">
                                                    <td className="bg-[#F9FAFB] px-3 py-2 font-bold text-[#0F172A] border-b border-[#E5E7EB]">
                                                        Tires
                                                    </td>
                                                    <td className="px-2.5 py-2 text-center text-[#111827] border-b border-r border-[#E5E7EB]">
                                                        2 mm minimum
                                                    </td>
                                                    <td className="px-2.5 py-2 text-center font-medium text-[#111827] border-b border-[#E5E7EB]">
                                                        4 mm minimum
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <td className="bg-[#F9FAFB] px-3 py-2 font-bold text-[#0F172A]">
                                                        Brakes
                                                    </td>
                                                    <td className="px-2.5 py-2 text-center text-[#111827] border-r border-[#E5E7EB]">
                                                        1.5 mm minimum
                                                    </td>
                                                    <td className="px-2.5 py-2 text-center font-medium text-[#111827]">
                                                        4 mm minimum
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>,
                    document.body
                )}
        </>
    );
};

export default Terms;