import Link from "next/link";

export function PageHeader({ title, back }: { title: string; back: string }) {
  return (
    <header className="flex items-center gap-3 py-4">
      <Link href={back} aria-label="Retour" className="grid size-10 place-items-center rounded-full bg-white text-xl shadow-sm">
        ←
      </Link>
      <h1 className="text-xl font-bold">{title}</h1>
    </header>
  );
}
