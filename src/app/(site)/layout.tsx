import type { ReactNode } from "react";
import FloatingContactActions from "@/components/site/floating-contact-actions";
import SiteFooter from "@/components/site/site-footer";
import SiteHeader from "@/components/site/site-header";

export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <SiteHeader />
      {children}
      <SiteFooter />
      <FloatingContactActions />
    </>
  );
}
