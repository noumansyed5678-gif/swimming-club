"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { GROUPS, KID_COLORS, MAX_KIDS, PRICE, SHIFTS, SPOTS, groupFor, periodFull, type ShiftId } from "@/lib/data";
import { saveBooking } from "@/lib/supabase";
import { blankKid, useClub, type Kid } from "./App";
import { AlertIcon, Arrow, Back, Calendar, Check, Chevron, Gift, Lock } from "./Icons";

/* ---------------- Shared pieces ---------------- */

// Send the visitor back when an earlier step hasn't been completed (e.g. a deep link or refresh)
function useGuard(redirectTo: string | null) {
  const router = useRouter();
  const { ready } = useClub();
  useEffect(() => { if (ready && redirectTo !== null) router.replace(redirectTo); }, [ready, redirectTo, router]);
  return ready && redirectTo === null;
}

// Move focus to the page heading on arrival so screen readers announce the new step
function useFocusHeading(ok: boolean) {
  useEffect(() => { if (ok) document.querySelector<HTMLElement>("main h1")?.focus({ preventScroll: true }); }, [ok]);
}

function StepsBar({ i }: { i: number }) {
  const { t } = useClub();
  const keys = ["season", "time", "kids", "pay"];
  return (
    <nav aria-label={t("step", { a: i + 1, b: 4 })}>
      <ol className="steps">
        {keys.map((k, j) => (
          <li key={k} className={j < i ? "st-done" : j === i ? "st-now" : ""} aria-current={j === i ? "step" : undefined}>
            <div className="bar" /><span className="lbl">{t("step_" + k)}</span>
          </li>
        ))}
      </ol>
    </nav>
  );
}

function BackBtn({ to }: { to: string }) {
  const { t } = useClub();
  const router = useRouter();
  return (
    <button className="iconbtn plain" onClick={() => router.push(to)} aria-label={t("back")} style={{ marginInlineStart: -8, marginTop: 8 }}>
      <Back /><span>{t("back")}</span>
    </button>
  );
}

function Dialog({ children, className, role = "dialog", onClose }: { children: React.ReactNode; className?: string; role?: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    // Native <dialog>: focus trap, Esc to close and top layer come for free
    <dialog ref={ref} className={className} role={role} aria-labelledby="dlgT" onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) ref.current.close(); /* tap outside closes */ }}>
      {children}
    </dialog>
  );
}
const closeDialog = (e: React.MouseEvent<HTMLElement>) => e.currentTarget.closest("dialog")?.close();

function TotalsLines() {
  const { t, money, price: p } = useClub();
  return (
    <>
      <div className="ln"><dt>{t("step_kids")}</dt><dd>{t("subtotal", { n: p.n, p: money(PRICE) })}</dd></div>
      {p.pct > 0 && <div className="ln disc"><dt>{t("familyDisc", { p: p.pct })}</dt><dd>−{money(p.off)}</dd></div>}
      <div className="ln total"><dt>{t("totalLbl")}</dt><dd>{money(p.total)}</dd></div>
    </>
  );
}

function SideSummary({ withKids }: { withKids?: boolean }) {
  const { t, season: s, period: p, shift: sh, fRange, fTime } = useClub();
  return (
    <div className="card pad side-card sum">
      <h3>{t("summary")}</h3>
      <dl>
        <div className="ln"><dt>{t("step_season")}</dt><dd>{t("s_" + s!.id)}</dd></div>
        <div className="ln"><dt>{t("period")}</dt><dd>{p ? fRange(p.start, p.end) : "—"}</dd></div>
        <div className="ln"><dt>{t("classTime")}</dt><dd>{sh ? `${t("sh_" + sh.id)}, ${fTime(sh.from)}` : "—"}</dd></div>
        {withKids && <TotalsLines />}
      </dl>
    </div>
  );
}

function RewardBanner({ pop }: { pop?: boolean }) {
  const { t, money, price: p } = useClub();
  if (p.pct)
    return (
      <div className={`reward on ${pop ? "pop" : ""}`}>
        <div className="ic"><Gift color="#fff" /></div>
        <div><b>{t("rewardT", { p: p.pct })}</b><span>{t("rewardS", { x: money(p.off) })}</span></div>
      </div>
    );
  return (
    <div className="reward off">
      <div className="ic"><Gift color="#A4513F" /></div>
      <div><b>{t("nudge1")}</b><span>{t("rewardNudgeS")}</span></div>
    </div>
  );
}

