"use client";

import { useState } from "react";
import { SellerPanel } from "./SellerPanel";
import { BuyerPanel } from "./BuyerPanel";
import { EventLog } from "./EventLog";
import { cn } from "@/lib/utils";

type EscrowMode = "seller" | "buyer";

export function EscrowPanel() {
  const [mode, setMode] = useState<EscrowMode>("seller");

  return (
    <div className="w-full">
      <div className="mx-auto mb-6 grid max-w-md grid-cols-2 gap-2 rounded-xl border border-zinc-200 bg-white p-1 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 sm:max-w-lg">
        <button
          type="button"
          onClick={() => setMode("seller")}
          className={cn(
            "min-h-[44px] rounded-lg py-2 text-sm font-medium transition-colors",
            mode === "seller"
              ? "bg-blue-600 text-white"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          )}
        >
          Receive
        </button>
        <button
          type="button"
          onClick={() => setMode("buyer")}
          className={cn(
            "min-h-[44px] rounded-lg py-2 text-sm font-medium transition-colors",
            mode === "buyer"
              ? "bg-blue-600 text-white"
              : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:bg-zinc-800"
          )}
        >
          Pay
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className={mode === "seller" ? "block" : "hidden lg:block"}>
          <SellerPanel />
        </div>
        <div className={mode === "buyer" ? "block" : "hidden lg:block"}>
          <BuyerPanel />
        </div>
      </div>

      <EventLog />
    </div>
  );
}
