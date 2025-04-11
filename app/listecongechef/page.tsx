"use client"; // Mark this component as a Client Component

import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation"; // 👈 Import useRouter


export default function ListecongechefPage() {
  const router = useRouter(); // 👈 Initialize router
  const { data: session } = useSession();
  const [userName, setUserName] = useState('');
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [modifiedStartDate, setModifiedStartDate] = useState('');
  const [modifiedEndDate, setModifiedEndDate] = useState('');
  const [selectedRow, setSelectedRow] = useState<RowData | null>(null); // Corrected type
  const [errorMessage, setErrorMessage] = useState('');

  // Define the type for a row in the table
  type RowData = {
    id: number;
    firstName: string;
    lastName: string;
    startDate: string;
    endDate: string;
    duration: string;
  };

  const mockData: RowData[] = [
    { id: 1, firstName: "John", lastName: "Doe", startDate: "2025-04-01", endDate: "2025-04-10", duration: "10 days" },
    { id: 2, firstName: "Jane", lastName: "Smith", startDate: "2025-04-05", endDate: "2025-04-15", duration: "11 days" },
    { id: 3, firstName: "Ines", lastName: "Ben Ali", startDate: "2025-08-01", endDate: "2025-10-10", duration: "70 days" },
  ];

  const [tableData, setTableData] = useState<RowData[]>(mockData);

  useEffect(() => {
    if (session) {
      setUserName(session.user?.nom || 'No Name Available');
    }
  }, [session]);

  // Update the type of the 'row' parameter
  const handleModifyDuration = (row: RowData) => {
    setSelectedRow(row);
    setModifiedStartDate(row.startDate);
    setModifiedEndDate(row.endDate);
    setErrorMessage(''); 
    setIsPopupOpen(true);
  };
  const handleNavigation = (item: string) => {
    if (item === 'Liste des Congés') {
      router.push('/mesconges'); // 👈 Navigate to /mesconges
    } else if (item === 'Dashboard') {
      router.push('/dashboard'); // (optional) navigate back to dashboard if needed
    }
    else if (item === 'Fiche de paie') {
      router.push('/fiche_de_paie');
    }
    
    
    // Add more conditions if you want other links to navigate too
  };

  const handleDone = () => {
    if (modifiedStartDate && modifiedEndDate) {
      const start = new Date(modifiedStartDate); // Ensure it's a Date object
      const end = new Date(modifiedEndDate); // Ensure it's a Date object
  
      // Validation: Ensure start date is earlier than end date
      if (start >= end) {
        setErrorMessage("Start date must be earlier than the end date.");
        return;
      }
  
      // Use getTime() to get the time in milliseconds for arithmetic operation
      const durationInDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1; // Add 1 to include the start date
  
      setTableData((prevData) =>
        prevData.map((row) =>
          row.id === selectedRow?.id
            ? {
                ...row,
                startDate: modifiedStartDate,
                endDate: modifiedEndDate,
                duration: `${durationInDays} days`,
              }
            : row
        )
      );
      setIsPopupOpen(false);
    }
  };

  const handleDisconnect = () => {
    localStorage.clear(); // 👈 Clear everything in localStorage
    signOut({ callbackUrl: "/" }); // 👈 Sign out and redirect to home or login
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar Menu */}
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
                   <Image
          src="/images/logout.png"  // 👈 your logout icon
          alt="Disconnect"
          width={30}
          height={30}
          className="cursor-pointer ho  ver:scale-110 transition"
          onClick={handleDisconnect}
        />
        <div className="p-4">
          <Image
            src="/images/oct_logo1.png"
            alt="OCT logo"
            width={180}
            height={38}
            priority
          />
        </div>
        <ul className="p-4">
          {['Dashboard', 'Liste des Congés', 'Fiche de paie'].map((item) => (
            <li key={item} className="mb-2">
              <button
                onClick={() => handleNavigation(item)} // 👈 Handle click
                className="w-full text-left p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
              >
                {item}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header Bar */}
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10 shadow-md">
          <h1 className="text-2xl font-bold text-black">Liste des Demandes Congés</h1>
          <div className="flex items-center">
            <span className="text-black font-semibold mr-4">
              {userName || 'Loading...'}
            </span>
            <Image
              src="/images/default_user.png"
              alt="Profile Picture"
              width={40}
              height={40}
              className="rounded-full"
            />
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 pt-20">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Liste des Demandes de Congé</h2>
            <table className="w-full border-collapse border border-gray-300 rounded-lg overflow-hidden">
              <thead>
                <tr className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                  <th className="border border-gray-300 p-3 text-left">First Name</th>
                  <th className="border border-gray-300 p-3 text-left">Last Name</th>
                  <th className="border border-gray-300 p-3 text-left">Start Date</th>
                  <th className="border border-gray-300 p-3 text-left">End Date</th>
                  <th className="border border-gray-300 p-3 text-left">Duration</th>
                  <th className="border border-gray-300 p-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row, index) => (
                  <tr
                    key={row.id}
                    className={`${
                      index % 2 === 0 ? "bg-gray-50" : "bg-white"
                    } hover:bg-gray-100 transition duration-200`}
                  >
                    <td className="border border-gray-300 p-3 text-gray-800">{row.firstName}</td>
                    <td className="border border-gray-300 p-3 text-gray-800">{row.lastName}</td>
                    <td className="border border-gray-300 p-3 text-gray-800">{row.startDate}</td>
                    <td className="border border-gray-300 p-3 text-gray-800">{row.endDate}</td>
                    <td className="border border-gray-300 p-3 text-gray-800">{row.duration}</td>
                    <td className="border border-gray-300 p-3 text-center space-x-2">
                      <button className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 transition">
                        Accept
                      </button>
                      <button className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition">
                        Reject
                      </button>
                      <button
                        className="bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 transition"
                        onClick={() => handleModifyDuration(row)}
                      >
                        Modify
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Popup for Modify Duration */}
      {isPopupOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-2xl w-96">
            <h3 className="text-xl font-bold text-gray-800 mb-6 text-center">Modify Duration</h3>
            <div className="space-y-6">
              {/* Error Message */}
              {errorMessage && (
                <div className="text-red-500 text-sm font-medium mb-4">{errorMessage}</div>
              )}

              {/* Start Date Input */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">Start Date</label>
                <input
                  type="date"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-400"
                  placeholder="Select start date"
                  value={modifiedStartDate}
                  onChange={(e) => setModifiedStartDate(e.target.value)}
                />
              </div>

              {/* End Date Input */}
              <div>
                <label className="block text-gray-700 font-medium mb-2">End Date</label>
                <input
                  type="date"
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-400"
                  placeholder="Select end date"
                  value={modifiedEndDate}
                  onChange={(e) => setModifiedEndDate(e.target.value)}
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4">
                <button
                  className="bg-gray-500 text-white px-5 py-2 rounded-lg hover:bg-gray-600 transition duration-200"
                  onClick={() => setIsPopupOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="bg-blue-500 text-white px-5 py-2 rounded-lg hover:bg-blue-600 transition duration-200"
                  onClick={handleDone}
                >
                  Done
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
