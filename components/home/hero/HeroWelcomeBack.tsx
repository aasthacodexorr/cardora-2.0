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
        <h1 className="text-[36px] font-extrabold uppercase leading-[1.04] tracking-[-0.02em] text-[#111827] sm:text-[46px] md:text-[52px] lg:text-[48px] xl:text-[54px]">
          Welcome Back
        </h1>
        <p className="mt-2.5 max-w-[520px] text-[22px] font-extrabold uppercase leading-[1.1] tracking-[-0.02em] text-[#00994D] sm:text-[30px] md:text-[34px] lg:text-[32px] xl:text-[38px]">
          Ready to find your next car?
        </p>
      </motion.div>
    </div>
  );
};

export default HeroWelcomeBack;
