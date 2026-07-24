"use client";

import { ArrowLeftRight } from "lucide-react";
import { ConnectButton } from "./ConnectButton";
import { BalanceDisplay } from "./BalanceDisplay";
import { useStellarWallet } from "@/hooks/useStellarWallet";
import { NETWORK, NETWORK_PASSPHRASE } from "@/lib/stellar";

export function Header() {
  const { error, network, connected } = useStellarWallet();

  return (
    <header className="mb-6 w-full sm:mb-8">
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md">
            <ArrowLeftRight className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-zinc-900 dark:text-white sm:text-2xl">
              Better Payments
            </h1>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Send XLM & escrow on Stellar Testnet
            </p>
          </div>
        </div>

        <div className="flex w-full flex-col items-center gap-3 sm:w-auto sm:items-end">
          <div className="flex items-center gap-2">
            <span className="rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
              {NETWORK}
            </span>
            <ConnectButton />
          </div>
          <BalanceDisplay />
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 w-full rounded-lg border border-red-200 bg-red-50 p-3 text-center text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {connected && network && network !== NETWORK_PASSPHRASE && (
        <div
          role="alert"
          className="mt-4 w-full rounded-lg border border-amber-200 bg-amber-50 p-3 text-center text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
        >
          Please switch your wallet to Testnet.
        </div>
      )}
    </header>
  );
}
