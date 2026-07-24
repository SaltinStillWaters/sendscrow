import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { SendXlmForm } from "./SendXlmForm";

const mockExecute = vi.fn();
const mockReset = vi.fn();
const mockSign = vi.fn();

let mockAddress: string | null = "GSENDER";

vi.mock("@/hooks/useStellarWallet", () => ({
  useStellarWallet: () => ({ address: mockAddress, sign: mockSign }),
}));

let mockTxState = {
  status: "idle" as string,
  hash: undefined as string | undefined,
  error: null as string | null,
};

vi.mock("@/hooks/useTransaction", () => ({
  useTransaction: () => ({
    ...mockTxState,
    execute: mockExecute,
    reset: mockReset,
  }),
  classicSubmitOptions: {},
}));

vi.mock("@stellar/stellar-sdk", () => ({
  StrKey: {
    isValidEd25519PublicKey: (value: string) =>
      value.startsWith("G") && value.length === 56,
  },
}));

vi.mock("@/lib/transactions", () => ({
  buildPaymentTx: vi.fn().mockResolvedValue("xdr"),
}));

vi.mock("@/lib/stellar", () => ({
  xlmToStroops: (xlm: string) => {
    const parsed = Number(xlm);
    if (Number.isNaN(parsed) || parsed <= 0) {
      throw new Error("Invalid XLM amount");
    }
    return BigInt(Math.round(parsed * 10_000_000));
  },
  stroopsToXlm: (stroops: string) =>
    (Number(BigInt(stroops)) / 10_000_000).toString(),
}));

describe("SendXlmForm", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAddress = "GSENDER";
    mockTxState = { status: "idle", hash: undefined, error: null };
  });

  it("prompts to connect when no wallet", () => {
    mockAddress = null;
    render(<SendXlmForm />);
    expect(
      screen.getByText(/connect your wallet to send xlm/i)
    ).toBeInTheDocument();
  });

  it("renders the send form when connected", () => {
    render(<SendXlmForm />);
    expect(screen.getByLabelText(/destination address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/amount/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/memo/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /send xlm/i })
    ).toBeInTheDocument();
  });

  it("shows validation error for invalid destination", async () => {
    render(<SendXlmForm />);
    fireEvent.change(screen.getByLabelText(/destination address/i), {
      target: { value: "not-an-address" },
    });
    fireEvent.change(screen.getByLabelText(/amount/i), {
      target: { value: "1" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send xlm/i }));

    await waitFor(() =>
      expect(
        screen.getByText(/enter a valid stellar public key/i)
      ).toBeInTheDocument()
    );
  });

  it("executes the transaction with valid input", async () => {
    mockExecute.mockResolvedValue({ hash: "abc123" });
    render(<SendXlmForm />);

    fireEvent.change(screen.getByLabelText(/destination address/i), {
      target: {
        value: "GAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAWHG",
      },
    });
    fireEvent.change(screen.getByLabelText(/amount/i), {
      target: { value: "2" },
    });
    fireEvent.change(screen.getByLabelText(/memo/i), {
      target: { value: "test" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send xlm/i }));

    await waitFor(() => expect(mockExecute).toHaveBeenCalled());
  });

  it("disables the submit button while busy", () => {
    mockTxState = { status: "submitting", hash: undefined, error: null };
    render(<SendXlmForm />);
    expect(screen.getByRole("button", { name: /submitting/i })).toBeDisabled();
  });
});
