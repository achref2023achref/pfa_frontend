"use client";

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
  const router = useRouter();

  const handleNavigation = (item: string) => {
    if (item === 'Liste des Congés') {
      router.push('/mesconges'); // 👈 Navigate to /mesconges
    } else if (item === 'Dashboard') {
      router.push('/dashboard'); // (optional) navigate back to dashboard if needed
    } 
    else if (item === 'Fiche de paie') {
      router.push('/fiche_de_paie');
    }
    else if (item === "Congé Maladie") {
      router.push("/conge_maladie");
    }
    // Add more conditions if you want other links to navigate too
  };

  const solde = userSolde ?? 0;
  const [errorDetails, setErrorDetails] = useState<string | null>(null);

  // Format date for GraphQL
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
        // Calculate the difference in days
        let difference = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24) + 1;
        difference = difference >= 0 ? difference : 0;

        // If leaveType is half day, divide by 2 to get half-day duration
        if (leaveType === 'half day') {
          difference = difference / 2;
        }

        // Update the duration state
        setDuration(difference); // This can now be a decimal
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
  
    const query = `
      mutation {
        createConge(
          nom: "${session.user.nom}",
          prenom: "${session.user.prenom}",
          matricule: "${session.user.matricule}",
          datedebut: "${formatDate(startDate)}",
          datefin: "${formatDate(endDate)}",
          duree: ${duration.toFixed(1)},
          etatchef: "en attente",
          etatrh: "en attente",
          typeconge: 0,
          certificat: null  // Add file here for testing
        ) {
          id
          nom
          prenom
          matricule
          datedebut
          datefin
          duree
          etatchef
          etatrh
          typeconge
          certificat
        }
      }
    `;
  
    try {
      const response = await fetch('http://172.20.200.10/graphql', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });
  
      const result = await response.json();
  
      // Log full result here to see the errors
      console.log('GraphQL Response:', result);
  
      if (result.errors) {
        setErrorDetails(`Error: ${JSON.stringify(result.errors)}`);
        console.error('Error creating conge:', result.errors);
      } else {
        setErrorDetails(null); // Clear previous errors if no error occurs
        alert('Demande de congé created successfully!');
        router.push('/mesconges');
      }
    } catch (error: unknown) {
      // Ensure the error is of type Error
      if (error instanceof Error) {
        setErrorDetails(`Failed to submit conge: ${error.message}`);
        console.error('Failed to submit conge:', error);
      } else {
        setErrorDetails(`Unknown error: ${String(error)}`);
        console.error('Unknown error:', error);
      }
    }
  };
  
  
  
const handleDisconnect = () => {
  localStorage.clear(); // 👈 Clear everything in localStorage
  signOut({ callbackUrl: "/" }); // 👈 Sign out and redirect to home or login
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

      <div className="flex-1">
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">Demande Congé</h1>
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
            <Image src="/images/default_user.png" alt="Profile Picture" width={40} height={40} className="rounded-full mr-2" />
          </div>
        </header>

        <div className="p-6 pt-16 text-black">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <form onSubmit={handleSubmit}>
              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Start Date:</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="p-2 border rounded transition bg-white hover:bg-blue-100" required />

                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="p-2 border rounded transition bg-white hover:bg-blue-100 mt-2" required />
              </div>

              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Duration (Days):</label>
                <input type="text" value={duration} readOnly className="p-2 border rounded bg-gray-200" />
              </div>

              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Solde:</label>
                <input type="text" value={userSolde !== null ? userSolde : 'Loading...'} readOnly className="p-2 border rounded bg-gray-200" />
              </div>

              <div className="mb-4 flex flex-col">
                <label className="block mb-2">Leave Type:</label>
                <select value={leaveType} onChange={(e) => setLeaveType(e.target.value)} className="p-2 border rounded bg-white hover:bg-blue-100">
                  <option value="full day">Full Day</option>
                  <option value="half day">Half Day</option>
                </select>
              </div>

              {leaveType === 'half day' && (
                <div className="mb-4 flex flex-col">
                  <label className="block mb-2">Choose Half Day Type:</label>
                  <div className="flex gap-4">
                    <label className="flex items-center gap-2">
                      <input type="radio" value="day" checked={halfDayChoice === 'day'} onChange={(e) => setHalfDayChoice(e.target.value)} />
                      Day
                    </label>
                    <label className="flex items-center gap-2">
                      <input type="radio" value="night" checked={halfDayChoice === 'night'} onChange={(e) => setHalfDayChoice(e.target.value)} />
                      Night
                    </label>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="mb-4 text-red-500 font-semibold">{errorMessage}</div>
              )}

              <div className="flex justify-center">
                <button type="submit" disabled={!!errorMessage} className={`p-2 rounded ${errorMessage ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'} text-white font-semibold`}>
                  Submit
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
