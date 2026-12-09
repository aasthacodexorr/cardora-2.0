interface HeroHeadlineProps {
  fullWidth?: boolean;
}

const HeroHeadline = ({ fullWidth = false }: HeroHeadlineProps) => {
  return (
    <div className="flex w-full flex-col text-left">
      <h1 className="text-[36px] font-extrabold uppercase leading-[1.04] tracking-[-0.02em] text-[#111827] sm:text-[46px] md:text-[52px] lg:text-[48px] xl:text-[56px]">
        Buy or sell
        <br />
        your car.
      </h1>
      <p className="mt-2.5 text-[26px] font-extrabold uppercase leading-[1.08] tracking-[-0.02em] text-[#00994D] sm:text-[34px] md:text-[38px] lg:text-[36px] xl:text-[42px]">
        The genius way.
      </p>
    </div>
  );
};

export default HeroHeadline;
