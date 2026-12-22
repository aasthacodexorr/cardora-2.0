"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion, Variants } from "framer-motion";
import ratesIcon from "@/assets/icons/rates-icon.png";
import onlineIcon from "@/assets/icons/online-icon.png";
import yearIcon from "@/assets/icons/year-icon.png";
import vdpCar from "@/assets/icons/vdp-car.png";

import { useAppConfig } from "@/app/providers";
import { setQueryParams } from "@/utils/queryParams";
import { useRouter } from "next/navigation";

interface VehicleFinanceData {
  inventory_id?: string | number;
  price?: number | string;
  special_price?: number | string;
  downpayment?: number | string;
  interest_rate?: number | string;
  term?: number | string;
  payment_frequency?: string;
}

interface FinanceCalculatorProps {
  vehiclePrice?: number;
  inventoryId?: string;
  vehicle: VehicleFinanceData;
}

// Simple internal component to animate price counting numbers smoothly
const AnimatedCounter = ({ value }: { value: number }) => {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const [mounted, setMounted] = useState(false);

  // Initialize on client only to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;

    const start = displayValue;
    const end = value;
    if (start === end) return;

    const duration = 400; // ms
    const startTime = performance.now();

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Ease out quad formula
      const easeProgress = progress * (2 - progress);

      const current = start + (end - start) * easeProgress;
      setDisplayValue(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setDisplayValue(end);
      }
    };

    requestAnimationFrame(animate);
  }, [value, mounted, displayValue]);

  // Always render the same value on both server and client initially
  return <span>{displayValue.toFixed(2)}</span>;
};

