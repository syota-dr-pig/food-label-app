import Link from "next/link";

export default function Footer() {
  return (
    <footer className="h-10 border-t border-gray-200 flex items-center justify-center px-4 text-xs text-[var(--color-text-muted)]">
      <Link href="/about" className="hover:underline cursor-pointer">
        免責事項・このツールについて
      </Link>
    </footer>
  );
}
