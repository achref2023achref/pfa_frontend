"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react"; // 👈 Import signOut
import { useRouter } from "next/navigation"; 
import Chatbot from "../chatbot/Chatbot";
import { useEffect } from "react"; // 👈 Import useEffect if you didn't already


export default function DashboardPage() {
  const { data: session } = useSession(); 
  const router = useRouter();
  useEffect(() => {
    console.log("SESSION =>", session);  // 👈 Put it inside useEffect
  }, [session]); 

  const handleNavigation = (item: string) => {
    if (item === 'Liste des Congés') {
      router.push('/mesconges');
    } else if (item === 'Dashboard') {
      router.push('/dashboard');
    } 
    else if (item === 'Fiche de paie') {
      router.push('/fiche_de_paie');
    }
  };

  const handleDisconnect = () => {
    localStorage.clear(); // 👈 Clear everything in localStorage
    signOut({ callbackUrl: "/" }); // 👈 Sign out and redirect to home or login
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
  {['Dashboard', 'Liste des Congés', 'Fiche de paie'].map((item) => (
    <li key={item} className="mb-2">
      <button
        onClick={() => handleNavigation(item)}
        className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
      >
        {item}
      </button>
    </li>
  ))}

  {/* Conditionally Render Based on Role */}
  {session?.user?.role === 'rh' && (
    <li className="mb-2">
      <button
        onClick={() => router.push('/listecongerh')} // If RH ➔ /listecongerh
        className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
      >
        Demandes des Congés
      </button>
    </li>
  )}

  {session?.user?.role === 'chef' && (
    <li className="mb-2">
      <button
        onClick={() => router.push('/listecongechef')} // If CHEF ➔ /listecongechef
        className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
      >
        Demandes des Congés
      </button>
    </li>
  )}
</ul>

      </nav>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header Bar */}
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">Dashboard</h1>
          <div className="flex items-center gap-4">
            {/* User Name (Nom + Prénom) */}
            <span className="text-black font-semibold">
              {session?.user?.nom} {session?.user?.prenom}
            </span>

           {/* Disconnect Image */}
<Image
  src="/images/logout.png"  // 👈 your logout icon
  alt="Disconnect"
  width={30}
  height={30}
  className="cursor-pointer ho  ver:scale-110 transition"
  onClick={handleDisconnect}
/>


            {/* User Image */}
            <Image
              src="/images/default_user.png"
              alt="Profile Picture"
              width={40}
              height={40}
              className="rounded-full"
            />
          </div>
        </header>

        {/* Page Content */}
          {/* 👇 Dump the session directly here */}
  <div className="bg-white p-4 rounded-lg shadow-lg mb-4">
    <h2 className="text-xl font-bold mb-2 text-black">Session Debug</h2>
    <pre className="text-sm text-black bg-gray-100 p-2 rounded overflow-x-auto">
      {JSON.stringify(session, null, 2)}
    </pre>
  </div>
        <div className="p-6 pt-16">
          <div className="mb-6"></div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-black">Welcome to your Dashboard</h2>
            <p className="text-black">This is your dashboard where you can manage your account and settings.</p>
          </div>
        </div>
      </div>

      {/* Chatbot */}
      <div className="fixed bottom-4 right-4">
        <Chatbot />
      </div>
    </div>
  );
}
