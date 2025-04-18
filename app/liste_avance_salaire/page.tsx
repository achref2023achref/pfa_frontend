"use client";

import Layout from "@/components/Layout";
import { useSession, signOut } from "next-auth/react";
import Image from "next/image";

export default function DashboardPage() {
  const { data: session } = useSession();

  return (
    <Layout title="Liste des demandes avance sur salaire">
      <div className="p-6 pt-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-black">
            Liste des demandes avance sur salaire
          </h2>
        </div>
      </div>
    </Layout>
  );
}
