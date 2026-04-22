"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Layout from "@/components/Layout";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type Conge = {
  id: number;
  nom: string;
  prenom: string;
  matricule: string;
  datedebut: string;
  datefin: string;
  duree: number;
  type_label: string;
  status_chef: string;
  status_rh: string;
  chef_name: string;
};

export default function ListeCongeRHPage() {
  const { data: session } = useSession();
  const [conges, setConges] = useState<Conge[]>([]);
  const [processing, setProcessing] = useState<number | null>(null);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  };

  const statusBadge = (status: string) => {
    const map: Record<string, { class: string; label: string }> = {
      pending:  { class: "badge-pending",  label: "En attente" },
      approved: { class: "badge-approved", label: "Approuvé" },
      rejected: { class: "badge-rejected", label: "Refusé" },
    };
    const s = map[status] || map.pending;
    return <span className={`badge ${s.class}`}>{s.label}</span>;
  };

  useEffect(() => {
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { congesForRH {
          id nom prenom matricule datedebut datefin duree type_label status_chef status_rh chef_name
        }}`,
      }),
    })
      .then(r => r.json())
      .then(d => setConges((d.data?.congesForRH ?? []).filter((c: Conge) => c !== null)))
      .catch(console.error);
  }, [session]);

  const handleDecision = async (id: number, status: "approved" | "rejected") => {
    setProcessing(id);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `mutation { updateCongeByRH(id: ${id}, status_rh: "${status}") { id status_rh } }`,
        }),
      });
      const result = await res.json();
      if (result.data?.updateCongeByRH) {
        setConges(prev => prev.map(c =>
          c.id === id ? { ...c, status_rh: status } : c
        ));
      }
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setProcessing(null);
    }
  };

  const pending = conges.filter(c => c.status_rh === "pending");
  const processed = conges.filter(c => c.status_rh !== "pending");

  return (
    <Layout title="Validation RH" subtitle="Demandes approuvées par le chef, en attente de validation RH">
      <div className="space-y-6">
        {/* Pending */}
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
            En attente ({pending.length})
          </h3>
          {pending.length === 0 ? (
            <div className="card card-body text-center py-12">
              <p className="text-slate-400">Aucune demande en attente de validation RH</p>
            </div>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employé</th>
                    <th>Période</th>
                    <th>Durée</th>
                    <th>Type</th>
                    <th>Validé par</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pending.map((c) => (
                    <tr key={c.id}>
                      <td>
                        <div>
                          <p className="font-semibold text-slate-800">{c.prenom} {c.nom}</p>
                          <p className="text-xs text-slate-400">{c.matricule}</p>
                        </div>
                      </td>
                      <td>{formatDate(c.datedebut)} → {formatDate(c.datefin)}</td>
                      <td className="font-medium">{c.duree} j</td>
                      <td>{c.type_label}</td>
                      <td className="text-xs text-slate-500">{c.chef_name || "—"}</td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleDecision(c.id, "approved")}
                            disabled={processing === c.id}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors disabled:opacity-50"
                          >
                            ✓ Approuver
                          </button>
                          <button
                            onClick={() => handleDecision(c.id, "rejected")}
                            disabled={processing === c.id}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors disabled:opacity-50"
                          >
                            ✕ Refuser
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Processed */}
        {processed.length > 0 && (
          <div>
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3">
              Déjà traité ({processed.length})
            </h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Employé</th>
                    <th>Période</th>
                    <th>Durée</th>
                    <th>Type</th>
                    <th>Statut RH</th>
                  </tr>
                </thead>
                <tbody>
                  {processed.map((c) => (
                    <tr key={c.id}>
                      <td className="font-medium">{c.prenom} {c.nom}</td>
                      <td>{formatDate(c.datedebut)} → {formatDate(c.datefin)}</td>
                      <td>{c.duree} j</td>
                      <td>{c.type_label}</td>
                      <td>{statusBadge(c.status_rh)}</td>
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
