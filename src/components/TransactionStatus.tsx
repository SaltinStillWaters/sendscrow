import { CheckCircle2, Loader2, PenTool, Rocket, XCircle } from "lucide-react";

export type TransactionStatus =
  | "idle"
  | "building"
  | "signing"
  | "submitting"
  | "success"
  | "error";

interface TransactionStatusProps {
  status: TransactionStatus;
  hash?: string;
  error?: string | null;
  successMessage?: string;
  errorMessage?: string;
}

export function TransactionStatus({
  status,
  hash,
  error,
  successMessage = "Transaction submitted successfully!",
  errorMessage = "Transaction failed",
}: TransactionStatusProps) {
  if (status === "idle") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="mt-4 rounded-lg border p-3 text-sm"
    >
      {status === "building" && (
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          Building transaction...
        </div>
      )}

      {status === "signing" && (
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <PenTool className="h-4 w-4 animate-pulse" aria-hidden="true" />
          Waiting for wallet signature...
        </div>
      )}

      {status === "submitting" && (
        <div className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
          <Rocket className="h-4 w-4 animate-pulse" aria-hidden="true" />
          Submitting to Stellar...
        </div>
      )}

      {status === "success" && hash && (
        <div className="flex flex-col gap-2 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300">
          <div className="flex items-center gap-2 font-medium">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            {successMessage}
          </div>
          <a
            href={`https://stellar.expert/explorer/testnet/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-xs text-indigo-600 hover:underline dark:text-indigo-400"
          >
            View transaction: {hash}
          </a>
        </div>
      )}

      {status === "error" && (
        <div className="flex flex-col gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
          <div className="flex items-center gap-2 font-medium">
            <XCircle className="h-4 w-4" aria-hidden="true" />
            {errorMessage}
          </div>
          {error && <p className="text-xs">{error}</p>}
        </div>
      )}
    </div>
  );
}
