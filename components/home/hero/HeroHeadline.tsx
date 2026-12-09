interface HeroHeadlineProps {
  fullWidth?: boolean;
}

const HeroHeadline = ({ fullWidth = false }: HeroHeadlineProps) => {
  return (
    <div className={`flex w-full flex-col text-center lg:text-left`}>
      <h1 className="text-[44px] font-extrabold leading-none text-[#111827] sm:text-[56px] md:text-[64px] lg:text-[64px] xl:text-[74px]">
        Buy or sell
        <br />
        your car.
      </h1>
      <p className="mt-2.5 text-[32px] font-bold italic leading-[1.08] tracking-[-0.02em] text-[#00994D] sm:text-[42px] md:text-[46px] lg:text-[55px] xl:text-[60px]">
        The genius way.
      </p>
    </div>
  );
};

export default HeroHeadline;