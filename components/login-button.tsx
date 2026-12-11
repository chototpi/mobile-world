"use client";

import { useEffect, useState } from "react";
import {
  UserRound, LogOut, Loader2, ShieldCheck, Wallet, Store,
  ArrowRight, ShoppingBag, ChevronDown, Settings, Heart,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import { usePiAuth } from "@/contexts/pi-auth-context";
import Link from "next/link";

export function LoginButton() {
  const { isAuthenticated, username, authMessage, hasError, reinitialize, logout } = usePiAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  useEffect(() => {
    if (isAuthenticated) setLoginOpen(false);
  }, [isAuthenticated]);

  const handleLogin = async () => {
    if (isLoading) return;
    setIsLoading(true);
    try {
      await reinitialize();
    } catch (error) {
      console.error("[LoginButton] Login error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.reload();
  };

  if (isAuthenticated && username) {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" className="flex items-center gap-2 bg-blue-50 border-blue-200 hover:bg-blue-100">
            <UserRound className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-600 truncate max-w-32">
              {username.length > 13 ? `${username.slice(0, 4)}...${username.slice(-4)}` : username}
            </span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-60 rounded-xl p-2">
          <div className="flex items-center gap-3 px-2 py-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-700">
              <UserRound className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-900">{username}</p>
              <p className="text-xs text-gray-500">Your Pi Username</p>
            </div>
          </div>
          <DropdownMenuSeparator />        
          <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5">
            <Link href="/settings"><UserRound className="mr-2 h-4 w-4"/>Account info</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5">
            <Link href="/orders"><ShoppingBag className="mr-2 h-4 w-4" />Orders</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5">
            <Link href="/partner"><Store className="mr-2 h-4 w-4" />Merchant</Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild className="cursor-pointer rounded-lg py-2.5">
            <Link href="/donate"><Heart className="mr-2 h-4 w-4 text-rose-500" />Donate</Link>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleLogout} className="cursor-pointer rounded-lg py-2.5 text-red-600 focus:text-red-600">
            <LogOut className="mr-2 h-4 w-4" />Logout
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <>
      <Button
        onClick={() => setLoginOpen(true)}
        variant={hasError ? "destructive" : "default"}
        size="sm"
        className={hasError ? "flex items-center gap-2" : "flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white"}
      >
        <UserRound className="w-4 h-4" />
        <span className="hidden sm:inline">{hasError ? "Retry Login" : "Login with Pi"}</span>
        <span className="sm:hidden">{hasError ? "Retry" : "Login"}</span>
      </Button>

      <Dialog open={loginOpen} onOpenChange={(open) => !isLoading && setLoginOpen(open)}>
        <DialogContent className="max-w-[calc(100%-2rem)] overflow-hidden rounded-2xl border-0 p-0 shadow-2xl sm:max-w-[420px]">
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-blue-950 to-blue-700 px-6 pb-8 pt-7 text-white">
            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -right-3 -top-7 h-32 w-32 rounded-full border border-white/10" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/20 bg-white/10 shadow-lg backdrop-blur">
              <Wallet className="h-7 w-7" strokeWidth={1.8} />
            </div>
            <DialogHeader className="relative mt-5 space-y-2 text-left">
              <DialogTitle className="text-2xl font-bold tracking-tight text-white">Welcome to Mobile World</DialogTitle>
              <DialogDescription className="text-sm leading-relaxed text-blue-100">
                Sign in securely with your Pi Network account to shop and manage your marketplace activity.
              </DialogDescription>
            </DialogHeader>
            <div className="relative mt-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-blue-50">
              <ShieldCheck className="h-4 w-4" /> Secure Pi Network authentication
            </div>
          </div>

          <div className="space-y-5 px-6 py-6">
            <div className="space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                  <ShoppingBag className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Shop with confidence</p>
                  <p className="text-xs text-slate-500">Explore products and manage your orders.</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Store className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">Merchant access</p>
                  <p className="text-xs text-slate-500">Manage your merchant profile and products.</p>
                </div>
              </div>
            </div>

            {hasError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                {authMessage || "Unable to sign in. Please try again."}
              </p>
            )}

            <Button
              onClick={handleLogin}
              disabled={isLoading}
              className="h-12 w-full rounded-xl bg-blue-600 text-sm font-semibold text-white shadow-md shadow-blue-600/20 hover:bg-blue-700"
            >
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />{authMessage || "Connecting to Pi Network..."}</>
              ) : (
                <>Continue with Pi Network<ArrowRight className="ml-2 h-4 w-4" /></>
              )}
            </Button>
            <p className="text-center text-[11px] leading-relaxed text-slate-400">
              By continuing, you will be asked to authorize Mobile World in Pi Browser.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
