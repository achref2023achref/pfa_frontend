"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chatbot from "../chatbot/Chatbot";

interface Enfant {
  ENF_PRN: string;
  ENF_RANG: string;
  CON_RANG: string;
  CON_NOM: string;
  CON_PRN: string;
}

interface FicheIdentite {
  IDT_MATAG: string;
  NOM: string;
  PRENOM: string;
  SOUS_POSTE: string;
  BANQUE: string;
  RIB: string;
  CATEGORIE: string;
  ECHELLE: string;
  ECHELON: string;
  DATE_ECHELON: string;
  DATE_CATEGORIE: string;
  DATE_POSTE: string;
  CLASSE: string;
  DATE_CLASSE: string;
  SEXE: string;
  NOMBRE_ENFANTS: number;
  ENFANTS_LISTE: Enfant[];
  IDENTIFIANT_UNIQUE: string;
  EMPLOI: string;
  FONCTION: string;
}

export default function PersonalInformationsPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [identity, setIdentity] = useState<FicheIdentite | null>(null);

  const handleNavigation = (item: string) => {
    switch (item) {
      case "Liste des Congés":
        router.push("/mesconges");
        break;
      case "Dashboard":
        router.push("/dashboard");
        break;
      case "Fiche de paie":
        router.push("/fiche_de_paie");
        break;
      case "Congé Maladie":
        router.push("/conge_maladie");
        break;
      case "Informations Personnelles":
        router.push("/personal_informations");
        break;
      default:
        break;
    }
  };

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  useEffect(() => {
    const fetchIdentity = async () => {
      if (session?.user?.matricule) {
        try {
          const response = await fetch("http://172.20.200.10/graphql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: `
                query {
                  ficheIdentite(idt_matag: "${session.user.matricule}") {
                    IDT_MATAG
                    NOM
                    PRENOM
                    SOUS_POSTE
                    BANQUE
                    RIB
                    CATEGORIE
                    ECHELLE
                    ECHELON
                    DATE_ECHELON
                    DATE_CATEGORIE
                    DATE_POSTE
                    CLASSE
                    DATE_CLASSE
                    SEXE
                    NOMBRE_ENFANTS
                    ENFANTS_LISTE {
                      ENF_PRN
                      ENF_RANG
                      CON_RANG
                      CON_NOM
                      CON_PRN
                    }
                    IDENTIFIANT_UNIQUE
                    EMPLOI
                    FONCTION
                  }
                }
              `,
            }),
          });
          const result = await response.json();
          setIdentity(result.data?.ficheIdentite || null);
        } catch (error) {
          console.error("Error fetching personal information:", error);
          setIdentity(null);
        }
      }
    };

    fetchIdentity();
  }, [session]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Sidebar */}
      <nav className="w-64 bg-blue-100 border-r shadow-lg min-h-screen">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="Logo OCT" width={180} height={38} priority />
        </div>
        <ul className="p-4 space-y-3">
          {["Dashboard", "Liste des Congés", "Fiche de paie", "Informations Personnelles"].map((item) => (
            <li key={item}>
              <button
                onClick={() => handleNavigation(item)}
                className="w-full text-left p-3 text-md font-semibold text-gray-700 rounded-lg transition hover:bg-[#004571] hover:text-white"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header */}
        <header className="flex items-center justify-between bg-blue-100 p-4 fixed top-0 left-64 right-0 z-10 shadow-md">
          <h1 className="text-2xl font-bold text-[#004571]">Informations Personnelles</h1>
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
          {identity ? (
            <div className="bg-white rounded-3xl shadow-2xl p-8">
              <h2 className="text-2xl font-bold mb-8 text-center text-[#004571]">
                Vos Informations Personnelles
              </h2>

              {/* User Info Card */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                {/* Information Card */}
                <div className="bg-gradient-to-tr from-blue-50 to-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
                  <h3 className="text-xl font-bold mb-4 text-[#004571]">Vos Informations</h3>
                  <ul className="space-y-3 text-gray-700 text-md">
                    <li><strong>Prénom :</strong> {identity.PRENOM}</li>
                    <li><strong>Nom :</strong> {identity.NOM}</li>
                    <li><strong>Sous Poste :</strong> {identity.SOUS_POSTE}</li>
                    <li><strong>Emploi :</strong> {identity.EMPLOI}</li>
                    <li><strong>Fonction :</strong> {identity.FONCTION}</li>
                    <li><strong>Banque :</strong> {identity.BANQUE}</li>
                    <li><strong>RIB :</strong> {identity.RIB}</li>
                    <li><strong>Identifiant Unique :</strong> {identity.IDENTIFIANT_UNIQUE}</li>
                  </ul>
                </div>

                {/* Children Info Card */}
                <div className="bg-gradient-to-tr from-green-50 to-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
                  <h3 className="text-xl font-bold mb-4 text-green-700">Enfants</h3>
                  <ul className="space-y-3 text-gray-700 text-md">
                    {identity.ENFANTS_LISTE.map((enfant, index) => (
                      <li key={index}>
                        <strong>Nom :</strong> {enfant.ENF_PRN} (Rang: {enfant.ENF_RANG})
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-3xl shadow-2xl p-8">
              <h2 className="text-2xl font-bold mb-8 text-center text-[#004571]">
                Chargement des Informations...
              </h2>
            </div>
          )}
        </div>
      </div>

    </div>
    );
  }
  