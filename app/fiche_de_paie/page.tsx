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

type FicheDePaieData = {
  identity: {
    IDT_MATAG: string;
    NOM: string;
    PRENOM: string;
    POSTE: string;
    SERVICE: string;
    BANQUE: string;
    RIB: string;
  };
  gains: FichePaieItem[];
  retenues: FichePaieItem[];
  salaire_brut: number;
  net_a_payer: number;
  cum_imposable: number;
  cum_irpp: number;
};

const FichePaiePage = () => {
  const { data: session } = useSession();
  const router = useRouter();

  const [mois, setMois] = useState("Janvier");
  const [annee, setAnnee] = useState(new Date().getFullYear().toString());
  const [fiche, setFiche] = useState<FicheDePaieData | null>(null);
  const [afficher, setAfficher] = useState(false);

  const moisOptions = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];
  const moisToNumber = (mois: string) => moisOptions.indexOf(mois) + 1;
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
                }
                gains {
                  ind_code
                  ind_dsg
                  mvp_mnt
                  sens
                  tp_paie
                }
                retenues {
                  ind_code
                  ind_dsg
                  mvp_mnt
                  sens
                  tp_paie
                }
                salaire_brut
                net_a_payer
                cum_imposable
                cum_irpp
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
      doc.addImage(img, "PNG", 90, 10, 30, 30);

      doc.setFontSize(16);
      doc.setTextColor(0, 0, 0);
      doc.text("Bulletin de Paie", 105, 50, { align: "center" });

      const identity = fiche.identity;
      const startY = 60;

      doc.setFontSize(11);
      doc.text(`Matricule : ${identity.IDT_MATAG}`, 20, startY);
      doc.text(`Nom : ${identity.NOM}`, 20, startY + 6);
      doc.text(`Prénom : ${identity.PRENOM}`, 20, startY + 12);
      doc.text(`Poste : ${identity.POSTE}`, 20, startY + 18);
      doc.text(`Service : ${identity.SERVICE || '-'}`, 20, startY + 24);
      doc.text(`Banque : ${identity.BANQUE}`, 20, startY + 30);
      doc.text(`RIB : ${identity.RIB}`, 20, startY + 36);

      const gains = fiche.gains.map(gain => [gain.ind_dsg, `${gain.mvp_mnt.toFixed(3)} TND`]);
      const retenues = fiche.retenues.map(ret => [ret.ind_dsg, `${ret.mvp_mnt.toFixed(3)} TND`]);

      autoTable(doc, {
        head: [["Gains", "Montant"]],
        body: gains,
        startY: 105,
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

      const finalY = doc.lastAutoTable.finalY + 20;
      doc.setFontSize(12);
      doc.text(`Salaire Brut: ${fiche.salaire_brut.toFixed(3)} TND`, 20, finalY);
      doc.text(`Net à Payer: ${fiche.net_a_payer.toFixed(3)} TND`, 20, finalY + 8);
      doc.text(`Cumul Imposable: ${fiche.cum_imposable.toFixed(3)} TND`, 20, finalY + 16);
      doc.text(`Cumul IRPP: ${fiche.cum_irpp.toFixed(3)} TND`, 20, finalY + 24);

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
          {["Dashboard", "Liste des Congés", "Fiche de paie", "Congé Maladie"].map((item) => (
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
        <header className="flex justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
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
            <Image src="/images/default_user.png" alt="Profile" width={40} height={40} className="rounded-full ml-2" />
          </div>
        </header>

        <div className="p-6 pt-24">
          <div className="mb-6">
            <label htmlFor="mois" className="mr-2 text-black">Mois:</label>
            <select id="mois" value={mois} onChange={(e) => setMois(e.target.value)} className="border px-2 py-1 text-black">
              {moisOptions.map((moisOption) => (
                <option key={moisOption} value={moisOption}>{moisOption}</option>
              ))}
            </select>

            <label htmlFor="annee" className="ml-4 mr-2 text-black">Année:</label>
            <select id="annee" value={annee} onChange={(e) => setAnnee(e.target.value)} className="border px-2 py-1 text-black">
              {anneeOptions.map((anneeOption) => (
                <option key={anneeOption} value={anneeOption}>{anneeOption}</option>
              ))}
            </select>

            <button onClick={handleFetchFichePaie} className="ml-4 px-4 py-2 bg-blue-500 text-white rounded">
              OK
            </button>
          </div>

          {afficher && fiche && (
            <div className="bg-white rounded-lg shadow-lg p-6 space-y-4">
              {/* Identity info */}
              <div className="grid grid-cols-2 gap-4 text-black">
                <p><strong>Matricule:</strong> {fiche.identity.IDT_MATAG}</p>
                <p><strong>Nom:</strong> {fiche.identity.NOM}</p>
                <p><strong>Prénom:</strong> {fiche.identity.PRENOM}</p>
                <p><strong>Poste:</strong> {fiche.identity.POSTE}</p>
                <p><strong>Service:</strong> {fiche.identity.SERVICE || '-'}</p>
                <p><strong>Banque:</strong> {fiche.identity.BANQUE}</p>
                <p><strong>RIB:</strong> {fiche.identity.RIB}</p>
              </div>

              {/* Tables */}
              <table className="w-full border border-black">
                <thead className="bg-blue-100 text-black">
                  <tr>
                    <th className="border p-2">Gain</th>
                    <th className="border p-2">Montant</th>
                    <th className="border p-2">Retenue</th>
                    <th className="border p-2">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: Math.max(fiche.gains.length, fiche.retenues.length) }).map((_, idx) => (
                    <tr key={idx}>
                      <td className="border p-2 text-black">{fiche.gains[idx]?.ind_dsg || ""}</td>
                      <td className="border p-2 text-black">{fiche.gains[idx]?.mvp_mnt.toFixed(3) || ""}</td>
                      <td className="border p-2 text-black">{fiche.retenues[idx]?.ind_dsg || ""}</td>
                      <td className="border p-2 text-black">{fiche.retenues[idx]?.mvp_mnt.toFixed(3) || ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Totals */}
              <div className="text-black mt-6 space-y-2">
                <p><strong>Salaire Brut:</strong> {fiche.salaire_brut.toFixed(3)} TND</p>
                <p><strong>Net à Payer:</strong> {fiche.net_a_payer.toFixed(3)} TND</p>
                <p><strong>Cumul Imposable:</strong> {fiche.cum_imposable.toFixed(3)} TND</p>
                <p><strong>Cumul IRPP:</strong> {fiche.cum_irpp.toFixed(3)} TND</p>
              </div>

              <button
                onClick={handleGeneratePDF}
                className="mt-6 px-4 py-2 bg-blue-500 text-white rounded"
              >
                Télécharger la fiche de paie
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FichePaiePage;
