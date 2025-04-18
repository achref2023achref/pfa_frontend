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
      <nav className="w-64 bg-blue-100 border-r shadow-lg min-h-screen">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="Logo OCT" width={180} height={38} priority />
        </div>
        <ul className="p-4 space-y-3">
          {hasModule(1) &&
            ["Dashboard", "Liste des Congés", "Fiche de paie"].map((item) => (
              <li key={item}>
                <button
                  onClick={() => handleNavigation(item)}
                  className="w-full text-left p-3 font-semibold text-gray-700 rounded-lg hover:bg-[#004571] hover:text-white"
                >
                  {item}
                </button>
              </li>
            ))}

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

          {session?.user?.isSuperAdmin && (
            <li>
              <button
                onClick={() => router.push("/liste_users")}
                className="w-full text-left p-3 font-semibold text-gray-700 rounded-lg hover:bg-[#004571] hover:text-white"
              >
                Liste users
              </button>
            </li>
          )}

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

          {hasModule(4) && (
            <li>{/* Future: ListeCongesDMB */}</li>
          )}
        </ul>
      </nav>

      {/* Main Content */}
      <main className="flex-1 p-6 pt-24">
        <header className="fixed top-0 left-64 right-0 bg-blue-100 p-4 z-10 flex justify-between items-center shadow-md">
          <h1 className="text-2xl font-bold text-[#004571]">{title ?? "OCT Intranet"}</h1>
          <div className="flex items-center gap-4">
            <span className="text-[#004571] font-semibold">
              {session?.user?.prenom} {session?.user?.nom}
            </span>
            <Image
              src="/images/logout.png"
              alt="Déconnexion"
              width={30}
              height={30}
              onClick={handleDisconnect}
              className="cursor-pointer hover:scale-110"
            />
            <Image
              src="/images/default_user.png"
              alt="Profil"
              width={40}
              height={40}
              className="rounded-full"
            />
          </div>
        </header>

        {children}
      </main>
    </div>
  );
}
