"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

export default function DemandecongePage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [duration, setDuration] = useState(0);
  const [leaveType, setLeaveType] = useState("full day");
  const [halfDayChoice, setHalfDayChoice] = useState("day");
  const [errorMessage, setErrorMessage] = useState("");
  const [userSolde, setUserSolde] = useState<number | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);
  const [typeCongeId, setTypeCongeId] = useState<number>(30);
  const [certificatFile, setCertificatFile] = useState<File | null>(null);

  const typeConges = [
    { id: 1, fr: "conge except", ar: "عطلة إستثنائية" },
    { id: 3, fr: "AT", ar: "حادث شغل" },
    { id: 4, fr: "PRENATALE", ar: "عطلة ولادة" },
    { id: 5, fr: "CM", ar: "عطلة مرضية" },
    { id: 6, fr: "CPN", ar: "عطلة مراقبة" },
    { id: 7, fr: "ALLAITEMENT", ar: "عطلة رضاعة" },
    { id: 8, fr: "MARIAGE", ar: "عطلة زواج" },
    { id: 9, fr: "DECES FAMILLE", ar: "وفاة قريب" },
    { id: 10, fr: "PELERINAGE", ar: "حج" },
    { id: 11, fr: "U.G.T.T.", ar: "رخصة نقابية" },
    { id: 12, fr: "SPORT", ar: "رخصة رياضية" },
    { id: 13, fr: "CAS DE FORCE MAJEURE", ar: "حالة طارئة" },
    { id: 14, fr: "NAISSANCE", ar: "عطلة مولود جديد" },
    { id: 15, fr: "permission culturel", ar: "رخصة ثقافية" },
    { id: 18, fr: "CMLD", ar: "مرض مزمن طويل الأمد" },
    { id: 20, fr: "MI-TEMPS 2/3 SALAIRE", ar: "نظام نصف الوقت مع الإنتفاع بنصف الأجر" },
    { id: 30, fr: "Congé Annuel", ar: "عطلة سنوية" },
    { id: 51, fr: "DS", ar: "عطلة مرخصة مع الإنتفاع بنصف الأجر" },
    { id: 52, fr: "CMLD demi solde", ar: "مرض مزمن طويل الأمد بنصف الأجر" },
    { id: 62, fr: "CMO", ar: "عطلة مرض عادي" },
    { id: 70, fr: "Absence irreg", ar: "غياب غير شرعي" },
    { id: 72, fr: "Congé demi solde", ar: "عطلة بنصف الأجر" },
    { id: 73, fr: "Congé sans solde", ar: "عطلة بدون أجر" },
    { id: 74, fr: "CMLD sans solde", ar: "مرض طويل الأمد بدون أجر" },
    { id: 78, fr: "LD SS", ar: "LD SS" },
    { id: 79, fr: "Mise a Pied", ar: "Mise a Pied" },
    { id: 80, fr: "Congé de maladie refusé", ar: "عطلة مرض مرفوضة" },
    { id: 90, fr: "HSP", ar: "إستشفاء بالمستشفى" },
    { id: 95, fr: "PRORATA", ar: "PRORATA" },
    { id: 96, fr: "Régul, absence", ar: "تسوية غياب" },
  ];

  const solde = userSolde ?? 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0") } 00:00:00`;
  };

  useEffect(() => {
    if (session?.user?.matricule) {
      const fetchSolde = async () => {
        try {
          const response = await fetch("http://172.20.200.10/graphql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: `query {
                SoldeConge(idt_matag: "${session.user.matricule}") {
                  solde
                }
              }`
            }),
          });
          const result = await response.json();
          setUserSolde(result.data?.SoldeConge?.solde ?? 0);
        } catch (error) {
          console.error("Failed to fetch solde:", error);
          setUserSolde(null);
        }
      };
      fetchSolde();
    }
  }, [session]);

  const calculateDuration = useCallback(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      let difference = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24) + 1;
      difference = difference >= 0 ? difference : 0;
      if (leaveType === "half day") difference = difference / 2;
      setDuration(difference);
    } else {
      setDuration(0);
    }
  }, [startDate, endDate, leaveType]);

  useEffect(() => {
    calculateDuration();
  }, [startDate, endDate, leaveType, calculateDuration]);

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start > end) {
        setErrorMessage("Start date cannot be after end date.");
      } else if (duration > solde) {
        setErrorMessage("Duration exceeds your available solde.");
      } else {
        setErrorMessage("");
      }
    } else {
      setErrorMessage("");
    }
  }, [startDate, endDate, duration, solde]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    const formData = new FormData();

    const operations = JSON.stringify({
      query: `
        mutation ($certificat: Upload) {
          createConge(
            nom: "${session.user.nom}",
            prenom: "${session.user.prenom}",
            matricule: "${session.user.matricule}",
            datedebut: "${formatDate(startDate)}",
            datefin: "${formatDate(endDate)}",
            datedebutchef: "${formatDate(startDate)}",
            datefinchef: "${formatDate(endDate)}",
            duree: ${duration.toFixed(1)},
            etatchef: 0,
            etatrh: 0,
            typeconge: ${typeCongeId},
            typecongear: ${typeCongeId},
            certificat: $certificat
          ) {
            id
            nom
            prenom
            matricule
            certificat
          }
        }
      `,
      variables: { certificat: null }
    });

    const map = JSON.stringify({ "0": ["variables.certificat"] });

    formData.append("operations", operations);
    formData.append("map", map);
    if (certificatFile) formData.append("0", certificatFile);

    try {
      const res = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (result.errors) {
        setErrorDetails(`Error: ${JSON.stringify(result.errors)}`);
      } else {
        setErrorDetails(null);
        alert("Demande de congé envoyée avec succès !");
        router.push("/mesconges");
      }
    } catch (error) {
      setErrorDetails(`Erreur: ${String(error)}`);
    }
  };

  return (
    <Layout title="Demande Congé">
      <div className="p-6 pt-6 text-black">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <form onSubmit={handleSubmit}>
            <div className="mb-4 flex flex-col">
              <label className="block mb-2">Start Date:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="p-2 border rounded transition bg-white hover:bg-blue-100"
                required
              />
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="p-2 border rounded mt-2 transition bg-white hover:bg-blue-100"
                required
              />
            </div>

            <div className="mb-4 flex flex-col">
              <label className="block mb-2">Durée (jours):</label>
              <input
                type="text"
                value={duration}
                readOnly
                className="p-2 border rounded bg-gray-200"
              />
            </div>

            <div className="mb-4 flex flex-col">
              <label className="block mb-2">Type de congé:</label>
              <select
                value={typeCongeId}
                onChange={(e) => setTypeCongeId(Number(e.target.value))}
                className="p-2 border rounded bg-white hover:bg-blue-100"
              >
                {typeConges.map((type) => (
                  <option key={type.id} value={type.id}>
                    {type.fr} - {type.ar}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4 flex flex-col">
              <label className="block mb-2">Type de jour:</label>
              <select
                value={leaveType}
                onChange={(e) => setLeaveType(e.target.value)}
                className="p-2 border rounded bg-white hover:bg-blue-100"
              >
                <option value="full day">Journée complète</option>
                <option value="half day">Demi-journée</option>
              </select>
            </div>

            {leaveType === "half day" && (
              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Choix demi-journée :</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="day"
                      checked={halfDayChoice === "day"}
                      onChange={(e) => setHalfDayChoice(e.target.value)}
                    />
                    Matin
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="radio"
                      value="night"
                      checked={halfDayChoice === "night"}
                      onChange={(e) => setHalfDayChoice(e.target.value)}
                    />
                    Après-midi
                  </label>
                </div>
              </div>
            )}

            <div className="mb-4 flex flex-col">
              <label className="block mb-2">Certificat (si nécessaire):</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  if (e.target.files?.[0]) setCertificatFile(e.target.files[0]);
                }}
                className="p-2 border rounded bg-white hover:bg-blue-100"
              />
            </div>

            {errorMessage && <div className="mb-4 text-red-500 font-semibold">{errorMessage}</div>}
            {errorDetails && <div className="mb-4 text-red-500 font-semibold">{errorDetails}</div>}

            <div className="flex justify-center">
              <button
                type="submit"
                disabled={!!errorMessage}
                className={`p-2 rounded ${
                  errorMessage ? "bg-gray-400 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
                } text-white font-semibold`}
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
}
