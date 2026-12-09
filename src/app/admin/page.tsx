import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { logoutAdmin } from "./actions";
import AdminNotifications from "@/components/admin/admin-notifications";
import AdminTeamPanel, {
  type AdminMember,
} from "@/components/admin/admin-team-panel";
import DashboardChart, {
  type InquiryTrendPoint,
} from "@/components/admin/dashboard-chart";
import InquiryTable, {
  type AdminInquiry,
} from "@/components/admin/inquiry-table";
import JsonDocumentEditor, {
  type CmsPageEditorData,
} from "@/components/admin/json-document-editor";
import MediaLibrary, {
  type MediaAssetItem,
} from "@/components/admin/media-library";
import OwnPasswordForm from "@/components/admin/own-password-form";
import { requireAdmin } from "@/lib/admin-session";
import { getHomeCmsContentForAdmin } from "@/lib/home-cms";
import { getSitePageForAdmin } from "@/lib/site-cms";
import { prisma } from "@/lib/prisma";
import { sitePages } from "@/lib/site-pages";
import styles from "./admin.module.css";

type StatusCounts = {
  NEW: number;
  IN_PROGRESS: number;
  RESOLVED: number;
};

const adminViewLabels = {
  overview: "Overview",
  inquiries: "Inquiries",
  "site-content": "Site content",
  media: "Media library",
  activity: "Activity",
  team: "Team access",
  security: "Security",
} as const;

type AdminView = keyof typeof adminViewLabels;

function isAdminView(value: string): value is AdminView {
  return Object.prototype.hasOwnProperty.call(adminViewLabels, value);
}

