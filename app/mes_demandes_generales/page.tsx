"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Layout from "@/components/Layout";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type DemandeGenerale = {
  id: number;
  type_label: string;
  status: string;
  date_soumission: string;
  date_traitement?: string;
  document?: string;
  document_url?: string;
};

export default function MesDemandesGeneralesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [demandes, setDemandes] = useState<DemandeGenerale[]>([]);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "—";
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { class: string; label: string }> = {
      "0":       { class: "badge-pending",  label: "En attente" },
      pending:   { class: "badge-pending",  label: "En attente" },
      "1":       { class: "badge-approved", label: "Approuvé" },
      approved:  { class: "badge-approved", label: "Approuvé" },
      "2":       { class: "badge-rejected", label: "Refusé" },
      rejected:  { class: "badge-rejected", label: "Refusé" },
    };
    const s = map[status] || map.pending;
    return <span className={`badge ${s.class}`}>{s.label}</span>;
  };

  useEffect(() => {
    if (!session?.user?.matricule) return;

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { demandesGeneralesByMatricule(matricule: "${session.user.matricule}") {
          id type_label status date_soumission date_traitement document document_url
        }}`,
      }),
    })
      .then(r => r.json())
      .then(d => setDemandes((d.data?.demandesGeneralesByMatricule ?? []).filter((d: DemandeGenerale) => d !== null)))
      .catch(console.error);
  }, [session]);

  return (
    <Layout title="Mes Demandes" subtitle="Suivi de vos demandes d'attestations et avances">
      <div className="space-y-5">
        {/* Action bar */}
        <div className="flex justify-end">
          <button
            onClick={() => router.push("/demande_generale")}
            className="btn btn-primary"
            id="new-request-btn"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Nouvelle Demande
          </button>
        </div>

        {/* Table */}
        {demandes.length === 0 ? (
          <div className="card card-body text-center py-16">
            <p className="text-slate-400">Aucune demande pour le moment</p>
            <button
              onClick={() => router.push("/demande_generale")}
              className="btn btn-primary mt-4 mx-auto"
            >
              Faire ma première demande
            </button>
          </div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Date de Soumission</th>
                  <th>Type</th>
                  <th>Statut</th>
                  <th>Date de Traitement</th>
                  <th>Document</th>
                </tr>
              </thead>
              <tbody>
                {demandes.map((d) => (
                  <tr key={d.id}>
                    <td>{formatDate(d.date_soumission)}</td>
                    <td className="font-medium">{d.type_label}</td>
                    <td>{statusBadge(d.status)}</td>
                    <td>{d.date_traitement ? formatDate(d.date_traitement) : <span className="text-slate-300">—</span>}</td>
                    <td>
                      {d.document_url ? (
                        <a
                          href={d.document_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                          📎 Télécharger
                        </a>
                      ) : (
                        <span className="text-slate-300 text-sm">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </Layout>
  );
}
