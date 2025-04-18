"use client";  // Add this line at the top of your file

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

export default function DemandecongePage() {
  const { data: session } = useSession();
  const [, setUserName] = useState('');
  const [, setUserPrenom] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [duration, setDuration] = useState(0);
  const [leaveType, setLeaveType] = useState('full day');
  const [halfDayChoice, setHalfDayChoice] = useState('day');
  const [errorMessage, setErrorMessage] = useState('');
  const [userSolde, setUserSolde] = useState<number | null>(null);
  const [errorDetails, setErrorDetails] = useState<string | null>(null);  // For detailed error display
  const router = useRouter();
  const [typeCongeId, setTypeCongeId] = useState<number>(30); // Valeur par défaut
  const [certificatFile, setCertificatFile] = useState<File | null>(null);


const typeConges = [
  { id: 1, fr: "conge except", ar: "عطلة إستثنائية" },
  { id: 3, fr: "AT", ar: "حادث شغل" },
  { id: 4, fr: "PRENATALE", ar: "عطلة ولادة" },
  { id: 5, fr: "CM", ar: "عطلة مرضية" },
  { id: 6, fr: "CPN", ar: "عطلة مراقبة" },
  { id: 7, fr: "ALLAITEMENT", ar: "عطلة رضاعة" },
  { id: 8, fr: "MARIAGE", ar: "عطلة زواج" },
  { id: 9, fr: "DECES FAMILLE", ar: "وفاة قريب" },
  { id: 10, fr: "PELERINAGE", ar: "حج" },
  { id: 11, fr: "U.G.T.T.", ar: "رخصة نقابية" },
  { id: 12, fr: "SPORT", ar: "رخصة رياضية" },
  { id: 13, fr: "CAS DE FORCE MAJEURE", ar: "حالة طارئة" },
  { id: 14, fr: "NAISSANCE", ar: "عطلة مولود جديد" },
  { id: 15, fr: "permission culturel", ar: "رخصة ثقافية" },
  { id: 18, fr: "CMLD", ar: "مرض مزمن طويل الأمد" },
  { id: 20, fr: "MI-TEMPS 2/3 SALAIRE", ar: "نظام نصف الوقت مع الإنتفاع بنصف الأجر" },
  { id: 30, fr: "Congé Annuel", ar: "عطلة سنوية" },
  { id: 51, fr: "DS", ar: "عطلة مرخصة مع الإنتفاع بنصف الأجر" },
  { id: 52, fr: "CMLD demi solde", ar: "مرض مزمن طويل الأمد بنصف الأجر" },
  { id: 62, fr: "CMO", ar: "عطلة مرض عادي" },
  { id: 70, fr: "Absence irreg", ar: "غياب غير شرعي" },
  { id: 72, fr: "Congé demi solde", ar: "عطلة بنصف الأجر" },
  { id: 73, fr: "Congé sans solde", ar: "عطلة بدون أجر" },
  { id: 74, fr: "CMLD sans solde", ar: "مرض طويل الأمد بدون أجر" },
  { id: 78, fr: "LD SS", ar: "LD SS" },
  { id: 79, fr: "Mise a Pied", ar: "Mise a Pied" },
  { id: 80, fr: "Congé de maladie refusé", ar: "عطلة مرض مرفوضة" },
  { id: 90, fr: "HSP", ar: "إستشفاء بالمستشفى" },
  { id: 95, fr: "PRORATA", ar: "PRORATA" },
  { id: 96, fr: "Régul, absence", ar: "تسوية غياب" },
];

const hasModule = (moduleId: number): boolean => {
  return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
};

  const handleNavigation = (item: string) => {
    if (item === 'Liste des Congés') {
      router.push('/mesconges');
    } else if (item === 'Dashboard') {
      router.push('/dashboard');
    } else if (item === 'Fiche de paie') {
      router.push('/fiche_de_paie');
    } else if (item === "Congé Maladie") {
      router.push("/conge_maladie");
    }
    
  };

  const solde = userSolde ?? 0;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day} 00:00:00`;
  };

  useEffect(() => {
    if (session) {
      setUserName(session.user?.nom || 'No Name Available');
      setUserPrenom(session.user?.prenom || 'No Prenom Available');

      if (session.user?.matricule) {
        const fetchSolde = async () => {
          try {
            const response = await fetch('http://172.20.200.10/graphql', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                query: `
                  query {
                    SoldeConge(idt_matag: "${session.user.matricule}") {
                      solde
                    }
                  }
                `
              }),
            });
            const result = await response.json();
            setUserSolde(result.data?.SoldeConge?.solde ?? 0);
          } catch (error) {
            console.error('Failed to fetch solde:', error);
            setUserSolde(null);
          }
        };
        fetchSolde();
      }
    }
  }, [session]);

  const calculateDuration = useCallback(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        let difference = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24) + 1;
        difference = difference >= 0 ? difference : 0;
        if (leaveType === 'half day') {
          difference = difference / 2;
        }
        setDuration(difference);
      } else {
        setDuration(0);
      }
    } else {
      setDuration(0);
    }
  }, [startDate, endDate, leaveType]);

  useEffect(() => {
    calculateDuration();
  }, [startDate, endDate, leaveType, calculateDuration]);

  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start > end) {
        setErrorMessage('Start date cannot be after end date.');
      } else if (duration > solde) {
        setErrorMessage('Duration exceeds your available solde.');
      } else {
        setErrorMessage('');
      }
    } else {
      setErrorMessage('');
    }
  }, [startDate, endDate, duration, solde]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
  
    if (!session) {
      console.error('No session found');
      return;
    }
  
    const formData = new FormData();
  
    const operations = JSON.stringify({
      query: `
        mutation ($certificat: Upload) {
          createConge(
            nom: "${session.user.nom}",
            prenom: "${session.user.prenom}",
            matricule: "${session.user.matricule}",
            datedebut: "${formatDate(startDate)}",
            datefin: "${formatDate(endDate)}",
            datedebutchef: "${formatDate(startDate)}",
            datefinchef: "${formatDate(endDate)}",
            duree: ${duration.toFixed(1)},
            etatchef: 0,
            etatrh: 0,
            typeconge: ${typeCongeId},
            typecongear: ${typeCongeId},
            certificat: $certificat
          ) {
            id
            nom
            prenom
            matricule
            certificat
          }
        }
      `,
      variables: {
        certificat: null
      }
    });
  
    const map = JSON.stringify({
      "0": ["variables.certificat"]
    });
  
    formData.append("operations", operations);
    formData.append("map", map);
  
    if (certificatFile) {
      formData.append("0", certificatFile); // "0" matches the key in map
    }
  
    try {
      const response = await fetch('http://172.20.200.10/graphql', {
        method: 'POST',
        body: formData,
      });
  
      const result = await response.json();
  
      if (result.errors) {
        setErrorDetails(`Error: ${JSON.stringify(result.errors)}`);
        console.error('Error creating conge:', result.errors);
      } else {
        setErrorDetails(null);
        alert('Demande de congé envoyée avec succès !');
        router.push('/mesconges');
      }
    } catch (error) {
      if (error instanceof Error) {
        setErrorDetails(`Erreur : ${error.message}`);
        console.error('Erreur soumission congé :', error);
      } else {
        setErrorDetails(`Erreur inconnue : ${String(error)}`);
        console.error('Erreur inconnue :', error);
      }
    }
  };
  

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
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

      <div className="flex-1">
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">Demande Congé</h1>
          <div className="bg-green-100 text-green-800 font-bold px-4 py-2 rounded-lg shadow">
      Solde: {userSolde !== null ? userSolde : '...'} jrs
    </div>
          <div className="flex items-center">
          
            <span className="text-black font-semibold">{session?.user?.nom} {session?.user?.prenom}</span>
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
              className="rounded-full mr-2"
            />
          </div>
        </header>

        <div className="p-6 pt-16 text-black">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <form onSubmit={handleSubmit}>
              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Start Date:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="p-2 border rounded transition bg-white hover:bg-blue-100"
                  required
                />
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="p-2 border rounded transition bg-white hover:bg-blue-100 mt-2"
                  required
                />
              </div>

              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Duration (Days):</label>
                <input
                  type="text"
                  value={duration}
                  readOnly
                  className="p-2 border rounded bg-gray-200"
                />
              </div>


              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Leave Type:</label>
                <select
                  value={leaveType}
                  onChange={(e) => setLeaveType(e.target.value)}
                  className="p-2 border rounded bg-white hover:bg-blue-100"
                >
                  <option value="full day">Full Day</option>
                  <option value="half day">Half Day</option>
                </select>
              </div>

              {leaveType === 'half day' && (
                <div className="mb-4 flex flex-col">
                  <label className="block mb-2">Choose Half Day Type:</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="day"
                        checked={halfDayChoice === 'day'}
                        onChange={(e) => setHalfDayChoice(e.target.value)}
                      />
                      Day
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        value="night"
                        checked={halfDayChoice === 'night'}
                        onChange={(e) => setHalfDayChoice(e.target.value)}
                      />
                      Night
                    </label>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="mb-4 text-red-500 font-semibold">{errorMessage}</div>
              )}
        <div className="mb-4 flex flex-col">
  <label className="block mb-2">Type de congé:</label>
  <select
    value={typeCongeId}
    onChange={(e) => setTypeCongeId(Number(e.target.value))}
    className="p-2 border rounded bg-white hover:bg-blue-100"
  >
    {typeConges.map((type) => (
      <option key={type.id} value={type.id}>
        {type.fr} - {type.ar}
      </option>
    ))}
  </select>
</div>
<div className="mb-4 flex flex-col">
  <label className="block mb-2">Certificat médical (si nécessaire) :</label>
  <input
    type="file"
    accept=".pdf,.jpg,.jpeg,.png"
    onChange={(e) => {
      if (e.target.files && e.target.files[0]) {
        setCertificatFile(e.target.files[0]);
      }
    }}
    className="p-2 border rounded bg-white hover:bg-blue-100"
  />
</div>


              <div className="flex justify-center">
                <button
                  type="submit"
                  disabled={!!errorMessage}
                  className={`p-2 rounded ${errorMessage ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'} text-white font-semibold`}
                >
                  Enregistrer
                </button>
              </div>
            </form>

            {errorDetails && (
              <div className="mb-4 text-red-500 font-semibold">{errorDetails}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
