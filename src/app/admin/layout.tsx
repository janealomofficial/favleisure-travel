import React from "react";
import type { Metadata } from "next";
import { requireStaff } from "@/lib/queries/admin";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "Admin CMS",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await requireStaff();

  return (
    <AdminShell profile={profile} email={user.email}>
      {children}
    </AdminShell>
  );
}
