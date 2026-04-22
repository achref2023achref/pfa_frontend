"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Layout from "@/components/Layout";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type EmployeeProfile = {
  matricule: string;
  nom: string;
  prenom: string;
  fonction: string;
  department: string;
  email: string;
  telephone: string;
  date_embauche: string;
  status: string;
};

type RecentConge = {
  id: number;
  datedebut: string;
  datefin: string;
  duree: number;
  type_label: string;
  status_chef: string;
  status_rh: string;
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<EmployeeProfile | null>(null);
  const [solde, setSolde] = useState<number | null>(null);
  const [recentLeaves, setRecentLeaves] = useState<RecentConge[]>([]);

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
    const mat = session.user.matricule;

    // Fetch profile
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { employeeProfile(matricule: "${mat}") {
          matricule nom prenom fonction department email telephone date_embauche status
        }}`,
      }),
    })
      .then(r => r.json())
      .then(d => setProfile(d.data?.employeeProfile ?? null))
      .catch(console.error);

    // Fetch solde
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { soldeConge(matricule: "${mat}") { solde } }`,
      }),
    })
      .then(r => r.json())
      .then(d => setSolde(d.data?.soldeConge?.solde ?? null))
      .catch(console.error);

    // Fetch recent leaves
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { congesByMatricule(matricule: "${mat}") {
          id datedebut datefin duree type_label status_chef status_rh
        }}`,
      }),
    })
      .then(r => r.json())
      .then(d => setRecentLeaves((d.data?.congesByMatricule ?? []).filter((c: RecentConge) => c !== null).slice(0, 5)))
      .catch(console.error);
  }, [session]);

  const soldePercent = solde !== null ? Math.round(((30 - solde) / 30) * 100) : 0;

  return (
    <Layout title="Tableau de Bord" subtitle="Vue d'ensemble de votre espace personnel">
      <div className="space-y-6">
        {/* Top stats row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Profile card */}
          <div className="stat-card col-span-1 md:col-span-2">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center text-xl font-bold text-blue-700">
                {profile?.prenom?.[0]}{profile?.nom?.[0]}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900">
                  {profile?.prenom} {profile?.nom}
                </h3>
                <p className="text-sm text-slate-500">{profile?.fonction}</p>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 mt-4 text-sm">
                  <div><span className="text-slate-400">Matricule :</span> <span className="font-medium text-slate-700">{profile?.matricule}</span></div>
                  <div><span className="text-slate-400">Département :</span> <span className="font-medium text-slate-700">{profile?.department}</span></div>
                  <div><span className="text-slate-400">Email :</span> <span className="font-medium text-slate-700">{profile?.email}</span></div>
                  <div><span className="text-slate-400">Téléphone :</span> <span className="font-medium text-slate-700">{profile?.telephone}</span></div>
                  <div><span className="text-slate-400">Embauche :</span> <span className="font-medium text-slate-700">{formatDate(profile?.date_embauche ?? "")}</span></div>
                  <div><span className="text-slate-400">Statut :</span> <span className="badge badge-approved">{profile?.status === 'actif' ? 'Actif' : 'Inactif'}</span></div>
                </div>
              </div>
            </div>
          </div>

          {/* Leave balance */}
          <div className="stat-card flex flex-col items-center justify-center text-center">
            <div className="relative w-28 h-28 mb-3">
              <svg className="w-28 h-28 transform -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="42" stroke="#e2e8f0" strokeWidth="8" fill="none" />
                <circle
                  cx="50" cy="50" r="42"
                  stroke="url(#gradient)" strokeWidth="8" fill="none"
                  strokeLinecap="round"
                  strokeDasharray={`${(1 - soldePercent / 100) * 264} 264`}
                  className="transition-all duration-1000 ease-out"
                />
                <defs>
                  <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold text-emerald-600">{solde ?? "—"}</span>
              </div>
            </div>
            <p className="text-sm font-semibold text-slate-700">Jours de Congé</p>
            <p className="text-xs text-slate-400">Solde disponible</p>
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={() => router.push("/demande_conge")}
            className="card card-body flex items-center gap-4 hover:border-blue-200 transition-all group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center group-hover:bg-blue-100 transition-colors">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </div>
            <div className="text-left">
              <p className="font-semibold text-slate-800">Demander un Congé</p>
              <p className="text-xs text-slate-400">Soumettre une nouvelle demande</p>
            </div>
          </button>

          <button
            onClick={() => router.push("/demande_generale")}
            className="card card-body flex items-center gap-4 hover:border-indigo-200 transition-all group cursor-pointer"
          >
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
              <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="text-left">
              <p className="font-semibold text-slate-800">Demander une Attestation</p>
              <p className="text-xs text-slate-400">Certificat, attestation de salaire, avance</p>
            </div>
          </button>
        </div>

        {/* Recent leaves */}
        {recentLeaves.length > 0 && (
          <div className="card">
            <div className="card-header flex items-center justify-between">
              <h3 className="font-semibold text-slate-800">Derniers Congés</h3>
              <button onClick={() => router.push("/mesconges")} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                Voir tout →
              </button>
            </div>
            <div className="table-container border-0 rounded-none">
              <table>
                <thead>
                  <tr>
                    <th>Début</th>
                    <th>Fin</th>
                    <th>Durée</th>
                    <th>Type</th>
                    <th>Chef</th>
                    <th>RH</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeaves.map((c) => (
                    <tr key={c.id}>
                      <td>{formatDate(c.datedebut)}</td>
                      <td>{formatDate(c.datefin)}</td>
                      <td>{c.duree} j</td>
                      <td className="font-medium">{c.type_label}</td>
                      <td>{statusBadge(c.status_chef)}</td>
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