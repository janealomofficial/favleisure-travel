"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import type { Profile, UserRole } from "@/types/database";

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState<Profile[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<UserRole>("editor");
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: true });
    setUsers((data as Profile[]) ?? []);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const invite = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, full_name: fullName, role }),
    });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      toast({ type: "error", title: "Could not add user", description: data.error });
      return;
    }
    toast({ type: "success", title: "Staff user created" });
    setEmail("");
    setPassword("");
    setFullName("");
    load();
  };

  const changeRole = async (id: string, nextRole: UserRole) => {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, role: nextRole }),
    });
    if (!res.ok) {
      toast({ type: "error", title: "Role update failed" });
      return;
    }
    toast({ type: "success", title: "Role updated" });
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-medium text-ink">Staff users</h1>
        <p className="mt-1 text-sm text-slate">
          Admin-only access to invite editors and manage CMS roles.
        </p>
      </div>

      <form
        onSubmit={invite}
        className="grid gap-3 rounded-2xl border border-line bg-paper p-5 sm:grid-cols-2 lg:grid-cols-5 lg:items-end"
      >
        <div>
          <label className="block text-xs font-semibold text-ink">Full name</label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink">Temporary password</label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-ink">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-line px-3 text-sm"
          >
            <option value="editor">Editor</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <Button type="submit" loading={saving}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          Add staff
        </Button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-paper">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-mist text-xs text-slate">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3 text-right">Change role</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3 font-semibold text-ink">
                  {u.full_name || u.id}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={u.role === "admin" ? "fjord" : "neutral"}>
                    {u.role}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  <select
                    value={u.role}
                    onChange={(e) => changeRole(u.id, e.target.value as UserRole)}
                    className="min-h-[36px] rounded-xl border border-line px-3 text-xs"
                  >
                    <option value="editor">editor</option>
                    <option value="admin">admin</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
