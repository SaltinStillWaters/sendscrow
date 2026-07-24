"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import {
  parseContractError,
  parseHorizonError,
  submitSorobanTransaction,
  submitTransaction,
  type SorobanSubmitResult,
  type SubmitResult,
} from "@/lib/transactions";

export type TransactionPhase =
  | "idle"
  | "building"
  | "signing"
  | "submitting"
  | "success"
  | "error";

export type SubmissionResult = SubmitResult | SorobanSubmitResult;

interface UseTransactionOptions<
  T extends SubmissionResult = SorobanSubmitResult,
> {
  successMessage?: string;
  errorMessage?: string;
  onSuccess?: (hash: string) => void;
  submit?: (signedXdr: string) => Promise<T>;
  parseError?: (error: unknown) => string;
}

export interface TransactionState {
  status: TransactionPhase;
  hash: string | undefined;
  result: unknown | undefined;
  error: string | null;
}

export function useTransaction<
  T extends SubmissionResult = SorobanSubmitResult,
>(
  sign: (xdr: string) => Promise<string>,
  options: UseTransactionOptions<T> = {}
) {
  const {
    successMessage = "Transaction submitted",
    errorMessage,
    onSuccess,
    submit = submitSorobanTransaction as (signedXdr: string) => Promise<T>,
    parseError = parseContractError,
  } = options;

  const [state, setState] = useState<TransactionState>({
    status: "idle",
    hash: undefined,
    result: undefined,
    error: null,
  });

  const execute = useCallback(
    async (buildTx: () => Promise<string>): Promise<T | null> => {
      setState({
        status: "building",
        hash: undefined,
        result: undefined,
        error: null,
      });

      const run = async (attempt: number): Promise<T> => {
        try {
          const xdr = await buildTx();
          setState((s) => ({ ...s, status: "signing" }));
          const signedXdr = await sign(xdr);
          setState((s) => ({ ...s, status: "submitting" }));

          const outcome = await submit(signedXdr);

          setState({
            status: "success",
            hash: outcome.hash,
            result: "result" in outcome ? outcome.result : undefined,
            error: null,
          });
          toast.success(successMessage, {
            description: `Transaction ${outcome.hash.slice(0, 8)}... submitted`,
          });
          onSuccess?.(outcome.hash);
          return outcome;
        } catch (err: unknown) {
          const isRejection =
            err instanceof Error &&
            (err.message.toLowerCase().includes("rejected") ||
              err.message.toLowerCase().includes("cancel") ||
              err.message.toLowerCase().includes("denied"));

          if (isRejection) {
            const msg = "Transaction was rejected in wallet.";
            setState({
              status: "error",
              hash: undefined,
              result: undefined,
              error: msg,
            });
            toast.error(errorMessage || msg);
            throw new Error(msg);
          }

          // Retry on transient RPC / Horizon errors up to 3 times.
          if (attempt < 3) {
            const delay = Math.min(1000 * 2 ** attempt, 8000);
            await new Promise((resolve) => setTimeout(resolve, delay));
            return run(attempt + 1);
          }

          const msg = parseError(err);
          setState({
            status: "error",
            hash: undefined,
            result: undefined,
            error: msg,
          });
          toast.error(errorMessage || msg);
          throw new Error(msg);
        }
      };

      try {
        return await run(1);
      } catch {
        return null;
      }
    },
    [sign, submit, parseError, successMessage, errorMessage, onSuccess]
  );

  const reset = useCallback(() => {
    setState({
      status: "idle",
      hash: undefined,
      result: undefined,
      error: null,
    });
  }, []);

  return { ...state, execute, reset };
}

export const classicSubmitOptions: UseTransactionOptions<SubmitResult> = {
  submit: submitTransaction,
  parseError: parseHorizonError,
};
