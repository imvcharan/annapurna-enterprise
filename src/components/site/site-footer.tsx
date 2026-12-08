import Image from "next/image";
import Link from "next/link";
import ContactIcon from "./contact-icon";
import styles from "./site-footer.module.css";

const serviceLinks = [
  { label: "All services", href: "/services" },
  { label: "Disaster relief", href: "/services#disaster-relief" },
  { label: "NGO procurement", href: "/services#ngo-procurement" },
  {
    label: "Logistics & distribution",
    href: "/services#logistics-distribution",
  },
  {
    label: "Solar & sustainable energy",
    href: "/services#solar-energy-solutions",
  },
  {
    label: "Food & emergency meals",
    href: "/services#food-emergency-meal-distribution",
  },
];

const companyLinks = [
  { label: "About us", href: "/about-us" },
  { label: "Products & kits", href: "/products" },
  { label: "CSR programmes", href: "/csr-collaboration" },
  { label: "Impact stories", href: "/impact" },
  { label: "Our partners", href: "/partners" },
  { label: "Our presence", href: "/#presence" },
  { label: "Get in touch", href: "/contact" },
];

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.top}>
        <div className={styles.container}>
          <div className={styles.ctaCard}>
            <div>
              <p className={styles.ctaEyebrow}>Let&apos;s create impact</p>
              <h2>Make your next project reach further.</h2>
            </div>
            <Link
              className={styles.ctaButton}
              href="/contact"
            >
              Let&apos;s talk <span aria-hidden="true">&rarr;</span>
            </Link>
            <span className={styles.ctaOrbit} aria-hidden="true" />
          </div>

          <div className={styles.footerGrid}>
            <div className={styles.brandColumn}>
              <Link className={styles.brand} href="/" aria-label="Annapurna Enterprises home">
                <span className={styles.logoMark}>
                  <Image
                    src="/annapurnaenterprises-logo.webp"
                    alt=""
                    width={1242}
                    height={1242}
                  />
                </span>
                <span className={styles.brandCopy}>
                  <span className={styles.brandName}>Annapurna Enterprises</span>
                  <span className={styles.brandDescriptor}>Empowering Social Impact</span>
                </span>
              </Link>
              <p className={styles.brandMessage}>
                Delivering essentials. Creating impact. A dependable partner
                for relief, procurement, and CSR execution across India.
              </p>
            </div>

            <div className={styles.linkColumn}>
              <h3>What we do</h3>
              {serviceLinks.map((item) => (
                <Link href={item.href} key={item.label}>
                  {item.label}
                </Link>
              ))}
            </div>

            <div className={styles.linkColumn}>
              <h3>Explore</h3>
              {companyLinks.map((item) => (
                <Link href={item.href} key={item.label}>
                  {item.label}
                </Link>
              ))}
            </div>

            <div className={styles.contactColumn}>
              <h3>Talk to our team</h3>
              <a
                className={styles.contactItem}
                href="mailto:annapurnaenterprises1965@gmail.com"
              >
                <ContactIcon name="email" />
                annapurnaenterprises1965@gmail.com
              </a>
              <div className={styles.contactItem}>
                <ContactIcon name="office" />
                <span>Head office: Bangalore, Karnataka</span>
              </div>
              <div className={styles.contactItem}>
                <ContactIcon name="location" />
                <span>
                  Regional offices: Kolkata, Pune, Lucknow, Guwahati &amp; Patna
                </span>
              </div>
              <a
                aria-label="Call Annapurna Enterprises at +91 72782 10669"
                className={styles.contactItem}
                href="tel:+917278210669"
              >
                <ContactIcon name="phone" />
                +91 72782 10669
              </a>
              <a
                aria-label="Message Annapurna Enterprises on WhatsApp at +91 72782 10669"
                className={styles.contactItem}
                href="https://wa.me/917278210669"
              >
                <ContactIcon name="whatsapp" />
                +91 72782 10669
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <div className={styles.bottomInner}>
          <span>&copy; Annapurna Enterprises</span>
          <span>Empowering social impact, across India.</span>
        </div>
      </div>
    </footer>
  );
}
