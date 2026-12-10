"use client";

import { FormEvent, useEffect, useId, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowUp, Headset, Send, X } from "lucide-react";
import { motion } from "framer-motion";
import { QRCodeSVG } from "qrcode.react";
import { useAppConfig } from "@/app/providers";
import { getConstants } from "@/constants";
import { MessageModal } from "@/components/inventory/VehicleInfo";
import { stripHtml } from "@/utils/formatters";
import type { Vehicle } from "@/types/vehicle";

export type AskChannel = "imessage" | "whatsapp" | "sms" | "email";

interface AskAnythingCardProps {
  vehicle: Vehicle | Record<string, unknown>;
  vehicleUrl?: string;
}

const CHANNELS: { id: AskChannel; label: string }[] = [
  { id: "imessage", label: "iMessage" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "sms", label: "SMS" },
  { id: "email", label: "Email" },
];

const QUICK_TOPICS: { id: string; label: string; prompt: string }[] = [
  {
    id: "test-drive",
    label: "Test drive",
    prompt: "I'd like to book a test drive.",
  },
  {
    id: "book-appointment",
    label: "Book appointment",
    prompt: "I'd like to book an appointment.",
  },
  {
    id: "explore-financing",
    label: "Explore financing",
    prompt: "What financing options do I have?",
  },
  {
    id: "trade-in-value",
    label: "Trade-in value",
    prompt: "What's my trade-in worth?",
  },
  {
    id: "talk-to-person",
    label: "Talk to a person",
    prompt: "I'd like to talk to a person.",
  },
];

const DEFAULT_TEXT_PLACEHOLDER =
  "I'm interested in learning more or test driving this vehicle, please text me.";
const DEFAULT_EMAIL_PLACEHOLDER =
  "I'm interested in learning more or test driving this vehicle, please email me.";

function formatPhoneInput(value: string) {
  const digits = value.replace(/\D/g, "");
  const hasPlusPrefix = value.trim().startsWith("+");

  if (!digits) return hasPlusPrefix ? "+" : "";
  if (hasPlusPrefix && !digits.startsWith("1")) return value;

  const hasNorthAmericanCountryCode =
    digits.startsWith("1") && (hasPlusPrefix || digits.length > 10);
  const nationalNumber = hasNorthAmericanCountryCode
    ? digits.slice(1)
    : digits;
  const visibleDigits = nationalNumber.slice(0, 10);
  const countryCode = hasNorthAmericanCountryCode
    ? `${hasPlusPrefix ? "+" : ""}1 `
    : "";
  const areaCode = visibleDigits.slice(0, 3);
  const exchange = visibleDigits.slice(3, 6);
  const lineNumber = visibleDigits.slice(6);

  let formattedNumber = "";
  if (visibleDigits.length > 0) {
    formattedNumber = `(${areaCode}`;
    if (visibleDigits.length >= 3) formattedNumber += ")";
    if (visibleDigits.length > 3) formattedNumber += ` ${exchange}`;
    if (visibleDigits.length > 6) formattedNumber += `-${lineNumber}`;
  }

  const overflow = nationalNumber.slice(10);
  return `${countryCode}${formattedNumber}${overflow ? ` ${overflow}` : ""}`;
}

