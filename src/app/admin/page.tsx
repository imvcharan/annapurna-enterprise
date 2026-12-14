import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { logoutAdmin } from "./actions";
import AdminNotifications from "@/components/admin/admin-notifications";
import AdminSidebar from "@/components/admin/admin-sidebar";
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
import PartnerManager, {
  type AdminPartner,
} from "@/components/admin/partner-manager";
import OwnPasswordForm from "@/components/admin/own-password-form";
import StoryManager, {
  type AdminStoryItem,
} from "@/components/admin/story-manager";
import StoryTaxonomyManager, {
  type TaxonomyItem,
} from "@/components/admin/story-taxonomy-manager";
import { requireAdmin } from "@/lib/admin-session";
import { Prisma } from "@prisma/client";
import {
  defaultHomeCmsContent,
  getHomeCmsContentForAdmin,
} from "@/lib/home-cms";
import { getSitePagesForAdmin } from "@/lib/site-cms";
import type { StoryStatus } from "@prisma/client";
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
  "site-content": "Pages",
  stories: "Stories & news",
  taxonomies: "Categories & topics",
  partners: "Partners",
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
    "content.homepage.publish": "Published homepage changes",
    "content.homepage.draft": "Saved a homepage draft",
    "content.homepage.restore": "Restored a homepage revision",
    "content.page.publish": "Published a site page",
    "content.page.draft": "Saved a page draft",
    "content.page.restore": "Restored a page revision",
    "content.page.reset": "Reset a page to default content",
    "story.create": "Created a story",
    "story.update": "Updated a story",
    "story.delete": "Deleted a story",
    "story.revision.restore": "Restored a story revision",
    "taxonomy.category.create": "Created a story category",
    "taxonomy.category.update": "Updated a story category",
    "taxonomy.category.delete": "Deleted a story category",
    "taxonomy.tag.create": "Created a story topic",
    "taxonomy.tag.update": "Updated a story topic",
    "taxonomy.tag.delete": "Deleted a story topic",
    "partner.create": "Added a partner",
    "partner.update": "Updated a partner",
    "partner.delete": "Removed a partner",
    "inquiry.status.update": "Updated inquiry status",
    "inquiry.update": "Edited an inquiry",
    "inquiry.delete": "Deleted an inquiry",
    "media.upload": "Uploaded an image",
    "media.update": "Renamed an image",
    "media.delete": "Deleted an image",
    "admin.invite.create": "Invited an admin",
    "admin.invite.resend": "Resent an admin invitation",
    "admin.invite.delivery_failed": "Invitation delivery failed",
    "admin.invite.accept": "Accepted an admin invitation",
    "admin.role.update": "Changed an admin role",
    "admin.account.deactivate": "Deactivated an admin account",
    "auth.logout": "Signed out",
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

function activityTarget(metadata: Prisma.JsonValue | null, entityId: string | null) {
  if (metadata && typeof metadata === "object" && !Array.isArray(metadata)) {
    for (const key of ["title", "name", "subject", "originalName", "email", "slug"]) {
      const value = metadata[key];
      if (typeof value === "string" && value.trim()) {
        return value;
      }
    }
  }
  return entityId ?? "Record";
}

function AdminPagination({
  currentPage,
  pageCount,
  query,
  totalCount,
}: {
  currentPage: number;
  pageCount: number;
  query: Record<string, string>;
  totalCount: number;
}) {
  if (pageCount <= 1) {
    return null;
  }
  const pageHref = (page: number) => {
    const params = new URLSearchParams(query);
    params.set("activityPage", String(page));
    return `/admin?${params.toString()}`;
  };
  return (
    <nav className={styles.storyPagination} aria-label="Activity pagination">
      {currentPage > 1 ? (
        <Link href={pageHref(currentPage - 1)}>← Previous</Link>
      ) : (
        <span aria-disabled="true">← Previous</span>
      )}
      <span>
        Page {currentPage} of {pageCount} · {totalCount} events
      </span>
      {currentPage < pageCount ? (
        <Link href={pageHref(currentPage + 1)}>Next →</Link>
      ) : (
        <span aria-disabled="true">Next →</span>
      )}
    </nav>
  );
}

