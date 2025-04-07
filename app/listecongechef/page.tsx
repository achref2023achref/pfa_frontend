"use client"; // Mark this component as a Client Component

import Image from "next/image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function ListecongechefPage() {
  const { data: session } = useSession();
  const [userName, setUserName] = useState('');
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [modifiedStartDate, setModifiedStartDate] = useState('');
  const [modifiedEndDate, setModifiedEndDate] = useState('');
  const [selectedRow, setSelectedRow] = useState(null);

  const mockData = [
    { id: 1, firstName: "John", lastName: "Doe", startDate: "2025-04-01", endDate: "2025-04-10", duration: "10 days" },
    { id: 2, firstName: "Jane", lastName: "Smith", startDate: "2025-04-05", endDate: "2025-04-15", duration: "11 days" },
  ];

  const [tableData, setTableData] = useState(mockData);

  useEffect(() => {
    if (session) {
      setUserName(session.user?.name || 'No Name Available');
    }
  }, [session]);

  const handleModifyDuration = (row) => {
    setSelectedRow(row);
    setModifiedStartDate(row.startDate);
    setModifiedEndDate(row.endDate);
    setIsPopupOpen(true);
  };

  const handleDone = () => {
    setTableData((prevData) =>
      prevData.map((row) =>
        row.id === selectedRow.id
          ? { ...row, startDate: modifiedStartDate, endDate: modifiedEndDate }
          : row
      )
    );
    setIsPopupOpen(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Sidebar Menu */}
      <nav className="w-64 bg-blue-50 border-r shadow-lg">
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
          {['Dashboard', 'Demande congé', 'Settings', 'Statistics'].map((item) => (
            <li key={item} className="mb-2">
              <a
                href="#"
                className="block p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-[#004571] hover:text-white hover:shadow-lg"
              >
                {item}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Main Content */}
      <div className="flex-1">
        {/* Header Bar */}
        <header className="flex items-center justify-between bg-blue-50 p-4 fixed top-0 left-64 right-0 z-10">
          <h1 className="text-2xl font-bold text-black">liste des demandes Congés</h1>
          <div className="flex items-center">
            <span className="text-black font-semibold">
              {userName || 'Loading...'}
            </span>
            <Image
              src="/images/default_user.png"
              alt="Profile Picture"
              width={40}
              height={40}
              className="rounded-full mr-2"
            />
          </div>
        </header>

        {/* Page Content */}
        <div className="p-6 pt-16">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-black">Liste des Demandes de Congé</h2>
            <table className="w-full border-collapse border border-gray-300">
              <thead>
                <tr className="bg-gray-200">
                  <th className="border border-gray-300 text-black p-2">First Name</th>
                  <th className="border border-gray-300 text-black p-2">Last Name</th>
                  <th className="border border-gray-300 text-black p-2">Start Date</th>
                  <th className="border border-gray-300 text-black p-2">End Date</th>
                  <th className="border border-gray-300 text-black p-2">Duration</th>
                  <th className="border border-gray-300 text-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map((row) => (
                  <tr key={row.id}>
                    <td className="border border-gray-300 text-black p-2">{row.firstName}</td>
                    <td className="border border-gray-300 text-black p-2">{row.lastName}</td>
                    <td className="border border-gray-300 text-black p-2">{row.startDate}</td>
                    <td className="border border-gray-300 text-black p-2">{row.endDate}</td>
                    <td className="border border-gray-300 text-black p-2">{row.duration}</td>
                    <td className="border border-gray-300 p-2 space-x-2">
                      <button className="bg-green-500 text-white px-2 py-1 rounded">Accept</button>
                      <button className="bg-red-500 text-white px-2 py-1 rounded">Reject</button>
                      <button
                        className="bg-yellow-500 text-white px-2 py-1 rounded"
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
          <div className="bg-white p-6 rounded-lg shadow-lg w-96">
            <h3 className="text-lg font-semibold text-black mb-4">Modify Duration</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-black font-medium">Start Date</label>
                <input
                  type="date"
                  className="w-full p-2 border text-black rounded"
                  value={modifiedStartDate}
                  onChange={(e) => setModifiedStartDate(e.target.value)}
                />
              </div>
              <div>
                <label className="block text-black font-medium">End Date</label>
                <input
                  type="date"
                  className="w-full p-2 border text-black rounded"
                  value={modifiedEndDate}
                  onChange={(e) => setModifiedEndDate(e.target.value)}
                />
              </div>
              <div className="flex justify-end space-x-4">
                <button
                  className="bg-gray-500 text-white px-4 py-2 rounded"
                  onClick={() => setIsPopupOpen(false)}
                >
                  Cancel
                </button>
                <button
                  className="bg-blue-500 text-white px-4 py-2 rounded"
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