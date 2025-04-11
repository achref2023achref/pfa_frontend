"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chatbot from "../chatbot/Chatbot";

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [userSolde, setUserSolde] = useState<number | null>(null);

  const handleNavigation = (item: string) => {
    if (item === "Liste des Congés") {
      router.push("/mesconges");
    } else if (item === "Dashboard") {
      router.push("/dashboard");
    } else if (item === "Fiche de paie") {
      router.push("/fiche_de_paie");
    }
  };

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  useEffect(() => {
    const fetchSolde = async () => {
      if (session?.user?.matricule) {
        try {
          const response = await fetch("http://172.20.200.10/graphql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: `
                query {
                  SoldeConge(idt_matag: "${session.user.matricule}") {
                    solde
                  }
                }
              `,
            }),
          });
          const result = await response.json();
          setUserSolde(result.data?.SoldeConge?.solde ?? 0);
        } catch (error) {
          console.error("Failed to fetch solde:", error);
          setUserSolde(null);
        }
      }
    };

    fetchSolde();
  }, [session]);

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="OCT logo" width={180} height={38} priority />
        </div>
        <ul className="p-4">
          {["Dashboard", "Liste des Congés", "Fiche de paie"].map((item) => (
            <li key={item} className="mb-2">
              <button
                onClick={() => handleNavigation(item)}
                className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition hover:bg-[#004571] hover:text-white"
              >
                {item}
              </button>
            </li>
          ))}

          {/* Role-based Navigation */}
          {session?.user?.role === "rh" && (
            <li className="mb-2">
              <button
                onClick={() => router.push("/listecongerh")}
                className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition hover:bg-[#004571] hover:text-white"
              >
                Demandes des Congés
              </button>
            </li>
          )}

          {session?.user?.role === "chef" && (
            <li className="mb-2">
              <button
                onClick={() => router.push("/listecongechef")}
                className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition hover:bg-[#004571] hover:text-white"
              >
                Demandes des Congés
              </button>
            </li>
          )}
        </ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10 shadow-md">
          <h1 className="text-2xl font-bold text-black">Dashboard</h1>
          <div className="flex items-center gap-4">
            <span className="text-black font-semibold">
              {session?.user?.prenom} {session?.user?.nom}
            </span>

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
              className="rounded-full"
            />
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 pt-20">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800 text-center">
              Welcome to your Dashboard 🌟
            </h2>

            {/* User Info Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card */}
              <div className="bg-blue-50 p-6 rounded-2xl shadow-md">
                <h3 className="text-xl font-semibold mb-4 text-[#004571]">Your Information</h3>
                <ul className="space-y-2 text-gray-700">
                  <li><strong>Prénom:</strong> {session?.user?.prenom}</li>
                  <li><strong>Nom:</strong> {session?.user?.nom}</li>
                  <li><strong>Email:</strong> {session?.user?.email}</li>
                  <li><strong>Matricule:</strong> {session?.user?.matricule}</li>
                  <li><strong>Département:</strong> {session?.user?.department}</li>
                </ul>
              </div>

              {/* Solde Card */}
              <div className="bg-green-50 p-6 rounded-2xl shadow-md">
                <h3 className="text-xl font-semibold mb-4 text-green-700">Your Leave Balance</h3>
                <div className="text-center text-4xl font-bold text-green-700">
                  {userSolde !== null ? `${userSolde} jours` : "Loading..."}
                </div>
                <p className="text-center mt-2 text-gray-600">Total available leave balance</p>
              </div>
            </div>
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
