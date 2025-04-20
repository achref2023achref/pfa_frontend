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

type SalaireData = {
  gains_fixe: SalaireItem[];
  gains_variable: SalaireItem[];
  retenues_fixe: SalaireItem[];
  retenues_variable: SalaireItem[];
  salaire_brut: number;
  net_a_payer: number;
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
  const [salaire, setSalaire] = useState<SalaireData | null>(null);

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
            salaire_brut
            net_a_payer
          }
        }`,
        variables: { idt_matag: mat, mois: monthNum, annee: yearNum }
      })
    }).then(res => res.json());

    setSalaire(resSalaire.data?.ficheSalaire || null);
  };

  const handleDownloadPDF = () => {
    if (!salaire) return;
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Fiche de paie", 15, 10);
    doc.setFontSize(12);
    doc.text(`Mois : ${mois} ${annee}`, 15, 20);

    const maxRows = Math.max(
      salaire.gains_fixe.length,
      salaire.gains_variable.length,
      salaire.retenues_fixe.length,
      salaire.retenues_variable.length
    );

    const rows: string[][] = [];
    for (let i = 0; i < maxRows; i++) {
      rows.push([
        salaire.gains_fixe[i]?.ind_dsg || "",
        salaire.gains_fixe[i]?.mvp_mnt?.toFixed(3) || "",
        salaire.gains_variable[i]?.ind_dsg || "",
        salaire.gains_variable[i]?.mvp_mnt?.toFixed(3) || "",
        salaire.retenues_fixe[i]?.ind_dsg || "",
        salaire.retenues_fixe[i]?.mvp_mnt?.toFixed(3) || "",
        salaire.retenues_variable[i]?.ind_dsg || "",
        salaire.retenues_variable[i]?.mvp_mnt?.toFixed(3) || "",
      ]);
    }

    autoTable(doc, {
      startY: 30,
      head: [["Gains Fixe", "Montant", "Gains Variable", "Montant", "Retenues Fixe", "Montant", "Retenues Variable", "Montant"]],
      body: rows,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [0, 102, 204], textColor: 255 }
    });

    doc.text(`Salaire Brut : ${salaire.salaire_brut.toFixed(3)} TND`, 15, doc.lastAutoTable!.finalY + 10);
    doc.text(`Net à Payer : ${salaire.net_a_payer.toFixed(3)} TND`, 15, doc.lastAutoTable!.finalY + 20);

    doc.save("fiche_de_paie.pdf");
  };

  return (
    <Layout title="Fiche de paie">
      <div className="p-6 pt-20 text-black">
        <div className="flex gap-4 mb-4">
          <select value={mois} onChange={(e) => setMois(e.target.value)} className="border rounded px-3 py-2">
            {moisOptions.map((m) => <option key={m}>{m}</option>)}
          </select>
          <select value={annee} onChange={(e) => setAnnee(e.target.value)} className="border rounded px-3 py-2">
            {Array.from({ length: 11 }, (_, i) => (new Date().getFullYear() - i)).map(y => (
              <option key={y}>{y}</option>
            ))}
          </select>
          <button onClick={handleFetchData} className="bg-[#004571] text-white px-6 py-2 rounded">Afficher</button>
        </div>

        {salaire && (
          <div className="overflow-x-auto bg-white p-6 rounded-lg shadow">
            <table className="min-w-full text-sm text-center">
              <thead className="bg-blue-100">
                <tr>
                  <th colSpan={2}>Gains Fixe</th>
                  <th colSpan={2}>Gains Variable</th>
                  <th colSpan={2}>Retenues Fixe</th>
                  <th colSpan={2}>Retenues Variable</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({
                  length: Math.max(
                    salaire.gains_fixe.length,
                    salaire.gains_variable.length,
                    salaire.retenues_fixe.length,
                    salaire.retenues_variable.length
                  )
                }).map((_, i) => (
                  <tr key={i}>
                    <td>{salaire.gains_fixe[i]?.ind_dsg || ""}</td>
                    <td>{salaire.gains_fixe[i]?.mvp_mnt?.toFixed(3) || ""}</td>
                    <td>{salaire.gains_variable[i]?.ind_dsg || ""}</td>
                    <td>{salaire.gains_variable[i]?.mvp_mnt?.toFixed(3) || ""}</td>
                    <td>{salaire.retenues_fixe[i]?.ind_dsg || ""}</td>
                    <td>{salaire.retenues_fixe[i]?.mvp_mnt?.toFixed(3) || ""}</td>
                    <td>{salaire.retenues_variable[i]?.ind_dsg || ""}</td>
                    <td>{salaire.retenues_variable[i]?.mvp_mnt?.toFixed(3) || ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="flex justify-between mt-6 font-bold">
              <span>Salaire Brut : {salaire.salaire_brut.toFixed(3)} TND</span>
              <span>Net à Payer : {salaire.net_a_payer.toFixed(3)} TND</span>
            </div>

            <button
              onClick={handleDownloadPDF}
              className="mt-4 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700"
            >
              Télécharger PDF
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}
