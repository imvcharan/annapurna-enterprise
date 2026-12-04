import Image from "next/image";
import Link from "next/link";
import styles from "./site-footer.module.css";

const serviceLinks = [
  { label: "Disaster relief", href: "/disaster-relief-supplies" },
  { label: "NGO procurement", href: "/ngo-procurement" },
  { label: "Logistics & distribution", href: "/logistics-distribution" },
  { label: "CSR support", href: "/csr-collaboration" },
];

const companyLinks = [
  { label: "About us", href: "/about-us" },
  { label: "Products & kits", href: "/products" },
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
            <a
              className={styles.ctaButton}
              href="mailto:annapurnaenterprises1965@gmail.com?subject=Let%27s%20create%20impact"
            >
              Start a conversation <span aria-hidden="true">&rarr;</span>
            </a>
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
                  <span className={styles.brandName}>Annapurna</span>
                  <span className={styles.brandDescriptor}>Enterprises</span>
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
              <a href="mailto:annapurnaenterprises1965@gmail.com">
                annapurnaenterprises1965@gmail.com
              </a>
              <p>
                Head office: Bangalore, Karnataka
                <br />
                Regional offices: Kolkata, Pune, Lucknow, Guwahati &amp; Patna
              </p>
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
