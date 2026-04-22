"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Layout from "@/components/Layout";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type Conge = {
  id: number;
  datedebut: string;
  datefin: string;
  duree: number;
  type_label: string;
  status_chef: string;
  status_rh: string;
};

export default function MesCongesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [conges, setConges] = useState<Conge[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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
    if (!session?.user?.matricule) return;

    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { congesByMatricule(matricule: "${session.user.matricule}") {
          id datedebut datefin duree type_label status_chef status_rh
        }}`,
      }),
    })
      .then(r => r.json())
      .then(d => setConges((d.data?.congesByMatricule ?? []).filter((c: Conge) => c !== null)))
      .catch(console.error);
  }, [session]);

  const filtered = conges.filter(c =>
    c.type_label?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.datedebut?.includes(searchTerm) ||
    c.datefin?.includes(searchTerm)
  );

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const items = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <Layout title="Mes Congés" subtitle="Historique de vos demandes de congé">
      <div className="space-y-5">
        {/* Search + action */}
        <div className="flex flex-col sm:flex-row justify-between gap-3">
          <div className="relative">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="form-input pl-10 w-full sm:w-72"
              id="search-leaves"
            />
          </div>
          <button
            onClick={() => router.push("/demande_conge")}
            className="btn btn-primary"
            id="new-leave-btn"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Nouveau Congé
          </button>
        </div>

        {/* Table */}
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Date Début</th>
                <th>Date Fin</th>
                <th>Durée</th>
                <th>Type</th>
                <th>Statut Chef</th>
                <th>Statut RH</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-slate-400">
                    Aucun congé trouvé
                  </td>
                </tr>
              ) : (
                items.map((c) => (
                  <tr key={c.id}>
                    <td>{formatDate(c.datedebut)}</td>
                    <td>{formatDate(c.datefin)}</td>
                    <td className="font-medium">{c.duree} j</td>
                    <td>{c.type_label}</td>
                    <td>{statusBadge(c.status_chef)}</td>
                    <td>{statusBadge(c.status_rh)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex justify-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${
                  currentPage === i + 1
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
