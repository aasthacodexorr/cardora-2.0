"use client";

import { motion } from "framer-motion";

interface HeroWelcomeBackProps {
  fullWidth?: boolean;
}

const HeroWelcomeBack = ({ fullWidth = false }: HeroWelcomeBackProps) => {
  return (
    <div className={`flex w-full ${fullWidth ? "justify-center" : "justify-start"}`}>
      <motion.div
        className={`flex w-full flex-col ${
          fullWidth ? "items-center text-center" : "items-start text-left"
        }`}
      >
        <h1 className="text-[44px] font-extrabold leading-none text-black sm:text-[56px] md:text-[64px] lg:text-[64px] xl:text-[74px]">
          Welcome Back
        </h1>
        <p className="mt-2.5 text-[32px] font-bold leading-[1.08] tracking-[-0.02em] text-[#00994D] sm:text-[42px] md:text-[46px] lg:text-[55px] xl:text-[60px]">
          Ready to find your next car?
        </p>
      </motion.div>
    </div>
  );
};

export default HeroWelcomeBack;
