import HeroLine from "./HeroLine";
import { HERO_HEADLINE_CLASS } from "./constants";

import yellowSuv from "@/assets/cars/car-yellow-suv 1.png";
import whiteSuv from "@/assets/cars/car-white-suv 1.png";
import orangeTruck from "@/assets/cars/car-orange-truck 1.png";

interface HeroHeadlineProps {
  fullWidth?: boolean;
}

const HeroHeadline = ({ fullWidth = false }: { fullWidth?: boolean }) => {
  return (
    <div className={`w-full flex ${fullWidth ? 'justify-start' : ''}`}>
      <h1 className={`${HERO_HEADLINE_CLASS} ${fullWidth ? 'items-center text-center' : ''}`}>
        <HeroLine
          text="Buy or sell"
          afterText="a"
          image={yellowSuv.src}
          imageAlt="Yellow SUV"
          imageSizeClass="w-[95px] sm:w-[130px] md:w-[165px] lg:w-[135px] xl:w-[185px]"
        />
        <HeroLine
          image={whiteSuv.src}
          imageAlt="White SUV"
          text="pre-owned"
          reverse
        />
        <HeroLine
          text="car."
          image={orangeTruck.src}
          imageAlt="Orange Truck"
          tagline="The way everyone deserves."
        />
      </h1>
    </div>
  );
};

export default HeroHeadline;