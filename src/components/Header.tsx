"use client";

import Link from "next/link";
import { useState } from "react";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="h-14 bg-white border-b border-gray-200 flex items-center px-4 sticky top-0 z-30">
      <Link href="/" className="flex items-center gap-2 cursor-pointer">
        <span className="text-lg font-bold text-[var(--color-primary)]">
          food-label-app
        </span>
      </Link>

      <div className="ml-auto relative">
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="p-2 rounded hover:bg-gray-100 transition-colors duration-150 cursor-pointer"
          aria-label="メニューを開く"
        >
          <svg
            className="w-6 h-6 text-[var(--color-text)]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>

        {menuOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setMenuOpen(false)}
            />
            <nav className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-sm z-50">
              <Link
                href="/"
                className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                onClick={() => setMenuOpen(false)}
              >
                商品一覧
              </Link>
              <Link
                href="/ingredients"
                className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                onClick={() => setMenuOpen(false)}
              >
                原材料マスタ
              </Link>
              <Link
                href="/data"
                className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors duration-150 cursor-pointer"
                onClick={() => setMenuOpen(false)}
              >
                データ管理
              </Link>
              <Link
                href="/about"
                className="block px-4 py-3 text-sm hover:bg-gray-50 transition-colors duration-150 border-t border-gray-100 cursor-pointer"
                onClick={() => setMenuOpen(false)}
              >
                このツールについて
              </Link>
            </nav>
          </>
        )}
      </div>
    </header>
  );
}