function MetricCard({
  label,
  value,
  detail,
  tone,
}: {
  label: string;
  value: string;
  detail: string;
  tone: "mint" | "blue" | "amber" | "violet";
}) {
  return (
    <article className={styles.metricCard}>
      <div className={styles.metricCardTop}>
        <span>{label}</span>
        <span className={styles.metricGlyph} data-tone={tone} aria-hidden="true">
          {tone === "mint" ? "↗" : tone === "blue" ? "◷" : tone === "amber" ? "✓" : "✦"}
        </span>
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}

function actionLabel(action: string) {
  const labels: Record<string, string> = {
    "auth.login": "Signed in",
    "auth.password.change": "Changed account password",
    "auth.password.reset": "Reset account password",
    "content.update": "Updated homepage hero",
    "content.homepage.update": "Published homepage content",
    "content.page.update": "Published a site page",
    "inquiry.status.update": "Updated inquiry status",
    "media.upload": "Uploaded an image",
    "admin.invite.create": "Invited an admin",
    "admin.invite.resend": "Resent an admin invitation",
    "admin.invite.delivery_failed": "Invitation delivery failed",
    "admin.role.update": "Changed an admin role",
    "admin.account.deactivate": "Deactivated an admin account",
  };
  return labels[action] ?? "Admin activity";
}

function formatDay(date: Date) {
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  const admin = await requireAdmin();
  const canManageInquiries = admin.role !== "EDITOR";
  const canManageTeam = admin.role !== "EDITOR";
  const isSuperadmin = admin.role === "SUPERADMIN";
  const { view: viewParam } = await searchParams;
  const requestedView = Array.isArray(viewParam) ? "" : viewParam ?? "overview";
  const activeView =
    isAdminView(requestedView) &&
    (requestedView !== "inquiries" || canManageInquiries) &&
    (requestedView !== "team" || canManageTeam)
      ? requestedView
      : "overview";
  const navClass = (view: AdminView) =>
    `${styles.navLink}${activeView === view ? ` ${styles.navLinkActive}` : ""}`;
  await io();
  const now = new Date();
  const trendStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13),
  );
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const activityStart = new Date(
    now.getTime() - 30 * 24 * 60 * 60 * 1000,
  );

  const [
    inquiryCounts,
    totalInquiries,
    submittedThisMonth,
    trendRows,
    inquiryRows,
    pageContent,
    homeContent,
    totalMediaAssets,
    mediaRows,
    memberRows,
    activityRows,
  ] = await Promise.all([
    canManageInquiries
      ? prisma.inquiry.groupBy({
          by: ["status"],
          _count: { _all: true },
        })
      : Promise.resolve([]),
    canManageInquiries
      ? prisma.inquiry.count()
      : Promise.resolve(0),
    canManageInquiries
      ? prisma.inquiry.count({
          where: {
            createdAt: { gte: monthStart },
          },
        })
      : Promise.resolve(0),
    canManageInquiries
      ? prisma.inquiry.findMany({
          where: { createdAt: { gte: trendStart } },
          select: { createdAt: true },
        })
      : Promise.resolve([]),
    canManageInquiries
      ? prisma.inquiry.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            subject: true,
            details: true,
            message: true,
            type: true,
            status: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    Promise.all(
      Object.entries(sitePages).map(async ([slug, fallback]) => {
        const page = await getSitePageForAdmin(slug);
        if (!page) {
          return null;
        }
        return {
          slug,
          label: `${fallback.eyebrow} · /${slug}`,
          initialJson: JSON.stringify(page.content),
          updatedAt: page.updatedAt?.toISOString() ?? null,
          customized: page.isCustomized,
        };
      }),
    ),
    getHomeCmsContentForAdmin(),
    prisma.mediaAsset.count(),
    prisma.mediaAsset.findMany({
      orderBy: { createdAt: "desc" },
      take: 30,
      select: {
        id: true,
        filename: true,
        originalName: true,
        contentType: true,
        sizeBytes: true,
        createdAt: true,
      },
    }),
    canManageTeam
      ? prisma.adminUser.findMany({
          where: isSuperadmin ? {} : { role: { not: "SUPERADMIN" } },
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            email: true,
            role: true,
            isActive: true,
            lastLoginAt: true,
            createdAt: true,
          },
        })
      : Promise.resolve([]),
    prisma.adminAuditLog.findMany({
      where: {
        createdAt: { gte: activityStart },
        ...(isSuperadmin ? {} : { entity: { in: ["site-page", "homepage", "media"] } }),
      },
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        action: true,
        entity: true,
        createdAt: true,
        actor: { select: { email: true, role: true } },
      },
    }),
  ]);

  const counts: StatusCounts = {
    NEW: inquiryCounts.find((row) => row.status === "NEW")?._count._all ?? 0,
    IN_PROGRESS:
      inquiryCounts.find((row) => row.status === "IN_PROGRESS")?._count._all ??
      0,
    RESOLVED:
      inquiryCounts.find((row) => row.status === "RESOLVED")?._count._all ?? 0,
  };
  const trendMap = new Map<string, number>();
  for (const inquiry of trendRows) {
    const key = inquiry.createdAt.toISOString().slice(0, 10);
    trendMap.set(key, (trendMap.get(key) ?? 0) + 1);
  }
  const trend: InquiryTrendPoint[] = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(trendStart.getTime() + index * 24 * 60 * 60 * 1000);
    const key = date.toISOString().slice(0, 10);
    return { label: formatDay(date), count: trendMap.get(key) ?? 0 };
  });
  const resolvedRate =
    totalInquiries > 0
      ? `${Math.round((counts.RESOLVED / totalInquiries) * 100)}%`
      : "0%";
  const weekday = now
    .toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })
    .toUpperCase();

  const editors: CmsPageEditorData[] = [
    {
      slug: "homepage",
      label: "Homepage · /",
      initialJson: JSON.stringify(homeContent.content),
      updatedAt: homeContent.updatedAt?.toISOString() ?? null,
      customized: homeContent.customized,
    },
    ...pageContent.filter(
      (page): page is NonNullable<typeof page> => page !== null,
    ),
  ];
  const inquiries: AdminInquiry[] = inquiryRows.map((inquiry) => ({
    ...inquiry,
    createdAt: inquiry.createdAt.toISOString(),
  }));
  const media: MediaAssetItem[] = mediaRows.map((asset) => ({
    ...asset,
    createdAt: asset.createdAt.toISOString(),
  }));
  const members: AdminMember[] = memberRows.map((member) => ({
    ...member,
    createdAt: member.createdAt.toISOString(),
    lastLoginAt: member.lastLoginAt?.toISOString() ?? null,
  }));

  return (
    <main className={styles.adminPage}>
      <div className={styles.shell}>
        <aside className={styles.sidebar}>
          <Link className={styles.brand} href="/admin" aria-label="Annapurna admin home">
            <span className={styles.brandMark}>A</span>
            <span>
              Annapurna
              <small>CONTROL CENTER</small>
            </span>
          </Link>

          <nav aria-label="Admin navigation" className={styles.sideNav}>
            <p className={styles.navCaption}>Workspace</p>
            <Link
              aria-current={activeView === "overview" ? "page" : undefined}
              className={navClass("overview")}
              href="/admin"
            >
              <span aria-hidden="true">▦</span> Overview
            </Link>
            {canManageInquiries && (
              <Link
                aria-current={activeView === "inquiries" ? "page" : undefined}
                className={navClass("inquiries")}
                href="/admin?view=inquiries"
              >
                <span aria-hidden="true">✉</span> Inquiries
                {counts.NEW > 0 && (
                  <span className={styles.navCount}>{counts.NEW}</span>
                )}
              </Link>
            )}
            <Link
              aria-current={activeView === "site-content" ? "page" : undefined}
              className={navClass("site-content")}
              href="/admin?view=site-content"
            >
              <span aria-hidden="true">▤</span> Site content
            </Link>
            <Link
              aria-current={activeView === "media" ? "page" : undefined}
              className={navClass("media")}
              href="/admin?view=media"
            >
              <span aria-hidden="true">▧</span> Media library
            </Link>
            <Link
              aria-current={activeView === "activity" ? "page" : undefined}
              className={navClass("activity")}
              href="/admin?view=activity"
            >
              <span aria-hidden="true">◷</span> Activity
            </Link>
            {canManageTeam && (
              <Link
                aria-current={activeView === "team" ? "page" : undefined}
                className={navClass("team")}
                href="/admin?view=team"
              >
                <span aria-hidden="true">♙</span> Team access
              </Link>
            )}
            <p className={styles.navCaption}>Account</p>
            <Link
              aria-current={activeView === "security" ? "page" : undefined}
              className={navClass("security")}
              href="/admin?view=security"
            >
              <span aria-hidden="true">⚙</span> Security
            </Link>
          </nav>

          <div className={styles.sidebarBottom}>
            <span className={styles.connectionStatus}>
              <span aria-hidden="true" />
              Connected
            </span>
            <small>{admin.email}</small>
          </div>
        </aside>

        <div className={styles.mainColumn}>
          <header className={styles.topbar}>
            <div className={styles.topbarContext}>
              <strong>Admin console</strong>
              <span aria-hidden="true">/</span>
              <span>{adminViewLabels[activeView]}</span>
            </div>
            <div className={styles.topbarActions}>
              <span className={styles.liveIndicator}>
                <span aria-hidden="true" />
                Live data
              </span>
              <Link className={styles.viewSiteButton} href="/">
                View website <span aria-hidden="true">↗</span>
              </Link>
              <form action={logoutAdmin}>
                <button className={styles.signOutButton} type="submit">
                  Sign out
                </button>
              </form>
              <span className={styles.avatar} title={admin.email}>
                {admin.email.slice(0, 1).toUpperCase()}
              </span>
            </div>
          </header>

          <div className={styles.dashboardContent}>
            {activeView === "overview" && (
              <section className={styles.pageIntro}>
                <div>
                  <p className={styles.pageKicker}>
                    {weekday} · WEBSITE OPERATIONS
                  </p>
                  <h1>Good to see you, {admin.email.split("@")[0]}.</h1>
                  <p>
                    Your content, conversations, and site operations — all in
                    one place.
                  </p>
                </div>
                <span className={styles.rolePill}>{admin.role}</span>
              </section>
            )}

            {canManageInquiries &&
              (activeView === "overview" || activeView === "inquiries") && (
                <AdminNotifications initialSince={now.toISOString()} />
              )}

            {activeView === "overview" && (
              <>
                <section
                  aria-label="Dashboard metrics"
                  className={styles.metricGrid}
                >
                  {canManageInquiries ? (
                    <>
                      <MetricCard
                        detail="All-time website submissions"
                        label="Total inquiries"
                        tone="mint"
                        value={String(totalInquiries)}
                      />
                      <MetricCard
                        detail="All submissions created this month"
                        label="Received this month"
                        tone="blue"
                        value={String(submittedThisMonth)}
                      />
                      <MetricCard
                        detail="Awaiting follow-up"
                        label="In progress"
                        tone="amber"
                        value={String(counts.IN_PROGRESS)}
                      />
                      <MetricCard
                        detail={`${counts.RESOLVED} resolved of ${totalInquiries} total`}
                        label="Resolution rate"
                        tone="violet"
                        value={resolvedRate}
                      />
                    </>
                  ) : (
                    <>
                      <MetricCard
                        detail="Built-in routes available to edit"
                        label="CMS pages"
                        tone="mint"
                        value={String(editors.length)}
                      />
                      <MetricCard
                        detail="Tracked uploads"
                        label="Media assets"
                        tone="blue"
                        value={String(totalMediaAssets)}
                      />
                      <MetricCard
                        detail="Most recent tracked changes"
                        label="Activity entries"
                        tone="amber"
                        value={String(activityRows.length)}
                      />
                    </>
                  )}
                </section>

                <section className={styles.overviewGrid}>
                  <article className={`${styles.panel} ${styles.chartPanel}`}>
                    <div className={styles.panelHeading}>
                      <div>
                        <p className={styles.panelEyebrow}>PERFORMANCE</p>
                        <h2>Inquiry activity</h2>
                      </div>
                      <span className={styles.periodLabel}>Last 14 days</span>
                    </div>
                    {canManageInquiries ? (
                      <DashboardChart points={trend} />
                    ) : (
                      <p className={styles.restrictedNote}>
                        Inquiry analytics are limited to Admin and Superadmin
                        roles.
                      </p>
                    )}
                  </article>

                  <article className={`${styles.panel} ${styles.queuePanel}`}>
                    <div className={styles.panelHeading}>
                      <div>
                        <p className={styles.panelEyebrow}>WORK QUEUE</p>
                        <h2>Inquiry status</h2>
                      </div>
                      {canManageInquiries && (
                        <Link
                          className={styles.inlineLink}
                          href="/admin?view=inquiries"
                        >
                          Manage <span aria-hidden="true">→</span>
                        </Link>
                      )}
                    </div>
                    {canManageInquiries ? (
                      <div className={styles.queueList}>
                        <div>
                          <span className={styles.queueDot} data-status="new" />
                          <span>New</span>
                          <strong>{counts.NEW}</strong>
                        </div>
                        <div>
                          <span
                            className={styles.queueDot}
                            data-status="progress"
                          />
                          <span>In progress</span>
                          <strong>{counts.IN_PROGRESS}</strong>
                        </div>
                        <div>
                          <span
                            className={styles.queueDot}
                            data-status="resolved"
                          />
                          <span>Resolved</span>
                          <strong>{counts.RESOLVED}</strong>
                        </div>
                      </div>
                    ) : (
                      <p className={styles.restrictedNote}>
                        Your Editor role has access to content management only.
                      </p>
                    )}
                    <div className={styles.queueFootnote}>
                      <span aria-hidden="true">i</span>
                      Metrics use submitted inquiries, not estimated traffic.
                    </div>
                  </article>
                </section>
              </>
            )}

            {activeView === "inquiries" && canManageInquiries && (
              <section className={styles.panel} id="inquiries">
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>CUSTOMER MESSAGES</p>
                    <h2>
                      Inquiries{" "}
                      <span className={styles.headingCount}>{totalInquiries}</span>
                    </h2>
                    <p className={styles.panelDescription}>
                      Review requests, contact the sender, and update follow-up
                      status.
                    </p>
                  </div>
                  <a
                    className={styles.inlineLink}
                    href="mailto:annapurnaenterprises1965@gmail.com"
                  >
                    Open team inbox <span aria-hidden="true">↗</span>
                  </a>
                </div>
                <InquiryTable inquiries={inquiries} />
              </section>
            )}

            {activeView === "site-content" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>CONTENT STUDIO</p>
                    <h2>Manage your website</h2>
                    <p className={styles.panelDescription}>
                      Edit page copy, section order, cards, links, images, and
                      SEO. Saving publishes immediately.
                    </p>
                  </div>
                  <span className={styles.publishedCount}>
                    {editors.length} pages
                  </span>
                </div>
                <JsonDocumentEditor pages={editors} />
              </section>
            )}

            {activeView === "media" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>ASSET MANAGEMENT</p>
                    <h2>Media library</h2>
                    <p className={styles.panelDescription}>
                      Upload images, then copy their public path into a page
                      image field.
                    </p>
                  </div>
                </div>
                <MediaLibrary initialAssets={media} />
              </section>
            )}

            {activeView === "team" && canManageTeam && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>ACCESS CONTROL</p>
                    <h2>Team and roles</h2>
                    <p className={styles.panelDescription}>
                      Grant only the access each teammate needs. Role changes
                      take effect on their next request.
                    </p>
                  </div>
                </div>
                <AdminTeamPanel
                  canViewSuperadmin={isSuperadmin}
                  currentAdminId={admin.id}
                  members={members}
                />
              </section>
            )}

            {activeView === "activity" && (
              <section className={`${styles.panel} ${styles.activityPanel}`}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>AUDIT TRAIL</p>
                    <h2>Recent activity</h2>
                  </div>
                </div>
                {activityRows.length === 0 ? (
                  <p className={styles.emptyState}>
                    Admin changes will appear here as they happen.
                  </p>
                ) : (
                  <ul className={styles.activityList}>
                    {activityRows.map((activity) => (
                      <li key={activity.id}>
                        <span className={styles.activityIcon} aria-hidden="true">
                          ✓
                        </span>
                        <span>
                          <strong>{actionLabel(activity.action)}</strong>
                          <small>
                            {!isSuperadmin &&
                            activity.actor?.role === "SUPERADMIN"
                              ? "Team member"
                              : activity.actor?.email ?? "Former admin"}{" "}
                            ·{" "}
                            {activity.entity}
                          </small>
                        </span>
                        <time dateTime={activity.createdAt.toISOString()}>
                          {activity.createdAt.toLocaleDateString("en-IN")}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {activeView === "security" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>ACCOUNT SECURITY</p>
                    <h2>Change your password</h2>
                  </div>
                </div>
                <p className={styles.panelDescription}>
                  Use a unique password. All active sessions are revoked when
                  you change it.
                </p>
                <OwnPasswordForm />
              </section>
            )}

            <footer className={styles.dashboardFooter}>
              <span>ANNA/ADMIN · {now.getUTCFullYear()}</span>
              <span>Workspace secured · signed in as {admin.email}</span>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}

function DashboardFallback() {
  return (
    <main className={styles.adminLoading}>
      <div className={styles.loadingMark}>A</div>
      <p>Loading secure admin workspace…</p>
    </main>
  );
}

export default function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <AdminDashboard searchParams={searchParams} />
    </Suspense>
  );
}
