"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Layout from "@/components/Layout";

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
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const renderStatusIcon = (status: string | number | null) => {
    if (status === null || status === "null") return "✅";
    if (status === 1 || status === "1") return "✅";
    if (status === 0 || status === "0") return "⏳";
    if (status === 2 || status === "2") return "❌";
    return "";
  };

  const formatDateFr = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split(" ")[0].split("-");
    return `${day}/${month}/${year}`;
  };

  const normalize = (str: string) =>
    str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[’‘`´]/g, "'")
      .trim()
      .toLowerCase();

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
        const threeYearsAgo = new Date();
        threeYearsAgo.setFullYear(threeYearsAgo.getFullYear() - 3);

        const res1 = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query {
              congesByMatricule(matricule: "${session.user.matricule}") {
                id nom prenom datedebut datefin duree etatchef etatrh type_label type_label_ar
              }
            }`,
          }),
        });

        const res2 = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query {
              mvtconByMatricule(matricule: "${session.user.matricule}") {
                idt_matag mvc_datdeb mvc_datfin type_label type_label_ar
              }
            }`,
          }),
        });

        const r1 = await res1.json();
        const r2 = await res2.json();

        const mapTypeLabelAr = (typeFr: string) => {
          const normalized = normalize(typeFr);
          return typeConges.find((t) => normalize(t.fr) === normalized)?.ar || "";
        };

        const newConges: Conge[] = r1.data.congesByMatricule.map((c: any) => ({
          ...c,
          type: "conge",
          type_label_ar: mapTypeLabelAr(c.type_label)
        }));

        const newMvt: MvtConge[] = r2.data.mvtconByMatricule.map((m: any) => ({
          ...m,
          type: "mvtconge"
        }));

        setConges(newConges.filter(c => new Date(c.datedebut) >= threeYearsAgo));
        setMvtConges(newMvt.filter(m => new Date(m.mvc_datdeb) >= threeYearsAgo));
      } catch (e) {
        console.error("fetch error", e);
      }
    };
    fetchData();
  }, [session]);

  const combined = [...conges, ...mvtConges].filter((c) => {
    const d1 = c.type === "conge" ? c.datedebut : c.mvc_datdeb;
    const d2 = c.type === "conge" ? c.datefin : c.mvc_datfin;
    return d1.includes(searchTerm) || d2.includes(searchTerm);
  }).sort((a, b) => {
    const dA = new Date(a.type === "conge" ? a.datedebut : a.mvc_datdeb).getTime();
    const dB = new Date(b.type === "conge" ? b.datedebut : b.mvc_datdeb).getTime();
    return sortOrder === "desc" ? dB - dA : dA - dB;
  });

  const items = combined.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const totalPages = Math.ceil(combined.length / itemsPerPage);

  const calculateDuration = (start: string, end: string) => {
    const s = new Date(start);
    const e = new Date(end);
    return Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  };

  return (
    <Layout title="Mes Congés">
      <div className="p-6 pt-6">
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
              {items.map((conge, i) => (
                <tr key={i} className="text-center border text-black bg-white hover:bg-gray-50">
                  <td className="px-4 py-2 border">{formatDateFr(conge.type === "conge" ? conge.datedebut : conge.mvc_datdeb)}</td>
                  <td className="px-4 py-2 border">{formatDateFr(conge.type === "conge" ? conge.datefin : conge.mvc_datfin)}</td>
                  <td className="px-4 py-2 border">{conge.type === "conge" ? conge.duree : calculateDuration(conge.mvc_datdeb, conge.mvc_datfin)}</td>
                  <td className="px-4 py-2 border">{conge.type_label}</td>
                  <td className="px-4 py-2 border">{conge.type_label_ar}</td>
                  <td className="px-4 py-2 border">{conge.type === "conge" ? renderStatusIcon(conge.etatchef) : "✅"}</td>
                  <td className="px-4 py-2 border">{conge.type === "conge" ? renderStatusIcon(conge.etatrh) : "✅"}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-center mt-6 space-x-1">
            {Array.from({ length: totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-3 py-1 rounded ${currentPage === i + 1 ? "bg-blue-500 text-white" : "bg-gray-200 text-black hover:bg-gray-300"}`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="fixed bottom-8 right-8 z-50">
        <button
          onClick={() => router.push("/demande_conge")}
          className="bg-[#004571] hover:bg-[#005f8f] text-white font-bold py-3 px-6 rounded-full shadow-lg transition transform hover:scale-105"
        >
          Demander un Congé
        </button>
      </div>
    </Layout>
  );
}