"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart";
import { useTeamMember } from "@/lib/use-team-member";

const LINKS = [
  ["/", "Accueil", "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"],
  ["/menu", "Menu", "M6 3v8a2 2 0 002 2v8M10 3v8a2 2 0 01-2 2M8 3v6M17 21V3c-2 1-3 4-3 8h3"],
  ["/panier", "Panier", "M3 4h2l2.5 12h11L21 8H6M9 20h.01M17 20h.01"],
  ["/suivi", "Suivi", "M12 21s7-6 7-11a7 7 0 10-14 0c0 5 7 11 7 11zM12 12a2 2 0 100-4 2 2 0 000 4z"],
  ["/compte", "Compte", "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6"],
];

/** Barre en bas sur téléphone et tablette, barre latérale sur ordinateur. Absente du back-office. */
export function SiteNav() {
  const path = usePathname();
  const { count } = useCart();
  const member = useTeamMember(path);
  if (path.startsWith("/admin")) return null;

  return (
    <nav data-site-nav aria-label="Navigation principale"
      className="fixed inset-x-3 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-20 rounded-3xl border border-nuit/10 bg-white/95 shadow-lg pc:inset-x-auto pc:bottom-0 pc:left-0 pc:top-0 pc:w-56 pc:rounded-none pc:border-0 pc:bg-nuit pc:p-3 pc:text-white">
      <p className="hidden items-center gap-2 px-1 py-4 font-titre text-2xl font-bold pc:flex">
        <Image src="/logo-symbole.png" alt="" width={44} height={44} unoptimized />
        <span>onygo<span className="text-vert">food</span></span>
      </p>
      <ul className={`grid h-18 ${member ? "grid-cols-6" : "grid-cols-5"} pc:flex pc:h-auto pc:flex-col pc:gap-1`}>
        {LINKS.map(([href, label, icon]) => {
          const active = href === "/" ? path === "/" : path.startsWith(href) || (href === "/menu" && path.startsWith("/plats"));
          return (
            <li key={href}>
              <Link href={href} aria-current={active ? "page" : undefined}
                className={`flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold pc:flex-row pc:justify-start pc:gap-3 pc:rounded-xl pc:px-3 pc:py-3 pc:text-base ${active ? "text-vert pc:bg-white/10" : "text-nuit/60 pc:text-white/80"}`}>
                <span className="relative">
                  <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={icon} /></svg>
                  {href === "/panier" && count > 0 && (
                    <span className="absolute -right-3 -top-2 grid min-w-5 place-items-center rounded-full bg-vert px-1 text-xs text-white">{count}</span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
        {member && (
          <li className="pc:mt-4">
            <Link href="/admin" aria-label="Voir le site admin"
              className="flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold text-vert pc:flex-row pc:gap-3 pc:rounded-xl pc:bg-vert pc:px-3 pc:py-3 pc:text-base pc:text-white">
              <svg aria-hidden viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8M16 5v4M10 15v4" /></svg>
              <span className="pc:hidden">Admin</span>
              <span className="hidden pc:inline">Voir le site admin</span>
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
