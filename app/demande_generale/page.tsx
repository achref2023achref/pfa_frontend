"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DemandeGeneralePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [type, setType] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [fonction, setFonction] = useState("");

  useEffect(() => {
    const fetchFonction = async () => {
      if (!session?.user?.matricule) return;
      try {
        const res = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query {
              ficheIdentite(idt_matag: "${session.user.matricule}") {
                FONCTION
              }
            }`,
          }),
        });
        const json = await res.json();
        setFonction(json.data?.ficheIdentite?.FONCTION ?? "");
      } catch (err) {
        console.error("❌ Error fetching fonction:", err);
      }
    };

    fetchFonction();
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    try {
      const res = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: `
            mutation {
              createDemandeGenerale(
                nom: "${session.user.nom}",
                prenom: "${session.user.prenom}",
                matricule: "${session.user.matricule}",
                type: "${type}",
                department: "${session.user.department}",
                fonction: "${fonction}"
              ) {
                id
              }
            }
          `,
        }),
      });

      const result = await res.json();
      if (result.errors) {
        setErrorMessage("❌ Une erreur est survenue lors de l'envoi.");
        console.error(result.errors);
      } else {
        alert("✅ Demande générale envoyée avec succès !");
        router.push("/mes_demandes_generales");
      }
    } catch (error) {
      console.error("❌ Submission error:", error);
      setErrorMessage("❌ Erreur lors de la soumission.");
    }
  };

  return (
    <Layout title="Demande Générale">
      <div className="p-6">
        <div className="bg-white rounded-xl shadow-lg p-6 max-w-2xl mx-auto">
          <h2 className="text-xl font-bold text-center mb-4">📨 Nouvelle Demande Générale</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-1">Type de Demande</label>
              <input
                type="text"
                value={type}
                onChange={(e) => setType(e.target.value)}
                required
                className="w-full border p-2 rounded"
              />
            </div>

            {errorMessage && (
              <div className="bg-red-100 text-red-800 p-2 rounded text-sm">{errorMessage}</div>
            )}

            <div className="text-right">
              <button
                type="submit"
                className="bg-[#004571] text-white font-bold py-2 px-6 rounded hover:bg-[#003a5e] transition"
              >
                Envoyer la Demande
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