const FinanceCalculator = ({ vehiclePrice, inventoryId = "2851", vehicle }: FinanceCalculatorProps) => {
  const appConfig = useAppConfig();
  const router = useRouter();
  const [financeHref, setFinanceHref] = useState(`/finance?inventory_id=${inventoryId}`);

  useEffect(() => {
    setFinanceHref(setQueryParams(`/finance?inventory_id=${inventoryId}`));
  }, [inventoryId]);

  // State management
  const getVehicleNumber = (value?: number | string): number => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const getVehiclePrice = () => {
    const specialPrice = getVehicleNumber(vehicle?.special_price);
    const regularPrice = getVehicleNumber(vehicle?.price);

    return specialPrice > 0
      ? specialPrice
      : regularPrice > 0
        ? regularPrice
        : vehiclePrice != null && vehiclePrice > 0
          ? vehiclePrice
          : appConfig.payment_calculator.vehicle_price;
  };

  const [purchasePrice, setPurchasePrice] = useState<number>(getVehiclePrice());

  const [depositAmount, setDepositAmount] = useState<number>(
    getVehicleNumber(vehicle?.downpayment)
  );

  const [loanTerm, setLoanTerm] = useState<number>(
    getVehicleNumber(vehicle?.term) > 0
      ? getVehicleNumber(vehicle.term) / 12
      : appConfig.payment_calculator.duration > 0
        ? appConfig.payment_calculator.duration / 12
        : 7
  );

  const [interestRate, setInterestRate] = useState<number>(
    getVehicleNumber(vehicle?.interest_rate) > 0
      ? getVehicleNumber(vehicle.interest_rate)
      : appConfig.payment_calculator.interest_rate > 0
        ? appConfig.payment_calculator.interest_rate
        : 8.99
  );

  const [interestRateInput, setInterestRateInput] = useState<string | number>(
    getVehicleNumber(vehicle?.interest_rate) > 0
      ? getVehicleNumber(vehicle.interest_rate)
      : interestRate
  );

  // Update calculator values when a different vehicle is passed in.
  useEffect(() => {
    const nextPrice = getVehiclePrice();
    const nextDeposit = getVehicleNumber(vehicle?.downpayment);
    const nextTerm = getVehicleNumber(vehicle?.term);
    const nextRate = getVehicleNumber(vehicle?.interest_rate);

    setPurchasePrice(nextPrice);
    setDepositAmount(nextDeposit);

    setLoanTerm(
      nextTerm > 0
        ? nextTerm / 12
        : appConfig.payment_calculator.duration > 0
          ? appConfig.payment_calculator.duration / 12
          : 7
    );

    const resolvedRate =
      nextRate > 0
        ? nextRate
        : appConfig.payment_calculator.interest_rate > 0
          ? appConfig.payment_calculator.interest_rate
          : 8.99;

    setInterestRate(resolvedRate);
    setInterestRateInput(resolvedRate);
  }, [
    vehicle,
    vehiclePrice,
    appConfig.payment_calculator.duration,
    appConfig.payment_calculator.interest_rate,
  ]);

  const min = 6;
  const max = 15;
  // Keep the text input in sync when the rate changes from the slider
  useEffect(() => {
    setInterestRateInput(interestRate);
  }, [interestRate]);

  // Calculation logic
 
  // Calculation logic
  const loanAmount = Math.max(0, purchasePrice - depositAmount);

  // Bi-weekly payment calculation (26 payments per year)
  const biWeeklyRate = interestRate / 100 / 26;
  const numberOfBiWeeklyPayments = loanTerm * 26;

  let biWeeklyPayment = 0;

  if (loanAmount > 0 && numberOfBiWeeklyPayments > 0) {
    if (biWeeklyRate > 0) {
      biWeeklyPayment =
        (loanAmount * biWeeklyRate) /
        (1 - Math.pow(1 + biWeeklyRate, -numberOfBiWeeklyPayments));
    } else {
      biWeeklyPayment = loanAmount / numberOfBiWeeklyPayments;
    }
  }


  const handleTermClick = (years: number) => {
    setLoanTerm(years);
  };

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInterestRate(parseFloat(e.target.value));
  };

  const handlePurchasePriceChange = (value: string) => {
    const num = parseFloat(value) || 0;
    setPurchasePrice(num);
  };

  const handleDepositAmountChange = (value: string) => {
    const num = parseFloat(value) || 0;
    setDepositAmount(num);
  };

  const handleInterestRateInputChange = (value: string) => {
    if (value === "") {
      setInterestRateInput("");
      return;
    }

    if (!/^\d{0,2}(\.\d{0,2})?$/.test(value)) {
      return;
    }

    const parsed = parseFloat(value);

    if (["1", "10", "11", "12", "13", "14", "15", "15."].includes(value)) {
      setInterestRateInput(value);

      if (!isNaN(parsed) && parsed >= 10) {
        setInterestRate(parsed);
      }

      return;
    }

    if (!isNaN(parsed)) {
      if (parsed < 6 || parsed > 15) {
        return;
      }

      setInterestRate(parsed);
    }

    setInterestRateInput(value);
  };

  const handleInterestRateBlur = () => {
    let parsed = parseFloat(String(interestRateInput));

    if (isNaN(parsed)) {
      parsed = interestRate;
    }

    parsed = Math.min(15, Math.max(6, parsed));

    setInterestRate(parsed);
    setInterestRateInput(parsed.toFixed(2));
  };

  // Safari-safe Percentage Calculation (prevents calc() interpolation crashes in WebKit)
  const sliderPercent = ((interestRate - min) / (max - min)) * 100;

  // Animation variants
  const fadeInUp: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
  };

  const staggerContainer: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 }
    }
  };

  return (
    <div className="md:py-14 py-6 mt-10 font-sans px-4 md:px-10 overflow-hidden w-full bg-background-lightBeige">
      <div className="w-full mx-auto max-w-[1620px]">
        <div className="flex flex-col lg:flex-row lg:pl-2 lg:gap-10">

          {/* Left column: Content section */}
          <motion.div
            className="flex flex-col gap-3 w-full min-w-0 lg:min-w-[680px] 2xl:max-w-full"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeInUp}
          >
            <h2 className="text-2xl sm:text-3xl md:text-[30px] font-semibold text-gray-900 tracking-wider mt-6">
              Tailored car finance that puts you in the driver's seat.
            </h2>
            <p className="text-base text-gray-600 max-w-[600px]">
              We support you at every step, offering multiple finance options to help you make an informed decision.
            </p>

            <motion.ul
              className="flex flex-col md:flex-row gap-4 my-8 max-w-[680px]"
              variants={staggerContainer}
            >
              {[
                { icon: ratesIcon, text: "Open and transparent interest rates and fees" },
                { icon: onlineIcon, text: "Quick and simple paperless process" },
                { icon: yearIcon, text: "Fast approvals typically by the same business day" }
              ].map((item, index) => (
                <motion.li
                  key={index}
                  variants={fadeInUp}
                  className="flex items-center lg:items-start gap-1 text-[14px] text-gray-700 font-medium leading-tight"
                >
                  <Image src={item.icon} alt="Icon" className="w-10 h-10 object-contain -mt-[3px] flex-shrink-0" />
                  <span>{item.text}</span>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>

          <motion.div
              className="mt-4"
              initial={{ scale: 0.95, opacity: 0 }}
              whileInView={{ scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.7, ease: "easeOut" }}
            >
              <Image src={vdpCar} alt="Vehicle Graphic" className="w-full max-w-full h-auto" />
            </motion.div>

        </div>
      </div>
    </div>
  );
};

export default FinanceCalculator;