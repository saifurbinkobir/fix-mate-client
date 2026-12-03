import Link from "next/link";
import { Wrench } from "lucide-react";

type BrandLogoProps = { className?: string };

export default function BrandLogo({ className = "" }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={`flex shrink-0 items-center gap-2 ${className}`}
      aria-label="FixMate home"
    >
      <span className="flex size-9 items-center justify-center rounded-lg bg-teal-800 text-white">
        <Wrench className="size-5" aria-hidden="true" />
      </span>
      <span className="text-xl font-bold tracking-tight text-slate-950">
        FixMate
      </span>
    </Link>
  );
}
