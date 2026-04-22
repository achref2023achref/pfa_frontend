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
  certificat_url?: string;
};

export default function ListeCongeChefPage() {
  const { data: session } = useSession();
  const [conges, setConges] = useState<Conge[]>([]);
  const [selectedConge, setSelectedConge] = useState<Conge | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" });
  };

  useEffect(() => {
    if (!session?.user?.departmentId) return;

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { congesByDepartment(departmentId: "${session.user.departmentId}") {
          id nom prenom matricule datedebut datefin duree type_label status_chef certificat_url
        }}`,
      }),
    })
      .then(r => r.json())
      .then(d => setConges((d.data?.congesByDepartment ?? []).filter((c: Conge) => c !== null)))
      .catch(console.error);
  }, [session]);

  const handleDecision = async (status: "approved" | "rejected") => {
    if (!selectedConge || !session?.user) return;
    setProcessing(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `mutation {
            updateCongeByChef(
              id: ${selectedConge.id},
              status_chef: "${status}",
              chef_name: "${session.user.prenom} ${session.user.nom}",
              chef_id: "${session.user.matricule}"
            ) { id status_chef }
          }`,
        }),
      });

      const result = await res.json();
      if (result.data?.updateCongeByChef) {
        setConges(prev => prev.filter(c => c.id !== selectedConge.id));
      }
    } catch (err) {
      console.error("Erreur:", err);
    } finally {
      setProcessing(false);
      setShowModal(false);
      setSelectedConge(null);
    }
  };

  return (
    <Layout title="Congés à Valider" subtitle="Demandes de congé en attente de votre validation">
      <div className="space-y-5">
        {conges.length === 0 ? (
          <div className="card card-body text-center py-16">
            <div className="w-16 h-16 rounded-full bg-emerald-50 flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-slate-700">Aucune demande en attente</p>
            <p className="text-sm text-slate-400 mt-1">Toutes les demandes ont été traitées</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {conges.map((c) => (
              <div key={c.id} className="card card-body animate-fade-in">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center text-sm font-bold text-blue-700">
                      {c.prenom[0]}{c.nom[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-800">{c.prenom} {c.nom}</p>
                      <p className="text-xs text-slate-400">Matricule: {c.matricule}</p>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2 text-sm text-slate-600">
                        <span>📅 {formatDate(c.datedebut)} → {formatDate(c.datefin)}</span>
                        <span>⏱ {c.duree} jour{c.duree > 1 ? 's' : ''}</span>
                        <span className="font-medium text-blue-700">{c.type_label}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:flex-shrink-0">
                    {c.certificat_url && (
                      <a
                        href={c.certificat_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-ghost text-xs"
                      >
                        📎 Certificat
                      </a>
                    )}
                    <button
                      onClick={() => { setSelectedConge(c); setShowModal(true); }}
                      className="btn btn-primary text-sm"
                    >
                      Gérer
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Decision Modal */}
        {showModal && selectedConge && (
          <div className="modal-overlay" onClick={() => setShowModal(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-slate-900 mb-4">Valider la demande</h3>

              <div className="bg-slate-50 rounded-xl p-4 mb-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Employé</span>
                  <span className="font-semibold text-slate-800">{selectedConge.prenom} {selectedConge.nom}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Période</span>
                  <span className="font-medium">{formatDate(selectedConge.datedebut)} → {formatDate(selectedConge.datefin)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Durée</span>
                  <span className="font-medium">{selectedConge.duree} jour{selectedConge.duree > 1 ? 's' : ''}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Type</span>
                  <span className="font-medium text-blue-700">{selectedConge.type_label}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => handleDecision("approved")}
                  disabled={processing}
                  className="btn btn-success flex-1 disabled:opacity-50"
                >
                  ✓ Approuver
                </button>
                <button
                  onClick={() => handleDecision("rejected")}
                  disabled={processing}
                  className="btn btn-danger flex-1 disabled:opacity-50"
                >
                  ✕ Refuser
                </button>
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="btn btn-ghost w-full mt-3"
              >
                Annuler
              </button>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
