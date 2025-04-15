"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

interface Conge {
  id: number;
  nom: string;
  prenom: string;
  datedebut: string;
  datefin: string;
  duree: number;
  etatchef: string;
  etatrh: string;
  type: "conge"; 
  type_label: string;
}

interface MvtConge {
  idt_matag: string;
  mvc_datdeb: string;
  mvc_datfin: string;
  type_label: string;
  type: "mvtconge";
}


type CombinedConge = Conge | MvtConge;

export default function CombinedCongesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [conges, setConges] = useState<Conge[]>([]);
  const [mvtConges, setMvtConges] = useState<MvtConge[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user?.matricule) return;
      try {
        // Fetch conges
        const resConges = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query {
              congesByMatricule(matricule: "${session.user.matricule}") {
                id
                nom
                prenom
                datedebut
                datefin
                duree
                etatchef
                etatrh
                type_label
              }
            }`
            

          }),
        });
        const resMvtConges = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query {
              mvtconByMatricule(matricule: "${session.user.matricule}") {
                idt_matag
                mvc_datdeb
                mvc_datfin
                type_label
              }
            }`
            
          }),
        });

        const resultConges = await resConges.json();
        const resultMvtConges = await resMvtConges.json();

        // Add type to distinguish
        const congesWithType = (resultConges.data?.congesByMatricule || []).map((c: Conge) => ({ ...c, type: "conge" }));
        const mvtCongesWithType = (resultMvtConges.data?.mvtconByMatricule || []).map((m: MvtConge) => ({ ...m, type: "mvtconge" }));
        

        setConges(congesWithType);
        setMvtConges(mvtCongesWithType);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      }
    };

    fetchData();
  }, [session]);

  // Combine Conges and MvtConges
  const combinedConges: CombinedConge[] = [...conges, ...mvtConges];

  // Search
  const filteredConges = combinedConges.filter((conge) => {
    const startDate = conge.type === "conge" ? conge.datedebut : conge.mvc_datdeb;
    const endDate = conge.type === "conge" ? conge.datefin : conge.mvc_datfin;
    return (
      startDate.includes(searchTerm) || endDate.includes(searchTerm)
    );
  });

  // Sort
  const sortedConges = [...filteredConges].sort((a, b) => {
    const dateA = new Date(a.type === "conge" ? a.datedebut : a.mvc_datdeb).getTime();
    const dateB = new Date(b.type === "conge" ? b.datedebut : b.mvc_datdeb).getTime();
    return sortOrder === "asc" ? dateA - dateB : dateB - dateA;
  });

  // Pagination
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentConges = sortedConges.slice(indexOfFirstItem, indexOfLastItem);

  const totalPages = Math.ceil(sortedConges.length / itemsPerPage);

  const calculateDuration = (start: string, end: string) => {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24) + 1);
  };

  const handleNavigation = (item: string) => {
    if (item === "Liste des Congés") {
      router.push("/mesconges");
    } else if (item === "Dashboard") {
      router.push("/dashboard");
    } 
    else if (item === 'Fiche de paie') {
      router.push('/fiche_de_paie');
    }
    else if (item === "Congé Maladie") {
      router.push("/conge_maladie");
    }
    
  };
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
          {["Dashboard", "Liste des Congés", "Fiche de paie" ].map((item) => (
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
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">Mes congés</h1>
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
            <Image
              src="/images/default_user.png"
              alt="Profile Picture"
              width={40}
              height={40}
              className="rounded-full mr-2"
            />
          </div>
        </header>
<br></br>
        <div className="p-6 pt-16">
          <div className="flex justify-between mb-4">
            <input
              type="text"
              placeholder="Search by date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="p-2 border rounded bg-white text-black"
            />
            <button
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
              className="p-2 border rounded bg-white hover:bg-blue-100 text-black"
            >
              Trier {sortOrder === "asc" ? "↓" : "↑"}
            </button>
          </div>

          {currentConges.length > 0 ? (
            <table className="min-w-full table-auto">
              <thead>
                <tr className="bg-blue-100 text-black">
                  <th className="px-4 py-2">Nom</th>
                  <th className="px-4 py-2">Prénom</th>
                  <th className="px-4 py-2">Date Début</th>
                  <th className="px-4 py-2">Date Fin</th>
                  <th className="px-4 py-2">Durée (Jours)</th>
                  <th className="px-4 py-2">Type</th>
                  <th className="px-4 py-2">Status Chef</th>
                  <th className="px-4 py-2">Status RH</th>
                </tr>
              </thead>
              <tbody>
                {currentConges.map((conge, index) => (
                  <tr key={index} className="text-center border-t text-black">
                    <td className="px-4 py-2">
                      {conge.type === "conge" ? conge.nom : session?.user?.nom}
                    </td>
                    <td className="px-4 py-2">
                      {conge.type === "conge" ? conge.prenom : session?.user?.prenom}
                    </td>
                    <td className="px-4 py-2">
                      {(conge.type === "conge" ? conge.datedebut : conge.mvc_datdeb).split(" ")[0]}
                    </td>
                    <td className="px-4 py-2">
                      {(conge.type === "conge" ? conge.datefin : conge.mvc_datfin).split(" ")[0]}
                    </td>
                    <td className="px-4 py-2">
                      {conge.type === "conge"
                        ? conge.duree
                        : calculateDuration(conge.mvc_datdeb, conge.mvc_datfin)}
                    </td>
                    <td className="px-4 py-2">
  {conge.type_label}
</td>


                    <td className="px-4 py-2">
                      {conge.type === "conge" ? conge.etatchef : "OK"}
                    </td>
                    <td className="px-4 py-2">
                      {conge.type === "conge" ? conge.etatrh : "OK"}
                    </td>
                    
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-black">Aucun congé trouvé.</p>
          )}

          {/* Pagination */}
          <div className="flex justify-center mt-6">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`mx-1 px-3 py-1 rounded ${
                  currentPage === i + 1 ? "bg-blue-500 text-white" : "bg-gray-200 text-black"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
      {/* Floating "Demander un Congé" Button */}
<div className="fixed bottom-8 right-8 z-50">
  <button
    onClick={() => router.push("/demande_conge")}
    className="bg-[#004571] hover:bg-[#005f8f] text-white font-bold py-3 px-6 rounded-full shadow-lg transition transform hover:scale-105"
  >
    Demander un Congé
  </button>
</div>
{/* Floating "Demande congé maladie" Button */}
<div className="fixed bottom-8 left-72 z-50">
  <button
    onClick={() => router.push("/conge_maladie")}
    className="bg-[#004571] hover:bg-[#005f8f] text-white font-bold py-3 px-6 rounded-full shadow-lg transition transform hover:scale-105"
  >
    Demande congé maladie
  </button>
</div>


    </div>
    
  );
}
