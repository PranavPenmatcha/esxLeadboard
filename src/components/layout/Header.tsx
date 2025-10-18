"use client";

import Logo from "@/components/icons/logo";
import Link from "next/link";

/**
 * Simplified Header for ESX Leaderboard
 * Pre-built component - no modifications needed for intern project
 */
export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full bg-zinc-900 border-b border-zinc-800 shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          {/* Logo */}
          <Link href="/" className="flex-shrink-0">
            <Logo />
          </Link>

          {/* Title */}
          <h1 className="text-xl font-semibold text-gradient-primary">
            Leaderboard
          </h1>

          {/* Empty space for balance */}
          <div className="w-20"></div>
        </div>
      </div>
    </header>
  );
}
