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
    else if (item === "Congé Maladie") {
      router.push("/conge_maladie");
    }
    else if (item === "informations personelles") {
      router.push("/informations_personelles");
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
          console.error("Erreur de récupération du solde:", error);
          setUserSolde(null);
        }
      }
    };

    fetchSolde();
  }, [session]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Sidebar */}
      <nav className="w-64 bg-blue-100 border-r shadow-lg min-h-screen">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="Logo OCT" width={180} height={38} priority />
        </div>
        <ul className="p-4 space-y-3">
          {["Dashboard", "Liste des Congés", "Fiche de paie", "informations_personelles"].map((item) => (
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
        {/* Header */}
        <header className="flex items-center justify-between bg-blue-100 p-4 fixed top-0 left-64 right-0 z-10 shadow-md">
          <h1 className="text-2xl font-bold text-[#004571]">Tableau de Bord</h1>
          <div className="flex items-center gap-4">
            <span className="text-[#004571] font-semibold">
              {session?.user?.prenom} {session?.user?.nom}
            </span>
            <Image
              src="/images/logout.png"
              alt="Déconnexion"
              width={30}
              height={30}
              className="cursor-pointer hover:scale-110 transition"
              onClick={handleDisconnect}
            />
            <Image
              src="/images/default_user.png"
              alt="Photo de Profil"
              width={40}
              height={40}
              className="rounded-full"
            />
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 pt-24">
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold mb-8 text-center text-[#004571]">
              Bienvenue sur votre espace personnel 👋
            </h2>

            {/* User Info Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              {/* Information Card */}
              <div className="bg-gradient-to-tr from-blue-50 to-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
                <h3 className="text-xl font-bold mb-4 text-[#004571]">Vos Informations</h3>
                <ul className="space-y-3 text-gray-700 text-md">
                  <li><strong>Prénom :</strong> {session?.user?.prenom}</li>
                  <li><strong>Nom :</strong> {session?.user?.nom}</li>
                  <li><strong>Email :</strong> {session?.user?.email}</li>
                  <li><strong>Matricule :</strong> {session?.user?.matricule}</li>
                  <li><strong>Département :</strong> {session?.user?.department}</li>
                  <li><strong>Rôle :</strong> {session?.user?.role?.toUpperCase()}</li>
                </ul>
              </div>

              {/* Solde Card */}
              <div className="bg-gradient-to-tr from-green-50 to-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
                <h3 className="text-xl font-bold mb-4 text-green-700">Votre Solde de Congés</h3>
                <div className="flex flex-col items-center justify-center">
                  <div className="text-5xl font-bold text-green-700 mb-2">
                    {userSolde !== null ? `${userSolde} jours` : "Chargement..."}
                  </div>
                  <p className="text-gray-500 text-md">Congés disponibles</p>
                </div>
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
