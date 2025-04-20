"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

declare module "jspdf" {
  interface jsPDF {
    lastAutoTable?: {
      finalY: number;
    };
  }
}

type SalaireItem = {
  ind_code: number;
  ind_dsg: string;
  mvp_mnt: number;
  sens: number;
};

const moisOptions = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
  "13ème Mois", "1ère Prime", "2ème Prime", "3ème Prime", "4ème Prime", "Productivité"
];

const moisToNumber = (mois: string) => moisOptions.indexOf(mois) + 1;

export default function FicheDePaiePage() {
  const { data: session } = useSession();
  const [mois, setMois] = useState("Janvier");
  const [annee, setAnnee] = useState(new Date().getFullYear().toString());
  const [salaire, setSalaire] = useState<any>(null);

  const handleFetchData = async () => {
    if (!session?.user?.matricule) return;
    const mat = session.user.matricule;
    const monthNum = moisToNumber(mois);
    const yearNum = parseInt(annee);

    const resSalaire = await fetch("http://172.20.200.10/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($idt_matag: String!, $mois: Int!, $annee: Int!) {
          ficheSalaire(idt_matag: $idt_matag, mois: $mois, annee: $annee) {
            gains_fixe { ind_code ind_dsg mvp_mnt sens }
            gains_variable { ind_code ind_dsg mvp_mnt sens }
            retenues_fixe { ind_code ind_dsg mvp_mnt sens }
            retenues_variable { ind_code ind_dsg mvp_mnt sens }
            salaire_de_base { ind_code ind_dsg mvp_mnt sens }
            prc { ind_code ind_dsg mvp_mnt sens }
            salaire_brut net_a_payer
          }
        }`,
        variables: { idt_matag: mat, mois: monthNum, annee: yearNum }
      }),
    }).then(res => res.json());

    setSalaire(resSalaire.data?.ficheSalaire || null);
  };

  return (
    <Layout title="Fiche de paie">
      <div className="p-6 pt-20 text-black">
        <div className="flex gap-4 items-center mb-6">
          <select value={mois} onChange={(e) => setMois(e.target.value)} className="border rounded px-3 py-2">
            {moisOptions.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={annee} onChange={(e) => setAnnee(e.target.value)} className="border rounded px-3 py-2">
            {Array.from({ length: 11 }, (_, i) => (new Date().getFullYear() - i)).map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <button onClick={handleFetchData} className="bg-blue-600 text-white px-4 py-2 rounded">Afficher</button>
        </div>

        {salaire && (
          <div className="bg-white p-6 rounded-lg shadow space-y-6">
            <div className="overflow-x-auto">
              <table className="min-w-full border border-gray-300 text-center text-black">
                <thead className="bg-teal-500 text-white font-bold">
                  <tr>
                    <th className="p-2 border">GAINS Fixes</th>
                    <th className="p-2 border">Montant</th>
                    <th className="p-2 border">GAINS Variables</th>
                    <th className="p-2 border">Montant</th>
                    <th className="p-2 border">RETENUES Fixes</th>
                    <th className="p-2 border">Montant</th>
                    <th className="p-2 border">RETENUES Variables</th>
                    <th className="p-2 border">Montant</th>
                  </tr>
                </thead>
                <tbody className="font-semibold text-black">
                  {(() => {
                    const rows = [];
                    const max = Math.max(
                      salaire.gains_fixe.length,
                      salaire.gains_variable.length,
                      salaire.retenues_fixe.length,
                      salaire.retenues_variable.length
                    );
                    for (let i = 0; i < max; i++) {
                      const gf = salaire.gains_fixe[i];
                      const gv = salaire.gains_variable[i];
                      const rf = salaire.retenues_fixe[i];
                      const rv = salaire.retenues_variable[i];
                      rows.push(
                        <tr key={i}>
                          <td className="p-2 border">{gf?.ind_dsg || ""}</td>
                          <td className="p-2 border">{gf ? gf.mvp_mnt.toFixed(3) : ""}</td>
                          <td className="p-2 border">{gv?.ind_dsg || ""}</td>
                          <td className="p-2 border">{gv ? gv.mvp_mnt.toFixed(3) : ""}</td>
                          <td className="p-2 border">{rf?.ind_dsg || ""}</td>
                          <td className="p-2 border">{rf ? rf.mvp_mnt.toFixed(3) : ""}</td>
                          <td className="p-2 border">{rv?.ind_dsg || ""}</td>
                          <td className="p-2 border">{rv ? rv.mvp_mnt.toFixed(3) : ""}</td>
                        </tr>
                      );
                    }
                    return rows;
                  })()}
                </tbody>
              </table>
            </div>

            <div className="flex justify-between mt-4">
              <div className="text-lg font-bold">Salaire Brut : {salaire.salaire_brut.toFixed(3)} TND</div>
              <div className="text-lg font-bold">Net à Payer : {salaire.net_a_payer.toFixed(3)} TND</div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}