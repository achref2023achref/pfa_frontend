"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { useRouter } from "next/navigation";

declare module "jspdf" {
  interface jsPDF {
    lastAutoTable: { finalY: number };
  }
}

type FichePaieItem = {
  ind_code: number;
  ind_dsg: string;
  mvp_mnt: number;
  sens: number;
  tp_paie: string | null;
};

type RetenueSociale = {
  RET_CODE: number;
  libelle_ar: string;
  montant: number;
};

type CapitalDeces = {
  LIBELLE: string | null;
  CAPITAL: number | null;
  TAUX_A: number | null;
  MNT_PRIME: number | null;
};

type FicheDePaieData = {
  identity: {
    IDT_MATAG: string;
    NOM: string;
    PRENOM: string;
    POSTE: string;
    SERVICE: string;
    BANQUE: string;
    RIB: string;
    CATEGORIE: string;
    CLASSE: string;
  };
  gains_fixe: FichePaieItem[];
  gains_variable: FichePaieItem[];
  retenues_fixe: FichePaieItem[];
  retenues_variable: FichePaieItem[];
  salaire_de_base: FichePaieItem | null;
  prc: FichePaieItem | null;
  salaire_brut: number;
  net_a_payer: number;
  cum_imposable: number;
  cum_irpp: number;
  retenues_sociales: RetenueSociale[];
  capital_deces: CapitalDeces[];
};

