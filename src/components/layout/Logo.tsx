import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/** Official Pure Harvest Organic logo (original artwork from the live site). */
export function Logo({ className, light = false, priority = false }: { className?: string; light?: boolean; priority?: boolean }) {
  return (
    <Link href="/" aria-label="Pure Harvest Organic — home" className={cn("group relative inline-flex items-center", className)}>
      <span className={cn("relative block h-10 w-[100px] min-[360px]:h-11 min-[360px]:w-[114px] md:h-12 md:w-[125px] transition-transform duration-500 group-hover:scale-[1.03]", light && "rounded-xl bg-cream-50/95 px-2 py-1 shadow-sm")}>
        <Image src="/images/brand/logo.webp" alt="Pure Harvest Organic" fill sizes="130px" className="object-contain" priority={priority} />
      </span>
    </Link>
  );
}
