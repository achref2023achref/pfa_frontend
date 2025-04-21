"use client";

import Layout from "@/components/Layout";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

type Identity = {
  IDT_MATAG: string;
  NOM: string;
  PRENOM: string;
  FONCTION: string;
  AFFECTATION: string;
};

export default function DemandemissionPage() {
  const { data: session } = useSession();
  const [identity, setIdentity] = useState<Identity | null>(null);

  const wilayas: string[] = [
    "تونس", "أريانة", "بن عروس", "منوبة", "نابل", "زغوان", "بنزرت", "باجة",
    "جندوبة", "الكاف", "سليانة", "القيروان", "القصرين", "سيدي بوزيد", "سوسة",
    "المنستير", "المهدية", "صفاقس", "قفصة", "توزر", "قبلي", "قابس", "مدنين", "تطاوين"
  ];

  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string[]>([]);
  const [residence, setResidence] = useState<string[]>([]);
  const [missionSubject, setMissionSubject] = useState<string>("");

  // 🔁 Load ficheIdentite based on session user
  useEffect(() => {
    const fetchIdentity = async () => {
      if (!session?.user?.matricule) return;
      try {
        const res = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `
              query {
                ficheIdentite(idt_matag: "${session.user.matricule}") {
                  IDT_MATAG
                  NOM
                  PRENOM
                  FONCTION
                  AFFECTATION
                }
              }
            `,
          }),
        });
        const result = await res.json();
        setIdentity(result.data?.ficheIdentite ?? null);
      } catch (err) {
        console.error("❌ Erreur de récupération de ficheIdentite:", err);
      }
    };

    fetchIdentity();
  }, [session]);

  const handleWilayasChange = (wilaya: string) => {
    setResidence((prev) =>
      prev.includes(wilaya)
        ? prev.filter((item) => item !== wilaya)
        : [...prev, wilaya]
    );
  };
  

  const handleSubmit = async () => {
    if (!identity) return;
  
    const variables = {
      datedebut: startDate + " 00:00:00",
      datefin: endDate + " 00:00:00",
      fromlocation: from,
      tolocation: to.join(", "),
      sujet: missionSubject,
      nom: `${identity.NOM} ${identity.PRENOM}`,
      residence: residence.join(", "), // ✅ residence value
      matricule: identity.IDT_MATAG,
      fonction: identity.FONCTION,
      department: identity.AFFECTATION,
    };
  
    const query = `
      mutation CreateMission(
        $datedebut: DateTime!
        $datefin: DateTime!
        $fromlocation: String!
        $tolocation: String!
        $sujet: String!
        $residence: String!
        $nom: String
        $matricule: String
        $fonction: String
        $department: String
      ) {
        createMission(
          datedebut: $datedebut
          datefin: $datefin
          fromlocation: $fromlocation
          tolocation: $tolocation
          sujet: $sujet
          residence: $residence
          nom: $nom
          matricule: $matricule
          fonction: $fonction
          department: $department
        ) {
          id
          sujet
          datedebut
          tolocation
        }
      }
    `;
  
    // 🔍 Log mutation + variables
    console.log("🧾 Sending GraphQL mutation:");
    console.log(query);
    console.log("📦 With variables:");
    console.log(JSON.stringify(variables, null, 2));
  
    try {
      const response = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query,
          variables,
        }),
      });
  
      const result = await response.json();
      console.log("✅ GraphQL response:", result);
  
      if (result.data?.createMission?.id) {
        alert("✅ تم إرسال المأمورية بنجاح");
        setStartDate("");
        setEndDate("");
        setFrom("");
        setTo([]);
        setMissionSubject("");
      } else {
        alert("❌ حدث خطأ أثناء إرسال المأمورية");
      }
    } catch (error) {
      console.error("❌ Error submitting mission:", error);
      alert("❌ حدث خطأ أثناء إرسال المأمورية");
    }
  };
  

  return (
    <Layout title="📝 مطلب إذن بالمأمورية">
      <div className="p-6 pt-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-6 text-right font-[cairo] leading-loose">
          <h2 className="text-xl font-bold mb-4">📝 مطلب إذن بالمأمورية</h2>

          <div className="grid gap-4 mb-6">
            <div>
              <label className="block mb-1">تاريخ الانطلاق</label>
              <input
                type="date"
                className="w-full border p-2 rounded"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-1">تاريخ الرجوع</label>
              <input
                type="date"
                className="w-full border p-2 rounded"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-1">الإقامة (يمكن اختيار أكثر من ولاية)</label>
              <div className="flex flex-wrap gap-4">
              {wilayas.map((wilaya) => (
  <div key={wilaya} className="flex items-center">
    <input
      type="checkbox"
      id={wilaya}
      value={wilaya}
      checked={residence.includes(wilaya)} // ✅ CHECKED from residence
      onChange={() => handleWilayasChange(wilaya)} // ✅ UPDATE residence
      className="ml-2"
    />
    <label htmlFor={wilaya}>{wilaya}</label>
  </div>
))}

              </div>
            </div>

            <div>
              <label className="block mb-1">من</label>
              <input
                type="text"
                className="w-full h-12 text-lg border p-2 rounded"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                placeholder="مثال: تونس"
              />
            </div>

            <div>
              <label className="block mb-1">إلى</label>
              <input
                type="text"
                className="w-full border p-2 rounded"
                value={to.join(", ")}
                onChange={(e) =>
                  setTo(e.target.value.split(",").map((item) => item.trim()))
                }
                placeholder="مثال: الكاف, تونس"
              />
            </div>

            <div>
              <label className="block mb-1">موضوع المأمورية</label>
              <textarea
                className="w-full border p-2 rounded"
                rows={3}
                value={missionSubject}
                onChange={(e) => setMissionSubject(e.target.value)}
                placeholder="مثال: متابعة ملفات الموارد البشرية..."
              />
            </div>
          </div>

          <div className="bg-gray-50 border rounded-xl p-4">
            <p className="mb-2 font-semibold">الموضوع: مطلب إذن بالمأمورية</p>
            <p className="mb-2">
              ألتمس من سيادتكم الموافقة على منحي إذنًا بمأمورية خلال الفترة الممتدة من:
              {startDate || "....."} إلى {endDate || "....."}
            </p>
            <ul className="mb-4 space-y-1">
              <li>🔹 مرخّص له أن يتنقل من: {from || "....."}</li>
              <li>🔹 إلى: {to.length > 0 ? to.join("، ") : "....."}</li>
              <li>🔹 موضوع المأمورية: {missionSubject || "....."}</li>
            </ul>
            <p>وتفضلوا بقبول فائق عبارات الاحترام والتقدير.</p>
          </div>

          <div className="text-left mt-6">
            <button
              onClick={handleSubmit}
              disabled={!identity}
              className={`bg-green-600 text-white font-bold py-2 px-6 rounded-lg transition duration-300 ${
                !identity ? "opacity-50 cursor-not-allowed" : "hover:bg-green-700"
              }`}
            >
              📤 إرسال
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
