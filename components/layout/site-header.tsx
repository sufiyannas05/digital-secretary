import Link from "next/link";
import { HeaderAuth } from "@/components/auth/header-auth";

const navLinks = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/#how-it-works", label: "How it works" },
];

export default function SiteHeader() {
  return (
    <header className="border-b border-border/60 bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-6">
        <Link href="/" className="text-lg font-semibold">
          SyllabusSync AI
        </Link>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
          <HeaderAuth />
        </nav>
      </div>
    </header>
  );
}
