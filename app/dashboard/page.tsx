"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chatbot from "../chatbot/Chatbot";

type Child = {
  ENF_PRN: string;
  ENF_RANG: string;
  CON_RANG: string;
  CON_NOM: string;
  CON_PRN: string;
};

type Identity = {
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
  IDENTIFIANT_UNIQUE: string;
  EMPLOI: string;
  FONCTION: string;
  UFA: string;
  ENFANTS_LISTE: Child[];
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [userSolde, setUserSolde] = useState<number | null>(null);
  const [fullIdentity, setFullIdentity] = useState<Identity | null>(null);

  const handleNavigation = (item: string) => {
    const paths: Record<string, string> = {
      "Liste des Congés": "/mesconges",
      Dashboard: "/dashboard",
      "Fiche de paie": "/fiche_de_paie",
      "Congé Maladie": "/conge_maladie",
    };
    router.push(paths[item] || "/");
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
              query: `query { SoldeConge(idt_matag: "${session.user.matricule}") { solde } }`,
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

    const fetchIdentity = async () => {
      if (session?.user?.matricule) {
        try {
          const res = await fetch("http://172.20.200.10/graphql", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: `query {
                ficheIdentite(idt_matag: "${session.user.matricule}") {
                  IDT_MATAG NOM PRENOM SOUS_POSTE BANQUE RIB CATEGORIE ECHELLE ECHELON
                  DATE_ECHELON DATE_CATEGORIE DATE_POSTE CLASSE DATE_CLASSE SEXE
                  NOMBRE_ENFANTS IDENTIFIANT_UNIQUE EMPLOI FONCTION UFA
                  ENFANTS_LISTE { ENF_PRN ENF_RANG CON_RANG CON_NOM CON_PRN }
                }
              }`,
            }),
          });
          const result = await res.json();
          setFullIdentity(result.data?.ficheIdentite ?? null);
        } catch (error) {
          console.error("Erreur de récupération de l'identité:", error);
        }
      }
    };

    fetchSolde();
    fetchIdentity();
  }, [session]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-white">
      <nav className="w-64 bg-blue-100 border-r shadow-lg min-h-screen">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="Logo OCT" width={180} height={38} priority />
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

        <div className="p-6 pt-24">
          <div className="bg-white rounded-3xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold mb-8 text-center text-[#004571]">
              Bienvenue sur votre espace personnel 👋
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="bg-gradient-to-tr from-blue-50 to-white p-6 rounded-2xl shadow-md hover:shadow-xl transition">
                <h3 className="text-xl font-bold mb-4 text-[#004571]">Vos Informations</h3>
                {fullIdentity && (
                  <>
                    <ul className="space-y-2 text-gray-700 text-sm">
                      <li><strong>Matricule :</strong> {fullIdentity.IDT_MATAG}</li>
                      <li><strong>Nom :</strong> {fullIdentity.NOM}</li>
                      <li><strong>Prénom :</strong> {fullIdentity.PRENOM}</li>
                      <li><strong>Département :</strong> {fullIdentity.UFA}</li>
                      <li><strong>Sous-Poste :</strong> {fullIdentity.SOUS_POSTE}</li>
                      <li><strong>RIB :</strong> {fullIdentity.RIB}</li>
                      <li><strong>Banque :</strong> {fullIdentity.BANQUE}</li>
                      <li><strong>Emploi :</strong> {fullIdentity.EMPLOI}</li>
                      <li><strong>Fonction :</strong> {fullIdentity.FONCTION}</li>
                      <li><strong>Catégorie :</strong> {fullIdentity.CATEGORIE}</li>
                      <li><strong>Échelle :</strong> {fullIdentity.ECHELLE}</li>
                      <li><strong>Échelon :</strong> {fullIdentity.ECHELON} ({fullIdentity.DATE_ECHELON.split(" ")[0]})</li>
                      <li><strong>Classe :</strong> {fullIdentity.CLASSE} ({fullIdentity.DATE_CLASSE.split(" ")[0]})</li>
                      <li><strong>Sexe :</strong> {fullIdentity.SEXE}</li>
                      <li><strong>Nombre d&apos;enfants :</strong> {fullIdentity.NOMBRE_ENFANTS}</li>
                      <li><strong>Identifiant Unique :</strong> {fullIdentity.IDENTIFIANT_UNIQUE}</li>
                    </ul>

                    {fullIdentity.ENFANTS_LISTE?.length > 0 && (
                      <div className="mt-4">
                        <h4 className="font-bold text-sm text-[#004571] mb-2">Enfants :</h4>
                        <ul className="text-sm space-y-1">
                          {fullIdentity.ENFANTS_LISTE.map((child, index) => (
                            <li key={index}>
                              👶 {child.ENF_PRN} (Rang: {child.ENF_RANG}) – Parent: {child.CON_NOM} {child.CON_PRN}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </>
                )}
              </div>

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

      <div className="fixed bottom-4 right-4">
        <Chatbot />
      </div>
    </div>
  );
}
