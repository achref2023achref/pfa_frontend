"use client";

import Layout from "@/components/Layout";
import { useState } from "react";

// Define the employee type
type Employee = {
  id: number;
  firstName: string;
  lastName: string;
  avance: number;
  salary: string;
};

export default function DashboardPage() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [avanceAttribue, setAvanceAttribue] = useState<string>('');
  const [justificationRefus, setJustificationRefus] = useState<string>('');
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState<boolean>(false);
  const [isAccepting, setIsAccepting] = useState<boolean>(false);

  const employees: Employee[] = [
    { id: 1, firstName: 'BahaEddine', lastName: 'Gassar', avance: 200, salary: '$1000' },
    { id: 2, firstName: 'Med Achraf', lastName: 'Chlioui', avance: 150, salary: '$1200' },
    { id: 3, firstName: 'Med', lastName: 'Arafét', avance: 300, salary: '$1500' },
  ];

  const handleAccept = (employee: Employee) => {
    setSelectedEmployee(employee);
    setErrorMessage(null);
    setIsAccepting(true);
    setIsPopupOpen(true);
  };

  const handleReject = (employee: Employee) => {
    setSelectedEmployee(employee);
    setAvanceAttribue('');
    setJustificationRefus('');
    setErrorMessage(null);
    setIsAccepting(false);
    setIsPopupOpen(true);
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (selectedEmployee) {
      if (isAccepting && avanceAttribue && parseFloat(avanceAttribue) > selectedEmployee.avance) {
        setErrorMessage("L'avance saisie est supérieure à l'avance demandée.");
      } else if (!isAccepting && justificationRefus.trim() === '') {
        setErrorMessage("Veuillez justifier le refus.");
      } else {
        console.log('Soumission terminée pour:', selectedEmployee);
        console.log('Avance:', avanceAttribue);
        console.log('Justification:', justificationRefus);
        setAvanceAttribue('');
        setJustificationRefus('');
        setSelectedEmployee(null);
        setIsPopupOpen(false);
      }
    }
  };

  return (
    <Layout title="Liste des demandes avance sur salaire">
      <div className="p-6 pt-4">
        <div className="flex flex-col gap-4">
          {employees.map((employee) => (
            <div key={employee.id} className="bg-white p-4 rounded-lg shadow-md">
              <h2 className="font-semibold">{employee.firstName} {employee.lastName}</h2>
              <p>Avance Demandée: {employee.avance}</p>
              <p>Salaire: {employee.salary}</p>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleAccept(employee)} 
                  className="bg-green-500 text-white px-3 py-1 rounded-lg transition-opacity duration-300 hover:opacity-80"
                >
                  Accepter
                </button>
                <button 
                  onClick={() => handleReject(employee)} 
                  className="bg-red-500 text-white px-3 py-1 rounded-lg transition-opacity duration-300 hover:opacity-80"
                >
                  Refuser
                </button>
              </div>
            </div>
          ))}
        </div>

        {isPopupOpen && (
          <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md">
              <h3 className="font-semibold">
                Traitement de la demande pour {selectedEmployee?.firstName} {selectedEmployee?.lastName}
              </h3>
              {errorMessage && <p className="text-red-500">{errorMessage}</p>}

              {isAccepting ? (
                <div className="flex flex-col mt-4">
                  <label htmlFor="avanceAttribue">Avance à attribuer :</label>
                  <input 
                    type="number" 
                    value={avanceAttribue} 
                    onChange={(e) => setAvanceAttribue(e.target.value)} 
                    className="border rounded-lg p-2" 
                    placeholder="Montant de l'avance" 
                  />
                </div>
              ) : (
                <div className="flex flex-col mt-4">
                  <label htmlFor="justificationRefus">Justification du refus :</label>
                  <textarea 
                    value={justificationRefus} 
                    onChange={(e) => setJustificationRefus(e.target.value)} 
                    className="border rounded-lg p-2" 
                    placeholder="Justification..." 
                  />
                </div>
              )}
              <div className="flex justify-around mt-2">
                <button type="submit" className="mt-2 bg-blue-500 text-white px-4 py-2 rounded-lg hover:opacity-75">Soumettre</button>
                <button 
                  type="button" 
                  onClick={() => setIsPopupOpen(false)} 
                  className="mt-2 bg-gray-300 text-black px-4 py-2 rounded-lg hover:bg-red-500 hover:text-white"
                >
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </Layout>
  );
}
