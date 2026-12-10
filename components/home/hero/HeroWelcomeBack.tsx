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
        <h1 className="text-[36px] font-extrabold uppercase leading-[1.04] tracking-[-0.02em] text-[#111827] sm:text-[46px] md:text-[52px] lg:text-[46px] xl:text-[52px]">
          Welcome Back
        </h1>
        <p className="mt-1.5 max-w-[540px] text-[24px] font-extrabold uppercase leading-[1.12] tracking-[-0.015em] text-[#00994D] sm:text-[32px] md:text-[36px] lg:text-[30px] xl:text-[36px]">
          Ready to find your next car?
        </p>
      </motion.div>
    </div>
  );
};

export default HeroWelcomeBack;
