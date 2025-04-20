"use client";

export const dynamic = "force-dynamic";
import Layout from "@/components/Layout";

export default function GATPage() {
  return (
    <Layout title="GAT - Assurance">
      <div className="h-[calc(100vh-4rem)]">
        <iframe
          src="https://mycover.tn"
          className="w-full h-full border-0"
          title="GAT Assurance"
        />
      </div>
    </Layout>
  );
} 