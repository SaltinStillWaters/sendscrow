"use client";

import { useState } from "react";
import { Header } from "@/components/Header";
import { NavTabs, type AppTab } from "@/components/NavTabs";
import { SendXlmForm } from "@/components/SendXlmForm";
import { EscrowPanel } from "@/components/EscrowPanel";
import { Container } from "@/components/Container";

export default function Home() {
  const [activeTab, setActiveTab] = useState<AppTab>("send");

  return (
    <div className="flex min-h-screen flex-col items-center bg-zinc-50 px-4 py-6 dark:bg-zinc-950 sm:px-6 sm:py-8 lg:px-8">
      <Container>
        <Header />

        <main className="w-full">
          <NavTabs active={activeTab} onChange={setActiveTab} />

          {activeTab === "send" && (
            <div className="mx-auto max-w-lg">
              <SendXlmForm />
            </div>
          )}

          {activeTab === "escrow" && <EscrowPanel />}
        </main>

        <footer className="mt-8 text-center text-xs text-zinc-400 dark:text-zinc-600">
          Connected to Stellar Testnet
        </footer>
      </Container>
    </div>
  );
}
