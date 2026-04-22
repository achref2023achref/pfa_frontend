"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type TypeDemande = { id: number; name: string };

export default function DemandeGeneralePage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [type, setType] = useState<number | "">("");
  const [typesOptions, setTypesOptions] = useState<TypeDemande[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { allTypesDemandeGenerale { id name } }`,
      }),
    })
      .then(r => r.json())
      .then(d => setTypesOptions(d.data?.allTypesDemandeGenerale ?? []))
      .catch(console.error);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || type === "") return;
    setLoading(true);
    setError("");

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `mutation {
            createDemandeGenerale(
              nom: "${session.user.nom}",
              prenom: "${session.user.prenom}",
              matricule: "${session.user.matricule}",
              type: ${type},
              department: "${session.user.department}",
              fonction: ""
            ) { id }
          }`,
        }),
      });

      const result = await res.json();
      if (result.errors) {
        setError("Erreur lors de l'envoi de la demande.");
      } else {
        router.push("/mes_demandes_generales");
      }
    } catch {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  const typeDescriptions: Record<string, { icon: string; desc: string }> = {
    "Attestation de Travail": { icon: "📄", desc: "Document officiel attestant votre emploi dans l'entreprise" },
    "Attestation de Salaire": { icon: "💰", desc: "Document détaillant votre rémunération actuelle" },
    "Avance sur Salaire":     { icon: "🏦", desc: "Demande d'avance sur votre salaire mensuel" },
  };

  return (
    <Layout title="Nouvelle Demande" subtitle="Attestation de travail, de salaire ou avance sur salaire">
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <div className="card-body space-y-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Type selection */}
              <div>
                <label className="form-label">Type de demande</label>
                <select
                  value={type}
                  onChange={(e) => setType(parseInt(e.target.value))}
                  required
                  className="form-select"
                  id="request-type"
                >
                  <option value="">— Choisir un type —</option>
                  {typesOptions.map((opt) => (
                    <option key={opt.id} value={opt.id}>{opt.name}</option>
                  ))}
                </select>
              </div>

              {/* Type description card */}
              {type !== "" && typesOptions.find(t => t.id === type) && (
                <div className="flex items-start gap-3 p-4 bg-blue-50 rounded-xl border border-blue-100 animate-fade-in">
                  <span className="text-2xl">
                    {typeDescriptions[typesOptions.find(t => t.id === type)!.name]?.icon || "📋"}
                  </span>
                  <div>
                    <p className="font-semibold text-blue-800">
                      {typesOptions.find(t => t.id === type)!.name}
                    </p>
                    <p className="text-sm text-blue-600 mt-0.5">
                      {typeDescriptions[typesOptions.find(t => t.id === type)!.name]?.desc || "Demande administrative"}
                    </p>
                  </div>
                </div>
              )}

              {/* Submitter info (read-only) */}
              <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-sm">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Informations du demandeur</p>
                <div className="grid grid-cols-2 gap-2">
                  <div><span className="text-slate-400">Nom :</span> <span className="font-medium">{session?.user?.nom}</span></div>
                  <div><span className="text-slate-400">Prénom :</span> <span className="font-medium">{session?.user?.prenom}</span></div>
                  <div><span className="text-slate-400">Matricule :</span> <span className="font-medium">{session?.user?.matricule}</span></div>
                  <div><span className="text-slate-400">Département :</span> <span className="font-medium">{session?.user?.department}</span></div>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="flex items-center gap-2 p-3 bg-rose-50 border border-rose-200 rounded-xl text-sm text-rose-700">
                  <svg className="w-5 h-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  {error}
                </div>
              )}

              {/* Submit */}
              <div className="flex justify-end gap-3 pt-2">
                <button type="button" onClick={() => router.back()} className="btn btn-ghost">Annuler</button>
                <button
                  type="submit"
                  disabled={type === "" || loading}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  id="request-submit"
                >
                  {loading ? "Envoi..." : "Soumettre la Demande"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
