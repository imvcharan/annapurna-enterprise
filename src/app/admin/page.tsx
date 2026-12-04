import { Suspense } from "react";
import Link from "next/link";
import { logoutAdmin, updateInquiryStatus } from "./actions";
import SiteContentEditor from "@/components/admin/site-content-editor";
import { requireSuperadmin } from "@/lib/admin-session";
import { prisma } from "@/lib/prisma";
import { defaultSiteContent, getSiteContent } from "@/lib/site-content";
import styles from "./admin.module.css";

export default function AdminPage() {
  return (
    <Suspense
      fallback={<main className={styles.page}>Loading admin dashboard...</main>}
    >
      <AdminDashboard />
    </Suspense>
  );
}

async function AdminDashboard() {
  const admin = await requireSuperadmin();
  const [inquiries, siteContent] = await Promise.all([
    prisma.inquiry.findMany({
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
    }),
    getSiteContent(),
  ]);
  const content = siteContent ?? defaultSiteContent;

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <header className={styles.header}>
          <div>
            <h1>Website admin</h1>
            <p>Signed in as {admin.email}</p>
          </div>
          <div className={styles.headerActions}>
            <Link href="/">View website</Link>
            <form action={logoutAdmin}>
              <button type="submit">Sign out</button>
            </form>
          </div>
        </header>

        <section className={styles.panel}>
          <h2>Homepage content</h2>
          <SiteContentEditor content={content} />
        </section>

        <section className={styles.panel}>
          <h2>Inquiries ({inquiries.length})</h2>
          {inquiries.length === 0 ? (
            <p>No inquiries received yet.</p>
          ) : (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>Received</th>
                    <th>Contact</th>
                    <th>Request</th>
                    <th>Message</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {inquiries.map((inquiry) => (
                    <tr key={inquiry.id}>
                      <td>
                        {inquiry.createdAt.toLocaleDateString()}
                        <br />
                        {inquiry.type === "QUOTE" ? "Quote" : "General"}
                      </td>
                      <td>
                        <strong>{inquiry.name}</strong>
                        <br />
                        <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
                        {inquiry.phone && (
                          <>
                            <br />
                            {inquiry.phone}
                          </>
                        )}
                      </td>
                      <td>
                        <strong>{inquiry.subject}</strong>
                        {inquiry.details && (
                          <>
                            <br />
                            {inquiry.details}
                          </>
                        )}
                      </td>
                      <td>{inquiry.message}</td>
                      <td>
                        <form
                          action={updateInquiryStatus}
                          className={styles.statusForm}
                        >
                          <input name="id" type="hidden" value={inquiry.id} />
                          <select defaultValue={inquiry.status} name="status">
                            <option value="NEW">New</option>
                            <option value="IN_PROGRESS">In progress</option>
                            <option value="RESOLVED">Resolved</option>
                          </select>
                          <button type="submit">Save</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
