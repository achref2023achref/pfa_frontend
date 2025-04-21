"use client";

import Layout from "@/components/Layout";
import { useState } from "react";

// Define the type for a demande
type Demande = {
  id: number;
  employe: string;
  dateDebut: string;
  dateFin: string;
  from: string;
  to: string;
  subject: string;
  status: "en attente" | "validé" | "مرفوض";
};

const demandesMock: Demande[] = [
  {
    id: 1,
    employe: "أحمد بن صالح",
    dateDebut: "2025-04-20",
    dateFin: "2025-04-22",
    from: "تونس",
    to: "الكاف",
    subject: "متابعة ملفات الموارد البشرية",
    status: "en attente",
  },
  {
    id: 2,
    employe: "سارة العياري",
    dateDebut: "2025-04-25",
    dateFin: "2025-04-26",
    from: "صفاقس",
    to: "قابس",
    subject: "زيارة ميدانية",
    status: "en attente",
  },
];

export default function ListedemanderhPage() {
  const [demandes, setDemandes] = useState<Demande[]>(demandesMock);

  const handleAction = (id: number, action: "validé" | "مرفوض") => {
    const updated = demandes.map((d) =>
      d.id === id ? { ...d, status: action } : d
    );
    setDemandes(updated);
  };

  return (
    <Layout title="📋 قائمة مطالب الإذن بالمأمورية">
      <div className="p-6 pt-6 max-w-5xl mx-auto font-[cairo] text-right">
        {demandes.map((demande) => (
          <div
            key={demande.id}
            className="bg-white rounded-xl shadow-md p-4 mb-4 border"
          >
            <h2 className="font-bold text-lg text-blue-900 mb-2">
              👤 {demande.employe}
            </h2>
            <ul className="space-y-1 text-sm text-gray-700">
              <li>📅 من {demande.dateDebut} إلى {demande.dateFin}</li>
              <li>🚗 من: {demande.from} → إلى: {demande.to}</li>
              <li>📝 الموضوع: {demande.subject}</li>
              <li>📌 الحالة:{" "}
                <span
                  className={`font-semibold ${
                    demande.status === "validé"
                      ? "text-green-600"
                      : demande.status === "مرفوض"
                      ? "text-red-600"
                      : "text-yellow-600"
                  }`}
                >
                  {demande.status}
                </span>
              </li>
            </ul>

            {demande.status === "en attente" && (
              <div className="mt-3 text-left space-x-2">
                <button
                  onClick={() => handleAction(demande.id, "validé")}
                  className="bg-green-600 text-white px-4 py-1 rounded hover:bg-green-700"
                >
                  ✅ موافقة
                </button>
                <button
                  onClick={() => handleAction(demande.id, "مرفوض")}
                  className="bg-red-600 text-white px-4 py-1 rounded hover:bg-red-700"
                >
                  ❌ رفض
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </Layout>
  );
}
