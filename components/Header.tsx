"use client";

import Link from "next/link";
import { useClub } from "./App";
import { ArchLogo, Globe } from "./Icons";

export default function Header() {
  const { t, S, toggleLang } = useClub();
  return (
    <header className="top">
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Home">
          <span className="logo" aria-hidden="true"><ArchLogo /></span>
          <span>{t("brand")}</span>
        </Link>
        <span className="grow" />
        <button className="iconbtn" onClick={toggleLang} lang={S.lang === "ar" ? "en" : "ar"}>
          <Globe />
          <span>{t("langOther")}</span>
        </button>
      </div>
    </header>
  );
}
