"use client";

import Link from "next/link";
import Logo from "@/components/icons/logo";

/**
 * Simplified Footer for ESX Leaderboard
 * Pre-built component - no modifications needed for intern project
 */
export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-900 px-4 py-8 mt-20">
      <div className="container mx-auto">
        <div className="flex flex-col items-center gap-6">
          {/* Logo */}
          <Link href="/" className="inline-block">
            <Logo />
          </Link>

          {/* Copyright */}
          <p className="text-sm text-zinc-400">
            Copyright © 2025 ESX | All Rights Reserved
          </p>

          {/* Links */}
          <div className="flex items-center gap-6">
            <Link
              href="https://esx.com"
              target="_blank"
              className="text-sm text-zinc-400 hover:text-white transition-colors"
            >
              About ESX
            </Link>
            <Link
              href="https://esx.com/contact"
              target="_blank"
              className="text-sm text-zinc-400 hover:text-white transition-colors"
            >
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
