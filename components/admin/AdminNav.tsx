"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const MENU = [
  ["/admin", "Commandes"],
  ["/admin/plats", "Plats"],
  ["/admin/recettes", "Recettes"],
  ["/admin/categories", "Catégories"],
  ["/admin/villes", "Villes"],
  ["/admin/equipes", "Équipes"],
  ["/admin/analyses", "Analyses"],
  ["/admin/scan", "Scan QR"],
];

type Props = { name: string; onygoId: string | null; manager: boolean; recipes: boolean };

export function AdminNav({ name, onygoId, manager, recipes }: Props) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const links = MENU.filter(([href]) => (manager || !/plats|categories|villes/.test(href)) && (recipes || !href.endsWith("recettes")));
  const isActive = (href: string) => (href === "/admin" ? path === href || path.startsWith("/admin/commandes") : path.startsWith(href));
  const current = links.find(([href]) => isActive(href))?.[1] ?? "Menu";

  // Barre du bas (téléphone et tablette) : les quatre écrans les plus utilisés.
  const tabs = [
    ["/admin", "Commandes", "📋"],
    manager ? ["/admin/plats", "Plats", "🍽️"] : ["/admin/recettes", "Recettes", "📖"],
    ["/admin/analyses", "Analyses", "📊"],
    ["/admin/scan", "Scan QR", "🔳"],
  ].filter(([href]) => recipes || href !== "/admin/recettes");

  async function logout() {
    await createClient().auth.signOut();
    window.location.assign("/admin/login");
  }

  return (
    <>
    <header className="bg-nuit text-white print:hidden" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <span className="flex items-center gap-2 font-titre text-lg font-bold">
          <Image src="/logo-symbole.png" alt="" width={36} height={36} unoptimized />
          <span>onygo<span className="text-vert">food</span> · admin</span>
        </span>
        <div className="flex items-center gap-3 text-sm">
          <span className="hidden sm:inline">{name}</span>
          {onygoId && <span className="rounded bg-white/10 px-2 py-1 font-semibold">{onygoId}</span>}
          <Link href="/" className="rounded-lg bg-vert px-3 py-2 font-semibold">Voir le site client</Link>
          <button type="button" onClick={logout} className="underline">Déconnexion</button>
        </div>
      </div>

      {/* Téléphone et tablette : le menu se déplie au toucher. */}
      <div className="px-4 pb-3 pc:hidden">
        <button type="button" aria-expanded={open} aria-controls="menu-admin" onClick={() => setOpen(!open)}
          className="flex w-full items-center justify-between rounded-xl bg-white/10 px-4 py-3 font-semibold">
          <span className="flex items-center gap-3"><span aria-hidden className="text-xl">{open ? "✕" : "☰"}</span>{current}</span>
          <span aria-hidden>{open ? "▲" : "▼"}</span>
        </button>
      </div>
      <nav id="menu-admin" aria-label="Menu du back-office"
        className={`mx-auto max-w-6xl flex-col gap-1 px-4 pb-3 pc:flex pc:flex-row pc:overflow-x-auto pc:pb-2 ${open ? "flex" : "hidden"}`}>
        {links.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={isActive(href) ? "page" : undefined}
            className={`shrink-0 rounded-lg px-4 py-3 font-semibold pc:py-2 ${isActive(href) ? "bg-white text-nuit" : "text-white/80"}`}>
            {label}
          </Link>
        ))}
      </nav>
    </header>
    <nav data-admin-nav aria-label="Accès rapide"
      className="fixed inset-x-0 bottom-0 z-20 flex print:hidden border-t border-nuit/10 bg-white pb-[env(safe-area-inset-bottom)] pc:hidden">
      {tabs.map(([href, label, icon]) => (
        <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={isActive(href) ? "page" : undefined}
          className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-xs font-semibold ${isActive(href) ? "text-vert" : "text-nuit/60"}`}>
          <span aria-hidden className="text-xl">{icon}</span>{label}
        </Link>
      ))}
    </nav>
    </>
  );
}
