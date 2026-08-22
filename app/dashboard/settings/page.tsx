"use client";

import { useState } from "react";
import { useToast } from "@/components/Toast";

export default function SettingsPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const { show } = useToast();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      show("New passwords don't match.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Update failed");
      show("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (e: any) {
      show(e.message, "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-lg">
      <h1 className="font-display text-2xl md:text-3xl font-semibold">Settings</h1>
      <p className="text-slate-400 mt-1 text-sm">Manage your dashboard login.</p>

      <form onSubmit={handleSubmit} className="glass p-6 md:p-8 mt-6 flex flex-col gap-4">
        <h2 className="font-medium text-slate-100">Change password</h2>
        <label className="block">
          <span className="field-label">Current password</span>
          <input
            type="password"
            required
            className="field-input"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="field-label">New password</span>
          <input
            type="password"
            required
            minLength={8}
            className="field-input"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="field-label">Confirm new password</span>
          <input
            type="password"
            required
            minLength={8}
            className="field-input"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </label>
        <button type="submit" disabled={saving} className="btn-primary self-start mt-2">
          {saving ? "Updating…" : "Update password"}
        </button>
      </form>
    </div>
  );
}
