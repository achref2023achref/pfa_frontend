"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ReactNode, useEffect } from "react";

interface LayoutProps {
  children: ReactNode;
  title?: string;
}

export default function Layout({ children, title }: LayoutProps) {
  const { data: session } = useSession();
  const router = useRouter();

  const hasModule = (moduleId: number): boolean => {
    return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
  };

  const handleNavigation = (item: string) => {
    const paths: Record<string, string> = {
      "Dashboard": "/dashboard",
      "Liste des Congés": "/mesconges",
      "Fiche de paie": "/fiche_de_paie",
      "Congé Maladie": "/conge_maladie",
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
      "/fiche_de_paie": () => hasModule(1),
      "/conge_maladie": () => hasModule(1),
      "/listecongechef": () => hasModule(2),
      "/listecongerh": () => hasModule(3),
      "/liste_users": () => session.user.isSuperAdmin === true,
    };

    const hasAccess = accessRules[path];

    if (hasAccess && !hasAccess()) {
      alert("⛔ Accès refusé.");
      localStorage.clear();
      router.push("/");
    }
  }, [session, router, hasModule]);

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-blue-50 to-white">
      {/* Sidebar */}
      <nav className="w-64 bg-white border-r shadow-lg min-h-screen fixed left-0 top-0 z-20">
        <div className="p-6 border-b border-gray-100">
          <Image src="/images/oct_logo1.png" alt="Logo OCT" width={180} height={38} priority />
        </div>
        <div className="p-4">
          <div className="mb-6 px-2">
            <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
              <Image
                src="/images/default_user.png"
                alt="Profil"
                width={40}
                height={40}
                className="rounded-full"
              />
              <div>
                <p className="font-semibold text-[#004571]">
                  {session?.user?.prenom} {session?.user?.nom}
                </p>
                <p className="text-sm text-gray-500">{session?.user?.matricule}</p>
              </div>
            </div>
          </div>

          <ul className="space-y-1">
            {hasModule(1) &&
              ["Dashboard", "Liste des Congés", "Fiche de paie"].map((item) => (
                <li key={item}>
                  <button
                    onClick={() => handleNavigation(item)}
                    className="w-full text-left p-3 font-medium text-gray-600 rounded-lg hover:bg-[#004571] hover:text-white transition-colors flex items-center gap-3"
                  >
                    <span className="w-6 h-6 flex items-center justify-center">
                      {item === "Dashboard" && "📊"}
                      {item === "Liste des Congés" && "📅"}
                      {item === "Fiche de paie" && "💰"}
                    </span>
                    {item}
                  </button>
                </li>
              ))}

            {hasModule(3) && (
              <li>
                <button
                  onClick={() => router.push("/listecongerh")}
                  className="w-full text-left p-3 font-medium text-gray-600 rounded-lg hover:bg-[#004571] hover:text-white transition-colors flex items-center gap-3"
                >
                  <span className="w-6 h-6 flex items-center justify-center">👥</span>
                  Liste Congés RH
                </button>
              </li>
            )}

            {session?.user?.isSuperAdmin && (
              <li>
                <button
                  onClick={() => router.push("/liste_users")}
                  className="w-full text-left p-3 font-medium text-gray-600 rounded-lg hover:bg-[#004571] hover:text-white transition-colors flex items-center gap-3"
                >
                  <span className="w-6 h-6 flex items-center justify-center">👤</span>
                  Liste users
                </button>
              </li>
            )}

            {hasModule(2) && (
              <li>
                <button
                  onClick={() => router.push("/listecongechef")}
                  className="w-full text-left p-3 font-medium text-gray-600 rounded-lg hover:bg-[#004571] hover:text-white transition-colors flex items-center gap-3"
                >
                  <span className="w-6 h-6 flex items-center justify-center">👨‍💼</span>
                  Liste Congés Chef
                </button>
              </li>
            )}

            {hasModule(4) && (
              <li>{/* Future: ListeCongesDMB */}</li>
            )}
          </ul>
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-100">
          <button
            onClick={handleDisconnect}
            className="w-full p-3 font-medium text-gray-600 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors flex items-center gap-3"
          >
            <span className="w-6 h-6 flex items-center justify-center">🚪</span>
            Déconnexion
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        <header className="bg-white p-4 shadow-sm sticky top-0 z-10">
          <h1 className="text-2xl font-bold text-[#004571]">{title ?? "OCT Intranet"}</h1>
        </header>
        <div className="p-6">
          {children}
        </div>
      </main>
    </div>
  );
}
