"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { SEASONS, SHIFTS } from "@/lib/data";
import { formatters, translate } from "@/lib/i18n";
import { supabase, type BookingRow } from "@/lib/supabase";
import { AlertIcon } from "./Icons";

// The admin area is English-only.
const t = (k: string) => translate("en", k);
const { money, fRange, fTime } = formatters("en");

const periodLabel = (id: string) => {
  const p = SEASONS.flatMap((s) => s.periods).find((x) => x.id === id);
  return p ? fRange(p.start, p.end) : id;
};
const shiftLabel = (id: string) => {
  const s = SHIFTS.find((x) => x.id === id);
  return s ? `${t("sh_" + s.id)}, ${fTime(s.from)}` : id;
};
const when = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function Admin() {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!supabase) { setChecking(false); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setChecking(false); });
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase) {
    return (
      <div className="admin">
        <h1>Admin</h1>
        <div className="alert warn" role="alert"><AlertIcon /><span>
          Supabase isn’t set up yet. Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to <code>.env.local</code>, then restart or rebuild the site.
        </span></div>
      </div>
    );
  }
  if (checking) return <div className="admin"><p className="lead">Loading…</p></div>;
  return session ? <Bookings email={session.user.email ?? ""} /> : <SignIn />;
}

function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy || !supabase) return;
    setBusy(true); setError(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) setError(error.message === "Invalid login credentials" ? "Wrong email or password." : error.message);
  };

  return (
    <div className="admin admin-signin">
      <h1>Admin sign-in</h1>
      <p className="lead">Sign in to see bookings.</p>
      {error && <div className="alert" role="alert"><AlertIcon /><span>{error}</span></div>}
      <form className="card pad" onSubmit={submit}>
        <div className="field">
          <label htmlFor="aemail">Email</label>
          <input id="aemail" type="email" autoComplete="username" dir="ltr" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field" style={{ marginTop: 12 }}>
          <label htmlFor="apass">Password</label>
          <input id="apass" type="password" autoComplete="current-password" dir="ltr" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <button className="btn block" style={{ marginTop: 20 }} disabled={busy} aria-busy={busy || undefined}>
          {busy ? <><span className="spin" />Signing in…</> : "Sign in"}
        </button>
      </form>
    </div>
  );
}

function Bookings({ email }: { email: string }) {
  const [rows, setRows] = useState<BookingRow[] | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [period, setPeriod] = useState("all");
  const [q, setQ] = useState("");

  const load = useCallback(async () => {
    if (!supabase) return;
    setError(null);
    const [adm, bk] = await Promise.all([
      supabase.from("admins").select("user_id").limit(1),
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
    ]);
    if (adm.error || bk.error) { setError((adm.error ?? bk.error)!.message); return; }
    setIsAdmin((adm.data?.length ?? 0) > 0);
    setRows(bk.data as BookingRow[]);
  }, []);

  useEffect(() => { load(); }, [load]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return (rows ?? []).filter((b) =>
      (period === "all" || b.period === period) &&
      (!needle || [b.ref, b.parent_name, b.parent_phone, ...b.kids.map((k) => k.name)].some((v) => v.toLowerCase().includes(needle))));
  }, [rows, period, q]);

  const totals = useMemo(() => ({
    bookings: shown.length,
    kids: shown.reduce((n, b) => n + b.kids.length, 0),
    revenue: shown.reduce((n, b) => n + Number(b.total), 0),
  }), [shown]);

  const exportCsv = () => {
    const cell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const head = ["Ref", "Booked", "Season", "Period", "Shift", "Children", "Parent", "Phone", "Method", "Discount %", "Total KWD"];
    const lines = shown.map((b) => [
      b.ref, when(b.created_at), t("s_" + b.season), periodLabel(b.period), shiftLabel(b.shift),
      b.kids.map((k) => `${k.name} (${k.age}, ${t("g_" + k.group)})`).join("; "),
      b.parent_name, b.parent_phone, b.method.toUpperCase(), b.discount_pct, Number(b.total).toFixed(3),
    ].map(cell).join(","));
    const blob = new Blob(["﻿" + [head.map(cell).join(","), ...lines].join("\r\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const signOut = () => supabase?.auth.signOut();

  const top = (
    <div className="admin-top">
      <h1>Bookings</h1>
      <div className="admin-who"><span>{email}</span><button className="edit" onClick={signOut}>Sign out</button></div>
    </div>
  );

  if (error) return <div className="admin">{top}<div className="alert" role="alert"><AlertIcon /><span>Couldn’t load bookings: {error}</span></div><button className="btn ghost" onClick={load}>Try again</button></div>;
  if (rows === null) return <div className="admin">{top}<p className="lead">Loading bookings…</p></div>;
  if (!isAdmin) return (
    <div className="admin">{top}
      <div className="alert warn" role="alert"><AlertIcon /><span>This account isn’t an admin. Add it to the <code>admins</code> table in Supabase (see <code>supabase/schema.sql</code>, step 4).</span></div>
    </div>
  );

  return (
    <div className="admin">
      {top}
      <div className="admin-stats">
        <div className="card pad"><small>Bookings</small><b>{totals.bookings}</b></div>
        <div className="card pad"><small>Children</small><b>{totals.kids}</b></div>
        <div className="card pad"><small>Revenue</small><b>{money(totals.revenue)}</b></div>
      </div>

      <div className="admin-tools">
        <div className="field">
          <label htmlFor="aperiod">Period</label>
          <select id="aperiod" value={period} onChange={(e) => setPeriod(e.target.value)}>
            <option value="all">All periods</option>
            {SEASONS.filter((s) => s.periods.length).map((s) => (
              <optgroup key={s.id} label={t("s_" + s.id)}>
                {s.periods.map((p) => <option key={p.id} value={p.id}>{fRange(p.start, p.end)}</option>)}
              </optgroup>
            ))}
          </select>
        </div>
        <div className="field grow">
          <label htmlFor="aq">Search</label>
          <input id="aq" type="search" placeholder="Name, phone or ref" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <button className="btn ghost" onClick={load}>Refresh</button>
        <button className="btn ghost" onClick={exportCsv} disabled={!shown.length}>Export CSV</button>
      </div>

      {shown.length === 0 ? (
        <div className="card pad"><p className="lead" style={{ margin: 0 }}>{rows.length ? "No bookings match." : "No bookings yet."}</p></div>
      ) : (
        <div className="card admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr><th>Ref</th><th>Booked</th><th>Class</th><th>Children</th><th>Parent</th><th className="num">Total</th></tr>
            </thead>
            <tbody>
              {shown.map((b) => (
                <tr key={b.id}>
                  <td><span className="ref">{b.ref}</span></td>
                  <td className="nowrap">{when(b.created_at)}</td>
                  <td>{t("s_" + b.season)}<br /><small>{periodLabel(b.period)} · {shiftLabel(b.shift)}</small></td>
                  <td>{b.kids.map((k, i) => <div key={i}>{k.name} <small>({k.age}, {t("g_" + k.group)})</small></div>)}</td>
                  <td>{b.parent_name}<br /><small><a href={`tel:${b.parent_phone}`} dir="ltr">{b.parent_phone}</a></small></td>
                  <td className="num nowrap">{money(Number(b.total))}<br /><small>{b.method.toUpperCase()}{b.discount_pct ? ` · −${b.discount_pct}%` : ""}</small></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
