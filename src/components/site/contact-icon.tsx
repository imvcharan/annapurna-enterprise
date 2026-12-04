import type { ReactNode } from "react";

export type ContactIconName =
  | "email"
  | "location"
  | "office"
  | "phone"
  | "clock"
  | "whatsapp";

const iconShapes: Record<ContactIconName, ReactNode> = {
  email: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  location: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  office: (
    <>
      <path d="M4 20V5.5L12 3l8 2.5V20" />
      <path d="M2.5 20h19M8 8h1m6 0h1M8 12h1m6 0h1M10 20v-4h4v4" />
    </>
  ),
  phone: (
    <path d="m7.2 3.5 2.7.1 1.3 4-1.7 1.7a15.4 15.4 0 0 0 5.2 5.2l1.7-1.7 4 1.3.1 2.7a2 2 0 0 1-2.2 2.1A16.9 16.9 0 0 1 4.9 5.7a2 2 0 0 1 2.3-2.2Z" />
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3.5 2" />
    </>
  ),
  whatsapp: (
    <>
      <path d="M20.2 11.6a8.3 8.3 0 0 1-12.5 7.1L3 20l1.3-4.2a8.3 8.3 0 1 1 15.9-4.2Z" />
      <path d="M8.2 8.2c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.5.6c-.2.2-.2.4-.1.6.4.7 1 1.3 1.7 1.7.2.1.4.1.6-.1l.6-.5c.2-.2.4-.2.6-.1l1.7.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.5.2-1.2.3-2 .1-1-.3-2.1-.9-3.1-1.9s-1.6-2.1-1.9-3.1c-.2-.7-.1-1.5.2-1.9Z" />
    </>
  ),
};

export default function ContactIcon({
  name,
  className,
}: {
  name: ContactIconName;
  className?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      focusable="false"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {iconShapes[name]}
    </svg>
  );
}
