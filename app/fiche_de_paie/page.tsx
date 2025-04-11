"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useState } from "react";
import jsPDF from "jspdf";
import { useRouter } from "next/navigation";

type FichePaieItem = {
  ind_code: number;
  ind_dsg: string;
  mvp_mnt: number;
  sens: number;
  tp_paie: string | null;
};

type FicheDePaieData = {
  gains: FichePaieItem[];
  retenues: FichePaieItem[];
  salaire_brut: number;
  net_a_payer: number;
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

  const handleGeneratePDF = () => {
    if (!fiche) return;
    const doc = new jsPDF();

    // Title
    doc.setFontSize(18);
    doc.text("Bulletin de Paie", 105, 20, null, null, 'center');

    // Month / Year
    doc.setFontSize(12);
    doc.text(`Mois : ${mois} ${annee}`, 105, 28, null, null, 'center');

    let startY = 40;
    const lineHeight = 8;

    // Headers
    doc.setFillColor(0, 123, 255);
    doc.setTextColor(255, 255, 255);
    doc.rect(20, startY, 90, 10, 'FD');
    doc.text('GAINS', 65, startY + 7, null, null, 'center');
    doc.rect(110, startY, 90, 10, 'FD');
    doc.text('RETENUES', 155, startY + 7, null, null, 'center');

    startY += 15;
    doc.setTextColor(0, 0, 0);

    const maxLines = Math.max(fiche.gains.length, fiche.retenues.length);

    for (let i = 0; i < maxLines; i++) {
      const gain = fiche.gains[i];
      const retenue = fiche.retenues[i];
      if (gain) {
        doc.text(gain.ind_dsg, 22, startY + i * lineHeight);
        doc.text(`${gain.mvp_mnt.toFixed(3)} TND`, 80, startY + i * lineHeight, null, null, 'right');
      }
      if (retenue) {
        doc.text(retenue.ind_dsg, 112, startY + i * lineHeight);
        doc.text(`${retenue.mvp_mnt.toFixed(3)} TND`, 188, startY + i * lineHeight, null, null, 'right');
      }
    }

    const totalY = startY + maxLines * lineHeight + 10;
    doc.setFontSize(11);
    doc.text(`Salaire Brut : ${fiche.salaire_brut.toFixed(3)} TND`, 20, totalY);
    doc.text(`Net à Payer : ${fiche.net_a_payer.toFixed(3)} TND`, 20, totalY + 10);

    doc.save("fiche_de_paie.pdf");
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

          {/* Role-based Navigation */}
          {session?.user?.role === "rh" && (
            <li>
              <button
                onClick={() => router.push("/listecongerh")}
                className="w-full text-left p-3 text-md font-semibold text-gray-700 rounded-lg transition hover:bg-[#004571] hover:text-white"
              >
                Gestion Congés (RH)
              </button>
            </li>
          )}

          {session?.user?.role === "chef" && (
            <li>
              <button
                onClick={() => router.push("/listecongechef")}
                className="w-full text-left p-3 text-md font-semibold text-gray-700 rounded-lg transition hover:bg-[#004571] hover:text-white"
              >
                Gestion Congés (Chef)
              </button>
            </li>
          )}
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

        <div className="p-6 pt-20">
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
            <div className="bg-white rounded-lg shadow-lg p-6">
              <table className="w-full border border-black border-collapse">
                <thead>
                  <tr>
                    <th className="border p-2 bg-blue-100 text-black">Gain</th>
                    <th className="border p-2 bg-blue-100 text-black">Montant</th>
                    <th className="border p-2 bg-blue-100 text-black">Retenue</th>
                    <th className="border p-2 bg-blue-100 text-black">Montant</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: Math.max(fiche.gains.length, fiche.retenues.length) }).map((_, idx) => (
                    <tr key={idx}>
                      <td className="border p-2 text-black">{fiche.gains[idx]?.ind_dsg || ""}</td>
                      <td className="border p-2 text-black">{fiche.gains[idx]?.mvp_mnt?.toFixed(3) || ""}</td>
                      <td className="border p-2 text-black">{fiche.retenues[idx]?.ind_dsg || ""}</td>
                      <td className="border p-2 text-black">{fiche.retenues[idx]?.mvp_mnt?.toFixed(3) || ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="mt-6 text-black">
                <p><strong>Salaire Brut:</strong> {fiche.salaire_brut.toFixed(3)} TND</p>
                <p><strong>Net à Payer:</strong> {fiche.net_a_payer.toFixed(3)} TND</p>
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
