"use client";

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

declare module "jspdf" {
  interface jsPDF {
    lastAutoTable?: {
      finalY: number;
    };
  }
}

type SalaireItem = {
  ind_code: number;
  ind_dsg: string;
  mvp_mnt: number;
  sens: number;
};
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
  POSITION: string;
  BANQUE: string;
  RIB: string;
  CATEGORIE: string;
  ECHELLE: string;
  ECHELON: string;
  DATE_ECHELON: string;
  DATE_CATEGORIE: string;
  DATE_POSITION: string;
  CLASSE: string;
  DATE_CLASSE: string;
  SEXE: string;
  NOMBRE_ENFANTS: number;
  ENFANTS_LISTE: Child[];
  IDENTIFIANT_UNIQUE: string;
  EMPLOI: string;
  FONCTION: string;
  AFFECTATION: string;
};

type SalaireData = {
  gains_fixe: SalaireItem[];
  gains_variable: SalaireItem[];
  retenues_fixe: SalaireItem[];
  retenues_variable: SalaireItem[];
  salaire_de_base: SalaireItem | null;
  prc: SalaireItem | null;
  salaire_brut: number;
  net_a_payer: number;
};




const moisOptions = [
  "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
  "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre",
  "13ème Mois", "1ère Prime", "2ème Prime", "3ème Prime", "4ème Prime", "Productivité"
];

const moisToNumber = (mois: string) => moisOptions.indexOf(mois) + 1;