async function AdminDashboard({
  searchParams,
}: {
  searchParams: Promise<{
    view?: string | string[];
    page?: string | string[];
    inquiryPage?: string | string[];
    inquirySearch?: string | string[];
    inquiryStatus?: string | string[];
    activityPage?: string | string[];
    activitySearch?: string | string[];
    storyPage?: string | string[];
    storySearch?: string | string[];
    mediaSearch?: string | string[];
  }>;
}) {
  await io();
  const admin = await requireAdmin();
  const canManageInquiries = admin.role !== "EDITOR";
  const canManageTeam = admin.role !== "EDITOR";
  const isSuperadmin = admin.role === "SUPERADMIN";
  const {
    view: viewParam,
    page: mediaPageParam,
    inquiryPage: inquiryPageParam,
    inquirySearch: inquirySearchParam,
    inquiryStatus: inquiryStatusParam,
    activityPage: activityPageParam,
    activitySearch: activitySearchParam,
    storyPage: storyPageParam,
    storySearch: storySearchParam,
    mediaSearch: mediaSearchParam,
  } = await searchParams;
  const requestedView = Array.isArray(viewParam) ? "" : viewParam ?? "overview";
  const parsePage = (value: string | string[] | undefined) => {
    const raw = Array.isArray(value) ? "" : value ?? "";
    const page = Number.parseInt(raw, 10);
    return Number.isSafeInteger(page) && page > 0 ? page : 1;
  };
  const requestedMediaPage = parsePage(mediaPageParam);
  const requestedInquiryPage = parsePage(inquiryPageParam);
  const requestedActivityPage = parsePage(activityPageParam);
  const requestedStoryPage = parsePage(storyPageParam);
  const inquirySearch = (Array.isArray(inquirySearchParam) ? "" : inquirySearchParam ?? "")
    .trim()
    .slice(0, 100);
  const activitySearch = (Array.isArray(activitySearchParam) ? "" : activitySearchParam ?? "")
    .trim()
    .slice(0, 100);
  const requestedInquiryStatus =
    Array.isArray(inquiryStatusParam) ? "" : inquiryStatusParam ?? "";
  const inquiryStatus = ["NEW", "IN_PROGRESS", "RESOLVED"].includes(
    requestedInquiryStatus,
  )
    ? requestedInquiryStatus
    : "";
  const storySearch = (Array.isArray(storySearchParam) ? "" : storySearchParam ?? "")
    .trim()
    .slice(0, 100);
  const mediaSearch = (Array.isArray(mediaSearchParam) ? "" : mediaSearchParam ?? "")
    .trim()
    .slice(0, 100);
  const storyPageSize = 25;
  const mediaPageSize = 30;
  const inquiryPageSize = 25;
  const activityPageSize = 25;
  const activeView =
    isAdminView(requestedView) &&
    (requestedView !== "inquiries" || canManageInquiries) &&
    (requestedView !== "team" || canManageTeam)
      ? requestedView
      : "overview";
  const isEditor = admin.role === "EDITOR";
  const shouldLoadInquiryStats =
    canManageInquiries && activeView === "overview";
  const shouldLoadInquiryList =
    canManageInquiries && activeView === "inquiries";
  const shouldLoadEditors =
    activeView === "site-content" || (activeView === "overview" && isEditor);
  const shouldLoadTaxonomies =
    activeView === "stories" || activeView === "taxonomies";
  const shouldLoadMedia = activeView === "overview";
  const shouldLoadStories = activeView === "stories";
  const shouldLoadStoryStats = activeView === "overview";
  const shouldLoadPartners = activeView === "partners";
  const shouldLoadActivity = activeView === "activity" || activeView === "overview";
  const shouldLoadTeam = canManageTeam && activeView === "team";
  const storyWhere: Prisma.StoryPostWhereInput | undefined = storySearch
    ? {
        OR: [
          { title: { contains: storySearch, mode: "insensitive" } },
          { slug: { contains: storySearch, mode: "insensitive" } },
          { excerpt: { contains: storySearch, mode: "insensitive" } },
          {
            category: {
              is: { name: { contains: storySearch, mode: "insensitive" } },
            },
          },
          {
            tags: {
              some: {
                tag: { name: { contains: storySearch, mode: "insensitive" } },
              },
            },
          },
        ],
      }
    : undefined;
  const inquiryWhere: Prisma.InquiryWhereInput = {
    ...(inquiryStatus ? { status: inquiryStatus as "NEW" | "IN_PROGRESS" | "RESOLVED" } : {}),
    ...(inquirySearch
      ? {
          OR: [
            { name: { contains: inquirySearch, mode: "insensitive" } },
            { email: { contains: inquirySearch, mode: "insensitive" } },
            { subject: { contains: inquirySearch, mode: "insensitive" } },
            { message: { contains: inquirySearch, mode: "insensitive" } },
            { phone: { contains: inquirySearch, mode: "insensitive" } },
            { details: { contains: inquirySearch, mode: "insensitive" } },
          ],
        }
      : {}),
  };
  const activityFilters: Prisma.AdminAuditLogWhereInput[] = [];
  if (activitySearch) {
    const actorSearchFilter: Prisma.AdminAuditLogWhereInput = {
      actor: {
        is: {
          email: { contains: activitySearch, mode: "insensitive" },
          ...(!isSuperadmin ? { role: { not: "SUPERADMIN" } } : {}),
        },
      },
    };
    activityFilters.push({
      OR: [
        { action: { contains: activitySearch, mode: "insensitive" } },
        { entity: { contains: activitySearch, mode: "insensitive" } },
        { entityId: { contains: activitySearch, mode: "insensitive" } },
        actorSearchFilter,
      ],
    });
  }
  if (!isSuperadmin) {
    const visibleEntities = [
      "site-page",
      "homepage",
      "media",
      "story-post",
      "partner",
      "story-category",
      "story-tag",
      ...(canManageInquiries ? ["inquiry"] : []),
    ];
    const visibleScopes: Prisma.AdminAuditLogWhereInput[] = [
      { entity: { in: visibleEntities } },
    ];
    if (canManageTeam) {
      visibleScopes.push({
        AND: [
          { entity: "admin" },
          { actor: { is: { role: { not: "SUPERADMIN" } } } },
        ],
      });
    }
    activityFilters.push({ OR: visibleScopes });
  }
  const activityWhere: Prisma.AdminAuditLogWhereInput = {
    AND: activityFilters,
  };
  const mediaWhere: Prisma.MediaAssetWhereInput | undefined = mediaSearch
    ? {
        OR: [
          { originalName: { contains: mediaSearch, mode: "insensitive" } },
          { filename: { contains: mediaSearch, mode: "insensitive" } },
        ],
      }
    : undefined;
  const now = new Date();
  const trendStart = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 13),
  );
  const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const [
    mediaResultCount,
    storyResultCount,
    inquiryResultCount,
    activityResultCount,
  ] = await Promise.all([
    activeView === "media"
      ? prisma.mediaAsset.count({ where: mediaWhere })
      : Promise.resolve(0),
    shouldLoadStories
      ? prisma.storyPost.count({ where: storyWhere })
      : Promise.resolve(0),
    shouldLoadInquiryList
      ? prisma.inquiry.count({ where: inquiryWhere })
      : Promise.resolve(0),
    activeView === "activity"
      ? prisma.adminAuditLog.count({ where: activityWhere })
      : Promise.resolve(0),
  ]);
  const storyPageCount = Math.max(1, Math.ceil(storyResultCount / storyPageSize));
  const storyPage = Math.min(requestedStoryPage, storyPageCount);
  const mediaPageCount = Math.max(1, Math.ceil(mediaResultCount / mediaPageSize));
  const mediaPage = Math.min(requestedMediaPage, mediaPageCount);
  const inquiryPageCount = Math.max(
    1,
    Math.ceil(inquiryResultCount / inquiryPageSize),
  );
  const inquiryPage = Math.min(requestedInquiryPage, inquiryPageCount);
  const activityPageCount = Math.max(
    1,
    Math.ceil(activityResultCount / activityPageSize),
  );
  const activityPage = Math.min(requestedActivityPage, activityPageCount);

  const [
    inquiryCounts,
    totalInquiries,
    submittedThisMonth,
    trendRows,
    inquiryRows,
    newInquiryCount,
    pageContent,
    homeContent,
    totalMediaAssets,
    mediaRows,
    visiblePartnerCount,
    storyRows,
    storyStatusRows,
    dueStoryCount,
    partnerRows,
    categoryRows,
    tagRows,
    memberRows,
    activityRows,
  ] = await Promise.all([
    shouldLoadInquiryStats
      ? prisma.inquiry.groupBy({
          by: ["status"],
          _count: { _all: true },
        })
      : Promise.resolve([]),
    shouldLoadInquiryStats || shouldLoadInquiryList
      ? prisma.inquiry.count()
      : Promise.resolve(0),
    shouldLoadInquiryStats
      ? prisma.inquiry.count({
          where: {
            createdAt: { gte: monthStart },
          },
        })
      : Promise.resolve(0),
    shouldLoadInquiryStats
      ? prisma.inquiry.findMany({
          where: { createdAt: { gte: trendStart } },
          select: { createdAt: true },
        })
      : Promise.resolve([]),
    shouldLoadInquiryList
      ? prisma.inquiry.findMany({
          where: inquiryWhere,
          orderBy: { createdAt: "desc" },
          skip: (inquiryPage - 1) * inquiryPageSize,
          take: inquiryPageSize,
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
    canManageInquiries && !shouldLoadInquiryStats
      ? prisma.inquiry.count({ where: { status: "NEW" } })
      : Promise.resolve(0),
    shouldLoadEditors
      ? getSitePagesForAdmin()
      : Promise.resolve([]),
    shouldLoadEditors
      ? getHomeCmsContentForAdmin()
      : Promise.resolve(null),
    shouldLoadMedia ? prisma.mediaAsset.count() : Promise.resolve(0),
    activeView === "media"
      ? prisma.mediaAsset.findMany({
          where: mediaWhere,
          orderBy: { createdAt: "desc" },
          skip: (mediaPage - 1) * mediaPageSize,
          take: mediaPageSize,
          select: {
            id: true,
            filename: true,
            originalName: true,
            contentType: true,
            sizeBytes: true,
            createdAt: true,
            deletingAt: true,
          },
        })
      : Promise.resolve([]),
    activeView === "overview"
      ? prisma.partner.count({ where: { isVisible: true } })
      : Promise.resolve(0),
    shouldLoadStories
      ? prisma.storyPost.findMany({
          where: storyWhere,
          orderBy: { updatedAt: "desc" },
          skip: (storyPage - 1) * storyPageSize,
          take: storyPageSize,
          select: {
            id: true,
            title: true,
            slug: true,
            excerpt: true,
            body: true,
            type: true,
            imagePath: true,
            imageAlt: true,
            seoTitle: true,
            seoDescription: true,
            status: true,
            publishedAt: true,
            updatedAt: true,
            category: { select: { id: true, name: true, slug: true } },
            tags: {
              orderBy: { tag: { name: "asc" } },
              select: { tag: { select: { id: true, name: true, slug: true } } },
            },
            revisions: {
              orderBy: { createdAt: "desc" },
              take: 10,
              select: { id: true, createdAt: true },
            },
          },
        })
      : Promise.resolve([]),
    shouldLoadStoryStats
      ? prisma.storyPost.groupBy({
          by: ["status"],
          _count: { _all: true },
        })
      : Promise.resolve([]),
    shouldLoadStoryStats
      ? prisma.storyPost.count({
          where: {
            status: "SCHEDULED",
            publishedAt: { lte: now },
          },
        })
      : Promise.resolve(0),
    shouldLoadPartners
      ? prisma.partner.findMany({
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          select: {
            id: true,
            name: true,
            logoPath: true,
            websiteUrl: true,
            sortOrder: true,
            isVisible: true,
          },
        })
      : Promise.resolve([]),
    shouldLoadTaxonomies
      ? prisma.storyCategory.findMany({
          orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
          select: {
            id: true,
            name: true,
            slug: true,
            _count: { select: { stories: true } },
          },
        })
      : Promise.resolve([]),
    shouldLoadTaxonomies
      ? prisma.storyTag.findMany({
          orderBy: { name: "asc" },
          select: {
            id: true,
            name: true,
            slug: true,
            _count: { select: { stories: true } },
          },
        })
      : Promise.resolve([]),
    shouldLoadTeam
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
            invitationSentAt: true,
            invitationAcceptedAt: true,
            accessTokens: {
              where: { purpose: "INVITATION", usedAt: null },
              orderBy: { createdAt: "desc" },
              take: 1,
              select: { expiresAt: true },
            },
          },
        })
      : Promise.resolve([]),
    shouldLoadActivity
      ? prisma.adminAuditLog.findMany({
          where: activityWhere,
          orderBy: { createdAt: "desc" },
          skip: activeView === "activity"
            ? (activityPage - 1) * activityPageSize
            : 0,
          take: activeView === "activity" ? activityPageSize : 8,
          select: {
            id: true,
            action: true,
            entity: true,
            entityId: true,
            metadata: true,
            createdAt: true,
            actor: { select: { email: true, role: true } },
          },
        })
      : Promise.resolve([]),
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
    ...(homeContent
      ? [
          {
            slug: "homepage",
            label: "Homepage · /",
            defaultJson: JSON.stringify(defaultHomeCmsContent),
            initialJson: JSON.stringify(
              homeContent.draftContent ?? homeContent.content,
            ),
            updatedAt: homeContent.updatedAt?.toISOString() ?? null,
            customized: homeContent.customized,
            hasDraft: Boolean(homeContent.draftContent),
            revisions: homeContent.revisions.map((revision) => ({
              id: revision.id,
              createdAt: revision.createdAt.toISOString(),
            })),
          },
        ]
      : []),
    ...pageContent.map((page) => ({
      slug: page.slug,
      label: `${page.eyebrow} · /${page.slug}`,
      defaultJson: JSON.stringify(sitePages[page.slug]),
      initialJson: JSON.stringify(page.draftContent ?? page.content),
      updatedAt: page.updatedAt?.toISOString() ?? null,
      customized: page.isCustomized,
      hasDraft: Boolean(page.draftContent),
      revisions: page.revisions.map((revision) => ({
        id: revision.id,
        createdAt: revision.createdAt.toISOString(),
      })),
    })),
  ];
  const inquiries: AdminInquiry[] = inquiryRows.map((inquiry) => ({
    ...inquiry,
    createdAt: inquiry.createdAt.toISOString(),
  }));
  const media: MediaAssetItem[] = mediaRows.map(({ deletingAt, ...asset }) => ({
    ...asset,
    deleting: deletingAt !== null,
    createdAt: asset.createdAt.toISOString(),
  }));
  const storyItems: AdminStoryItem[] = storyRows.map((story) => ({
    ...story,
    tags: story.tags.map(({ tag }) => tag),
    status:
      story.status === "SCHEDULED" &&
      story.publishedAt !== null &&
      story.publishedAt <= now
        ? "PUBLISHED"
        : story.status,
    publishedAt: story.publishedAt?.toISOString() ?? null,
    updatedAt: story.updatedAt.toISOString(),
    revisions: story.revisions.map((revision) => ({
      id: revision.id,
      createdAt: revision.createdAt.toISOString(),
    })),
  }));
  const partners: AdminPartner[] = partnerRows;
  const categories: TaxonomyItem[] = categoryRows.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    usageCount: category._count.stories,
  }));
  const tags: TaxonomyItem[] = tagRows.map((tag) => ({
    id: tag.id,
    name: tag.name,
    slug: tag.slug,
    usageCount: tag._count.stories,
  }));
  const storyCounts = {
    DRAFT: storyStatusRows.find((row) => row.status === "DRAFT")?._count._all ?? 0,
    SCHEDULED: Math.max(
      0,
      (storyStatusRows.find((row) => row.status === "SCHEDULED")?._count._all ??
        0) - dueStoryCount,
    ),
    PUBLISHED:
      (storyStatusRows.find((row) => row.status === "PUBLISHED")?._count._all ??
        0) + dueStoryCount,
    ARCHIVED:
      storyStatusRows.find((row) => row.status === "ARCHIVED")?._count._all ?? 0,
  } satisfies Record<StoryStatus, number>;
  const members: AdminMember[] = memberRows.map((member) => ({
    ...member,
    createdAt: member.createdAt.toISOString(),
    lastLoginAt: member.lastLoginAt?.toISOString() ?? null,
    invitationSentAt: member.invitationSentAt?.toISOString() ?? null,
    invitationAcceptedAt: member.invitationAcceptedAt?.toISOString() ?? null,
    invitationExpiresAt: member.accessTokens[0]?.expiresAt.toISOString() ?? null,
    invitationExpired:
      !member.accessTokens[0] || member.accessTokens[0].expiresAt <= now,
  }));

  return (
    <main className={styles.adminPage}>
      <div className={styles.shell}>
        <AdminSidebar
          activeView={activeView}
          canManageInquiries={canManageInquiries}
          canManageTeam={canManageTeam}
          email={admin.email}
          newInquiryCount={
            shouldLoadInquiryStats ? counts.NEW : newInquiryCount
          }
        />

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

                <section className={styles.contentWorkspace}>
                  <div className={styles.panelHeading}>
                    <div>
                      <p className={styles.panelEyebrow}>CONTENT WORKSPACE</p>
                      <h2>Manage your website</h2>
                      <p className={styles.panelDescription}>
                        Jump straight to pages, editorial content, partners, or
                        uploaded media.
                      </p>
                    </div>
                  </div>
                  <div className={styles.contentActionGrid}>
                    <Link
                      className={styles.contentActionCard}
                      href="/admin?view=site-content"
                    >
                      <span className={styles.contentActionIcon} aria-hidden="true">
                        ▤
                      </span>
                      <strong>Website pages</strong>
                      <small>{Object.keys(sitePages).length + 1} editable pages</small>
                      <span className={styles.contentActionLink}>Manage pages →</span>
                    </Link>
                    <Link
                      className={styles.contentActionCard}
                      href="/admin?view=stories"
                    >
                      <span className={styles.contentActionIcon} aria-hidden="true">
                        ▧
                      </span>
                      <strong>Stories &amp; news</strong>
                      <small>
                        {storyCounts.DRAFT} drafts · {storyCounts.SCHEDULED} scheduled ·{" "}
                        {storyCounts.PUBLISHED} published
                      </small>
                      <span className={styles.contentActionLink}>Open newsroom →</span>
                    </Link>
                    <Link
                      className={styles.contentActionCard}
                      href="/admin?view=partners"
                    >
                      <span className={styles.contentActionIcon} aria-hidden="true">
                        ◉
                      </span>
                      <strong>Partner directory</strong>
                      <small>{visiblePartnerCount} visible in the carousel</small>
                      <span className={styles.contentActionLink}>Manage partners →</span>
                    </Link>
                    <Link
                      className={styles.contentActionCard}
                      href="/admin?view=media"
                    >
                      <span className={styles.contentActionIcon} aria-hidden="true">
                        ▣
                      </span>
                      <strong>Media library</strong>
                      <small>{totalMediaAssets} uploaded images</small>
                      <span className={styles.contentActionLink}>Browse media →</span>
                    </Link>
                  </div>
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
                      <span className={styles.headingCount}>{inquiryResultCount}</span>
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
                <InquiryTable
                  currentPage={inquiryPage}
                  inquiries={inquiries}
                  pageCount={inquiryPageCount}
                  searchTerm={inquirySearch}
                  statusFilter={inquiryStatus}
                  totalCount={inquiryResultCount}
                />
              </section>
            )}

            {activeView === "site-content" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>CONTENT STUDIO</p>
                    <h2>Website pages</h2>
                    <p className={styles.panelDescription}>
                      Edit page copy, section order, cards, links, images, and
                      SEO. Save a private draft, preview it, then publish when ready.
                    </p>
                  </div>
                  <span className={styles.publishedCount}>
                    {editors.length} pages
                  </span>
                </div>
                <JsonDocumentEditor
                  pages={editors}
                />
              </section>
            )}

            {activeView === "stories" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>EDITORIAL WORKSPACE</p>
                    <h2>Stories &amp; news</h2>
                    <p className={styles.panelDescription}>
                      Draft privately, preview safely, schedule a release, or
                      publish a story when it is ready.
                    </p>
                    <p className={styles.legacyContentNotice}>
                      Existing impact articles keep their original URLs and are
                      still managed under Website pages.{" "}
                      <Link href="/admin?view=site-content">
                        Open the page manager
                      </Link>
                      .
                    </p>
                  </div>
                  <Link
                    className={styles.inlineLink}
                    href="/stories"
                    rel="noreferrer"
                    target="_blank"
                  >
                    View public stories <span aria-hidden="true">↗</span>
                  </Link>
                </div>
                <StoryManager
                  categories={categories}
                  currentPage={storyPage}
                  pageCount={storyPageCount}
                  searchTerm={storySearch}
                  stories={storyItems}
                  tags={tags}
                  totalCount={storyResultCount}
                />
              </section>
            )}

            {activeView === "taxonomies" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>EDITORIAL TAXONOMY</p>
                    <h2>Categories and topics</h2>
                    <p className={styles.panelDescription}>
                      Manage the categories and topics used by stories and
                      public filters. Deleting a category with stories is blocked.
                    </p>
                  </div>
                </div>
                <StoryTaxonomyManager categories={categories} tags={tags} />
              </section>
            )}

            {activeView === "partners" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>PARTNER DIRECTORY</p>
                    <h2>Manage carousel partners</h2>
                    <p className={styles.panelDescription}>
                      Update logos, control visibility, and set the order shown
                      across the website.
                    </p>
                  </div>
                  <span className={styles.publishedCount}>
                    {partners.filter((partner) => partner.isVisible).length} visible
                  </span>
                </div>
                <PartnerManager partners={partners} />
              </section>
            )}

            {activeView === "media" && (
              <section className={styles.panel}>
                <div className={styles.panelHeading}>
                  <div>
                    <p className={styles.panelEyebrow}>ASSET MANAGEMENT</p>
                    <h2>Media library</h2>
                    <p className={styles.panelDescription}>
                      Upload images and select them directly from page, story,
                      and partner editors.
                    </p>
                  </div>
                </div>
                <MediaLibrary
                  currentPage={mediaPage}
                  initialAssets={media}
                  pageCount={mediaPageCount}
                  searchTerm={mediaSearch}
                  totalCount={mediaResultCount}
                />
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
                    <p className={styles.panelDescription}>
                      {activityResultCount} matching events, with the actor,
                      action, and affected record.
                    </p>
                  </div>
                </div>
                <form className={styles.tableTools} action="/admin" method="get">
                  <input type="hidden" name="view" value="activity" />
                  <label className={styles.searchField}>
                    <span className={styles.srOnly}>Search activity</span>
                    <input
                      autoComplete="off"
                      id="activity-search"
                      name="activitySearch"
                      placeholder="Search action, user, or record"
                      type="search"
                      defaultValue={activitySearch}
                    />
                  </label>
                  <button className={styles.secondaryButton} type="submit">
                    Search
                  </button>
                </form>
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
                            · {activity.entity} ·{" "}
                            {activityTarget(activity.metadata, activity.entityId)}
                          </small>
                        </span>
                        <time dateTime={activity.createdAt.toISOString()}>
                          {activity.createdAt.toLocaleString("en-IN")}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
                <AdminPagination
                  currentPage={activityPage}
                  pageCount={activityPageCount}
                  query={{ activitySearch, view: "activity" }}
                  totalCount={activityResultCount}
                />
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
  searchParams: Promise<{
    view?: string | string[];
    page?: string | string[];
    storyPage?: string | string[];
    storySearch?: string | string[];
    mediaSearch?: string | string[];
  }>;
}) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <AdminDashboard searchParams={searchParams} />
    </Suspense>
  );
}
