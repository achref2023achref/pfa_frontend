"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Chatbot from "../chatbot/Chatbot";

type Child = {
  ENF_PRN: string;
  ENF_PRNAR: string;
  ENF_DATNAIS: string;
  ENF_RANG: string;
  CON_RANG: string;
};

type Conjoint = {
  CON_NOM: string;
  CON_PRN: string;
  CON_NOMAR: string;
  CON_PRNAR: string;
  CON_DATNAIS: string;
};

type Identity = {
  IDT_MATAG: string;
  NOM: string;
  NOMAR: string;
  PRENOM: string;
  PRENOMAR: string;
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
  REGIME: string;
  CONJOINT: Conjoint;
  ENFANTS_LISTE: Child[];
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [userSolde, setUserSolde] = useState<number | null>(null);
  const [identity, setIdentity] = useState<Identity | null>(null);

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
    const fetchData = async () => {
      if (!session?.user?.matricule) return;

      try {
        const res = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `
              query {
                ficheIdentite(idt_matag: "${session.user.matricule}") {
                  IDT_MATAG NOM NOMAR PRENOM PRENOMAR SOUS_POSTE BANQUE RIB
                  CATEGORIE ECHELLE ECHELON DATE_ECHELON DATE_CATEGORIE DATE_POSTE
                  CLASSE DATE_CLASSE SEXE NOMBRE_ENFANTS IDENTIFIANT_UNIQUE EMPLOI
                  FONCTION UFA REGIME
                  CONJOINT {
                    CON_NOM CON_PRN CON_NOMAR CON_PRNAR CON_DATNAIS
                  }
                  ENFANTS_LISTE {
                    ENF_PRN ENF_PRNAR ENF_DATNAIS ENF_RANG CON_RANG
                  }
                }
              }
            `,
          }),
        });
        const result = await res.json();
        setIdentity(result.data?.ficheIdentite ?? null);
      } catch (err) {
        console.error("Erreur de récupération:", err);
      }
    };

    const fetchSolde = async () => {
      if (!session?.user?.matricule) return;

      try {
        const res = await fetch("http://172.20.200.10/graphql", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query {
              SoldeConge(idt_matag: "${session.user.matricule}") {
                solde
              }
            }`,
          }),
        });
        const result = await res.json();
        setUserSolde(result.data?.SoldeConge?.solde ?? null);
      } catch (err) {
        console.error("Erreur de récupération du solde:", err);
      }
    };

    fetchData();
    fetchSolde();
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
                className="w-full text-left p-3 font-semibold text-gray-700 rounded-lg hover:bg-[#004571] hover:text-white"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex-1 p-6 pt-24">
        <header className="fixed top-0 left-64 right-0 bg-blue-100 p-4 z-10 flex justify-between items-center shadow-md">
          <h1 className="text-2xl font-bold text-[#004571]">Tableau de Bord</h1>
          <div className="flex items-center gap-4">
            <span className="text-[#004571] font-semibold">
              {session?.user?.prenom} {session?.user?.nom}
            </span>
            <Image src="/images/logout.png" alt="Déconnexion" width={30} height={30} onClick={handleDisconnect} className="cursor-pointer hover:scale-110" />
            <Image src="/images/default_user.png" alt="Profil" width={40} height={40} className="rounded-full" />
          </div>
        </header>

        <div className="bg-white rounded-3xl shadow-2xl p-8">
          <h2 className="text-2xl font-bold mb-6 text-center text-[#004571]">Bienvenue 👋</h2>

          {identity && (
            <>
              {/* French Info */}
              <div className="grid md:grid-cols-2 gap-8 mb-6">
                <div>
                  <h3 className="font-bold text-[#004571] mb-2">Informations Générales</h3>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li><strong>Matricule :</strong> {identity.IDT_MATAG}</li>
                    <li><strong>Nom :</strong> {identity.NOM}</li>
                    <li><strong>Prénom :</strong> {identity.PRENOM}</li>
                    <li><strong>Sexe :</strong> {identity.SEXE}</li>
                    <li><strong>Fonction :</strong> {identity.FONCTION}</li>
                    <li><strong>Emploi :</strong> {identity.EMPLOI}</li>
                    <li><strong>Département :</strong> {identity.UFA}</li>
                    <li><strong>Sous-Poste :</strong> {identity.SOUS_POSTE}</li>
                    <li><strong>Banque :</strong> {identity.BANQUE}</li>
                    <li><strong>RIB :</strong> {identity.RIB}</li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-bold text-[#004571] mb-2">Carrière & Statut</h3>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li><strong>Catégorie :</strong> {identity.CATEGORIE}</li>
                    <li><strong>Échelle :</strong> {identity.ECHELLE}</li>
                    <li><strong>Échelon :</strong> {identity.ECHELON} ({identity.DATE_ECHELON?.split(" ")[0]})</li>
                    <li><strong>Classe :</strong> {identity.CLASSE} ({identity.DATE_CLASSE?.split(" ")[0]})</li>
                    <li><strong>Date Poste :</strong> {identity.DATE_POSTE?.split(" ")[0]}</li>
                    <li><strong>Date Catégorie :</strong> {identity.DATE_CATEGORIE?.split(" ")[0]}</li>
                    <li><strong>Identifiant Unique :</strong> {identity.IDENTIFIANT_UNIQUE}</li>
                    <li><strong>Régime :</strong> {identity.REGIME}</li>
                  </ul>
                </div>
              </div>

              {/* Arabic Info */}
              <div className="mb-6">
                <h3 className="font-bold text-[#004571] mb-2">Données en Arabe</h3>
                <p className="text-sm text-gray-700"><strong>Nom :</strong> {identity.NOMAR}</p>
                <p className="text-sm text-gray-700"><strong>Prénom :</strong> {identity.PRENOMAR}</p>
              </div>

              {/* Conjoint */}
              {identity.CONJOINT && (
                <div className="mb-6">
                  <h3 className="font-bold text-[#004571] mb-2">Conjoint</h3>
                  <ul className="text-sm text-gray-700 space-y-1">
                    <li><strong>Nom :</strong> {identity.CONJOINT.CON_NOM}</li>
                    <li><strong>Prénom :</strong> {identity.CONJOINT.CON_PRN}</li>
                    <li><strong>Nom Arabe :</strong> {identity.CONJOINT.CON_NOMAR}</li>
                    <li><strong>Prénom Arabe :</strong> {identity.CONJOINT.CON_PRNAR}</li>
                    <li><strong>Date de Naissance :</strong> {identity.CONJOINT.CON_DATNAIS?.split(" ")[0]}</li>
                  </ul>
                </div>
              )}

              {/* Enfants */}
              {identity.ENFANTS_LISTE?.length > 0 && (
                <div>
                  <h3 className="font-bold text-[#004571] mb-2">Enfants</h3>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {identity.ENFANTS_LISTE.map((child, index) => (
                      <li key={index}>
                        👶 <strong>{child.ENF_PRN}</strong> ({child.ENF_PRNAR}) - Né le {child.ENF_DATNAIS.split(" ")[0]}, Rang: {child.ENF_RANG}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}

          {/* Solde de Congés */}
          <div className="mt-10 text-center">
            <h3 className="text-xl font-bold text-green-700 mb-2">Solde de Congés</h3>
            <p className="text-4xl text-green-700 font-bold">
              {userSolde !== null ? `${userSolde} jours` : "Chargement..."}
            </p>
          </div>
        </div>
      </div>

      <div className="fixed bottom-4 right-4">
        <Chatbot />
      </div>
    </div>
  );
}
