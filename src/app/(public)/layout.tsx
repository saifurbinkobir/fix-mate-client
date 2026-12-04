import type { ReactNode } from "react";
import { Suspense } from "react";

import Footer from "@/components/ui/shared/Footer";
import Header from "@/components/ui/shared/Header";

type PublicLayoutProps = {
  children: ReactNode;
};

export default function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <>
      <Suspense fallback={<div className="h-20" aria-hidden="true" />}>
        <Header />
      </Suspense>
      {children}
      <Footer />
    </>
  );
}