export default function FicheDePaiePage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [mois, setMois] = useState('Janvier');
  const [annee, setAnnee] = useState(new Date().getFullYear().toString());
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [salaire, setSalaire] = useState<SalaireData | null>(null);
  const formatDateFr = (dateStr: string) => {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split(" ")[0].split("-");
    return `${day}/${month}/${year}`;
  };
  const hasModule = (moduleId: number): boolean => {
    return session?.user?.modules?.some((m) => m.id === moduleId) ?? false;
  };
  const handleFetchData = async () => {
    if (!session?.user?.matricule) return;
    const mat = session.user.matricule;
    const monthNum = moisToNumber(mois);
    const yearNum = parseInt(annee);

    const resIdentity = await fetch("http://172.20.200.10/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($idt_matag: String!) { 
          ficheIdentite(idt_matag: $idt_matag) { 
            IDT_MATAG 
            NOM 
            PRENOM 
            POSITION 
            BANQUE 
            RIB 
            CATEGORIE 
            ECHELLE 
            ECHELON 
            DATE_ECHELON 
            DATE_CATEGORIE 
            DATE_POSITION 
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
            AFFECTATION 
          } 
        }`,
        variables: { idt_matag: mat }
      }),
    }).then(res => res.json());
    const resSalaire = await fetch("http://172.20.200.10/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query($idt_matag: String!, $mois: Int!, $annee: Int!) { ficheSalaire(idt_matag: $idt_matag, mois: $mois, annee: $annee) { gains_fixe { ind_code ind_dsg mvp_mnt sens } gains_variable { ind_code ind_dsg mvp_mnt sens } retenues_fixe { ind_code ind_dsg mvp_mnt sens } retenues_variable { ind_code ind_dsg mvp_mnt sens } salaire_de_base { ind_code ind_dsg mvp_mnt sens } prc { ind_code ind_dsg mvp_mnt sens } salaire_brut net_a_payer } }`,
        variables: { idt_matag: mat, mois: monthNum, annee: yearNum }
      }),
    }).then(res => res.json());

    setIdentity(resIdentity.data?.ficheIdentite || null);
    setSalaire(resSalaire.data?.ficheSalaire || null);
  };

  const handleDownloadPDF = () => {
    if (!identity || !salaire) return;
    const doc = new jsPDF();

    // Header
    doc.setFontSize(16);
    doc.text("OFFICE DU COMMERCE", 15, 10);
    doc.text("DE LA TUNISIE", 15, 16);
    doc.setFontSize(14);
    doc.setTextColor(255, 0, 0);
    doc.text("Bulletin de paie", 15, 30);

    doc.setTextColor(0, 0, 255);
    doc.text(`Mois : ${mois}.${annee}`, 150, 30);

    doc.setTextColor(0, 0, 0);

    // Info Tables
    autoTable(doc, {
      startY: 40,
      head: [['Mat.', 'Nom & Prénom', 'Affectation']],
      body: [[identity.IDT_MATAG, `${identity.NOM} ${identity.PRENOM}`, identity.AFFECTATION]],
      theme: 'grid'
    });

    autoTable(doc, {
      startY: doc.lastAutoTable!.finalY + 2,
      head: [['Catégorie', 'Echel.', 'Echel. Date', 'Classe', 'Classe Date', 'Position', 'S.F', 'Enfants', 'IU']],
      body: [[
        identity.CATEGORIE,
        identity.ECHELLE,
        formatDateFr(identity.DATE_ECHELON),
        identity.CLASSE,
        formatDateFr(identity.DATE_CLASSE),
        identity.POSITION,
        identity.SEXE,
        identity.NOMBRE_ENFANTS,
        identity.IDENTIFIANT_UNIQUE
      ]],
      theme: 'grid'
    });

    autoTable(doc, {
      startY: doc.lastAutoTable!.finalY + 2,
      head: [['Emploi', identity.EMPLOI]],
      body: [],
      theme: 'grid'
    });

    autoTable(doc, {
      startY: doc.lastAutoTable!.finalY + 2,
      head: [['RIB', identity.RIB]],
      body: [],
      theme: 'grid'
    });

    // GAIN/RETENUE Table

    const rows = [];

    const maxLength = Math.max(
      salaire.gains_fixe.length + salaire.gains_variable.length,
      salaire.retenues_fixe.length + salaire.retenues_variable.length
    );
    
    const allGains = [...salaire.gains_fixe, ...salaire.gains_variable];
    const allRetenues = [...salaire.retenues_fixe, ...salaire.retenues_variable];
    
    for (let i = 0; i < maxLength; i++) {
      let gainName = '';
      let gainFixeValue = '';
      let gainVariableValue = '';
    
      if (allGains[i]) {
        gainName = allGains[i].ind_dsg;
        if (salaire.gains_fixe.find(g => g.ind_dsg === allGains[i].ind_dsg)) {
          gainFixeValue = allGains[i].mvp_mnt.toFixed(3);
        } else if (salaire.gains_variable.find(g => g.ind_dsg === allGains[i].ind_dsg)) {
          gainVariableValue = allGains[i].mvp_mnt.toFixed(3);
        }
      }
    
      let retenueName = '';
      let retenueFixeValue = '';
      let retenueVariableValue = '';
    
      if (allRetenues[i]) {
        retenueName = allRetenues[i].ind_dsg;
        if (salaire.retenues_fixe.find(r => r.ind_dsg === allRetenues[i].ind_dsg)) {
          retenueFixeValue = allRetenues[i].mvp_mnt.toFixed(3);
        } else if (salaire.retenues_variable.find(r => r.ind_dsg === allRetenues[i].ind_dsg)) {
          retenueVariableValue = allRetenues[i].mvp_mnt.toFixed(3);
        }
      }
    
      rows.push([
        gainName,
        gainFixeValue,
        gainVariableValue,
        retenueName,
        retenueFixeValue,
        retenueVariableValue
      ]);
    }
    

    autoTable(doc, {
      startY: doc.lastAutoTable!.finalY + 10,
      head: [['GAINS', 'Fixe', 'Variable', 'RETENUES', 'Fixe', 'Variable']],
      body: rows,
      theme: 'grid',
      headStyles: {
        fillColor: [26, 188, 156],
        textColor: 255,
        halign: 'center'
      },
      styles: {
        halign: 'center',
        fontSize: 8
      }
    });

    // Final Total
    doc.setFontSize(12);
    doc.setTextColor(0, 0, 255);
    doc.text(`Salaire Brut : ${salaire.salaire_brut.toFixed(3)} TND`, 15, doc.lastAutoTable!.finalY + 10);
    doc.setTextColor(255, 0, 0);
    doc.text(`Net à Payer : ${salaire.net_a_payer.toFixed(3)} TND`, 150, doc.lastAutoTable!.finalY + 10);

    doc.save("fiche_de_paie.pdf");
  };

  const handleNavigation = (item: string) => {
    const routes: { [key: string]: string } = {
      "Dashboard": "/dashboard",
      "Liste des Congés": "/mesconges",
      "Fiche de paie": "/fiche_de_paie"
    };
    router.push(routes[item] || "/");
  };


  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar */}
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
        <div className="p-4">
          <Image src="/images/oct_logo1.png" alt="OCT logo" width={180} height={38} priority />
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

      {/* Main Content */}
      <div className="flex-1">
        <header className="flex justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10 shadow-md">
          <h1 className="text-2xl font-bold text-black">Fiche de paie</h1>
          <div className="flex items-center">
            <span className="text-black font-semibold">
              {session?.user?.nom} {session?.user?.prenom}
            </span>
            <Image src="/images/logout.png" alt="Disconnect" width={30} height={30} className="cursor-pointer hover:scale-110 transition" onClick={() => signOut({ callbackUrl: "/" })} />
            <Image src="/images/default_user.png" alt="Profile" width={40} height={40} className="rounded-full ml-2" />
          </div>
        </header>

        <div className="p-6 pt-28 text-black">
          <div className="flex gap-4 mb-6 text-black">
            <select value={mois} onChange={(e) => setMois(e.target.value)} className="border p-2 text-black">
              {moisOptions.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
            <select value={annee} onChange={(e) => setAnnee(e.target.value)} className="border p-2 text-black">
              {Array.from({ length: 11 }, (_, i) => (new Date().getFullYear() - i)).map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
            <button onClick={handleFetchData} className="bg-blue-600 text-white px-6 py-2 rounded">Afficher</button>
          </div>

          {identity && salaire && (
  <div className="bg-white p-6 rounded-lg shadow space-y-6">
    
    {/* 💥 Here we add the Table live on page */}
    <div className="overflow-x-auto">
  <table className="min-w-full border border-gray-300 text-center text-black">
    <thead className="bg-teal-500 text-white font-bold">
      <tr>
        <th className="p-2 border">GAINS</th>
        <th className="p-2 border">Fixe</th>
        <th className="p-2 border">Variable</th>
        <th className="p-2 border">RETENUES</th>
        <th className="p-2 border">Fixe</th>
        <th className="p-2 border">Variable</th>
      </tr>
    </thead>
    <tbody className="font-semibold text-black">
      {(() => {
        const rows = [];
        const allGains = [...salaire.gains_fixe, ...salaire.gains_variable];
        const allRetenues = [...salaire.retenues_fixe, ...salaire.retenues_variable];
        const maxLength = Math.max(allGains.length, allRetenues.length);

        for (let i = 0; i < maxLength; i++) {
          let gainName = '';
          let gainFixeValue = '';
          let gainVariableValue = '';

          if (allGains[i]) {
            gainName = allGains[i].ind_dsg;
            if (salaire.gains_fixe.find(g => g.ind_dsg === allGains[i].ind_dsg)) {
              gainFixeValue = allGains[i].mvp_mnt.toFixed(3);
            } else if (salaire.gains_variable.find(g => g.ind_dsg === allGains[i].ind_dsg)) {
              gainVariableValue = allGains[i].mvp_mnt.toFixed(3);
            }
          }

          let retenueName = '';
          let retenueFixeValue = '';
          let retenueVariableValue = '';

          if (allRetenues[i]) {
            retenueName = allRetenues[i].ind_dsg;
            if (salaire.retenues_fixe.find(r => r.ind_dsg === allRetenues[i].ind_dsg)) {
              retenueFixeValue = allRetenues[i].mvp_mnt.toFixed(3);
            } else if (salaire.retenues_variable.find(r => r.ind_dsg === allRetenues[i].ind_dsg)) {
              retenueVariableValue = allRetenues[i].mvp_mnt.toFixed(3);
            }
          }

          rows.push(
            <tr key={i}>
              <td className="p-2 border">{gainName}</td>
              <td className="p-2 border">{gainFixeValue}</td>
              <td className="p-2 border">{gainVariableValue}</td>
              <td className="p-2 border">{retenueName}</td>
              <td className="p-2 border">{retenueFixeValue}</td>
              <td className="p-2 border">{retenueVariableValue}</td>
            </tr>
          );
        }
        return rows;
      })()}
    </tbody>
  </table>
</div>

 {/* Salary Display */}
<div className="flex justify-between mt-4">
  <div className="text-lg font-bold">Salaire Brut : {salaire.salaire_brut.toFixed(3)} TND</div>
  <div className="text-lg font-bold">Net à Payer : {salaire.net_a_payer.toFixed(3)} TND</div>
</div>
    {/* The Download Button */}
    <button onClick={handleDownloadPDF} className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
      Télécharger PDF
    </button>

  </div>
)}

        </div>
      </div>
    </div>
  );
}
