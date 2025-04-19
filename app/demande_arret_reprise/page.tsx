"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

export default function DemandeArretReprisePage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [employeeName, setEmployeeName] = useState("");
  const [position, setPosition] = useState("");
  const [department, setDepartment] = useState("");
  const [reason, setReason] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [typeArret, setTypeArret] = useState(0);
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;

    const formData = new FormData();

    const operations = JSON.stringify({
      query: `
        mutation ($document: Upload) {
          createArretReprise(
            employee_name: "${employeeName}",
            position: "${position}",
            department: "${department}",
            departmentId: "${session.user.departmentId}",
            matricule: "${session.user.matricule}",
            reason: "${reason}",
            date_time: "${dateTime}:00",
            type_arret: ${typeArret},
            document: $document
          ) {
            id
          }
        }
      `,
      variables: { document: null }
    });

    const map = JSON.stringify({ "0": ["variables.document"] });

    formData.append("operations", operations);
    formData.append("map", map);
    if (file) formData.append("0", file);

    try {
      const res = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        body: formData,
      });

      const result = await res.json();

      if (result.errors) {
        console.error("Erreur GraphQL:", result.errors);
        alert("Erreur lors de l'envoi de la demande.");
      } else {
        alert("Demande envoyée avec succès !");
        router.push("/liste_arret_reprise");
      }
    } catch (error) {
      console.error("Erreur réseau:", error);
    }
  };

  return (
    <Layout title="Demande Arrêt / Reprise">
      <div className="p-6 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-4 bg-white shadow-lg rounded-lg p-6">
          <div>
            <label className="block font-medium text-gray-700">Nom Employé</label>
            <input
              type="text"
              value={employeeName}
              onChange={(e) => setEmployeeName(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700">Poste</label>
            <input
              type="text"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700">Département</label>
            <input
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700">Raison</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700">Date & Heure</label>
            <input
              type="datetime-local"
              value={dateTime}
              onChange={(e) => setDateTime(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700">Type</label>
            <select
              value={typeArret}
              onChange={(e) => setTypeArret(Number(e.target.value))}
              className="w-full border px-3 py-2 rounded"
            >
              <option value={0}>Arrêt</option>
              <option value={1}>Reprise</option>
            </select>
          </div>

          <div>
            <label className="block font-medium text-gray-700">Document</label>
            <input
              type="file"
              onChange={(e) => {
                if (e.target.files?.[0]) setFile(e.target.files[0]);
              }}
              className="w-full"
            />
          </div>

          <button
            type="submit"
            className="bg-[#004571] text-white px-6 py-2 rounded hover:bg-[#003a5e]"
          >
            Envoyer la demande
          </button>
        </form>
      </div>
    </Layout>
  );
}
