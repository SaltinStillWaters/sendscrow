"use client";

import { Banknote, Shield } from "lucide-react";
import { cn } from "@/lib/utils";

export type AppTab = "send" | "escrow";

interface NavTabsProps {
  active: AppTab;
  onChange: (tab: AppTab) => void;
}

const tabs: { id: AppTab; label: string; icon: typeof Banknote }[] = [
  { id: "send", label: "Send XLM", icon: Banknote },
  { id: "escrow", label: "Escrow", icon: Shield },
];

export function NavTabs({ active, onChange }: NavTabsProps) {
  return (
    <nav
      aria-label="Primary"
      className="mx-auto mb-6 grid max-w-md grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-white p-1 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:max-w-lg"
    >
      {tabs.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          type="button"
          role="tab"
          aria-selected={active === id}
          onClick={() => onChange(id)}
          className={cn(
            "flex min-h-[44px] items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition-colors",
            active === id
              ? "bg-indigo-600 text-white shadow-sm"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
          {label}
        </button>
      ))}
    </nav>
  );
}
