"use client";

import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chatbot from "../chatbot/Chatbot";

interface Conge {
  id: number;
  nom: string;
  prenom: string;
  datedebut: string;
  datefin: string;
  duree: number;
  etatchef: string;
  etatrh: string;
}

export default function MesCongesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [conges, setConges] = useState<Conge[]>([]);
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Adding leading zero for single digit months
    const day = String(date.getDate()).padStart(2, '0'); // Adding leading zero for single digit days
    return `${year}/${month}/${day}`; // Format as year/month/day
  };

  useEffect(() => {
    const fetchConges = async () => {
      if (!session?.user?.matricule) return;
      try {
        const response = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: `
              query {
                congesByMatricule(matricule: "${session.user.matricule}") {
                  id
                  nom
                  prenom
                  datedebut
                  datefin
                  duree
                  etatchef
                  etatrh
                }
              }
            `
          }),
        });
        const result = await response.json();
        setConges(result.data?.congesByMatricule || []);
      } catch (error) {
        console.error("Failed to fetch conges:", error);
      }
    };

    fetchConges();
  }, [session]);

  const handleNavigation = (item: string) => {
    if (item === "Liste des Congés") {
      router.push("/mesconges");
    } else if (item === "Dashboard") {
      router.push("/dashboard");
    }
    else if (item === "Historique des congés") {
      router.push("/historiqueconges");
    }
  };

  const handleDemandeConge = () => {
    router.push("/demande_conge"); // 👉 Navigate to demande_conge
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar Menu */}
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
        <div className="p-4">
          <Image
            src="/images/oct_logo1.png"
            alt="OCT logo"
            width={180}
            height={38}
            priority
          />
        </div>
        <ul className="p-4">
          {["Dashboard", "Liste des Congés", "Historique des congés", "Statistics"].map((item) => (
            <li key={item} className="mb-2">
              <button
                onClick={() => handleNavigation(item)}
                className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header Bar */}
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">Mes Congés</h1>
          <div className="flex items-center">
            <span className="text-black font-semibold">
              {session?.user?.nom || "Loading ..."}
            </span>
            <Image
              src="/images/default_user.png"
              alt="Profile Picture"
              width={40}
              height={40}
              className="rounded-full mr-2"
            />
          </div>
        </header>

        <div className="p-6 pt-16">
          <div className="mb-6"></div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-black">Liste de vos Congés</h2>

            {conges.length > 0 ? (
              <table className="min-w-full table-auto">
                <thead>
                  <tr className="bg-blue-100 text-black">
                    <th className="px-4 py-2">Nom</th>
                    <th className="px-4 py-2">Prénom</th>
                    <th className="px-4 py-2">Date Début</th>
                    <th className="px-4 py-2">Date Fin</th>
                    <th className="px-4 py-2">Durée</th>
                    <th className="px-4 py-2">Status Chef</th>
                    <th className="px-4 py-2">Status RH</th>
                  </tr>
                </thead>
                <tbody>
                  {conges.map((conge) => (
                    <tr key={conge.id} className="text-center border-t text-black">
                      <td className="px-4 py-2">{conge.nom}</td>
                      <td className="px-4 py-2">{conge.prenom}</td>
                      <td className="px-4 py-2">{formatDate(conge.datedebut)}</td>
                      <td className="px-4 py-2">{formatDate(conge.datefin)}</td>
                      <td className="px-4 py-2">{conge.duree}</td>
                      <td className="px-4 py-2">{conge.etatchef}</td>
                      <td className="px-4 py-2">{conge.etatrh}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-black">Aucun congé trouvé.</p>
            )}
          </div>
        </div>
      </div>

{/* Floating "Demander un congé" Button */}
<div className="fixed bottom-24 right-8 z-50"> {/* <-- Updated bottom spacing and added z-50 */}
  <button
    onClick={handleDemandeConge}
    className="bg-[#004571] hover:bg-[#005f8f] text-white font-bold py-3 px-6 rounded-full shadow-lg transition transform hover:scale-105"
  >
    Demander un Congé
  </button>
</div>



    </div>
  );
}
