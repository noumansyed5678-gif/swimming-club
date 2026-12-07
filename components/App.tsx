"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { MAX_KIDS, SEASONS, SHIFTS, SPOTS, pricing, type GroupId, type ShiftId } from "@/lib/data";
import { formatters, translate, type Key, type Lang } from "@/lib/i18n";

export type Kid = { name: string; age: string; group: GroupId | null };
export type Booking = { ref: string; total: number; pct: number; phone: string };
export type State = {
  lang: Lang;
  season: string | null;
  period: string | null;
  shift: ShiftId | null;
  kids: Kid[];
  parent: { name: string; phone: string };
  method: "knet" | "card";
  booking: Booking | null;
};

export const blankKid = (): Kid => ({ name: "", age: "", group: null });
const initial: State = { lang: "en", season: null, period: null, shift: null, kids: [blankKid()], parent: { name: "", phone: "" }, method: "knet", booking: null };

const KEY = "swim-club";

function useClubState() {
  const [S, setS] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [remember, setRememberState] = useState(true);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [live, setLive] = useState("");

  // Restore after mount so the server-rendered HTML always matches the first client render
  useEffect(() => {
    let s = initial;
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY) || "null");
      if (saved) s = { ...initial, ...saved };
      s.lang = (localStorage.getItem(KEY + "-lang") as Lang) || s.lang;
      const rem = localStorage.getItem(KEY + "-remember") !== "0";
      setRememberState(rem);
      const pp = JSON.parse(localStorage.getItem(KEY + "-parent") || "null");
      if (rem && pp && !s.parent.name) s = { ...s, parent: pp };
    } catch {}
    setS(s);
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch {}
    if (remember) try { localStorage.setItem(KEY + "-parent", JSON.stringify(S.parent)); } catch {}
  }, [S, ready, remember]);

  useEffect(() => {
    document.documentElement.lang = S.lang;
    document.documentElement.dir = S.lang === "ar" ? "rtl" : "ltr";
  }, [S.lang]);

  const update = useCallback((patch: Partial<State> | ((s: State) => Partial<State>)) => {
    setS((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  }, []);

  const toggleLang = useCallback(() => {
    setS((s) => {
      const lang: Lang = s.lang === "en" ? "ar" : "en";
      try { localStorage.setItem(KEY + "-lang", lang); } catch {}
      return { ...s, lang };
    });
  }, []);

  const setRemember = useCallback((on: boolean) => {
    setRememberState(on);
    try {
      localStorage.setItem(KEY + "-remember", on ? "1" : "0");
      if (!on) localStorage.removeItem(KEY + "-parent");
    } catch {}
  }, []);

  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toast = useCallback((m: string) => {
    setToastMsg(m);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3200);
  }, []);
  const announce = useCallback((m: string) => { setLive(""); setTimeout(() => setLive(m), 50); }, []);

  const derived = useMemo(() => {
    const season = SEASONS.find((s) => s.id === S.season);
    const period = season?.periods.find((p) => p.id === S.period);
    const shift = SHIFTS.find((s) => s.id === S.shift);
    const spotsNow = S.period && S.shift ? SPOTS[S.period][S.shift] : MAX_KIDS;
    return {
      season, period, shift, spotsNow,
      price: pricing(S.kids.length),
      t: (k: Key | (string & {}), v?: Record<string, string | number>) => translate(S.lang, k, v),
      ...formatters(S.lang),
    };
  }, [S]);

  return { S, ready, update, toggleLang, remember, setRemember, toast, announce, toastMsg, live, ...derived };
}

type Club = ReturnType<typeof useClubState>;
const Ctx = createContext<Club | null>(null);

export function useClub() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useClub must be used inside <ClubProvider>");
  return c;
}

export function ClubProvider({ children }: { children: React.ReactNode }) {
  const club = useClubState();
  return (
    <Ctx.Provider value={club}>
      {children}
      <div className="sr" aria-live="polite">{club.live}</div>
      {club.toastMsg && <div className="toast" role="status">{club.toastMsg}</div>}
    </Ctx.Provider>
  );
}
