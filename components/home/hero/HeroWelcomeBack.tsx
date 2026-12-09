"use client";

import { motion } from "framer-motion";

interface HeroWelcomeBackProps {
  fullWidth?: boolean;
}

const HeroWelcomeBack = ({ fullWidth = false }: HeroWelcomeBackProps) => {
  return (
    <div className={`flex w-full ${fullWidth ? "justify-center" : "justify-start"}`}>
      <motion.div
        className={`flex w-full flex-col font-semibold ${
          fullWidth ? "items-center text-center" : "items-start text-left"
        }`}
      >
        <h1 className="text-[44px] font-extrabold leading-[1.02] tracking-[-0.025em] text-[#111827] sm:text-[56px] md:text-[64px] lg:text-[60px] xl:text-[60px]">
          Welcome Back
        </h1>
        <p className="mt-2.5 max-w-[520px] text-[26px] font-bold italic leading-[1.12] tracking-[-0.02em] text-[#00994D] sm:text-[34px] md:text-[38px] lg:text-[38px] xl:text-[44px]">
          Ready to find your next car?
        </p>
      </motion.div>
    </div>
  );
};

export default HeroWelcomeBack;
