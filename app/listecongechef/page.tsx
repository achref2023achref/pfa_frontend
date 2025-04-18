"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Conge = {
  id: number;
  nom: string;
  prenom: string;
  matricule: string;
  datedebut: string;
  datefin: string;
  duree: number;
  etatchef: number;
  certificat_url?: string;
  replacementName?: string;
  replacementMatricule?: number;
  datedebutchef?: string;         // ✅ nouveau
  datefinchef?: string;           // ✅ nouveau
  chefID?: string;
  chefName?: string;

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
  const [replacements, setReplacements] = useState<{ nom: string; prenom: string; matricule: number }[]>([]);
const [selectedReplacement, setSelectedReplacement] = useState<{ nom: string; prenom: string; matricule: number } | null>(null);
const hasModule = (moduleId: number): boolean => {
  return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
};
const formatDateFr = (dateStr: string) => {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split(" ")[0].split("-");
  return `${day}/${month}/${year}`;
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
                  congesByDepartment(departmentId: "${session.user.departmentId}") {
                    id
                    nom
                    prenom
                    matricule
                    datedebut
                    datefin
                    duree
                    etatchef
                    datedebutchef   
                    datefinchef  
                    certificat_url    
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

  const fetchReplacements = async () => {
    try {
      const res = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `
  query {
    usersByDepartment(
      departmentId: "${session?.user.departmentId}", 
      matricule: "${selectedConge?.matricule}"

    ) {
      matricule
      nom
      prenom
    }
  }
`
,
        }),
      });
      const data = await res.json();
      setReplacements(data.data?.usersByDepartment || []);
    } catch (err) {
      console.error("Failed to load replacements:", err);
    }
  };
  fetchReplacements();
  

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  const openModal = (conge: Conge) => {
    setSelectedConge(conge);
  
    const formatDateOnly = (fullDate: string) => {
      return fullDate.split(" ")[0]; // 👈 coupe à l'espace
    };
  
    setNewStartDate(formatDateOnly(conge.datedebut));
    setNewEndDate(formatDateOnly(conge.datefin));
    setSelectedReplacement(null);
    setShowModal(true);
  };
  

  const handleUpdateConge = async (etatchef: 1 | 2) => {
    if (!selectedConge) return;
  
    // Si refusé, on envoie seulement l'état
    if (etatchef === 2) {
      const mutation = `
      mutation {
        updateCongeByChef(
          id: ${selectedConge.id},
          etatchef: ${etatchef},
          chefID: ${session?.user?.matricule},
          chefName: "${session?.user?.nom} ${session?.user?.prenom}"
        ) {
          id
          etatchef
        }
      }
    `;
    
  
      try {
        const res = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: mutation }),
        });
  
        const result = await res.json();
        const updated = result.data.updateCongeByChef;
  
        setCongeData(prev =>
          prev.map(c =>
            c.id === updated.id ? { ...c, ...updated } : c
          )
        );
  
        setShowModal(false);
      } catch (err) {
        console.error("❌ Erreur mise à jour congé:", err);
      }
      return;
    }
  
    // Cas accepté : on fait la mutation complète
    const replacementName = selectedReplacement
      ? `${selectedReplacement.nom} ${selectedReplacement.prenom}`
      : null;
  
    const replacementMatricule = selectedReplacement?.matricule ?? null;
  
    const mutation = `
      mutation {
        updateCongeByChef(
          id: ${selectedConge.id},
          datedebutchef: "${newStartDate} 00:00:00",
          datefinchef: "${newEndDate} 00:00:00",
          duree: ${calculateDuration(newStartDate, newEndDate)},
          etatchef: ${etatchef},
          replacementName: "${replacementName ?? ''}",
          chefID: ${session?.user?.matricule},
          chefName: "${session?.user?.nom} ${session?.user?.prenom}",
          replacementMatricule: ${replacementMatricule ?? 0}
          
        ) {
          id
          datedebutchef
          datefinchef
          duree
          etatchef
          replacementName
          replacementMatricule
        }
      }
    `;
  
    try {
      console.log("🔍 Sending GraphQL mutation:\n", mutation);

      const res = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: mutation }),
      });
  
      const result = await res.json();
      const updated = result.data.updateCongeByChef;
  
      setCongeData(prev =>
        prev.map(c =>
          c.id === updated.id ? { ...c, ...updated } : c
        )
      );
  
      setShowModal(false);
    } catch (err) {
      console.error("❌ Erreur mise à jour congé:", err);
    }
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

    <table className="min-w-full table-auto text-sm bg-white shadow-md rounded-lg overflow-hidden">
      <thead>
        <tr className="bg-gray-800 text-white">
          <th className="px-4 py-2 border">Nom</th>
          <th className="px-4 py-2 border">Prénom</th>
          <th className="px-4 py-2 border">Date début</th>
          <th className="px-4 py-2 border">Date fin</th>
          <th className="px-4 py-2 border">Durée (jours)</th>
          <th className="px-4 py-2 border">Document</th>
          <th className="px-4 py-2 border text-center">Actions</th>
        </tr>
      </thead>
      <tbody>
        {congeData.map((row, index) => (
          <tr
            key={row.id}
            className={`${
              index % 2 === 0 ? "bg-gray-50" : "bg-white"
            } hover:bg-gray-100 transition duration-200 text-black`}
          >
            <td className="px-4 py-2 border">{row.nom}</td>
            <td className="px-4 py-2 border">{row.prenom}</td>
            <td className="px-4 py-2 border">{formatDateFr(row.datedebut)}</td>
            <td className="px-4 py-2 border">{formatDateFr(row.datefin)}</td>
            <td className="px-4 py-2 border">{row.duree} jours</td>
            <td className="px-4 py-2 border text-center">
  {row.certificat_url ? (
    <div className="flex flex-col items-center space-y-1">
      <button
        className="text-blue-600 underline hover:text-blue-800"
        onClick={() => window.open(row.certificat_url, '_blank')}
      >
        Afficher
      </button>
      <a
        href={row.certificat_url}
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

            <td className="px-4 py-2 border text-center">
              {row.etatchef === 0 ? (
                <button
                  className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg mr-2"
                  onClick={() => openModal(row)}
                >
                  Gérer
                </button>
              ) : (
                <span className="text-lg">
                  {row.etatchef === 1 ? "✅" : row.etatchef === 2 ? "❌" : ""}
                </span>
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
              <div>
  <label className="block mb-1 text-gray-700">Remplaçant</label>
  <select
    className="border w-full p-2 rounded"
    onChange={(e) => {
      const selected = replacements.find(r => r.matricule.toString() === e.target.value);
      setSelectedReplacement(selected || null);
    }}
    defaultValue=""
  >
    <option value="">-- Choisir un remplaçant --</option>
    {replacements.map((rep) => (
      <option key={rep.matricule} value={rep.matricule}>
        {rep.nom} {rep.prenom}
      </option>
    ))}
  </select>
</div>

              <div className="flex justify-between mt-6">
                <button
                  onClick={() => handleUpdateConge(1)}
                  className="bg-green-500 hover:bg-green-600 text-white font-bold py-2 px-4 rounded"
                >
                  Accepter
                </button>
                <button
                  onClick={() => handleUpdateConge(2)}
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
