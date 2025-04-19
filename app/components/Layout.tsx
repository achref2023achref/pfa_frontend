"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { ReactNode, useEffect } from "react";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children, title }: LayoutProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const hasModule = (moduleId: number): boolean => {
    return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
  };

  const handleNavigation = (item: string) => {
    const paths: Record<string, string> = {
      "Dashboard": "/dashboard",
      "Liste des Congés": "/mesconges",
      "Fiche de paie": "/fiche_de_paie",
      "Congé Maladie": "/conge_maladie",
      "Liste des Arrêts/Reprises": "/mes_arrets_reprises",
      "Mes Demandes Voiture": "/mes_demandes_voiture",

    };

    router.push(paths[item] || "/");
  };

  const handleDisconnect = () => {
    localStorage.clear();
    signOut({ callbackUrl: "/" });
  };

  // 🔐 Access Control
  useEffect(() => {
    if (!session?.user) return;

    const path = window.location.pathname;

    const accessRules: Record<string, () => boolean> = {
      "/dashboard": () => hasModule(1),
      "/mesconges": () => hasModule(1),
      "/mes_arrets_reprises": () => hasModule(1),
      "/demande_arret_reprise": () => hasModule(1),
      "/fiche_de_paie": () => hasModule(1),
      "/conge_maladie": () => hasModule(1),
      "/listecongechef": () => hasModule(2),
      "/listecongerh": () => hasModule(3),
      "/liste_demandes_voiture_chef": () => hasModule(2),
      "/liste_users": () => session.user.isSuperAdmin === true,
      "/liste_demandes_voiture_dmb": () => hasModule(4),

    };

    const hasAccess = accessRules[path];

    if (hasAccess && !hasAccess()) {
      alert("⛔ Accès refusé.");
      localStorage.clear();
      router.push("/");
    }
  }, [session, router, hasModule]);

  const isActive = (path: string) => {
    return pathname === path;
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-[#f0f4f8] to-[#e6edf2]">
      {/* Sidebar */}
      <nav className="w-56 bg-[#f8fafc] border-r border-gray-200 min-h-screen fixed left-0 top-0 z-20 overflow-y-auto max-h-screen">
        <div className="p-4 border-b border-gray-200">
          <Image src="/images/oct_logo1.png" alt="Logo OCT" width={140} height={30} priority />
        </div>

        <div className="p-4">
          <ul className="space-y-1">
            {hasModule(1) &&
              ["Dashboard", "Liste des Congés", "Fiche de paie", "Liste des Arrêts/Reprises", "Mes Demandes Voiture"].map((item) => {
                const path =
                  item === "Dashboard" ? "/dashboard" :
                    item === "Liste des Congés" ? "/mesconges" :
                      item === "Fiche de paie" ? "/fiche_de_paie" :
                        item === "Liste des Arrêts/Reprises" ? "/mes_arrets_reprises" :
                          item === "Mes Demandes Voiture" ? "/mes_demandes_voiture" : "";


                return (
                  <li key={item}>
                    <button
                      onClick={() => handleNavigation(item)}
                      className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive(path)
                          ? "bg-[#004571] text-white"
                          : "text-gray-600 hover:bg-[#004571] hover:text-white"
                        }`}
                    >
                      <span className="w-5 h-5 flex items-center justify-center text-sm">
                        {item === "Dashboard" && "📊"}
                        {item === "Liste des Congés" && "📅"}
                        {item === "Fiche de paie" && "💰"}
                        {item === "Liste des Arrêts/Reprises" && "🛑"}
                        {item === "Mes Demandes Voiture" && "🚗"}

                      </span>

                      {item}
                    </button>
                  </li>
                );
              })}

            {hasModule(3) && (
              <>
                <li>
                  <button
                    onClick={() => router.push("/listecongerh")}
                    className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive("/listecongerh")
                        ? "bg-[#004571] text-white"
                        : "text-gray-600 hover:bg-[#004571] hover:text-white"
                      }`}
                  >
                    <span className="w-5 h-5 flex items-center justify-center text-sm">👥</span>
                    Liste Congés RH
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => router.push("/liste_arret_reprise_rh")}
                    className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive("/liste_arret_reprise_rh")
                        ? "bg-[#004571] text-white"
                        : "text-gray-600 hover:bg-[#004571] hover:text-white"
                      }`}
                  >
                    <span className="w-5 h-5 flex items-center justify-center text-sm">📋</span>
                    Liste Arrêts RH
                  </button>
                </li>
              </>
            )}


            {session?.user?.isSuperAdmin && (
              <li>
                <button
                  onClick={() => router.push("/liste_users")}
                  className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive("/liste_users")
                      ? "bg-[#004571] text-white"
                      : "text-gray-600 hover:bg-[#004571] hover:text-white"
                    }`}
                >
                  <span className="w-5 h-5 flex items-center justify-center text-sm">👤</span>
                  Liste users
                </button>
              </li>
            )}

            {hasModule(2) && (
              <>
                <li>
                  <button
                    onClick={() => router.push("/listecongechef")}
                    className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive("/listecongechef")
                        ? "bg-[#004571] text-white"
                        : "text-gray-600 hover:bg-[#004571] hover:text-white"
                      }`}
                  >
                    <span className="w-5 h-5 flex items-center justify-center text-sm">👨‍💼</span>
                    Liste Congés Chef
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => router.push("/liste_demandes_voiture_chef")}
                    className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive("/liste_demandes_voiture_chef")
                        ? "bg-[#004571] text-white"
                        : "text-gray-600 hover:bg-[#004571] hover:text-white"
                      }`}
                  >
                    <span className="w-5 h-5 flex items-center justify-center text-sm">🚘</span>
                    Liste Demandes Voiture (Chef)
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => router.push("/liste_arret_reprise_chef")}
                    className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive("/liste_arret_reprise_chef")
                        ? "bg-[#004571] text-white"
                        : "text-gray-600 hover:bg-[#004571] hover:text-white"
                      }`}
                  >
                    <span className="w-5 h-5 flex items-center justify-center text-sm">🧾</span>
                    Liste Arrêts Chef
                  </button>
                </li>
              </>
            )}

            {hasModule(4) && (
              <li>
                <button
                  onClick={() => router.push("/liste_demandes_voiture_dmb")}
                  className={`w-full text-left p-2.5 text-sm font-medium rounded-lg transition-colors flex items-center gap-2 ${isActive("/liste_demandes_voiture_dmb")
                      ? "bg-[#004571] text-white"
                      : "text-gray-600 hover:bg-[#004571] hover:text-white"
                    }`}
                >
                  <span className="w-5 h-5 flex items-center justify-center text-sm">🛻</span>
                  Liste Demandes Voiture (DMB)
                </button>
              </li>
            )}

          </ul>
        </div>

        
      </nav>

      {/* Main Content */}
      <main className="flex-1 ml-56">
        <header className="bg-[#f8fafc] p-4 shadow-sm sticky top-0 z-10 flex justify-between items-center">
          <h1 className="text-xl font-bold text-[#004571]">{title ?? "OCT Intranet"}</h1>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-white px-3 py-1.5 rounded-lg shadow-sm">
              <Image
                src="/images/default_user.png"
                alt="Profil"
                width={28}
                height={28}
                className="rounded-full"
              />
              <div className="text-right">
                <p className="text-sm font-medium text-[#004571]">
                  {session?.user?.prenom} {session?.user?.nom}
                </p>
                <p className="text-xs text-gray-500">{session?.user?.matricule}</p>
              </div>
              <button
                onClick={handleDisconnect}
                className="ml-2 p-2 text-gray-500 hover:text-red-600 transition-colors rounded-full hover:bg-red-50"
                title="Déconnexion"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </header>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
