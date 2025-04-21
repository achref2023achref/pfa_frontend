"use client";

import Layout from "@/components/Layout";
import { useState } from "react";

export default function DemandemissionPage() {

  const wilayas: string[] = [
    "تونس", "أريانة", "بن عروس", "منوبة", "نابل", "زغوان", "بنزرت", "باجة",
    "جندوبة", "الكاف", "سليانة", "القيروان", "القصرين", "سيدي بوزيد", "سوسة",
    "المنستير", "المهدية", "صفاقس", "قفصة", "توزر", "قبلي", "قابس", "مدنين", "تطاوين"
  ];

  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string[]>([]);
  const [missionSubject, setMissionSubject] = useState<string>("");

  const handleWilayasChange = (wilaya: string, target: "from" | "to") => {
    if (target === "from") {
      setFrom(wilaya);
    } else {
      setTo((prev) =>
        prev.includes(wilaya)
          ? prev.filter((item) => item !== wilaya)
          : [...prev, wilaya]
      );
    }
  };

  const handleSubmit = async () => {
    const missionData = {
      startDate,
      endDate,
      from,
      to,
      missionSubject,
    };

    try {
      const response = await fetch("http://172.20.200.10/graphql", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: `
            mutation CreateMission($startDate: String!, $endDate: String!, $from: String!, $to: [String!]!, $missionSubject: String!) {
              createMission(input: { startDate: $startDate, endDate: $endDate, from: $from, to: $to, missionSubject: $missionSubject }) {
                success
                message
              }
            }
          `,
          variables: missionData,
        }),
      });

      const result = await response.json();
      if (result.data.createMission.success) {
        alert("✅ تم إرسال المأمورية بنجاح");
      } else {
        alert("❌ حدث خطأ أثناء إرسال المأمورية");
      }
    } catch (error) {
      console.error("Error submitting mission:", error);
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
                      checked={to.includes(wilaya)}
                      onChange={() => handleWilayasChange(wilaya, "to")}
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
              className="bg-green-600 text-white font-bold py-2 px-6 rounded-lg hover:bg-green-700 transition duration-300"
            >
              📤 إرسال
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
}
