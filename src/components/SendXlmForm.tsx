"use client";

import { useState } from "react";
import { StrKey } from "@stellar/stellar-sdk";
import { useStellarWallet } from "@/hooks/useStellarWallet";
import { useTransaction, classicSubmitOptions } from "@/hooks/useTransaction";
import { buildPaymentTx } from "@/lib/transactions";
import { xlmToStroops, stroopsToXlm } from "@/lib/stellar";
import { Card } from "./Card";
import { TransactionStatus } from "./TransactionStatus";

export function SendXlmForm() {
  const { address, sign } = useStellarWallet();
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [memo, setMemo] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{
    destination?: string;
    amount?: string;
  }>({});

  const { status, hash, error, execute, reset } = useTransaction(sign, {
    ...classicSubmitOptions,
    successMessage: "XLM sent successfully",
    errorMessage: "Failed to send XLM",
  });

  const isBusy =
    status === "building" || status === "signing" || status === "submitting";

  const validate = (): boolean => {
    const errors: { destination?: string; amount?: string } = {};

    if (!destination.trim()) {
      errors.destination = "Destination address is required";
    } else if (!StrKey.isValidEd25519PublicKey(destination.trim())) {
      errors.destination = "Enter a valid Stellar public key";
    }

    if (!amount.trim()) {
      errors.amount = "Amount is required";
    } else {
      try {
        xlmToStroops(amount.trim());
      } catch {
        errors.amount = "Enter a valid XLM amount";
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!address) return;

    reset();

    if (!validate()) return;

    await execute(async () => {
      const xdr = await buildPaymentTx(
        address,
        destination.trim(),
        amount.trim(),
        memo.trim() || undefined
      );
      return xdr;
    });
  };

  if (!address) {
    return (
      <Card className="text-center">
        <p className="text-zinc-600 dark:text-zinc-400">
          Connect your wallet to send XLM on the Stellar testnet.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
          Send XLM
        </h2>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Send a classic payment to any Stellar testnet address.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label
            htmlFor="destination"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Destination Address
          </label>
          <input
            id="destination"
            type="text"
            value={destination}
            onChange={(e) => {
              setDestination(e.target.value);
              if (fieldErrors.destination) {
                setFieldErrors((prev) => ({ ...prev, destination: undefined }));
              }
            }}
            placeholder="G..."
            disabled={isBusy}
            className="min-h-[44px] w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800"
          />
          {fieldErrors.destination && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.destination}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="send-amount"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Amount (XLM)
          </label>
          <input
            id="send-amount"
            type="number"
            step="0.0000001"
            min="0.0000001"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (fieldErrors.amount) {
                setFieldErrors((prev) => ({ ...prev, amount: undefined }));
              }
            }}
            placeholder="1"
            disabled={isBusy}
            className="min-h-[44px] w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800"
          />
          {amount && !fieldErrors.amount && (
            <p className="mt-1 text-xs text-zinc-500 dark:text-zinc-400">
              {stroopsToXlm(xlmToStroops(amount).toString())} XLM
            </p>
          )}
          {fieldErrors.amount && (
            <p className="mt-1 text-xs text-red-600 dark:text-red-400">
              {fieldErrors.amount}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="send-memo"
            className="mb-1 block text-sm font-medium text-zinc-700 dark:text-zinc-300"
          >
            Memo (optional)
          </label>
          <input
            id="send-memo"
            type="text"
            maxLength={28}
            value={memo}
            onChange={(e) => setMemo(e.target.value)}
            placeholder="Invoice #123"
            disabled={isBusy}
            className="min-h-[44px] w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-800"
          />
        </div>

        <button
          type="submit"
          disabled={isBusy}
          className="min-h-[44px] rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:opacity-50"
        >
          {isBusy ? (
            <span className="flex items-center justify-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              {status === "building" && "Building..."}
              {status === "signing" && "Waiting for signature..."}
              {status === "submitting" && "Submitting..."}
            </span>
          ) : (
            "Send XLM"
          )}
        </button>
      </form>

      <TransactionStatus
        status={status}
        hash={hash}
        error={error}
        successMessage="XLM sent successfully"
        errorMessage="Failed to send XLM"
      />
    </Card>
  );
}
