"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FAQ_COUNT, GROUPS, LEADERS, PRICE, SEASONS, firstOpenPeriod } from "@/lib/data";
import { useClub } from "./App";
import Hero3D from "./Hero3D";
import { Arrow, Chevron, Gift, Wave } from "./Icons";

// Simulated fetch → skeleton loading state, shown once per page load
let seasonsLoaded = false;

export default function Home() {
  const { t, S, update, money, fDate, fRange } = useClub();
  const router = useRouter();
  const [loaded, setLoaded] = useState(false);
  const [lbTab, setLbTab] = useState<"month" | "all">("month");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (seasonsLoaded) { setLoaded(true); return; }
    const id = setTimeout(() => { seasonsLoaded = true; setLoaded(true); }, 650);
    return () => clearTimeout(id);
  }, []);

  const chooseSeason = (id: string) => {
    if (S.season !== id) {
      // Save a tap: pre-select the soonest period that still has room
      const first = firstOpenPeriod(SEASONS.find((s) => s.id === id)!);
      update({ season: id, shift: null, period: first ? first.id : null });
    }
    router.push("/time");
  };

  const switchTab = (k: "month" | "all", focus = false) => {
    setLbTab(k);
    if (focus) tabRefs.current[k]?.focus();
  };

  const key = lbTab === "month" ? "laps" : "all";
  const rows = [...LEADERS].sort((a, b) => b[key] - a[key]);
  const top = rows[0][key];

  return (
    <>
      <section className="hero" aria-labelledby="heroT">
        <Hero3D />
        <div className="hero-copy">
          <div className="kicker">{t("kicker")}</div>
          <h1 id="heroT">{t("heroTitle")}</h1>
          <p>{t("heroSub")}</p>
          <div className="row">
            <a className="btn" href="#seasons" onClick={(e) => { e.preventDefault(); document.getElementById("seasons")?.scrollIntoView({ behavior: "smooth" }); }}>
              {t("heroCta")} <Arrow />
            </a>
            <span className="pill-reward"><Gift color="#fff" size={16} /> {t("heroReward")}</span>
          </div>
        </div>
      </section>

      <section className="section" id="seasons" aria-labelledby="seasonsT">
        <div className="section-head"><div><h2 id="seasonsT">{t("seasons")}</h2><p>{t("seasonsSub")}</p></div></div>
        <div className="grid cols-3">
          {loaded ? SEASONS.map((s) => (
            <button key={s.id} className="card season" onClick={() => chooseSeason(s.id)}>
              <div className={`arch ${s.tone}`}><Wave /></div>
              <div className="body">
                <div className="top-row">
                  <h3>{t(`s_${s.id}`)}</h3>
                  {s.status === "soon" ? <span className="badge b-soon">{t("st_soon", { d: fDate(s.opens!) })}</span>
                    : s.status === "few" ? <span className="badge b-few">{t("st_few")}</span>
                    : <span className="badge b-open">{t("st_open")}</span>}
                </div>
                <div className="meta">{fRange(s.start, s.end)}</div>
                <div className="price">{t("fromPrice", { p: money(PRICE) })}</div>
                <span className={`btn block ${s.status === "soon" ? "ghost" : ""}`}>{s.status === "soon" ? t("details") : t("choose")} <Arrow /></span>
              </div>
            </button>
          )) : (
            <>
              {[0, 1, 2].map((i) => (
                <div key={i} className="card" style={{ padding: 12 }} aria-hidden="true">
                  <div className="sk" style={{ height: 118, borderRadius: "90px 90px 14px 14px" }} />
                  <div style={{ padding: "16px 8px 8px" }}>
                    <div className="sk" style={{ height: 20, width: "60%" }} />
                    <div className="sk" style={{ height: 14, width: "80%", marginTop: 10 }} />
                    <div className="sk" style={{ height: 52, marginTop: 18, borderRadius: 14 }} />
                  </div>
                </div>
              ))}
              <span className="sr" role="status">{t("loading")}</span>
            </>
          )}
        </div>
      </section>

      <section className="section how" aria-label={t("howItWorks")}>
        {[1, 2, 3].map((i) => (
          <div className="card" key={i}><div className="n">{i}</div><b>{t(`how${i}`)}</b><span>{t(`how${i}s`)}</span></div>
        ))}
      </section>

      <section className="section promo">
        <div className="ic"><Gift color="#fff" /></div>
        <div><b>{t("promoT")}</b><span>{t("promoS")}</span></div>
      </section>

      <section className="section" aria-labelledby="lbT">
        <div className="section-head">
          <div><h2 id="lbT">{t("lbT")}</h2><p>{t("lbS")}</p></div>
          <div className="tabs" role="tablist" aria-labelledby="lbT">
            {(["month", "all"] as const).map((k) => (
              <button key={k} role="tab" id={`tab-${k}`} ref={(el) => { tabRefs.current[k] = el; }}
                aria-controls="lbPanel" aria-selected={lbTab === k} tabIndex={lbTab === k ? 0 : -1}
                onClick={() => switchTab(k)}
                onKeyDown={(e) => {
                  if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) { e.preventDefault(); switchTab(k === "month" ? "all" : "month", true); }
                }}>
                {t(k === "month" ? "tabMonth" : "tabAll")}
              </button>
            ))}
          </div>
        </div>
        <div className="card pad lb" role="tabpanel" id="lbPanel" aria-labelledby={`tab-${lbTab}`}>
          <ol>
            {rows.map((l, i) => {
              const g = GROUPS.find((x) => x.id === l.g)!;
              return (
                <li key={l.en}>
                  <span className={`rank ${i < 3 ? "r" + (i + 1) : ""}`}>{i + 1}</span>
                  <span className="avatar" style={{ background: g.color }}>{l[S.lang].charAt(0)}</span>
                  <span className="who">
                    <b>{l[S.lang]}</b><span>{t(`g_${g.id}`)}</span>
                    <span className="progress" aria-hidden="true"><i style={{ width: `${Math.round((l[key] / top) * 100)}%` }} /></span>
                  </span>
                  <span className="score">{l[key]}<small>{t("lengths")}</small></span>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="faqT">
        <div className="section-head"><div><h2 id="faqT">{t("faqT")}</h2><p>{t("faqS")}</p></div></div>
        <div className="card acc">
          {Array.from({ length: FAQ_COUNT }, (_, i) => (
            <details name="faq" key={i}>
              <summary>{t(`q${i + 1}`)}<Chevron /></summary>
              <p>{t(`a${i + 1}`)}</p>
            </details>
          ))}
        </div>
      </section>

      <footer>
        <b>{t("footer")}</b> · <a href="tel:+96500000000" dir="ltr">+965 0000 0000</a><br />{t("footerHours")}
      </footer>
    </>
  );
}
