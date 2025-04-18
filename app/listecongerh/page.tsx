"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import jsPDF from "jspdf";
import { useRouter } from "next/navigation";

type Conge = {
  id: number;
  nom: string;
  prenom: string;
  datedebut: string;
  datefin: string;
  datedebutchef: string;
  datefinchef: string;
  duree: number;
  etatrh: number;
  certificat_url?: string;
  replacementName: string;


};

export default function ListecongerhPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [userName, setUserName] = useState('');
  const [congeData, setCongeData] = useState<Conge[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [selectedConge, setSelectedConge] = useState<Conge | null>(null);
  const hasModule = (moduleId: number): boolean => {
    return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
  };
  const handleNavigation = (item: string) => {
    const routes: { [key: string]: string } = {
      "Dashboard": "/dashboard",
      "Liste des Congés": "/mesconges",
      "Fiche de paie": "/fiche_de_paie"



    };
    router.push(routes[item] || "/");
  };

  const calculateDuration = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };
  const formatDateFr = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split(" ")[0].split("-");
    return `${day}/${month}/${year}`;
  };

  const generatePDF = (conge: Conge) => {
    if (conge.etatrh === 0) {
      alert("Le congé n'a pas encore été accepté !");
      return;
    }
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.setTextColor(0, 69, 113);
    doc.text("Demande de Congé", 105, 20, { align: "center" });

    doc.setFontSize(12);
    let y = 40;
    const info = [
      ["Nom", conge.nom],
      ["Prénom", conge.prenom],
      ["Date début", conge.datedebut],
      ["Date fin", conge.datefin],
      ["Date début par chef", conge.datedebutchef],
      ["Date fin par chef", conge.datefinchef],
      ["Remplacent", conge.replacementName],
      ["Durée", `${calculateDuration(conge.datedebutchef, conge.datefinchef)} jours`],
    ];

    info.forEach(([label, value]) => {
      doc.text(`${label}: ${value}`, 20, y);
      y += 10;
    });

    doc.save(`Demande_Conge_${conge.nom}_${conge.prenom}.pdf`);
  };

  const handleConfirm = async (etat: 1 | 2) => {
    if (!selectedConge) return;
  
    try {
      await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `
            mutation {
              updateCongeByRH(id: ${selectedConge.id}, etatrh: ${etat}) {
                id
                etatrh
              }
            }
          `,
        }),
      });
  
      setCongeData(prev =>
        prev.map(conge =>
          conge.id === selectedConge.id
            ? { ...conge, etatrh: etat }
            : conge
        )
      );
      setShowModal(false);
    } catch (error) {
      console.error("Erreur lors de la mise à jour :", error);
    }
  };
  

  const openModal = (conge: Conge) => {
    setSelectedConge(conge);
    setShowModal(true);
  };

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  useEffect(() => {
    if (session) {
      setUserName(`${session.user?.prenom || ''} ${session.user?.nom || 'No Name Available'}`);


      const fetchConges = async () => {
        try {
          const response = await fetch("http://172.20.200.10/graphql", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              query: `
                query {
                  allConges {
                    id
                    nom
                    prenom
                    datedebut
                    datefin
                    datedebutchef
                    datefinchef
                    duree
                    etatrh
                    etatchef
                    certificat_url
                    replacementName
                  }
                }
              `,
            }),
          });
          const result = await response.json();
          setCongeData(result.data?.allConges || []);
        } catch (error) {
          console.error("Failed to fetch conges:", error);
        }
      };

      fetchConges();
    }
  }, [session]);

  return (
    <div className="flex min-h-screen bg-gray-100">
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="OCT logo" width={180} height={38} priority />
        </div>
        <ul className="p-4 space-y-3">
  {["Dashboard", "Liste des Congés", "Fiche de paie"].map((item) => (
    <li key={item}>
      <button
        onClick={() => handleNavigation(item)}
        className="w-full text-left p-3 font-semibold text-gray-700 rounded-lg hover:bg-[#004571] hover:text-white"
      >
        {item}
      </button>
    </li>
  ))}

   {/* ✅ Show if user has module ID 3 (Validateur RH) */}
{hasModule(3) && (
  <li>
    <button
      onClick={() => router.push("/listecongerh")}
      className="w-full text-left p-3 font-semibold text-gray-700 rounded-lg hover:bg-[#004571] hover:text-white"
    >
      Liste Congés RH
    </button>
  </li>
)}

{/* ✅ Show if user has module ID 5 (Super Admin) */}
{hasModule(3) && (
  <li>
    <button
      onClick={() => router.push("/liste_users")}
      className="w-full text-left p-3 font-semibold text-gray-700 rounded-lg hover:bg-[#004571] hover:text-white"
    >
      Liste users
    </button>
  </li>
)}

{/* ✅ Show if user has module ID 2 (Chef) */}
{hasModule(2) && (
  <li>
    <button
      onClick={() => router.push("/listecongechef")}
      className="w-full text-left p-3 font-semibold text-gray-700 rounded-lg hover:bg-[#004571] hover:text-white"
    >
      Liste Congés Chef
    </button>
  </li>
)}

{/* 🔜 Future feature: Module ID 4 (DMB) */}
{hasModule(4) && (
  <li>
    {/* Future: add navigation to ListeCongesDMB or other */}
  </li>
)}
</ul>

      </nav>

      <div className="flex-1">
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">Liste des demandes de Congés</h1>
          <div className="flex items-center">
            <Image
              src="/images/logout.png"
              alt="Disconnect"
              width={30}
              height={30}
              className="cursor-pointer hover:scale-110 transition"
              onClick={handleDisconnect}
            />
            <span className="text-black font-semibold">{userName || 'Loading...'}</span>
            <Image src="/images/default_user.png" alt="Profile Picture" width={40} height={40} className="rounded-full mr-2" />
          </div>
        </header>

        <div className="p-6 pt-20">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <table className="min-w-full table-auto text-sm bg-white shadow-md rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gray-800 text-white">
                  <th className="px-4 py-2 border">Nom</th>
                  <th className="px-4 py-2 border">Prénom</th>
                  <th className="px-4 py-2 border">Date début</th>
                  <th className="px-4 py-2 border">Date fin</th>
                  <th className="px-4 py-2 border">Date début par chef</th>
                  <th className="px-4 py-2 border">Date fin par chef</th>
                  <th className="px-4 py-2 border">Durée (jours)</th>
                  <th className="px-4 py-2 border">Remplacent</th>
                  <th className="px-4 py-2 border">Document</th>
                  <th className="px-4 py-2 border">Actions</th>
                </tr>
              </thead>
              <tbody>
                {congeData.map((conge) => (
                  <tr key={conge.id}>
                    <td className="px-4 py-2 border">{conge.nom}</td>
                    <td className="px-4 py-2 border">{conge.prenom}</td>
                    <td className="px-4 py-2 border">{formatDateFr(conge.datedebut)}</td>
                    <td className="px-4 py-2 border">{formatDateFr(conge.datefin)}</td>
                    <td className="px-4 py-2 border">{formatDateFr(conge.datedebutchef)}</td>
                    <td className="px-4 py-2 border">{formatDateFr(conge.datefinchef)}</td>
                    <td className="px-4 py-2 border">{calculateDuration(conge.datedebut, conge.datefin)} jours</td>
                    <td className="px-4 py-2 border">{conge.replacementName}</td>

                    <td className="px-4 py-2 border text-center">
                    {conge.certificat_url !== null && conge.certificat_url !== undefined && conge.certificat_url !== "" ? (
    <div className="flex flex-col items-center space-y-1">
      <button
        className="text-blue-600 underline hover:text-blue-800"
        onClick={() => window.open(conge.certificat_url, '_blank')}
      >
        Afficher
      </button>
      <a
        href={conge.certificat_url}
        download
        className="text-green-600 underline hover:text-green-800"
      >
        Télécharger
      </a>
    </div>
  ) : (
    <span className="text-gray-500 italic">Aucun Document</span>
  )}
</td>

                    <td className="px-4 py-2 border space-x-2">
                      <button
                        className="bg-green-500 text-white py-2 px-4 rounded-lg hover:bg-green-600"
                        onClick={() => openModal(conge)}
                      >
                        Gérer
                      </button>
                      <button
                        onClick={() => generatePDF(conge)}
                        className="bg-blue-500 text-white py-2 px-4 rounded-lg hover:bg-blue-600"
                      >
                        PDF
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
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/2">
            <h3 className="text-xl font-bold mb-4 text-center">Gérer la demande</h3>
            <p><strong>Nom:</strong> {selectedConge.nom}</p>
            <p><strong>Prénom:</strong> {selectedConge.prenom}</p>
            <p><strong>Date début:</strong> {selectedConge.datedebutchef.split("T")[0]}</p>
            <p><strong>Date fin:</strong> {selectedConge.datefinchef.split("T")[0]}</p>
            <p><strong>Durée:</strong> {calculateDuration(selectedConge.datedebutchef, selectedConge.datefinchef)} jours</p>
            <p><strong>Remplacent:</strong> {selectedConge.replacementName}</p>

            <div className="flex justify-end mt-6 space-x-4">
              <button
                onClick={() => handleConfirm(1)}
                className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
              >
                Accepter
              </button>
              <button
                onClick={() => handleConfirm(2)}
                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
              >
                Refuser
              </button>
              <button
                onClick={() => setShowModal(false)}
                className="bg-gray-500 hover:bg-gray-600 text-white font-bold py-2 px-4 rounded"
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
