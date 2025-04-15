"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation"; // 👈 Import useRouter

export default function DashboardPage() {
  const { data: session } = useSession(); 
  const router = useRouter(); // 👈 Initialize router

  const handleNavigation = (item: string) => {
    if (item === 'Liste des Congés') {
      router.push('/mesconges'); // 👈 Navigate to /mesconges
    } else if (item === 'Dashboard') {
      router.push('/dashboard'); // (optional) navigate back to dashboard if needed
    }
    else if (item === 'Fiche de paie') {
      router.push('/fiche_de_paie');
    }
    else if (item === 'informations personelles') {
      router.push('/informations_personelles');
    }
    
    
    // Add more conditions if you want other links to navigate too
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
        <ul className="p-4 space-y-3">
          {["Dashboard", "Liste des Congés", "Fiche de paie" , "informations personelles"].map((item) => (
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

      {/* Main Content */}
      <div className="flex-1">
        {/* Header Bar */}
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">Liste des demandes avance sur salaire</h1>
          <div className="flex items-center">
            <span className="text-black font-semibold">
              {session?.user?.nom} {session?.user?.prenom}
              <Image
  src="/images/logout.png"  // 👈 your logout icon
  alt="Disconnect"
  width={30}
  height={30}
  className="cursor-pointer ho  ver:scale-110 transition"
  onClick={handleDisconnect}
/>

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

        {/* Page Content */}
        <div className="p-6 pt-16">
          <div className="mb-6"></div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-black">Liste des demandes avance sur salaire</h2>
          </div>
        </div>
      </div>

    </div>
  );
}