const FichePaiePage = () => {
  const { data: session } = useSession();
  const router = useRouter();

  const [mois, setMois] = useState('Janvier');
  const [annee, setAnnee] = useState(new Date().getFullYear().toString());
  const [fiche, setFiche] = useState<FicheDePaieData | null>(null);
  const [afficher, setAfficher] = useState(false);

  const moisOptions = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
    "13ème Mois", "1ère Prime", "2ème Prime", "3ème Prime", "4ème Prime", "Productivité"
  ];

  const moisToNumber = (mois: string) => {
    const index = moisOptions.indexOf(mois);
    if (index >= 0 && index <= 11) return index + 1;
    if (index >= 12) return index + 1; 
    return 1;
  };

  const anneeOptions = Array.from({ length: 11 }, (_, i) => (new Date().getFullYear() - i).toString());

  const handleFetchFichePaie = async () => {
    if (!session?.user?.matricule) return;

    try {
      const response = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `
            query FichePaie($idt_matag: String!, $mois: Int!, $annee: Int!) {
              ficheDePaie(idt_matag: $idt_matag, mois: $mois, annee: $annee) {
                identity {
                  IDT_MATAG
                  NOM
                  PRENOM
                  POSTE
                  SERVICE
                  BANQUE
                  RIB
                  CATEGORIE
                  CLASSE
                }
                gains_fixe { ind_code ind_dsg mvp_mnt sens tp_paie }
                gains_variable { ind_code ind_dsg mvp_mnt sens tp_paie }
                retenues_fixe { ind_code ind_dsg mvp_mnt sens tp_paie }
                retenues_variable { ind_code ind_dsg mvp_mnt sens tp_paie }
                salaire_de_base { ind_code ind_dsg mvp_mnt sens tp_paie }
                prc { ind_code ind_dsg mvp_mnt sens tp_paie }
                salaire_brut
                net_a_payer
                cum_imposable
                cum_irpp
                retenues_sociales { RET_CODE libelle_ar montant }
                capital_deces { LIBELLE CAPITAL TAUX_A MNT_PRIME }
              }
            }
          `,
          variables: {
            idt_matag: session.user.matricule,
            mois: moisToNumber(mois),
            annee: parseInt(annee),
          },
        }),
      });

      const result = await response.json();
      setFiche(result.data?.ficheDePaie || null);
      setAfficher(true);
    } catch (error) {
      console.error("Erreur lors du chargement :", error);
      alert("Erreur lors du chargement de la fiche de paie.");
    }
  };

  const handleGeneratePDF = async () => {
    if (!fiche) return;
    const doc = new jsPDF();

    // Logo
    const logo = "/images/oct_logo1.png";
    const img = new window.Image();
    img.src = logo;
    img.onload = () => {
      doc.addImage(img, "PNG", 15, 10, 25, 25);

      doc.setFontSize(18);
      doc.text("Bulletin de Paie", 105, 30, { align: "center" });

      doc.setFontSize(11);
      const identity = fiche.identity;
      const startY = 40;

      doc.text(`Matricule : ${identity.IDT_MATAG}`, 20, startY);
      doc.text(`Nom : ${identity.NOM}`, 20, startY + 6);
      doc.text(`Prénom : ${identity.PRENOM}`, 20, startY + 12);
      doc.text(`Poste : ${identity.POSTE}`, 20, startY + 18);
      doc.text(`Service : ${identity.SERVICE || '-'}`, 20, startY + 24);
      doc.text(`Banque : ${identity.BANQUE}`, 20, startY + 30);
      doc.text(`RIB : ${identity.RIB}`, 20, startY + 36);

      const gains = fiche.gains_variable.map(gain => [gain.ind_dsg, `${gain.mvp_mnt.toFixed(3)} TND`]);
      const retenues = fiche.retenues_variable.map(ret => [ret.ind_dsg, `${ret.mvp_mnt.toFixed(3)} TND`]);

      autoTable(doc, {
        head: [["Gains", "Montant"]],
        body: gains,
        startY: 80,
        margin: { left: 20 },
        styles: { fontSize: 10 }
      });

      autoTable(doc, {
        head: [["Retenues", "Montant"]],
        body: retenues,
        startY: doc.lastAutoTable.finalY + 10,
        margin: { left: 110 },
        styles: { fontSize: 10 }
      });

      // Totals
      doc.setFontSize(12);
      doc.text(`Salaire Brut: ${fiche.salaire_brut.toFixed(3)} TND`, 20, doc.lastAutoTable.finalY + 30);
      doc.text(`Net à Payer: ${fiche.net_a_payer.toFixed(3)} TND`, 20, doc.lastAutoTable.finalY + 40);

      // Cumul Data
      doc.text(`Cumul Imposable: ${fiche.cum_imposable.toFixed(3)} TND`, 20, doc.lastAutoTable.finalY + 50);
      doc.text(`Cumul IRPP: ${fiche.cum_irpp.toFixed(3)} TND`, 20, doc.lastAutoTable.finalY + 60);

      // Capital Décès
      if (fiche.capital_deces.length > 0) {
        autoTable(doc, {
          head: [["Libellé", "Capital", "Taux", "Prime"]],
          body: fiche.capital_deces.map(c => [c.LIBELLE || "-", c.CAPITAL, c.TAUX_A, c.MNT_PRIME]),
          startY: doc.lastAutoTable.finalY + 10,
          margin: { left: 20 },
          styles: { fontSize: 10 }
        });
      }

      doc.save("fiche_de_paie.pdf");
    };
  };

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  const handleNavigation = (item: string) => {
    const routes: { [key: string]: string } = {
      "Liste des Congés": "/mesconges",
      "Dashboard": "/dashboard",
      "Fiche de paie": "/fiche_de_paie",
      "Congé Maladie": "/conge_maladie"
    };
    router.push(routes[item] || "/");
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="OCT logo" width={180} height={38} priority />
        </div>
        <ul className="p-4 space-y-3">
          {["Dashboard", "Liste des Congés", "Fiche de paie"].map((item) => (
            <li key={item}>
              <button
                onClick={() => handleNavigation(item)}
                className="w-full text-left p-3 text-md font-semibold text-gray-700 rounded-lg transition hover:bg-[#004571] hover:text-white"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>

     {/* Main Content */}
<div className="flex-1">
  <header className="flex justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10 shadow-md">
    <h1 className="text-2xl font-bold text-black">Fiche de paie</h1>
    <div className="flex items-center">
      <span className="text-black font-semibold">
        {session?.user?.nom} {session?.user?.prenom}
      </span>
      <Image
        src="/images/logout.png"
        alt="Disconnect"
        width={30}
        height={30}
        className="cursor-pointer hover:scale-110 transition"
        onClick={handleDisconnect}
      />
      <Image
        src="/images/default_user.png"
        alt="Profile"
        width={40}
        height={40}
        className="rounded-full ml-2"
      />
    </div>
  </header>

  <div className="p-6 pt-28">
    <div className="flex items-center gap-4 mb-6">
      <select
        id="mois"
        value={mois}
        onChange={(e) => setMois(e.target.value)}
        className="border border-gray-300 rounded px-3 py-2 text-black "
      >
        {moisOptions.map((moisOption) => (
          <option key={moisOption} value={moisOption}>{moisOption}</option>
        ))}
      </select>

      <select
        id="annee"
        value={annee}
        onChange={(e) => setAnnee(e.target.value)}
        className="border border-gray-300 rounded px-3 py-2 text-black"
      >
        {anneeOptions.map((anneeOption) => (
          <option key={anneeOption} value={anneeOption}>{anneeOption}</option>
        ))}
      </select>

      <button
        onClick={handleFetchFichePaie}
        className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
      >
        Afficher
      </button>
    </div>

    {afficher && fiche && (
      <div className="bg-white shadow-xl rounded-lg p-8">
        <h2 className="text-xl font-semibold text-blue-600 mb-4 border-b pb-2">Identité Employé</h2>
        <table className="w-full mb-6">
          <tbody className="divide-y">
            {Object.entries(fiche.identity).map(([key, value]) => (
              <tr key={key}>
                <td className="py-2 font-medium text-gray-700 capitalize">{key.toLowerCase()}</td>
                <td className="py-2 text-gray-900">{value || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <h2 className="text-xl font-semibold text-blue-600 mb-4 border-b pb-2">Détails du Salaire</h2>
        <table className="w-full mb-6">
          <tbody className="divide-y">
            <tr><td className="py-2 font-medium text-black">Salaire Brut</td><td className="py-2 font-medium text-black">{fiche.salaire_brut.toFixed(3)} TND</td></tr>
            <tr><td className="py-2 font-medium text-black">Net à Payer</td><td className="py-2 font-medium text-black">{fiche.net_a_payer.toFixed(3)} TND</td></tr>
            <tr><td className="py-2 font-medium text-black">Cumul Imposable</td><td className="py-2 font-medium text-black">{fiche.cum_imposable.toFixed(3)} TND</td></tr>
            <tr><td className="py-2 font-medium text-black">Cumul IRPP</td><td className="py-2 font-medium text-black">{fiche.cum_irpp.toFixed(3)} TND</td></tr>
          </tbody>
        </table>

        <h2 className="text-xl font-semibold text-blue-600 mb-4 border-b pb-2">Capital Décès</h2>
        <table className="w-full mb-6">
          <thead className="bg-blue-100">
            <tr>
              <th className="py-2 text-left px-3 text-black">Libellé</th>
              <th className="py-2 text-left px-3 text-black">Capital</th>
              <th className="py-2 text-left px-3 text-black">Taux</th>
              <th className="py-2 text-left px-3 text-black">Prime</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {fiche.capital_deces.map((c, i) => (
              <tr key={i}>
                <td className="py-2 px-3 text-black">{c.LIBELLE || '-'}</td>
                <td className="py-2 px-3 text-black">{c.CAPITAL || 0}</td>
                <td className="py-2 px-3 text-black">{c.TAUX_A || 0}</td>
                <td className="py-2 px-3 text-black">{c.MNT_PRIME || 0} TND</td>
              </tr>
            ))}
          </tbody>
        </table>

        <button
          onClick={handleGeneratePDF}
          className="mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
        >
          Télécharger PDF
        </button>
      </div>
    )}
  </div>
</div>

    </div>
  );
};

export default FichePaiePage;
