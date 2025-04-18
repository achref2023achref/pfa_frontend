"use client";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
//import Chatbot from "../chatbot/Chatbot";

type Child = {
  ENF_PRN: string;
  ENF_PRNAR: string;
  ENF_DATNAIS: string;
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
  CIN: string;
  ADHERENT: string;
  ADRESSE: string;
  DATE_NAISSANCE: string;
  DATE_RECRUTEMENT: string;
  DATE_TITULARISATION: string;
  DATE_FONCTION: string;
  POSITION: string;
  DATE_POSITION: string;
  DATE_SOUS_POSITION: string;
  SOUS_POSITION: string;
  BANQUE: string;
  RIB: string;
  CATEGORIE: string;
  ECHELLE: string;
  ECHELON: string;
  DATE_ECHELON: string;
  DATE_CATEGORIE: string;
  CLASSE: string;
  DATE_CLASSE: string;
  SEXE: string;
  NOMBRE_ENFANTS: number;
  IDENTIFIANT_UNIQUE: string;
  EMPLOI: string;
  FONCTION: string;
  AFFECTATION: string;
  REGIME: string;
  CONJOINT: Conjoint;
  ENFANTS_LISTE: Child[];
};

export default function DashboardPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const hasModule = (moduleId: number): boolean => {
    return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
  };
  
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
            query: `query {
              ficheIdentite(idt_matag: "${session.user.matricule}") {
                IDT_MATAG NOM NOMAR PRENOM PRENOMAR CIN ADHERENT ADRESSE DATE_NAISSANCE
                DATE_RECRUTEMENT DATE_TITULARISATION DATE_FONCTION
                POSITION DATE_POSITION DATE_SOUS_POSITION SOUS_POSITION
                BANQUE RIB CATEGORIE DATE_CATEGORIE ECHELLE ECHELON DATE_ECHELON
                CLASSE DATE_CLASSE SEXE NOMBRE_ENFANTS IDENTIFIANT_UNIQUE EMPLOI
                FONCTION AFFECTATION REGIME
                CONJOINT { CON_NOM CON_PRN CON_NOMAR CON_PRNAR CON_DATNAIS }
                ENFANTS_LISTE { ENF_PRN ENF_PRNAR ENF_DATNAIS }
              }
            }`,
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
            query: `query { SoldeConge(idt_matag: "${session.user.matricule}") { solde } }`,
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
  const formatDateFr = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split(" ")[0].split("-");
    return `${day}/${month}/${year}`;
  };
  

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

      <main className="flex-1 p-6 pt-24">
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

        <div className="space-y-6 mt-6">
          {identity && (
            <>
              {/* Bloc Infos Générales */}
              <div className="bg-white p-6 rounded-2xl shadow-md">
                <h3 className="text-lg font-bold mb-4 text-[#004571]">Informations Générales</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
                  <div><strong>Nom :</strong> {identity.NOM} ({identity.NOMAR})</div>
                  <div><strong>Prénom :</strong> {identity.PRENOM} ({identity.PRENOMAR})</div>
                  <div><strong>Sexe :</strong> {identity.SEXE}</div>
                  <div><strong>Date de Naissance :</strong> {formatDateFr(identity.DATE_NAISSANCE)}</div>
                  <div><strong>CIN :</strong> {identity.CIN}</div>
                  <div><strong>Code Social :</strong> {identity.ADHERENT}</div>
                  <div><strong>Adresse :</strong> {identity.ADRESSE}</div>
                  <div><strong>Matricule :</strong> {identity.IDT_MATAG}</div>
                  <div><strong>Banque :</strong> {identity.BANQUE}</div>
                  <div><strong>RIB :</strong> {identity.RIB}</div>
                  <div><strong>Département :</strong> {identity.AFFECTATION}</div>
                </div>
              </div>

              {/* Bloc Carrière */}
              <div className="bg-white p-6 rounded-2xl shadow-md">
                <h3 className="text-lg font-bold mb-4 text-[#004571]">Carrière & Statut</h3>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
                  <div><strong>Emploi :</strong> {identity.EMPLOI}</div>
                  <div><strong>Fonction :</strong> {identity.FONCTION}</div>
                  <div><strong>Catégorie :</strong> {identity.CATEGORIE} ({formatDateFr(identity.DATE_CATEGORIE)})</div>
                  <div><strong>Échelle :</strong> {identity.ECHELLE}</div>
                  <div><strong>Échelon :</strong> {identity.ECHELON} ({formatDateFr(identity.DATE_ECHELON)})</div>
                  <div><strong>Classe :</strong> {identity.CLASSE} ({formatDateFr(identity.DATE_CLASSE)})</div>
                  <div><strong>Position :</strong> {identity.POSITION} ({formatDateFr(identity.DATE_POSITION)})</div>
                  <div><strong>Sous-Position :</strong> {identity.SOUS_POSITION} {identity.DATE_SOUS_POSITION && `(${formatDateFr(identity.DATE_SOUS_POSITION)})`}</div>
                  <div><strong>Date Recrutement :</strong> {formatDateFr(identity.DATE_RECRUTEMENT)}</div>
                  <div><strong>Date Titularisation :</strong> {formatDateFr(identity.DATE_TITULARISATION)}</div>
                  <div><strong>Date Fonction :</strong> {formatDateFr(identity.DATE_FONCTION)}</div>
                  <div><strong>Régime :</strong> {identity.REGIME}</div>
                  <div><strong>Identifiant Unique :</strong> {identity.IDENTIFIANT_UNIQUE}</div>
                </div>
              </div>

              {/* Bloc Conjoint */}
              {identity.CONJOINT && (
                <div className="bg-white p-6 rounded-2xl shadow-md">
                  <h3 className="text-lg font-bold mb-4 text-[#004571]">Conjoint</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm text-gray-700">
                    <div><strong>Nom :</strong> {identity.CONJOINT.CON_NOM} ({identity.CONJOINT.CON_NOMAR})</div>
                    <div><strong>Prénom :</strong> {identity.CONJOINT.CON_PRN} ({identity.CONJOINT.CON_PRNAR})</div>
                    <div><strong>Date de Naissance :</strong> {formatDateFr(identity.CONJOINT.CON_DATNAIS)}</div>
                  </div>
                </div>
              )}

              {/* Bloc Enfants */}
              {identity.ENFANTS_LISTE?.length > 0 && (
                <div className="bg-white p-6 rounded-2xl shadow-md">
                  <h3 className="text-lg font-bold mb-4 text-[#004571]">Enfants</h3>
                  <ul className="text-sm text-gray-700 space-y-1">
                    {identity.ENFANTS_LISTE.map((child, idx) => (
                      <li key={idx}>
                         {child.ENF_PRN} ({child.ENF_PRNAR}) — Né le {formatDateFr(child.ENF_DATNAIS)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Bloc Solde Congés */}
              <div className="bg-white p-6 rounded-2xl shadow-md text-center">
                <h3 className="text-lg font-bold text-green-700 mb-2">Solde de Congés</h3>
                <p className="text-4xl font-bold text-green-700">
                  {userSolde !== null ? `${userSolde} jours` : "Chargement..."}
                </p>
              </div>
            </>
          )}
        </div>
      </main>

{/* 
<div className="fixed bottom-4 right-4">
  <Chatbot />
</div>
*/}
    </div>
  );
}
