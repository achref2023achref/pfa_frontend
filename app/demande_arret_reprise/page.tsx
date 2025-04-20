"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function DemandeArretReprisePage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [position, setPosition] = useState("");
  const [reason, setReason] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [typeArret, setTypeArret] = useState<number>(0);
  const [files, setFiles] = useState<FileList | null>(null);

  const employeeName = `${session?.user?.prenom ?? ""} ${session?.user?.nom ?? ""}`;
  const department = session?.user?.department ?? "";
  const departmentId = session?.user?.departmentId?.toString().padStart(6, "0") ?? "";

  useEffect(() => {
    const fetchPosition = async () => {
      if (!session?.user?.matricule) return;

      try {
        const res = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query {
              ficheIdentite(idt_matag: "${session.user.matricule}") {
                POSITION
              }
            }`,
          }),
        });

        const result = await res.json();
        setPosition(result?.data?.ficheIdentite?.POSITION ?? "");
      } catch (err) {
        console.error("Erreur de récupération de la position:", err);
      }
    };

    fetchPosition();
  }, [session]);

  const formatDateTimeForGraphQL = (isoString: string) => {
    const date = new Date(isoString);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    const hh = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
    const ss = "00";
    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
  
    const formData = new FormData();
  
    const operations = JSON.stringify({
      query: `
        mutation ($documents: [Upload!]) {
          createArretReprise(
            employee_name: "${employeeName}",
            position: "${position}",
            department: "${department}",
            departmentId: "${departmentId}",
            matricule: "${session.user.matricule}",
            reason: "${reason}",
            date_time: "${formatDateTimeForGraphQL(dateTime)}",
            type_arret: ${typeArret},
            documents: $documents
          ) {
            id
          }
        }
      `,
      variables: { documents: new Array(files?.length ?? 0).fill(null) },
    });
  
    const map: Record<string, string[]> = {};
    if (files) {
      for (let i = 0; i < files.length; i++) {
        map[i] = [`variables.documents.${i}`];
      }
    }
  
    formData.append("operations", operations);
    formData.append("map", JSON.stringify(map));
    if (files) {
      for (let i = 0; i < files.length; i++) {
        formData.append(i.toString(), files[i]);
      }
    }
  
    try {
      const res = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        body: formData,
      });
  
      const result = await res.json();
  
      if (result.errors) {
        alert("خطأ في إرسال الطلب");
      } else {
        alert("تم إرسال الطلب بنجاح");
        router.push("/mes_arrets_reprises");
      }
    } catch (error) {
      console.error("خطأ في الشبكة:", error);
    }
  };

  return (
    <Layout title="طلب توقف / استئناف">
      <div className="p-6 max-w-2xl mx-auto">
        <form onSubmit={handleSubmit} className="space-y-6 bg-white shadow-lg rounded-lg p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 text-right">الاسم الكامل</label>
              <div className="p-2 bg-gray-50 rounded-lg text-right">
                {employeeName}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 text-right">القسم</label>
              <div className="p-2 bg-gray-50 rounded-lg text-right">
                {department}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 text-right">المنصب</label>
              <div className="p-2 bg-gray-50 rounded-lg text-right">
                {position}
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 text-right">رقم التسجيل</label>
              <div className="p-2 bg-gray-50 rounded-lg text-right">
                {departmentId}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 text-right">السبب</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
              className="w-full border px-3 py-2 rounded text-right"
              placeholder="أدخل سبب التوقف أو الاستئناف"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 text-right">التاريخ والوقت</label>
              <input
                type="datetime-local"
                value={dateTime}
                onChange={(e) => setDateTime(e.target.value)}
                required
                className="w-full border px-3 py-2 rounded text-right"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 text-right">النوع</label>
              <select
                value={typeArret}
                onChange={(e) => setTypeArret(Number(e.target.value))}
                className="w-full border px-3 py-2 rounded text-right"
              >
                <option value={0}>توقف</option>
                <option value={1}>استئناف</option>
                <option value={2}>إذن بالخروج</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 text-right">المستندات</label>
            <input
              type="file"
              multiple
              onChange={(e) => {
                if (e.target.files) setFiles(e.target.files);
              }}
              className="w-full text-right"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="bg-[#004571] text-white px-6 py-2 rounded hover:bg-[#003a5e] transition-colors"
            >
              إرسال الطلب
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
}