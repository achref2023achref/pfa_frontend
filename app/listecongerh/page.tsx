"use client"; // Mark this component as a Client Component

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import { useRouter } from "next/navigation"; // 👈 Import useRouter


// Define types for conge
type Conge = {
  id: number;
  nom: string;
  prenom: string;
  debut: string;
  fin: string;
  isAccepted: boolean;
};

export default function ListecongerhPage() {
  const router = useRouter(); // 👈 Initialize router
  const { data: session } = useSession();
  const [userName, setUserName] = useState('');
  const [congeData, setCongeData] = useState<Conge[]>([
    { id: 1, nom: "Emna", prenom: "Ben Ali", debut: "2025-04-01", fin: "2025-04-10", isAccepted: false },
    { id: 2, nom: "Ali", prenom: "Khaled", debut: "2025-05-01", fin: "2025-05-10", isAccepted: false },
    { id: 3, nom: "Ines", prenom: "Ben Ali", debut: "2025-08-01", fin: "2025-10-10", isAccepted: false },
  ]);
  const [showModal, setShowModal] = useState(false);
  const [selectedConge, setSelectedConge] = useState<Conge | null>(null);  // Specific type for selectedConge

  const openModal = (conge: Conge) => {
    setSelectedConge(conge);
    setShowModal(true);
  };
  const handleNavigation = (item: string) => {
    if (item === 'Liste des Congés') {
      router.push('/mesconges'); // 👈 Navigate to /mesconges
    } else if (item === 'Dashboard') {
      router.push('/dashboard'); // (optional) navigate back to dashboard if needed
    }
    else if (item === 'Fiche de paie') {
      router.push('/fiche_de_paie');
    }
    
    
    // Add more conditions if you want other links to navigate too
  };

  const calculateDuration = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); // Convertir en jours
    return diffDays;
  };

  const generatePDF = (conge: Conge) => {
    if (!conge.isAccepted) {
      alert("Le congé n'a pas été accepté. Le PDF ne peut pas être généré.");
      return; // Empêche la génération du PDF si le congé n'est pas accepté
    }
    
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(0, 69, 113); // bleu
    doc.setFont("helvetica", "bold");
    doc.text("Demande de Congé", 105, 20, null, null, "center");
    doc.setDrawColor(0, 69, 113);
    doc.line(20, 25, 190, 25); // ligne sous le titre

    doc.setFontSize(12);
    doc.setTextColor(0, 0, 0);
    doc.setFont("helvetica", "normal");

    let y = 40;
    const info = [
      ["Nom", conge.nom || "Non défini"],
      ["Prénom", conge.prenom || "Non défini"],
      ["Date début", conge.debut || "Non définie"],
      ["Date fin", conge.fin || "Non définie"],
      ["Durée", conge.debut && conge.fin ? `${calculateDuration(conge.debut, conge.fin)} jour(s)` : "Non disponible"],
    ];

    doc.setDrawColor(200);
    doc.rect(15, 35, 180, 60); // encadré gris clair

    info.forEach(([label, value]) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, 25, y);
      doc.setFont("helvetica", "normal");
      doc.text(value, 70, y);
      y += 12;
    });

    if (conge.isAccepted) {
      doc.setFillColor(220, 255, 220); // Vert très clair en fond
      doc.roundedRect(45, y + 9.5, 120, 12, 3, 3, 'F'); // rectangle arrondi autour du texte
      doc.setFont("helvetica", "bold");
      doc.setFontSize(14);
      doc.setTextColor(34, 139, 34); // ForestGreen
      doc.text(" Demande Acceptée", 75, y + 17);
    }

    doc.setDrawColor(0, 69, 113);
    doc.line(20, 280, 190, 280);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("Document généré par l'application RH OCT", 105, 285, null, null, "center");

    doc.save(`Demande_Conge_${conge.nom}_${conge.prenom}.pdf`);
  };

  const handleConfirm = (id: number) => {
    setCongeData(prevData =>
      prevData.map(conge =>
        conge.id === id ? { ...conge, isAccepted: true } : conge
      )
    );
    setShowModal(false);
  };

  useEffect(() => {
    if (session) {
      setUserName(session.user?.nom || 'No Name Available');
    }
  }, [session]);
  const handleDisconnect = () => {
    localStorage.clear(); // 👈 Clear everything in localStorage
    signOut({ callbackUrl: "/" }); // 👈 Sign out and redirect to home or login
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="OCT logo" width={180} height={38} priority />
        </div>
        <ul className="p-4">
          {['Dashboard', 'Liste des Congés', 'Fiche de paie'].map((item) => (
            <li key={item} className="mb-2">
              <button
                onClick={() => handleNavigation(item)} // 👈 Handle click
                className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex-1">
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black"> Liste des demandes de Congés</h1>
          <div className="flex items-center">
          <Image
  src="/images/logout.png"  // 👈 your logout icon
  alt="Disconnect"
  width={30}
  height={30}
  className="cursor-pointer ho  ver:scale-110 transition"
  onClick={handleDisconnect}
/>
            <span className="text-black font-semibold">{userName || 'Loading...'}</span>
            <Image src="/images/default_user.png" alt="Profile Picture" width={40} height={40} className="rounded-full mr-2" />
          </div>
        </header>

        <div className="p-6 pt-16">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <table className="min-w-full table-auto text-sm bg-white shadow-md rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-800 text-white">
                  <th className="px-4 py-2 border">Nom</th>
                  <th className="px-4 py-2 border">Prénom</th>
                  <th className="px-4 py-2 border">Date de début</th>
                  <th className="px-4 py-2 border">Date de fin</th>
                  <th className="px-4 py-2 border">Durée (jours)</th>
                  <th className="px-4 py-2 border">Résultat</th>
                  <th className="px-4 py-2 border">PDF</th>
                </tr>
              </thead>
              <tbody>
                {congeData.map((conge) => (
                  <tr key={conge.id}>
                    <td className="px-4 py-2 border">{conge.nom}</td>
                    <td className="px-4 py-2 border">{conge.prenom}</td>
                    <td className="px-4 py-2 border">{conge.debut}</td>
                    <td className="px-4 py-2 border">{conge.fin}</td>
                    <td className="px-4 py-2 border">{calculateDuration(conge.debut, conge.fin)} jours</td>
                    <td className="px-4 py-2 border">
                      <button
                        onClick={() => openModal(conge)}
                        className={`${conge.isAccepted ? "bg-green-500" : "bg-blue-500"} py-2 px-4 rounded-lg hover:bg-blue-700`}
                      >
                        {conge.isAccepted ? "✓ Accepté" : "Voir"}
                      </button>
                    </td>
                    <td className="px-4 py-2 border">
                      <button
                        onClick={() => generatePDF(conge)}
                        className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-500"
                      >
                        Générer PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {showModal && selectedConge && (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/2">
            <h3 className="text-xl font-bold mb-4">Détails de la demande de congé</h3>
            <p><strong>Nom:</strong> {selectedConge.nom}</p>
            <p><strong>Prénom:</strong> {selectedConge.prenom}</p>
            <p><strong>Date début:</strong> {selectedConge.debut}</p>
            <p><strong>Date fin:</strong> {selectedConge.fin}</p>
            <p><strong>Durée:</strong> {calculateDuration(selectedConge.debut, selectedConge.fin)} jours</p>
            <div className="flex justify-end mt-4">
              <button
                onClick={() => handleConfirm(selectedConge.id)}
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mr-4"
              >
                Confirmer
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="bg-red-500 text-white px-4 py-2 rounded ml-2 hover:bg-red-600"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
