"use client";

export const dynamic = "force-dynamic";
import { useSession } from "next-auth/react";
import Layout from "@/components/Layout";

export default function GATPage() {
  const { data: session } = useSession();
  const email = session?.user?.email || '';

  return (
    <Layout title="GAT - Assurance">
      <div className="h-[calc(100vh-4rem)]">
        <iframe
          src={`https://mycover.tn/?email=${encodeURIComponent(email)}`}
          className="w-full h-full border-0"
          title="GAT Assurance"
        />
      </div>
    </Layout>
  );
} 