import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { LogoutButton } from "@/components/LogoutButton";
import { PageHeader } from "@/components/PageHeader";
import { dateLongue, fcfa } from "@/lib/format";
import { getOnygoId } from "@/lib/onygo-auth";
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/status";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const user = isSupabaseConfigured() ? (await (await createClient()).auth.getUser()).data.user : null;

  if (!user) {
    return (
      <main className="mx-auto max-w-sm px-4 pb-10">
        <PageHeader title="Mon compte" back="/" />
        <p>La connexion est facultative : vous pouvez commander sans compte.</p>
        <LoginForm next="/compte" />
      </main>
    );
  }

  const [onygoId, orders] = await Promise.all([
    getOnygoId(user.id),
    createAdminClient()
      .from("food_orders")
      .select("id, order_number:reference_code, status, total_fcfa, delivery_date:scheduled_for_date")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(30),
  ]);

  return (
    <main className="mx-auto max-w-md px-4 pb-10">
      <PageHeader title="Mon compte" back="/" />
      <div className="rounded-2xl bg-nuit p-5 text-center text-white">
        <p className="text-sm">Votre Onygo ID</p>
        <p className="font-titre text-3xl font-bold tracking-wider">{onygoId ?? "Non attribué"}</p>
        <p className="mt-2 break-all text-sm text-white/70">{user.email}</p>
      </div>
      <h2 className="mt-6 text-lg font-bold">Mes commandes</h2>
      {!orders.data?.length && (
        <p className="mt-2">Aucune commande passée en étant connecté. <Link href="/menu" className="font-semibold text-vert underline">Voir le menu</Link></p>
      )}
      <ul className="mt-2 space-y-2">
        {orders.data?.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-4">
            <span>
              <strong className="font-titre">{o.order_number}</strong>
              <span className="block text-sm">{dateLongue(o.delivery_date)} · {fcfa(o.total_fcfa)}</span>
            </span>
            <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS_COLORS[o.status as OrderStatus]}`}>{STATUS_LABELS[o.status as OrderStatus]}</span>
          </li>
        ))}
      </ul>
      <LogoutButton />
    </main>
  );
}
