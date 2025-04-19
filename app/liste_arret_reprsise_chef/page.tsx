"use client";

import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";
import Layout from "@/components/Layout";

export default function ListeArretRepriseChefPage() {
  const { data: session } = useSession();
  const [arrets, setArrets] = useState<any[]>([]);

  const formatDateFr = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split(" ")[0].split("-");
    return `${day}/${month}/${year}`;
  };

  const fetchData = async () => {
    try {
      const response = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `query {
            arretRepriseByDepartment(departmentId: "${session?.user?.departmentId}") {
              id employee_name position reason date_time type_arret document status_chef
            }
          }`,
        }),
      });
      const result = await response.json();
      setArrets(result.data?.arretRepriseByDepartment || []);
    } catch (err) {
      console.error("Erreur fetch chef:", err);
    }
  };

  const handleAccept = async (id: number) => {
    try {
      await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `mutation {
            updateStatusChef(id: ${id}, status_chef: true) {
              id status_chef
            }
          }`,
        }),
      });
      setArrets(prev =>
        prev.map(arret =>
          arret.id === id ? { ...arret, status_chef: true } : arret
        )
      );
    } catch (error) {
      console.error("Erreur mutation:", error);
    }
  };

  useEffect(() => {
    if (session) fetchData();
  }, [session]);

  return (
    <Layout title="Liste Arrêts / Reprises - Chef">
      <div className="p-6">
        <h2 className="text-xl font-bold mb-6">Demandes d'Arrêts / Reprises</h2>
        <table className="min-w-full table-auto bg-white shadow-md rounded-lg">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="px-4 py-2 border">Nom</th>
              <th className="px-4 py-2 border">Poste</th>
              <th className="px-4 py-2 border">Type</th>
              <th className="px-4 py-2 border">Raison</th>
              <th className="px-4 py-2 border">Date</th>
              <th className="px-4 py-2 border">Certificat</th>
              <th className="px-4 py-2 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {arrets.map((item) => (
              <tr key={item.id} className="text-black">
                <td className="px-4 py-2 border">{item.employee_name}</td>
                <td className="px-4 py-2 border">{item.position}</td>
                <td className="px-4 py-2 border">{item.type_arret === 0 ? "Arrêt" : "Reprise"}</td>
                <td className="px-4 py-2 border">{item.reason}</td>
                <td className="px-4 py-2 border">{formatDateFr(item.date_time)}</td>
                <td className="px-4 py-2 border text-center">
                  {item.document ? (
                    <a
                      href={item.document}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 underline hover:text-blue-800"
                    >
                      Afficher
                    </a>
                  ) : (
                    <span className="text-gray-500 italic">Aucun</span>
                  )}
                </td>
                <td className="px-4 py-2 border text-center">
                  {item.status_chef ? (
                    <span className="text-green-600 font-semibold">Accepté</span>
                  ) : (
                    <button
                      onClick={() => handleAccept(item.id)}
                      className="bg-green-500 hover:bg-green-600 text-white py-1 px-3 rounded"
                    >
                      Accepter
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
