"use client";

import Link from "next/link";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";

export function Navbar() {
  const { isSignedIn, isLoaded } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-surface-1/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            <span className="font-bold tracking-tight text-white">Veritas AI</span>
          </Link>
          <div className="hidden md:flex gap-4">
            <Link href="/verify" className="text-sm font-medium text-text-muted hover:text-white transition-colors">
              Verify Claim
            </Link>
            {isLoaded && isSignedIn && (
              <Link href="/history" className="text-sm font-medium text-text-muted hover:text-white transition-colors">
                History
              </Link>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          {isLoaded && !isSignedIn && (
            <SignInButton mode="modal">
              <button className="text-sm font-medium px-4 py-2 rounded-lg bg-surface-3 hover:bg-surface-4 text-white transition-colors border border-border">
                Sign In
              </button>
            </SignInButton>
          )}
          {isLoaded && isSignedIn && (
            <UserButton appearance={{ elements: { avatarBox: "w-8 h-8 rounded-lg" } }} />
          )}
        </div>
      </div>
    </nav>
  );
}
