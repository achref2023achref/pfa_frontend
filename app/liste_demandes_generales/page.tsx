"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Layout from "@/components/Layout";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type DemandeGenerale = {
  id: number;
  nom: string;
  prenom: string;
  matricule: string;
  type_label: string;
  status: string;
  date_soumission: string;
  date_traitement?: string;
  document_url?: string;
  department: string;
  fonction: string;
};

export default function ListeDemandesGeneralesPage() {
  const { data: session } = useSession();
  const [demandes, setDemandes] = useState<DemandeGenerale[]>([]);
  const [processing, setProcessing] = useState<number | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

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

  const fetchDemandes = () => {
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { allDemandesGenerales {
          id nom prenom matricule type_label status date_soumission date_traitement document_url department fonction
        }}`,
      }),
    })
      .then(r => r.json())
      .then(d => setDemandes((d.data?.allDemandesGenerales ?? []).filter((d: DemandeGenerale) => d !== null)))
      .catch(console.error);
  };

  useEffect(() => { fetchDemandes(); }, [session]);

  const handleDecision = async (id: number, status: string) => {
    setProcessing(id);

    const formData = new FormData();
    const operations = JSON.stringify({
      query: `mutation($document: Upload) {
        updateDemandeGenerale(id: ${id}, status: "${status}", document: $document) { id status }
      }`,
      variables: { document: null },
    });

    formData.append("operations", operations);
    formData.append("map", JSON.stringify({ "0": ["variables.document"] }));
    if (uploadFile && selectedId === id) {
      formData.append("0", uploadFile);
    }

    try {
      const res = await fetch(API_URL, { method: "POST", body: formData });
      const result = await res.json();
      if (result.data?.updateDemandeGenerale) {
        fetchDemandes();
        setUploadFile(null);
        setSelectedId(null);
      }
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setProcessing(null);
    }
  };

  const isPending = (s: string) => s === "0" || s === "pending";
  const pending = demandes.filter(d => isPending(d.status));
  const processed = demandes.filter(d => !isPending(d.status));

  return (
    <Layout title="Demandes Générales — RH" subtitle="Gestion des demandes d'attestations et avances sur salaire">
      <div className="space-y-6">
        {/* Pending */}
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
            En attente ({pending.length})
          </h3>
          {pending.length === 0 ? (
            <div className="card card-body text-center py-12">
              <p className="text-slate-400">Aucune demande en attente</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {pending.map((d) => (
                <div key={d.id} className="card card-body animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-xl bg-indigo-50 flex items-center justify-center text-sm font-bold text-indigo-700">
                        {d.prenom?.[0]}{d.nom?.[0]}
                      </div>
                      <div>
                        <p className="font-semibold text-slate-800">{d.prenom} {d.nom}</p>
                        <p className="text-xs text-slate-400">{d.matricule} • {d.department}</p>
                        <div className="flex flex-wrap gap-3 mt-2 text-sm">
                          <span className="font-medium text-indigo-700">{d.type_label}</span>
                          <span className="text-slate-400">Soumis le {formatDate(d.date_soumission)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      {/* File upload for document */}
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          if (e.target.files?.[0]) {
                            setUploadFile(e.target.files[0]);
                            setSelectedId(d.id);
                          }
                        }}
                        className="text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 file:cursor-pointer"
                      />
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDecision(d.id, "approved")}
                          disabled={processing === d.id}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                        >
                          ✓ Approuver
                        </button>
                        <button
                          onClick={() => handleDecision(d.id, "rejected")}
                          disabled={processing === d.id}
                          className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors disabled:opacity-50"
                        >
                          ✕ Refuser
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Processed */}
        {processed.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
              Traité ({processed.length})
            </h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employé</th>
                    <th>Type</th>
                    <th>Soumis le</th>
                    <th>Traité le</th>
                    <th>Statut</th>
                    <th>Document</th>
                  </tr>
                </thead>
                <tbody>
                  {processed.map((d) => (
                    <tr key={d.id}>
                      <td>
                        <p className="font-medium">{d.prenom} {d.nom}</p>
                        <p className="text-xs text-slate-400">{d.matricule}</p>
                      </td>
                      <td>{d.type_label}</td>
                      <td>{formatDate(d.date_soumission)}</td>
                      <td>{formatDate(d.date_traitement ?? "")}</td>
                      <td>{statusBadge(d.status)}</td>
                      <td>
                        {d.document_url ? (
                          <a href={d.document_url} target="_blank" rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                            📎 Voir
                          </a>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
