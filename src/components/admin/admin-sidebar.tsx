"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import styles from "@/app/admin/admin.module.css";

type AdminView =
  | "overview"
  | "inquiries"
  | "site-content"
  | "stories"
  | "taxonomies"
  | "partners"
  | "media"
  | "activity"
  | "team"
  | "security";

export default function AdminSidebar({
  activeView,
  email,
  newInquiryCount,
  canManageInquiries,
  canManageTeam,
}: {
  activeView: AdminView;
  email: string;
  newInquiryCount: number;
  canManageInquiries: boolean;
  canManageTeam: boolean;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const firstNavLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }

    firstNavLinkRef.current?.focus();
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  function linkClass(view: AdminView) {
    return `${styles.navLink}${activeView === view ? ` ${styles.navLinkActive}` : ""}`;
  }

  function closeMenu() {
    setMenuOpen(false);
  }

  function closeMenuAndRestoreFocus() {
    closeMenu();
    menuButtonRef.current?.focus();
  }

  return (
    <aside className={styles.sidebar}>
      <div className={styles.sidebarHeader}>
        <Link
          className={styles.brand}
          href="/admin"
          aria-label="Annapurna admin home"
          onClick={closeMenu}
        >
          <span className={styles.brandMark}>A</span>
          <span>
            Annapurna
            <small>CONTROL CENTER</small>
          </span>
        </Link>
        <button
          aria-controls="admin-primary-navigation"
          aria-expanded={menuOpen}
          className={styles.mobileMenuToggle}
          ref={menuButtonRef}
          onClick={() => setMenuOpen((open) => !open)}
          type="button"
        >
          <span className={styles.menuIcon} aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>
      </div>

      {menuOpen && (
        <button
          aria-label="Close navigation"
          className={styles.mobileNavBackdrop}
          onClick={closeMenuAndRestoreFocus}
          tabIndex={-1}
          type="button"
        />
      )}

      <nav
        aria-label="Admin navigation"
        className={`${styles.sideNav}${menuOpen ? ` ${styles.sideNavOpen}` : ""}`}
        id="admin-primary-navigation"
      >
        <p className={styles.navCaption}>Workspace</p>
        <Link
          ref={firstNavLinkRef}
          aria-current={activeView === "overview" ? "page" : undefined}
          className={linkClass("overview")}
          href="/admin"
          onClick={closeMenu}
        >
          <span aria-hidden="true">▦</span> Overview
        </Link>
        {canManageInquiries && (
          <Link
            aria-current={activeView === "inquiries" ? "page" : undefined}
            className={linkClass("inquiries")}
            href="/admin?view=inquiries"
            onClick={closeMenu}
          >
            <span aria-hidden="true">✉</span> Inquiries
            {newInquiryCount > 0 && (
              <span className={styles.navCount}>{newInquiryCount}</span>
            )}
          </Link>
        )}
        <Link
          aria-current={activeView === "site-content" ? "page" : undefined}
          className={linkClass("site-content")}
          href="/admin?view=site-content"
          onClick={closeMenu}
        >
          <span aria-hidden="true">▤</span> Pages
        </Link>
        <Link
          aria-current={activeView === "stories" ? "page" : undefined}
          className={linkClass("stories")}
          href="/admin?view=stories"
          onClick={closeMenu}
        >
          <span aria-hidden="true">▧</span> Stories &amp; news
        </Link>
        <Link
          aria-current={activeView === "taxonomies" ? "page" : undefined}
          className={linkClass("taxonomies")}
          href="/admin?view=taxonomies"
          onClick={closeMenu}
        >
          <span aria-hidden="true">#</span> Categories &amp; topics
        </Link>
        <Link
          aria-current={activeView === "partners" ? "page" : undefined}
          className={linkClass("partners")}
          href="/admin?view=partners"
          onClick={closeMenu}
        >
          <span aria-hidden="true">◉</span> Partners
        </Link>
        <Link
          aria-current={activeView === "media" ? "page" : undefined}
          className={linkClass("media")}
          href="/admin?view=media"
          onClick={closeMenu}
        >
          <span aria-hidden="true">▧</span> Media library
        </Link>
        <Link
          aria-current={activeView === "activity" ? "page" : undefined}
          className={linkClass("activity")}
          href="/admin?view=activity"
          onClick={closeMenu}
        >
          <span aria-hidden="true">◷</span> Activity
        </Link>
        {canManageTeam && (
          <Link
            aria-current={activeView === "team" ? "page" : undefined}
            className={linkClass("team")}
            href="/admin?view=team"
            onClick={closeMenu}
          >
            <span aria-hidden="true">♙</span> Team access
          </Link>
        )}
        <p className={styles.navCaption}>Account</p>
        <Link
          aria-current={activeView === "security" ? "page" : undefined}
          className={linkClass("security")}
          href="/admin?view=security"
          onClick={closeMenu}
        >
          <span aria-hidden="true">⚙</span> Security
        </Link>
      </nav>

      <div className={styles.sidebarBottom}>
        <span className={styles.connectionStatus}>
          <span aria-hidden="true" />
          Connected
        </span>
        <small>{email}</small>
      </div>
    </aside>
  );
}
