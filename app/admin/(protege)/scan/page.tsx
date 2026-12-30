import { Scanner } from "@/components/admin/Scanner";
import { requireMember } from "@/lib/admin/auth";

export default async function ScanPage() {
  await requireMember();
  return <Scanner />;
}
