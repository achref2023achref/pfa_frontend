"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Conge = {
  id: number;
  nom: string;
  prenom: string;
  datedebut: string;
  datefin: string;
  duree: number;
  etatchef: string;
};

export default function ListecongechefPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [userName, setUserName] = useState('');
  const [congeData, setCongeData] = useState<Conge[]>([]);
  const [selectedConge, setSelectedConge] = useState<Conge | null>(null);
  const [newStartDate, setNewStartDate] = useState('');
  const [newEndDate, setNewEndDate] = useState('');
  const [showModal, setShowModal] = useState(false);

  const handleNavigation = (item: string) => {
    const routes: { [key: string]: string } = {
      "Dashboard": "/dashboard",
      "Liste des Congés": "/mesconges",
      "Fiche de paie": "/fiche_de_paie",
       "informations personelles": "/informations_personelles"
    };
    router.push(routes[item] || "/");
  };

  const calculateDuration = (startDate: string, endDate: string): number => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    return Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  useEffect(() => {
    if (session) {
      setUserName(`${session.user?.prenom || ''} ${session.user?.nom || 'No Name Available'}`);

      const fetchConges = async () => {
        try {
          const response = await fetch("http://172.20.200.10/graphql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: `
                query {
                  congesByDepartment(department: "${session.user.department}") {
                    id
                    nom
                    prenom
                    datedebut
                    datefin
                    duree
                    etatchef
                  }
                }
              `,
            }),
          });
          const result = await response.json();
          setCongeData(result.data?.congesByDepartment || []);
        } catch (error) {
          console.error("Failed to fetch conges:", error);
        }
      };

      fetchConges();
    }
  }, [session]);

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  const openModal = (conge: Conge) => {
    setSelectedConge(conge);
    setNewStartDate(conge.datedebut.split("T")[0]);
    setNewEndDate(conge.datefin.split("T")[0]);
    setShowModal(true);
  };

  const handleUpdateConge = async (etatchef: "accepté" | "refusé") => {
    if (!selectedConge) return;
    try {
      const mutationBody = etatchef === "accepté" ? `
        mutation {
          updateCongeByChef(
            id: ${selectedConge.id},
            datedebut: "${newStartDate} 00:00:00",
            datefin: "${newEndDate} 00:00:00",
            duree: ${calculateDuration(newStartDate, newEndDate)},
            etatchef: "${etatchef}"
          ) {
            id
            etatchef
            datedebut
            datefin
            duree
          }
        }
      ` : `
        mutation {
          updateCongeByChef(
            id: ${selectedConge.id},
            etatchef: "${etatchef}"
          ) {
            id
            etatchef
          }
        }
      `;

      await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: mutationBody }),
      });

      const updatedDuree = calculateDuration(newStartDate, newEndDate);

      setCongeData(prev =>
        prev.map(c =>
          c.id === selectedConge.id
            ? {
                ...c,
                datedebut: etatchef === "accepté" ? newStartDate : c.datedebut,
                datefin: etatchef === "accepté" ? newEndDate : c.datefin,
                duree: etatchef === "accepté" ? updatedDuree : c.duree,
                etatchef,
              }
            : c
        )
      );

      setShowModal(false);
    } catch (error) {
      console.error("Failed to update congé:", error);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="OCT logo" width={180} height={38} priority />
        </div>
        <ul className="p-4">
  {['Dashboard', 'Liste des Congés', 'Fiche de paie', 'informations personelles'].map((item) => (
    <li key={item} className="mb-2">
      <button
        onClick={() => handleNavigation(item)}
        className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
      >
        {item}
      </button>
    </li>
  ))}

  {/* Conditionally Render Based on Role */}
  {session?.user?.role === 'rh' && (
    <li className="mb-2">
      <button
        onClick={() => router.push('/listecongerh')} // If RH ➔ /listecongerh
        className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
      >
        Demandes des Congés
      </button>
    </li>
  )}

  {session?.user?.role === 'chef' && (
    <li className="mb-2">
      <button
        onClick={() => router.push('/listecongechef')} // If CHEF ➔ /listecongechef
        className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
      >
        Demandes des Congés
      </button>
    </li>
  )}
</ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1">
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10 shadow-md">
          <h1 className="text-2xl font-bold text-black">Liste des Demandes Congés</h1>
          <div className="flex items-center">
            <span className="text-black font-semibold mr-4">{userName || 'Loading...'}</span>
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
              alt="Profile Picture"
              width={40}
              height={40}
              className="rounded-full ml-2"
            />
          </div>
        </header>

        <div className="p-6 pt-20">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Demandes de votre département</h2>
            <table className="w-full border-collapse border border-gray-300 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <th className="border border-gray-300 p-3 text-left">Nom</th>
                  <th className="border border-gray-300 p-3 text-left">Prénom</th>
                  <th className="border border-gray-300 p-3 text-left">Date début</th>
                  <th className="border border-gray-300 p-3 text-left">Date fin</th>
                  <th className="border border-gray-300 p-3 text-left">Durée (jours)</th>
                  <th className="border border-gray-300 p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {congeData.map((row, index) => (
                  <tr
                    key={row.id}
                    className={`${index % 2 === 0 ? "bg-gray-50" : "bg-white"} hover:bg-gray-100 transition duration-200`}
                  >
                    <td className="border border-gray-300 p-3">{row.nom}</td>
                    <td className="border border-gray-300 p-3">{row.prenom}</td>
                    <td className="border border-gray-300 p-3">{row.datedebut.split("T")[0]}</td>
                    <td className="border border-gray-300 p-3">{row.datefin.split("T")[0]}</td>
                    <td className="border border-gray-300 p-3">{row.duree} jours</td>
                    <td className="border border-gray-300 p-3 text-center">
                      {row.etatchef === "en attente" ? (
                        <button
                          className="bg-yellow-400 hover:bg-yellow-500 text-white font-bold py-2 px-4 rounded mr-2"
                          onClick={() => openModal(row)}
                        >
                          Gérer
                        </button>
                      ) : (
                        <span className="text-green-600 font-semibold">{row.etatchef}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && selectedConge && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-8 rounded-lg w-96">
            <h3 className="text-xl font-bold mb-6 text-center text-gray-800">Modifier Dates</h3>
            <div className="space-y-4">
              <div>
                <label className="block mb-1 text-gray-700">Date début</label>
                <input
                  type="date"
                  value={newStartDate}
                  onChange={(e) => setNewStartDate(e.target.value)}
                  className="border w-full p-2 rounded"
                />
              </div>
              <div>
                <label className="block mb-1 text-gray-700">Date fin</label>
                <input
                  type="date"
                  value={newEndDate}
                  onChange={(e) => setNewEndDate(e.target.value)}
                  className="border w-full p-2 rounded"
                />
              </div>
              <div className="flex justify-between mt-6">
                <button
                  onClick={() => handleUpdateConge("accepté")}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
                >
                  Accepter
                </button>
                <button
                  onClick={() => handleUpdateConge("refusé")}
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
        </div>
      )}
    </div>
  );
}
