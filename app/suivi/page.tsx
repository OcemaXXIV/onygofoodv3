import { PageHeader } from "@/components/PageHeader";
import { Tracking } from "@/components/Tracking";

export default function TrackingPage() {
  return (
    <main className="mx-auto max-w-md px-4 pb-10">
      <PageHeader title="Suivi de commande" back="/" />
      <Tracking />
    </main>
  );
}
