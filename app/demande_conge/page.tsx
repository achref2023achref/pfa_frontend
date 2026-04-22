"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type LeaveType = { id: number; code: string; label: string };

export default function DemandeConge() {
  const { data: session } = useSession();
  const router = useRouter();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [duration, setDuration] = useState(0);
  const [typeCongeId, setTypeCongeId] = useState<number>(1);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [certificat, setCertificat] = useState<File | null>(null);
  const [solde, setSolde] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Fetch leave types
  useEffect(() => {
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: `query { leaveTypes { id code label } }` }),
    })
      .then(r => r.json())
      .then(d => {
        const types = d.data?.leaveTypes ?? [];
        setLeaveTypes(types);
        if (types.length > 0) setTypeCongeId(types[0].id);
      })
      .catch(console.error);
  }, []);

  // Fetch leave balance
  useEffect(() => {
    if (!session?.user?.matricule) return;
    fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query { soldeConge(matricule: "${session.user.matricule}") { solde } }`,
      }),
    })
      .then(r => r.json())
      .then(d => setSolde(d.data?.soldeConge?.solde ?? 0))
      .catch(console.error);
  }, [session]);

  // Calculate duration
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      setDuration(Math.max(diff, 0));

      if (start > end) {
        setError("La date de début doit être avant la date de fin.");
      } else if (solde !== null && diff > solde && typeCongeId === 1) {
        setError("La durée dépasse votre solde de congé disponible.");
      } else {
        setError("");
      }
    } else {
      setDuration(0);
      setError("");
    }
  }, [startDate, endDate, solde, typeCongeId]);

  const formatDateTime = (d: string) => `${d} 00:00:00`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || error) return;
    setLoading(true);

    const formData = new FormData();
    const operations = JSON.stringify({
      query: `mutation ($certificat: Upload) {
        createConge(
          nom: "${session.user.nom}",
          prenom: "${session.user.prenom}",
          matricule: "${session.user.matricule}",
          datedebut: "${formatDateTime(startDate)}",
          datefin: "${formatDateTime(endDate)}",
          duree: ${duration},
          typeconge: ${typeCongeId},
          certificat: $certificat
        ) { id }
      }`,
      variables: { certificat: null },
    });

    formData.append("operations", operations);
    formData.append("map", JSON.stringify({ "0": ["variables.certificat"] }));
    if (certificat) formData.append("0", certificat);

    try {
      const res = await fetch(API_URL, { method: "POST", body: formData });
      const result = await res.json();

      if (result.errors) {
        setError("Erreur lors de l'envoi de la demande.");
      } else {
        router.push("/mesconges");
      }
    } catch {
      setError("Erreur de connexion au serveur.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout title="Demande de Congé" subtitle="Soumettre une nouvelle demande de congé">
      <div className="max-w-2xl mx-auto">
        <div className="card">
          <div className="card-body space-y-6">
            {/* Leave balance banner */}
            {solde !== null && (
              <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-200">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                  <svg className="w-5 h-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-emerald-800">Solde de Congé</p>
                  <p className="text-2xl font-bold text-emerald-700">{solde} <span className="text-sm font-normal">jours disponibles</span></p>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Type */}
              <div>
                <label className="form-label">Type de Congé</label>
                <select
                  value={typeCongeId}
                  onChange={(e) => setTypeCongeId(Number(e.target.value))}
                  className="form-select"
                  id="leave-type"
                >
                  {leaveTypes.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Date de Début</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="form-input"
                    required
                    id="leave-start"
                  />
                </div>
                <div>
                  <label className="form-label">Date de Fin</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="form-input"
                    required
                    id="leave-end"
                  />
                </div>
              </div>

              {/* Duration display */}
              {duration > 0 && (
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-xl">
                  <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm text-blue-700">
                    Durée : <strong>{duration} jour{duration > 1 ? 's' : ''}</strong>
                  </span>
                </div>
              )}

              {/* Certificate */}
              <div>
                <label className="form-label">Certificat (optionnel)</label>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => e.target.files?.[0] && setCertificat(e.target.files[0])}
                  className="form-input file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 file:cursor-pointer"
                  id="leave-certificate"
                />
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
                <button type="button" onClick={() => router.back()} className="btn btn-ghost">
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={!!error || loading || !startDate || !endDate}
                  className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
                  id="leave-submit"
                >
                  {loading ? "Envoi en cours..." : "Soumettre la Demande"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
}
