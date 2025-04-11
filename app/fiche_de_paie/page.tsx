"use client";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import React, { useState } from 'react';
import jsPDF from "jspdf";

const FichePaiePage = () => {
  const { data: session } = useSession();
  const router = useRouter();

  const handleNavigation = (item: string) => {
    const routes: { [key: string]: string } = {
      'Liste des Congés': '/mesconges',
      'Dashboard': '/dashboard',
      'Fiche de paie': '/fiche_de_paie'
    };
    router.push(routes[item] || '/');
  };

  const [mois, setMois] = useState('Janvier');
  const [annee, setAnnee] = useState(new Date().getFullYear().toString());
  const [afficher, setAfficher] = useState(false);

  const donnees = {
    lignes: [
      {
        gainType: 'Salaire de base',
        gainFixe: 3000,
        gainVariable: 0,
        retenueType: 'CNSS',
        retenueFixe: 200,
        retenueVariable: 0,
      },
      {
        gainType: 'Prime de rendement',
        gainFixe: 0,
        gainVariable: 500,
        retenueType: 'Impôt',
        retenueFixe: 100,
        retenueVariable: 0,
      },
    ]
  };

  const salaireBrut = donnees.lignes.reduce((total, ligne) => total + ligne.gainFixe + ligne.gainVariable, 0);
  const salaireNet = salaireBrut - donnees.lignes.reduce((total, ligne) => total + ligne.retenueFixe + ligne.retenueVariable, 0);

  const handleGeneratePDF = () => {
    const doc = new jsPDF();

    // Cadre
    doc.setDrawColor(0);
    doc.rect(10, 10, 195, 277);

    // Titre
    doc.setFontSize(18);
    doc.setTextColor(40, 40, 40);
    doc.text("Fiche de Paie", 105, 20, null, null, 'center');

    // Mois et année
    doc.setFontSize(12);
    doc.text(`${mois} ${annee}`, 105, 28, null, null, 'center');

    const startY = 40;
    const colWidths = [30, 30, 30, 30, 30, 30];
    const rowHeight = 12;

    // En-têtes
    doc.setFillColor(0, 123, 255);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.rect(20, startY, 90, rowHeight, 'FD');
    doc.text('Gain', 65, startY + 7, null, null, 'center');
    doc.setFillColor(0, 123, 255);
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.rect(110, startY, 90, rowHeight, 'FD');
    doc.text('Retenue', 155, startY + 7, null, null, 'center');

    // Sous-en-têtes
    const headerRow = ['Type', 'Fixe', 'Variable', 'Type', 'Fixe', 'Variable'];
    doc.setTextColor(0, 0, 0);
    headerRow.forEach((header, i) => {
      const x = 20 + colWidths.slice(0, i).reduce((a, b) => a + b, 0);
      doc.rect(x, startY + rowHeight, colWidths[i], rowHeight);
      doc.text(header, x + colWidths[i] / 2, startY + rowHeight + 7, null, null, 'center');
    });

    // Lignes
    donnees.lignes.forEach((ligne, rowIndex) => {
      const dataRow = [
        ligne.gainType,
        ligne.gainFixe,
        ligne.gainVariable,
        ligne.retenueType,
        ligne.retenueFixe,
        ligne.retenueVariable
      ];
      dataRow.forEach((cell, colIndex) => {
        const x = 20 + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
        const y = startY + rowHeight * (2 + rowIndex);
        doc.rect(x, y, colWidths[colIndex], rowHeight);
        const text = doc.splitTextToSize(cell.toString(), colWidths[colIndex] - 4);
        doc.text(text, x + 2, y + 5);
      });
    });

    // Ligne Total
    const totalRow = [
      'Total',
      donnees.lignes.reduce((total, ligne) => total + ligne.gainFixe, 0),
      donnees.lignes.reduce((total, ligne) => total + ligne.gainVariable, 0),
      '',
      donnees.lignes.reduce((total, ligne) => total + ligne.retenueFixe, 0),
      donnees.lignes.reduce((total, ligne) => total + ligne.retenueVariable, 0),
    ];

    totalRow.forEach((cell, colIndex) => {
      const x = 20 + colWidths.slice(0, colIndex).reduce((a, b) => a + b, 0);
      const y = startY + rowHeight * (2 + donnees.lignes.length);
      doc.rect(x, y, colWidths[colIndex], rowHeight);
      const text = doc.splitTextToSize(cell.toString(), colWidths[colIndex] - 4);
      doc.text(text, x + 2, y + 5);
    });

    // Résumé
    const yOffset = startY + rowHeight * (2 + donnees.lignes.length + 1);
    doc.setFontSize(11);
    doc.text(`Salaire Brut: ${salaireBrut} TND`, 20, yOffset + 12);
    doc.text(`Salaire Net: ${salaireNet} TND`, 20, yOffset + 20);

    doc.save("fiche_de_paie.pdf");
  };

  const moisOptions = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  const currentYear = new Date().getFullYear();
  const anneeOptions = Array.from({ length: 11 }, (_, i) => (currentYear - i).toString());
 const handleDisconnect = () => {
    localStorage.clear(); // 👈 Clear everything in localStorage
    signOut({ callbackUrl: "/" }); // 👈 Sign out and redirect to home or login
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
              src="/images/logout.png"  // 👈 your logout icon
              alt="Disconnect"
              width={30}
              height={30}
              className="cursor-pointer ho  ver:scale-110 transition"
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

            <button onClick={() => setAfficher(true)} className="ml-4 px-4 py-2 bg-blue-500 text-white rounded">
              OK
            </button>
          </div>

          {afficher && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <table className="w-full border border-black border-collapse">
                <thead>
                  <tr>
                    <th colSpan={3} className="border p-2 text-black bg-blue-100">Gain</th>
                    <th colSpan={3} className="border p-2 text-black bg-blue-100">Retenue</th>
                  </tr>
                  <tr>
                    {['Type', 'Fixe', 'Variable', 'Type', 'Fixe', 'Variable'].map((header, i) => (
                      <th key={i} className="border p-2 text-black ">{header}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {donnees.lignes.map((ligne, index) => (
                    <tr key={index}>
                      <td className="border p-2 text-black ">{ligne.gainType}</td>
                      <td className="border p-2 text-black ">{ligne.gainFixe}</td>
                      <td className="border p-2 text-black ">{ligne.gainVariable}</td>
                      <td className="border p-2 text-black">{ligne.retenueType}</td>
                      <td className="border p-2 text-black">{ligne.retenueFixe}</td>
                      <td className="border p-2 text-black">{ligne.retenueVariable}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="border p-2 font-bold text-black">Total</td>
                    <td className="border p-2 text-black">{donnees.lignes.reduce((total, ligne) => total + ligne.gainFixe, 0)}</td>
                    <td className="border p-2 text-black">{donnees.lignes.reduce((total, ligne) => total + ligne.gainVariable, 0)}</td>
                    <td className="border p-2 text-black"></td>
                    <td className="border p-2 text-black">{donnees.lignes.reduce((total, ligne) => total + ligne.retenueFixe, 0)}</td>
                    <td className="border p-2 text-black">{donnees.lignes.reduce((total, ligne) => total + ligne.retenueVariable, 0)}</td>
                  </tr>
                </tbody>
              </table>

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