const kidsValid = (kids: Kid[]) => kids.every((k) => k.name.trim() && k.age && groupFor(+k.age));

/* ---------------- Step 2 — Pick period + shift ---------------- */

export function TimeScreen() {
  const { t, S, update, toast, season: s, period, shift, spotsNow, fRange, fDate, fTime } = useClub();
  const router = useRouter();
  const ok = useGuard(s ? null : "/");
  useFocusHeading(ok);
  if (!ok || !s) return null;

  if (!s.periods.length) {
    return (
      <>
        <BackBtn to="/" /><StepsBar i={1} />
        <div className="card state">
          <div className="ic"><Calendar /></div>
          <h1 style={{ fontSize: 22 }} tabIndex={-1}>{t("emptyT")}</h1>
          <p>{t("emptyS", { s: t("s_" + s.id), d: fDate(s.opens!, true) })}</p>
          <div style={{ display: "grid", gap: 12, maxWidth: 340, margin: "0 auto" }}>
            <button className="btn block" onClick={() => toast(t("notified"))}>{t("notify")}</button>
            <button className="btn ghost block" onClick={() => router.push("/")}>{t("otherSeason")}</button>
          </div>
        </div>
      </>
    );
  }

  const canGo = !!(period && shift && spotsNow > 0);
  return (
    <>
      <BackBtn to="/" /><StepsBar i={1} />
      <div className="flow">
        <section>
          <h1 tabIndex={-1}>{t("timeT")}</h1>
          <p className="lead">{t("timeLead", { s: t("s_" + s.id) })}</p>
          <div className="label" id="perL">{t("period")}</div>
          <div role="group" aria-labelledby="perL">
            {s.periods.map((p, i) => {
              const all = periodFull(p.id);
              return (
                <button key={p.id} className="option" aria-pressed={S.period === p.id} disabled={all}
                  onClick={() => update((st) => ({ period: p.id, shift: st.shift && SPOTS[p.id][st.shift] === 0 ? null : st.shift }))}>
                  <span className="radio" />
                  <span className="o-main"><b>{t("period")} {i + 1}</b><span>{fRange(p.start, p.end)} · {t("classes12")}</span></span>
                  {all && <span className="badge b-soon">{t("periodFull")}</span>}
                </button>
              );
            })}
          </div>
          <div className="label block-gap" id="shL">{t("classTime")}</div>
          <div className="shift-grid" role="group" aria-labelledby="shL">
            {SHIFTS.map((sh) => {
              const n = S.period ? SPOTS[S.period][sh.id] : null;
              return (
                <button key={sh.id} className="shift" aria-pressed={S.shift === sh.id} disabled={n === 0} onClick={() => update({ shift: sh.id as ShiftId })}>
                  <b>{t("sh_" + sh.id)}</b><span dir="auto">{fTime(sh.from)}</span><span>{t("d_" + sh.days)}</span>
                  {n === 0 ? <em>{t("full")}</em> : n !== null && n <= 3 ? <em>{t("left", { n })}</em> : null}
                </button>
              );
            })}
          </div>
        </section>
        <aside className="side">
          <SideSummary />
          <div className="actionbar"><div className="inner">
            {canGo
              ? <div className="tot"><small>{t("sel")}</small><b style={{ fontSize: 15 }}>{t("sh_" + S.shift)} · {fDate(period!.start)}</b></div>
              : <span className="hint">{t(period ? "pickTime" : "pickBoth")}</span>}
            <button className="btn" disabled={!canGo} onClick={() => router.push("/children")}>{t("cont")} <Arrow /></button>
          </div></div>
        </aside>
      </div>
    </>
  );
}

/* ---------------- Step 3 — Children + family reward ---------------- */

