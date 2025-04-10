"use client";

import Image from "next/image";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chatbot from "../chatbot/Chatbot";

interface MvtConge {
  idt_matag: string;
  mvc_datdeb: string;
  mvc_datfin: string;
}

export default function MesMvtCongesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [conges, setConges] = useState<MvtConge[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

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
                mvtconByMatricule(matricule: "${session.user.matricule}") {
                  idt_matag
                  mvc_datdeb
                  mvc_datfin
                }
              }
            `
          }),
        });
        const result = await response.json();
        setConges(result.data?.mvtconByMatricule || []);
      } catch (error) {
        console.error("Failed to fetch mvtconges:", error);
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



  // Filtering
  const filteredConges = conges.filter((conge) => {
    return (
      conge.mvc_datdeb.includes(searchTerm) ||
      conge.mvc_datfin.includes(searchTerm)
    );
  });

  // Sorting
  const sortedConges = [...filteredConges].sort((a, b) => {
    const dateA = new Date(a.mvc_datdeb).getTime();
    const dateB = new Date(b.mvc_datdeb).getTime();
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
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24) +1 ); // duration in days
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
          <h1 className="text-2xl font-bold text-black">Historique des congés</h1>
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

            {/* Search and Sort */}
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
                    <th className="px-4 py-2">Date Début</th>
                    <th className="px-4 py-2">Date Fin</th>
                    <th className="px-4 py-2">Durée (Jours)</th>
                  </tr>
                </thead>
                <tbody>
                  {currentConges.map((conge, index) => (
                    <tr key={index} className="text-center border-t text-black">
                      <td className="px-4 py-2">{conge.mvc_datdeb.split(" ")[0]}</td>
                      <td className="px-4 py-2">{conge.mvc_datfin.split(" ")[0]}</td>
                      <td className="px-4 py-2">{calculateDuration(conge.mvc_datdeb, conge.mvc_datfin)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-black">Aucun mouvement de congé trouvé.</p>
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
      </div>



    </div>
  );
}
