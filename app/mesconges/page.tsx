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
  type_label_ar: string;

}

interface MvtConge {
  idt_matag: string;
  mvc_datdeb: string;
  mvc_datfin: string;
  type_label: string;
  type_label_ar: string;

  type: "mvtconge";
}


type CombinedConge = Conge | MvtConge;

export default function CombinedCongesPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [conges, setConges] = useState<Conge[]>([]);
  const [mvtConges, setMvtConges] = useState<MvtConge[]>([]);
  const renderStatusIcon = (status: string | number | null) => {
    if (status === null || status === "null") return "✅"; // null → checkmark
    if (status === 1 || status === "1") return "✅";        // 1 → checkmark
    if (status === 0 || status === "0") return "⏳";        // 0 → waiting
    if (status === 2 || status === "2") return "❌";        // 2 → refused
    return "";                                             // fallback
  };
  const hasModule = (moduleId: number): boolean => {
    return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
  };
  const [searchTerm, setSearchTerm] = useState("");
  const formatDateFr = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split(" ")[0].split("-");
    return `${day}/${month}/${year}`;
  };
  const normalize = (str: string) =>
    str
      .normalize("NFD") // split accents
      .replace(/[\u0300-\u036f]/g, "") // remove accents
      .replace(/[’‘`´]/g, "'") // normalize apostrophes/quotes
      .trim()
      .toLowerCase();
  
  
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const typeConges = [
    { fr: "conge except", ar: "عطلة إستثنائية" },
    { fr: "AT", ar: "حادث شغل" },
    { fr: "PRENATALE", ar: "عطلة ولادة" },
    { fr: "CM", ar: "عطلة مرضية" },
    { fr: "CPN", ar: "عطلة مراقبة" },
    { fr: "ALLAITEMENT", ar: "عطلة رضاعة" },
    { fr: "MARIAGE", ar: "عطلة زواج" },
    { fr: "DECES FAMILLE", ar: "وفاة قريب" },
    { fr: "PELERINAGE", ar: "حج" },
    { fr: "U.G.T.T.", ar: "رخصة نقابية" },
    { fr: "SPORT", ar: "رخصة رياضية" },
    { fr: "CAS DE FORCE MAJEURE", ar: "حالة طارئة" },
    { fr: "NAISSANCE", ar: "عطلة مولود جديد" },
    { fr: "permission culturel", ar: "رخصة ثقافية" },
    { fr: "CMLD", ar: "مرض مزمن طويل الأمد" },
    { fr: "MI-TEMPS 2/3 SALAIRE", ar: "نظام نصف الوقت مع الإنتفاع بنصف الأجر" },
    { fr: "Congé َ Annuel", ar: "عطلة سنوية" },
    { fr: "DS", ar: "عطلة مرخصة مع الإنتفاع بنصف الأجر" },
    { fr: "CMLD demi solde", ar: "مرض مزمن طويل الأمد بنصف الأجر" },
    { fr: "CMO", ar: "عطلة مرض عادي" },
    { fr: "Absence irreg", ar: "غياب غير شرعي" },
    { fr: "Congé demi solde", ar: "عطلة بنصف الأجر" },
    { fr: "Congé sans solde", ar: "عطلة بدون أجر" },
    { fr: "CMLD sans solde", ar: "مرض طويل الأمد بدون أجر" },
    { fr: "LD SS", ar: "LD SS" },
    { fr: "Mise a Pied", ar: "Mise a Pied" },
    { fr: "Congé de maladie refusé", ar: "عطلة مرض مرفوضة" },
    { fr: "HSP", ar: "إستشفاء بالمستشفى" },
    { fr: "PRORATA", ar: "PRORATA" },
    { fr: "Régul, absence", ar: "تسوية غياب" },
  ];
  

  useEffect(() => {
    const fetchData = async () => {
      if (!session?.user?.matricule) return;
  
      try {
        // Date limite : il y a 3 ans
        const threeYearsAgo = new Date();
        threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);
  
        // Requête pour congés SQL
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
                type_label_ar
              }
            }`,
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
                type_label_ar
              }
            }`,
          }),
        });
  
        type GraphQLCongeResponse = {
          data: {
            congesByMatricule: Conge[];
          };
        };
  
        type GraphQLMvtResponse = {
          data: {
            mvtconByMatricule: MvtConge[];
          };
        };
  
        const resultConges: GraphQLCongeResponse = await resConges.json();
        const resultMvtConges: GraphQLMvtResponse = await resMvtConges.json();
  
        const mapTypeLabelAr = (typeFr: string) => {
          const normalizedTypeFr = normalize(typeFr);
          return typeConges.find((t) => normalize(t.fr) === normalizedTypeFr)?.ar || "";
        };
  
        const congesWithType: Conge[] = resultConges.data.congesByMatricule.map((c) => ({
          ...c,
          type: "conge",
          type_label_ar: mapTypeLabelAr(c.type_label),
        }));
  
        const mvtCongesWithType: MvtConge[] = resultMvtConges.data.mvtconByMatricule.map((m) => ({
          ...m,
          type: "mvtconge",
        }));
  
        // 🔎 Filtrage sur les 3 dernières années
        const recentConges = congesWithType.filter((c) => new Date(c.datedebut) >= threeYearsAgo);
        const recentMvtConges = mvtCongesWithType.filter((m) => new Date(m.mvc_datdeb) >= threeYearsAgo);
  
        setConges(recentConges);
        setMvtConges(recentMvtConges);
      } catch (error) {
        console.error("❌ Failed to fetch data:", error);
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
    return sortOrder === "desc" ? dateB - dateA : dateA - dateB;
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
<div className="p-6 pt-20">
  <div className="bg-white rounded-lg shadow-lg p-6">
    <div className="flex justify-between mb-4">
      <input
        type="text"
        placeholder="Search by date..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="p-2 border rounded bg-white text-black shadow-sm"
      />
      <button
        onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
        className="p-2 border rounded bg-white hover:bg-blue-100 text-black shadow-sm"
      >
        Trier {sortOrder === "asc" ? "↓" : "↑"}
      </button>
    </div>

    {currentConges.length > 0 ? (
      <table className="min-w-full table-auto text-sm bg-white shadow-md rounded-lg overflow-hidden">
        <thead>
          <tr className="bg-gray-800 text-white">
            <th className="px-4 py-2 border">Date Début</th>
            <th className="px-4 py-2 border">Date Fin</th>
            <th className="px-4 py-2 border">Durée (Jours)</th>
            <th className="px-4 py-2 border">Type</th>
            <th className="px-4 py-2 border">النوع</th>
            <th className="px-4 py-2 border">Status Chef</th>
            <th className="px-4 py-2 border">Status RH</th>
          </tr>
        </thead>
        <tbody>
          {currentConges.map((conge, index) => (
            <tr key={index} className="text-center border text-black bg-white hover:bg-gray-50">
              <td className="px-4 py-2 border">
                {formatDateFr((conge.type === "conge" ? conge.datedebut : conge.mvc_datdeb))}
              </td>
              <td className="px-4 py-2 border">
                {formatDateFr((conge.type === "conge" ? conge.datefin : conge.mvc_datfin))}
              </td>
              <td className="px-4 py-2 border">
                {conge.type === "conge"
                  ? conge.duree
                  : calculateDuration(conge.mvc_datdeb, conge.mvc_datfin)}
              </td>
              <td className="px-4 py-2 border">{conge.type_label}</td>
              <td className="px-4 py-2 border">{conge.type_label_ar}</td>
              <td className="px-4 py-2 border">
  {conge.type === "conge" ? renderStatusIcon(conge.etatchef) : "✅"}
</td>
<td className="px-4 py-2 border">
  {conge.type === "conge" ? renderStatusIcon(conge.etatrh) : "✅"}
</td>

            </tr>
          ))}
        </tbody>
      </table>
    ) : (
      <p className="text-black">Aucun congé trouvé.</p>
    )}

    {/* Pagination */}
    <div className="flex justify-center mt-6 space-x-1">
      {Array.from({ length: totalPages }, (_, i) => (
        <button
          key={i}
          onClick={() => setCurrentPage(i + 1)}
          className={`px-3 py-1 rounded ${
            currentPage === i + 1
              ? "bg-blue-500 text-white"
              : "bg-gray-200 text-black hover:bg-gray-300"
          }`}
        >
          {i + 1}
        </button>
      ))}
    </div>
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



    </div>
    
  );
}