export function KidsScreen() {
  const { t, S, update, announce, season, period, shift, spotsNow, price, money, fRange, fTime } = useClub();
  const router = useRouter();
  const ok = useGuard(period && shift ? null : season ? "/time" : "/");
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [confirming, setConfirming] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [pop, setPop] = useState(false);
  const lastPct = useRef<number | null>(null);
  const lastLen = useRef<number | null>(null);
  const max = Math.min(MAX_KIDS, spotsNow);

  // On arrival, jump straight to the first empty name
  useEffect(() => {
    if (!ok) return;
    const i = S.kids.findIndex((k) => !k.name);
    const el = i >= 0 ? document.getElementById("n" + i) : document.querySelector<HTMLElement>("main h1");
    el?.focus({ preventScroll: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ok]);

  // Celebrate when the family discount goes up
  useEffect(() => {
    if (!ok) return;
    const prev = lastPct.current;
    lastPct.current = price.pct;
    if (prev !== null && price.pct > prev) { setPop(true); announce(t("rewardT", { p: price.pct })); } else setPop(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [price.pct, ok]);

  // Focus the new child's name field after adding one
  useEffect(() => {
    if (!ok) return;
    if (lastLen.current !== null && S.kids.length > lastLen.current) document.getElementById("n" + (S.kids.length - 1))?.focus();
    lastLen.current = S.kids.length;
  }, [S.kids.length, ok]);

  if (!ok) return null;

  const setKid = (i: number, patch: Partial<Kid>) => update((st) => ({ kids: st.kids.map((k, j) => (j === i ? { ...k, ...patch } : k)) }));
  const more = () => { if (S.kids.length < max) update((st) => ({ kids: [...st.kids, blankKid()] })); };
  const less = () => update((st) => ({ kids: st.kids.length > 1 ? st.kids.slice(0, -1) : st.kids }));
  const askLess = () => {
    const k = S.kids[S.kids.length - 1];
    if (S.kids.length > 1 && (k.name.trim() || k.age)) setConfirming(true); // ask before throwing away typed details
    else less();
  };

  const validate = () => {
    const b: Record<string, boolean> = {};
    let first: string | null = null;
    S.kids.forEach((k, i) => {
      b["n" + i] = !k.name.trim();
      b["a" + i] = !k.age || !groupFor(+k.age);
      if (!first && b["n" + i]) first = "n" + i;
      if (!first && b["a" + i]) first = "a" + i;
    });
    setBad(b);
    if (first) { document.getElementById(first)?.focus(); return false; }
    return true;
  };
  const toPay = () => { if (validate()) router.push("/pay"); };

  const onEnter = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key !== "Enter") return;
    e.preventDefault();
    const ins = Array.from(document.querySelectorAll<HTMLInputElement>(".kid input"));
    const i = ins.indexOf(e.currentTarget);
    if (i < ins.length - 1) ins[i + 1].focus(); else toPay();
  };

  const lastKid = S.kids[S.kids.length - 1];

  return (
    <>
      <BackBtn to="/time" /><StepsBar i={2} />
      <div className="flow">
        <section>
          <h1 tabIndex={-1}>{t("kidsT")}</h1>
          <p className="lead">{t("kidsLead")}</p>
          <div className="card pad">
            <div className="counter">
              <b id="cntL">{t("howMany")}</b>
              <div className="stepper" role="group" aria-labelledby="cntL">
                <button aria-label={t("less")} disabled={S.kids.length <= 1} onClick={askLess}>−</button>
                <output aria-live="polite">{S.kids.length}</output>
                <button aria-label={t("more")} disabled={S.kids.length >= max} onClick={more}>+</button>
              </div>
            </div>
            {spotsNow <= 3 && <div className="alert warn" style={{ margin: "12px 0 0" }}>{t("spotsWarn", { n: spotsNow })}</div>}
            <div aria-live="polite"><RewardBanner key={price.pct} pop={pop} /></div>
          </div>

          {S.kids.map((k, i) => (
            <div className="card kid" key={i}>
              <div className="kid-head">
                <span className="avatar" style={{ background: KID_COLORS[i] }}>{k.name.trim().charAt(0).toUpperCase() || i + 1}</span>
                <b>{t("child", { n: i + 1 })}</b>
              </div>
              <div className="fields">
                <div className={`field ${bad["n" + i] ? "bad" : ""}`}>
                  <label htmlFor={"n" + i}>{t("name")}</label>
                  <input id={"n" + i} value={k.name} placeholder={t("namePh")} autoComplete="off" autoCapitalize="words" enterKeyHint="next" maxLength={30}
                    onChange={(e) => { setKid(i, { name: e.target.value }); setBad((b) => ({ ...b, ["n" + i]: false })); }} onKeyDown={onEnter} />
                  <div className="err">{t("errName")}</div>
                </div>
                <div className={`field ${bad["a" + i] ? "bad" : ""}`}>
                  <label htmlFor={"a" + i}>{t("age")}</label>
                  <input id={"a" + i} value={k.age} inputMode="numeric" pattern="[0-9]*" maxLength={2} enterKeyHint={i < S.kids.length - 1 ? "next" : "done"}
                    onChange={(e) => {
                      const age = e.target.value.replace(/\D/g, "");
                      setKid(i, { age, group: groupFor(+age)?.id ?? null });
                      setBad((b) => ({ ...b, ["a" + i]: false }));
                    }} onKeyDown={onEnter} />
                  <div className="err">{t("errAge")}</div>
                </div>
              </div>
              <div className="groups">
                <div className="label">{t("group")}</div>
                {k.age === "" ? <div className="hint">{t("groupHint")}</div> : (
                  <div className="chips">
                    {GROUPS.map((g) => (
                      <button key={g.id} className="chip" aria-pressed={k.group === g.id} onClick={() => setKid(i, { group: g.id })}>
                        {t("g_" + g.id)} <small>{t("ages", { a: g.min, b: g.max })}</small>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </section>
        <aside className="side">
          <SideSummary withKids />
          <div className="actionbar"><div className="inner">
            <button type="button" className="tot tot-btn" aria-haspopup="dialog" onClick={() => setSheet(true)}>
              <small>
                {t("total")}
                {price.pct > 0 && <> · <span style={{ color: "var(--terra)", fontWeight: 700 }}>−{price.pct}%</span> <s style={{ margin: 0 }}>{money(price.sub)}</s></>}
                {" "}<span className="mobile-only" style={{ display: "inline-flex", alignItems: "center", color: "var(--pool-700)", fontWeight: 700 }}>{t("details2")}<Chevron up /></span>
              </small>
              <b>{money(price.total)}</b>
            </button>
            <button className="btn" onClick={toPay}>{t("cont")} <Arrow /></button>
          </div></div>
        </aside>
      </div>

      {confirming && (
        <Dialog className="confirm" role="alertdialog" onClose={() => setConfirming(false)}>
          <div className="modal">
            <h2 id="dlgT">{t("rmT", { n: lastKid.name.trim() || t("child", { n: S.kids.length }) })}</h2>
            <p>{t("rmS")}</p>
            <div className="acts">
              <button className="btn ghost" autoFocus onClick={closeDialog}>{t("keep")}</button>
              <button className="btn danger" onClick={(e) => { closeDialog(e); less(); }}>{t("rmYes")}</button>
            </div>
          </div>
        </Dialog>
      )}

      {sheet && (
        <Dialog className="drawer" onClose={() => setSheet(false)}>
          <div className="sheet">
            <div className="grab" />
            <h2 id="dlgT" style={{ fontSize: 19, marginBottom: 4 }}>{t("breakdown")}</h2>
            <div className="sum">
              <p className="kids-ln">{t("s_" + season!.id)} · {fRange(period!.start, period!.end)}<br />{t("sh_" + shift!.id)}, {fTime(shift!.from)} · {t("d_" + shift!.days)}</p>
              <dl style={{ marginTop: 8 }}><TotalsLines /></dl>
            </div>
            <button className="btn block" style={{ marginTop: 16 }} onClick={closeDialog}>{t("close")}</button>
          </div>
        </Dialog>
      )}
    </>
  );
}

/* ---------------- Step 4 — Review + pay ---------------- */

const DECLINE_CARD = "4000000000000002";
const newRef = () => "SWC-" + Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b % 32]).join("");

export function PayScreen() {
  const { t, S, update, announce, remember, setRemember, season: s, period: pr, shift: sh, price: p, money, fRange, fTime } = useClub();
  const router = useRouter();
  const ok = useGuard(!(pr && sh) ? "/" : !kidsValid(S.kids) ? "/children" : null);
  useFocusHeading(ok);
  const [card, setCard] = useState({ no: "", exp: "", cvc: "" });
  const [bad, setBad] = useState<Record<string, boolean>>({});
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState<"declined" | "saveFail" | null>(null);
  if (!ok || !s || !pr || !sh) return null;

  const isCard = S.method === "card";
  const clear = (k: string) => setBad((b) => ({ ...b, [k]: false }));

  const validate = () => {
    const b: Record<string, boolean> = {
      pname: !S.parent.name.trim(),
      phone: S.parent.phone.replace(/\D/g, "").replace(/^965/, "").length !== 8,
    };
    if (isCard) {
      b.cno = card.no.replace(/\D/g, "").length < 13;
      b.cexp = !/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.exp);
      b.ccvc = !/^\d{3,4}$/.test(card.cvc);
    }
    setBad(b);
    const first = Object.keys(b).find((k) => b[k]);
    if (first) { document.getElementById(first)?.focus(); return false; }
    return true;
  };

  const doPay = async () => {
    if (paying || !validate()) return;
    setPaying(true); setPayError(null);
    await new Promise((r) => setTimeout(r, 1600)); // simulated payment
    if (isCard && card.no.replace(/\D/g, "") === DECLINE_CARD) { setPaying(false); setPayError("declined"); announce(t("declined")); return; }

    // Save to Supabase. A fresh ref per attempt also covers the rare duplicate-ref case.
    let ref = "";
    let saved = false;
    for (let i = 0; i < 3 && !saved; i++) {
      ref = newRef();
      saved = await saveBooking({
        ref, season: s.id, period: pr.id, shift: sh.id,
        kids: S.kids.map((k) => ({ name: k.name.trim(), age: k.age, group: k.group })),
        parent_name: S.parent.name.trim(), parent_phone: S.parent.phone.trim(),
        method: S.method, discount_pct: p.pct, total: p.total, lang: S.lang,
      });
    }
    setPaying(false);
    if (!saved) { setPayError("saveFail"); announce(t("saveFail")); return; }
    update({ booking: { ref, total: p.total, pct: p.pct, phone: S.parent.phone } });
    router.push("/done");
  };

  const kidsList = S.kids.map((k) => `${k.name} (${k.age}) · ${t("g_" + k.group)}`);

  const summary = (
    <div className="card pad sum">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h3 style={{ margin: 0 }}>{t("summary")}</h3>
        <button className="edit" onClick={() => router.push("/time")}>{t("edit")}</button>
      </div>
      <p className="kids-ln">{t("s_" + s.id)} · {fRange(pr.start, pr.end)}<br />{t("sh_" + sh.id)}, {fTime(sh.from)} · {t("d_" + sh.days)}</p>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 10 }}>
        <b style={{ fontSize: 14 }}>{t("step_kids")}</b>
        <button className="edit" onClick={() => router.push("/children")}>{t("edit")}</button>
      </div>
      <p className="kids-ln">{kidsList.map((l, i) => <span key={i}>{l}<br /></span>)}</p>
      <dl style={{ marginTop: 8 }}><TotalsLines /></dl>
      {p.pct > 0 && <div style={{ marginTop: 12 }}><RewardBanner /></div>}
    </div>
  );

  const field = (id: string, label: string, err: string, input: React.ReactNode, full = true) => (
    <div className={`field ${full ? "full" : ""} ${bad[id] ? "bad" : ""}`}>
      <label htmlFor={id}>{label}</label>{input}<div className="err">{err}</div>
    </div>
  );

  return (
    <>
      <BackBtn to="/children" /><StepsBar i={3} />
      <div className="flow">
        <section>
          <h1 tabIndex={-1}>{t("payT")}</h1>
          <p className="lead">{t("payLead")}</p>
          {payError && <div className="alert" role="alert"><AlertIcon /><span>{t(payError)}</span></div>}

          <div className="card pad sum mobile-only" style={{ marginBottom: 16 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <p className="kids-ln">
                <b style={{ color: "var(--ink)" }}>{t("s_" + s.id)} · {t("sh_" + sh.id)}, {fTime(sh.from)}</b><br />
                {S.kids.map((k) => `${k.name} · ${t("g_" + k.group)}`).join(", ")}
              </p>
              <button className="edit" style={{ marginTop: -8 }} onClick={() => router.push("/children")}>{t("edit")}</button>
            </div>
            <dl><TotalsLines /></dl>
          </div>

          <form className="card pad" noValidate onSubmit={(e) => { e.preventDefault(); doPay(); }}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); doPay(); } }}>
            <div className="label">{t("parent")}</div>
            <div className="form-grid">
              {field("pname", t("parentName"), t("errReq"),
                <input id="pname" autoComplete="name" value={S.parent.name}
                  onChange={(e) => { const name = e.target.value; update((st) => ({ parent: { ...st.parent, name } })); clear("pname"); }} />)}
              {field("phone", t("phone"), t("errPhone"),
                <input id="phone" type="tel" inputMode="tel" autoComplete="tel" dir="ltr" placeholder="+965" value={S.parent.phone}
                  onChange={(e) => { const phone = e.target.value; update((st) => ({ parent: { ...st.parent, phone } })); clear("phone"); }} />)}
            </div>
            <div className="switch-row">
              <span id="remL"><b>{t("remember")}</b><small>{t("rememberS")}</small></span>
              <button type="button" className="switch" role="switch" aria-checked={remember} aria-labelledby="remL" onClick={() => setRemember(!remember)} />
            </div>

            <div className="label block-gap">{t("method")}</div>
            <div className="methods" role="group">
              {(["knet", "card"] as const).map((m) => (
                <button key={m} type="button" className="chip" aria-pressed={S.method === m} style={{ justifyContent: "center" }}
                  onClick={() => { update({ method: m }); setPayError(null); }}>
                  {t(m === "knet" ? "knet" : "cardM")}
                </button>
              ))}
            </div>

            {isCard ? (
              <>
                <div className="form-grid" style={{ marginTop: 12 }}>
                  {field("cno", t("cardNo"), t("errCard"),
                    <input id="cno" inputMode="numeric" autoComplete="cc-number" dir="ltr" placeholder="1234 5678 9012 3456" value={card.no}
                      onChange={(e) => { const no = e.target.value.replace(/\D/g, "").slice(0, 19).replace(/(\d{4})(?=\d)/g, "$1 "); setCard((c) => ({ ...c, no })); clear("cno"); }} />)}
                  {field("cexp", t("exp"), t("errExp"),
                    <input id="cexp" inputMode="numeric" autoComplete="cc-exp" dir="ltr" placeholder="MM/YY" value={card.exp}
                      onChange={(e) => { let v = e.target.value.replace(/\D/g, "").slice(0, 4); if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2); setCard((c) => ({ ...c, exp: v })); clear("cexp"); }} />, false)}
                  {field("ccvc", t("cvc"), t("errCvc"),
                    <input id="ccvc" inputMode="numeric" autoComplete="cc-csc" dir="ltr" maxLength={4} value={card.cvc}
                      onChange={(e) => { const cvc = e.target.value.replace(/\D/g, ""); setCard((c) => ({ ...c, cvc })); clear("ccvc"); }} />, false)}
                </div>
                <p className="note">ⓘ {t("demo")}</p>
              </>
            ) : <p className="note">ⓘ {t("knetNote")}</p>}
          </form>
        </section>
        <aside className="side">
          <div className="side-card">{summary}</div>
          <div className="actionbar"><div className="inner">
            <div className="tot mobile-only"><small><Lock /> {t("secure")}</small><b>{money(p.total)}</b></div>
            <button className="btn" onClick={doPay} disabled={paying} aria-busy={paying || undefined}>
              {paying ? <><span className="spin" />{t("paying")}</> : <><Lock /> {t("pay", { x: money(p.total) })}</>}
            </button>
          </div></div>
        </aside>
      </div>
    </>
  );
}

/* ---------------- Step 5 — Confirmation ---------------- */

export function DoneScreen() {
  const { t, S, update, season: s, period: pr, shift: sh, money, fDate, fTime } = useClub();
  const router = useRouter();
  const ok = useGuard(S.booking && s && pr && sh ? null : "/");
  useFocusHeading(ok);
  if (!ok || !S.booking || !s || !pr || !sh) return null;
  const b = S.booking;

  const reset = () => {
    update((st) => ({ season: null, period: null, shift: null, kids: [blankKid()], parent: st.parent, method: "knet", booking: null }));
    router.push("/");
  };

  return (
    <div className="done">
      <div className="check" aria-hidden="true"><Check /></div>
      <h1 tabIndex={-1}>{t("doneT")}</h1>
      <p className="lead">{t("doneS", { ph: "⁨" + b.phone + "⁩" })}</p>
      <div className="card pad sum">
        <dl>
          <div className="ln"><dt>{t("refL")}</dt><dd><span className="ref">{b.ref}</span></dd></div>
          <div className="ln"><dt>{t("step_season")}</dt><dd>{t("s_" + s.id)}</dd></div>
          <div className="ln"><dt>{t("firstClass")}</dt><dd>{fDate(pr.start, true)}, {fTime(sh.from)}</dd></div>
          <div className="ln"><dt>{t("step_kids")}</dt><dd>{S.kids.map((k, i) => <span key={i}>{k.name} · {t("g_" + k.group)}<br /></span>)}</dd></div>
          {b.pct > 0 && <div className="ln disc"><dt>{t("familyDisc", { p: b.pct })}</dt><dd>✓</dd></div>}
          <div className="ln total"><dt>{t("paid")}</dt><dd>{money(b.total)}</dd></div>
        </dl>
      </div>
      <div className="btns"><button className="btn" onClick={reset}>{t("home")}</button></div>
    </div>
  );
}
