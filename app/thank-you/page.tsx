import Image from 'next/image';
import thanksImg from "@/assets/icons/thanksImg.png";
import Link from 'next/link';
import MetaLeadTracker from '@/components/MetaLeadTracker';

export default async function ThankYou() {
    return (
        <>
            <main className='relative min-h-screen w-full overflow-hidden'>
                <Image
                    src={thanksImg}
                    alt="Thank you from Cardora"
                    fill
                    priority
                    
                    className="object-cover object-right"
                />
                <Link
                    href="/"
                    className="absolute left-[76%] top-[79%] -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-[12px] bg-brand px-[30px] py-3 text-center text-base text-white transition-opacity hover:opacity-90"
                >
                    Go Back to Home Page
                </Link>
            </main>
            <MetaLeadTracker />
        </>
    );
}