export default function AskAnythingCard({
  vehicle,
  vehicleUrl,
}: AskAnythingCardProps) {
  const instanceId = useId();
  const appConfig = useAppConfig();
  const { SALES_PHONE_NUMBER, SALES_PHONE_NUMBER_2, PHONE_NUMBER } =
    getConstants(appConfig);

  const [channel, setChannel] = useState<AskChannel>("imessage");
  const [message, setMessage] = useState("");
  const [activeTopic, setActiveTopic] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [isRequestInfoOpen, setIsRequestInfoOpen] = useState(false);
  const [qrModalChannel, setQrModalChannel] = useState<
    "imessage" | "whatsapp" | null
  >(null);

  useEffect(() => {
    if (!qrModalChannel) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setQrModalChannel(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [qrModalChannel]);

  const placeholder =
    channel === "email" ? DEFAULT_EMAIL_PLACEHOLDER : DEFAULT_TEXT_PLACEHOLDER;

  // Resolve dealership messaging phone number consistently with GetInTouch
  const rawMessagingPhone =
    SALES_PHONE_NUMBER_2 || SALES_PHONE_NUMBER || PHONE_NUMBER || "";
  const rawDigits = rawMessagingPhone.replace(/\D/g, "");
  const whatsappRecipient =
    rawDigits.length === 10 ? `1${rawDigits}` : rawDigits;
  const smsRecipient =
    rawDigits.length === 10
      ? `+1${rawDigits}`
      : rawDigits.length === 11 && rawDigits.startsWith("1")
        ? `+${rawDigits}`
        : rawMessagingPhone.replace(/[^\d+]/g, "");

  // Build vehicle context lines appended to outgoing messages
  const vehicleContext = useMemo(() => {
    const titleFromParts = [
      vehicle?.year,
      vehicle?.make,
      vehicle?.model,
      vehicle?.trim,
    ]
      .filter(Boolean)
      .join(" ")
      .trim();

    const vehicleTitle =
      titleFromParts || (vehicle?.title ? stripHtml(String(vehicle.title)) : "");

    const stockNo = vehicle?.stock_no ? String(vehicle.stock_no).trim() : "";
    const vin = String(
      vehicle?.vin || vehicle?.vin_number || vehicle?.VIN || ""
    ).trim();

    const identifiers: string[] = [];
    if (stockNo && stockNo.toUpperCase() !== "N/A") {
      identifiers.push(`Stock #: ${stockNo}`);
    }
    if (vin && vin.toUpperCase() !== "N/A") {
      identifiers.push(`VIN: ${vin}`);
    }

    const resolvedUrl =
      vehicleUrl || (typeof window !== "undefined" ? window.location.href : "");

    const lines: string[] = [];
    if (vehicleTitle) lines.push(vehicleTitle);
    if (identifiers.length > 0) lines.push(`(${identifiers.join(" | ")})`);
    if (resolvedUrl) lines.push(resolvedUrl);

    return lines.join("\n");
  }, [vehicle, vehicleUrl]);

  const effectiveMessage = message.trim() || placeholder;
  const fullOutgoingBody = vehicleContext
    ? `${effectiveMessage}\n${vehicleContext}`
    : effectiveMessage;

  const imessageHref = smsRecipient
    ? `sms:${smsRecipient}?&body=${encodeURIComponent(fullOutgoingBody)}`
    : "#";
  const whatsappHref = whatsappRecipient
    ? `https://wa.me/${whatsappRecipient}?text=${encodeURIComponent(
        fullOutgoingBody
      )}`
    : "#";
  const smsMessage = `${fullOutgoingBody}\n\nMy phone number: ${phone.trim()}`;
  const smsHref = smsRecipient
    ? `sms:${smsRecipient}?&body=${encodeURIComponent(smsMessage)}`
    : "#";

  const phoneDigits = phone.replace(/\D/g, "");
  const isPhoneValid =
    /^\+?[\d\s().-]+$/.test(phone.trim()) &&
    (phone.trim().startsWith("+")
      ? phoneDigits.length >= 7 && phoneDigits.length <= 15
      : phoneDigits.length === 10 ||
        (phoneDigits.length === 11 && phoneDigits.startsWith("1")));
  const showPhoneError = Boolean(phone.trim()) && !isPhoneValid;
  const isFormSubmitEnabled =
    channel === "sms" ? isPhoneValid && Boolean(smsRecipient) : true;

  const handleTopicClick = (topic: (typeof QUICK_TOPICS)[number]) => {
    if (activeTopic === topic.id) {
      setActiveTopic(null);
      setMessage("");
      return;
    }
    setActiveTopic(topic.id);
    setMessage(topic.prompt);
  };

  const handleMessageChange = (value: string) => {
    setMessage(value);
    if (activeTopic !== null) {
      setActiveTopic(null);
    }
  };

  const handleChannelChange = (nextChannel: AskChannel) => {
    setChannel(nextChannel);
    if (nextChannel === "email") {
      setIsRequestInfoOpen(true);
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (channel === "email") {
      setIsRequestInfoOpen(true);
      return;
    }
    if (channel !== "sms") return;
    if (!isFormSubmitEnabled) return;

    window.location.href = smsHref;
  };

  const formattedDisplayPhone = useMemo(() => {
    const localDigits =
      rawDigits.length === 11 && rawDigits.startsWith("1")
        ? rawDigits.slice(1)
        : rawDigits;
    if (localDigits.length === 10) {
      return `(${localDigits.slice(0, 3)}) ${localDigits.slice(3, 6)}-${localDigits.slice(6)}`;
    }
    return rawMessagingPhone;
  }, [rawDigits, rawMessagingPhone]);

  const modalChannelLabel =
    qrModalChannel === "whatsapp" ? "WhatsApp" : "iMessage";
  const modalDeepLink =
    qrModalChannel === "whatsapp" ? whatsappHref : imessageHref;

  return (
    <>
      <section
        aria-label="Ask anything about this vehicle"
        className="relative w-full tracking-wide overflow-hidden rounded-2xl border border-gray-200/90 bg-[#f6f7f7] p-4 sm:p-5 shadow-sm font-sans"
      >
      {/* Emerald / mint radial glow along the bottom matching Cardora & Evercars aesthetic */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[58%]"
        style={{
          background:
            "radial-gradient(120% 95% at 20% 110%, rgba(0, 214, 126, 0.58) 0%, rgba(16, 185, 129, 0.34) 45%, rgba(246, 247, 247, 0) 82%), radial-gradient(95% 85% at 88% 108%, rgba(52, 232, 158, 0.48) 0%, rgba(246, 247, 247, 0) 78%)",
        }}
      />

      <div className="relative z-10 flex flex-col gap-3.5">
        {/* Header */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white shadow-sm">
            <Headset className="h-[18px] w-[18px]" strokeWidth={2} />
          </div>
          <h3 className="text-[19px] font-bold tracking-wide text-neutral-900 leading-none">
            Ask anything
          </h3>
        </div>

        {/* Contact method segmented control */}
        <div
          role="radiogroup"
          aria-label="Contact method"
          className="inline-flex w-fit max-w-full items-center gap-0.5 overflow-x-auto rounded-full border border-gray-200/70 bg-white/95 p-1 shadow-[0_1px_2px_rgba(0,0,0,0.04)] [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {CHANNELS.map((item) => {
            const isActive = channel === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={isActive}
                onClick={() => handleChannelChange(item.id)}
                className={`relative z-10 cursor-pointer whitespace-nowrap rounded-full px-3 py-2 text-[14px] transition-colors ${
                  isActive
                    ? "font-semibold text-neutral-900"
                    : "font-medium text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`ask-anything-channel-${instanceId}`}
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    className="absolute inset-0 -z-10 rounded-full bg-neutral-100"
                  />
                )}
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Form / Input Body */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            {/* SMS contact number */}
            {channel === "sms" && (
              <input
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                onBlur={() => setPhone(formatPhoneInput(phone))}
                placeholder="Phone"
                aria-label="Phone"
                aria-invalid={showPhoneError}
                aria-describedby={showPhoneError ? `phone-error-${instanceId}` : undefined}
                className={`h-11 w-full rounded-xl border bg-white px-4 text-[16px] sm:text-[14px] text-neutral-900 placeholder:text-neutral-400 shadow-xs outline-none transition-colors ${
                  showPhoneError
                    ? "border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500"
                    : "border-gray-200 focus:border-neutral-900 focus:ring-1 focus:ring-neutral-900"
                }`}
              />
            )}
            {channel === "sms" && showPhoneError && (
              <p
                id={`phone-error-${instanceId}`}
                className="text-[12px] leading-relaxed text-red-600"
                role="alert"
              >
                Please enter a valid phone number, with a country code (e.g. +44) if it is not a Canadian number.
              </p>
            )}

            {/* Textarea + Submit Action */}
            <div className="relative rounded-2xl border border-gray-200/90 bg-white p-3.5 pr-14 shadow-xs transition-colors focus-within:border-neutral-900">
              <textarea
                rows={3}
                value={message}
                onChange={(e) => handleMessageChange(e.target.value)}
                placeholder={placeholder}
                aria-label="Your question about this vehicle"
                className="w-full resize-none overflow-y-auto bg-transparent text-[16px] sm:text-[14px] leading-relaxed text-neutral-900 placeholder:text-neutral-400 outline-none"
              />

              {channel === "imessage" && (
                <a
                  href={imessageHref}
                  onClick={(e) => {
                    e.preventDefault();
                    if (!smsRecipient) return;
                    setQrModalChannel("imessage");
                  }}
                  aria-label="Send text via iMessage"
                  className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white shadow-sm transition-transform hover:scale-105 hover:bg-black"
                >
                  <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </a>
              )}

              {channel === "whatsapp" && (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => {
                    e.preventDefault();
                    if (!whatsappRecipient) return;
                    setQrModalChannel("whatsapp");
                  }}
                  aria-label="Send message via WhatsApp"
                  className="absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full bg-neutral-900 text-white shadow-sm transition-transform hover:scale-105 hover:bg-black"
                >
                  <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.2} />
                </a>
              )}

              {(channel === "sms" || channel === "email") && (
                <button
                  type="submit"
                  disabled={!isFormSubmitEnabled}
                  aria-label={
                    channel === "sms" ? "Send text request" : "Send email"
                  }
                  className={`absolute right-3 bottom-3 flex h-9 w-9 items-center justify-center rounded-full transition-all ${
                    isFormSubmitEnabled
                      ? "cursor-pointer bg-neutral-900 text-white shadow-sm hover:scale-105 hover:bg-black"
                      : "cursor-not-allowed bg-gray-200 text-gray-500"
                  }`}
                >
                  <Send className="h-[16px] w-[16px] -translate-x-[0.5px] translate-y-[0.5px]" strokeWidth={2} />
                </button>
              )}
            </div>
        </form>

        {/* Quick-action suggested topic pills */}
        <div
          role="group"
          aria-label="Suggested topics"
          className="flex items-center gap-2 overflow-x-auto overscroll-x-contain pr-4 pb-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{
              WebkitMaskImage:
                "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
              maskImage:
                "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
        }}
        >
          {QUICK_TOPICS.map((topic) => {
            const isSelected = activeTopic === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => handleTopicClick(topic)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-2 text-[14px] font-medium transition-all ${
                  isSelected
                    ? "bg-neutral-900 text-white shadow-xs"
                    : "bg-white/70 text-neutral-800 backdrop-blur-xs hover:bg-white/95"
                }`}
              >
                {topic.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>

      {typeof document !== "undefined" &&
        qrModalChannel &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={`scan-to-text-title-${instanceId}`}
            onClick={() => setQrModalChannel(null)}
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-[2px]"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative w-full sm:max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-white px-6 pb-6 pt-3 sm:pt-6 shadow-2xl font-sans"
            >
              {/* Mobile drag grabber */}
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-gray-200 sm:hidden" />

              {/* Modal Header */}
              <div className="flex items-center justify-between mb-5">
                <h2
                  id={`scan-to-text-title-${instanceId}`}
                  className="text-[22px] font-bold tracking-wide text-neutral-900"
                >
                  Scan to text
                </h2>
                <button
                  type="button"
                  onClick={() => setQrModalChannel(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-neutral-100 text-neutral-700 transition-colors hover:bg-neutral-200"
                >
                  <X className="h-4 w-4" strokeWidth={2.2} />
                </button>
              </div>

              {/* QR Card */}
              <div className="flex flex-col items-center rounded-2xl bg-[#f5f6f6] px-6 py-6 text-center">
                <div className="rounded-2xl bg-white p-3.5 shadow-xs">
                  <QRCodeSVG
                    value={modalDeepLink}
                    size={176}
                    level="L"
                    bgColor="#ffffff"
                    fgColor="#111111"
                    role="img"
                    aria-label={`Scan to message via ${modalChannelLabel}`}
                  />
                </div>

                <p className="mt-4 text-[14px] font-semibold text-neutral-900">
                  {modalChannelLabel}
                </p>
                {formattedDisplayPhone && (
                  <p className="mt-0.5 text-[13px] text-neutral-500">
                    {formattedDisplayPhone}
                  </p>
                )}
              </div>

              {/* Bottom fallback CTA for same-device open */}
              <a
                href={modalDeepLink}
                target={qrModalChannel === "whatsapp" ? "_blank" : undefined}
                rel={
                  qrModalChannel === "whatsapp"
                    ? "noopener noreferrer"
                    : undefined
                }
                className="mt-4 block w-full rounded-full bg-neutral-900 py-3 text-center text-[14px] font-semibold text-white transition-colors hover:bg-black"
              >
                Open it on this device
              </a>
            </div>
          </div>,
          document.body
        )}
      <MessageModal
        isOpen={isRequestInfoOpen}
        onClose={() => setIsRequestInfoOpen(false)}
        vehicle={vehicle}
      />
    </>
  );
}
