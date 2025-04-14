"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import "jspdf-autotable"; 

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

type Identity = {
  IDT_MATAG: string;
  NOM: string;
  PRENOM: string;
  SOUS_POSTE: string;
  BANQUE: string;
  RIB: string;
  CATEGORIE: string;
  ECHELLE: string;
  ECHELON: string;
  DATE_ECHELON: string;
  DATE_CATEGORIE: string;
  DATE_POSTE: string;
  CLASSE: string;
  DATE_CLASSE: string;
  SEXE: string;
  NOMBRE_ENFANTS: number;
  ENFANTS_LISTE: string[];
  IDENTIFIANT_UNIQUE: string;
  EMPLOI: string;
  FONCTION: string;
};

type SalaireData = {
  gains_fixe: SalaireItem[];
  gains_variable: SalaireItem[];
  retenues_fixe: SalaireItem[];
  retenues_variable: SalaireItem[];
  salaire_de_base: SalaireItem | null;
  prc: SalaireItem | null;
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
  const router = useRouter();

  const [mois, setMois] = useState('Janvier');
  const [annee, setAnnee] = useState(new Date().getFullYear().toString());
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [salaire, setSalaire] = useState<SalaireData | null>(null);

  const handleFetchData = async () => {
    if (!session?.user?.matricule) return;

    const mat = session.user.matricule;
    const monthNum = moisToNumber(mois);
    const yearNum = parseInt(annee);

    const resIdentity = await fetch("http://172.20.200.10/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($idt_matag: String!) { ficheIdentite(idt_matag: $idt_matag) { IDT_MATAG NOM PRENOM SOUS_POSTE BANQUE RIB CATEGORIE ECHELLE ECHELON DATE_ECHELON DATE_CATEGORIE DATE_POSTE CLASSE DATE_CLASSE SEXE NOMBRE_ENFANTS ENFANTS_LISTE IDENTIFIANT_UNIQUE EMPLOI FONCTION } }`,
        variables: { idt_matag: mat }
      }),
    }).then(res => res.json());

    const resSalaire = await fetch("http://172.20.200.10/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($idt_matag: String!, $mois: Int!, $annee: Int!) { ficheSalaire(idt_matag: $idt_matag, mois: $mois, annee: $annee) { gains_fixe { ind_code ind_dsg mvp_mnt sens } gains_variable { ind_code ind_dsg mvp_mnt sens } retenues_fixe { ind_code ind_dsg mvp_mnt sens } retenues_variable { ind_code ind_dsg mvp_mnt sens } salaire_de_base { ind_code ind_dsg mvp_mnt sens } prc { ind_code ind_dsg mvp_mnt sens } salaire_brut net_a_payer } }`,
        variables: { idt_matag: mat, mois: monthNum, annee: yearNum }
      }),
    }).then(res => res.json());

    setIdentity(resIdentity.data?.ficheIdentite || null);
    setSalaire(resSalaire.data?.ficheSalaire || null);
  };

  const handleDownloadPDF = () => {
    if (!identity || !salaire) return;
    const doc = new jsPDF();

    doc.setFontSize(14);
    doc.text("BULLETIN DE PAIE", 105, 15, { align: "center" });

    doc.setFontSize(10);
    doc.text(`Mois : ${mois}`, 15, 30);
    doc.text(`Matricule : ${identity.IDT_MATAG}`, 15, 40);
    doc.text(`Nom : ${identity.NOM}`, 15, 50);
    doc.text(`Prénom : ${identity.PRENOM}`, 15, 60);
    doc.text(`Poste : ${identity.EMPLOI}`, 15, 70);
    doc.text(`Fonction : ${identity.FONCTION}`, 15, 80);
    doc.text(`Banque : ${identity.BANQUE}`, 15, 90);
    doc.text(`RIB : ${identity.RIB}`, 15, 100);

    autoTable(doc, {
      startY: 110,
      head: [["Rubrique", "Montant"]],
      body: [
        ...salaire.gains_fixe.map((g) => [g.ind_dsg, `${g.mvp_mnt.toFixed(3)} TND`]),
        ...salaire.gains_variable.map((g) => [g.ind_dsg, `${g.mvp_mnt.toFixed(3)} TND`]),
        ...salaire.retenues_fixe.map((r) => [r.ind_dsg, `-${r.mvp_mnt.toFixed(3)} TND`]),
        ...salaire.retenues_variable.map((r) => [r.ind_dsg, `-${r.mvp_mnt.toFixed(3)} TND`]),
      ],
    });

    const finalY = doc.lastAutoTable?.finalY ?? 120; // ✅ SAFE fallback

    doc.setFontSize(10);
    doc.text(`Salaire Brut : ${salaire.salaire_brut.toFixed(3)} TND`, 15, finalY + 10);
    doc.text(`Net à Payer : ${salaire.net_a_payer.toFixed(3)} TND`, 15, finalY + 20);

    doc.save("fiche_de_paie.pdf");
  };

  return (
    <div className="min-h-screen p-10 bg-gray-100">
      <div className="flex gap-4 mb-6">
        <select value={mois} onChange={(e) => setMois(e.target.value)} className="p-2 rounded border">
          {moisOptions.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
        <select value={annee} onChange={(e) => setAnnee(e.target.value)} className="p-2 rounded border">
          {Array.from({ length: 11 }, (_, i) => new Date().getFullYear() - i).map((a) => (
            <option key={a} value={a}>{a}</option>
          ))}
        </select>
        <button onClick={handleFetchData} className="bg-blue-600 text-white px-4 py-2 rounded">Afficher</button>
      </div>

      {identity && salaire && (
        <div className="bg-white p-6 shadow-lg rounded">
          <h1 className="text-2xl font-bold mb-4 text-center">Bulletin de Paie</h1>
          <div className="grid grid-cols-2 gap-4 text-sm mb-6">
            <div><strong>Mois:</strong> {mois}</div>
            <div><strong>Matricule:</strong> {identity.IDT_MATAG}</div>
            <div><strong>Nom:</strong> {identity.NOM}</div>
            <div><strong>Prénom:</strong> {identity.PRENOM}</div>
            <div><strong>Poste:</strong> {identity.EMPLOI}</div>
            <div><strong>Fonction:</strong> {identity.FONCTION}</div>
            <div><strong>Banque:</strong> {identity.BANQUE}</div>
            <div><strong>RIB:</strong> {identity.RIB}</div>
          </div>

          <table className="w-full text-left border">
            <thead className="bg-gray-100">
              <tr>
                <th className="border p-2">Rubrique</th>
                <th className="border p-2">Montant</th>
              </tr>
            </thead>
            <tbody>
              {[...salaire.gains_fixe, ...salaire.gains_variable, ...salaire.retenues_fixe, ...salaire.retenues_variable].map((item, i) => (
                <tr key={i}>
                  <td className="border p-2">{item.ind_dsg}</td>
                  <td className="border p-2">{item.mvp_mnt.toFixed(3)} TND</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 text-sm">
            <p><strong>Salaire Brut:</strong> {salaire.salaire_brut.toFixed(3)} TND</p>
            <p><strong>Net à Payer:</strong> {salaire.net_a_payer.toFixed(3)} TND</p>
          </div>

          <button onClick={handleDownloadPDF} className="mt-6 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
            Télécharger PDF
          </button>
        </div>
      )}
    </div>
  );
}
