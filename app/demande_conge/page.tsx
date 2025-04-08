"use client"; // Mark this component as a Client Component

import Image from "next/image";
import { useSession } from "next-auth/react";
import { useEffect, useState } from "react";

export default function DemandecongePage() {
  const { data: session } = useSession();
  const [userName, setUserName] = useState(''); // Initialize as empty string
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [duration, setDuration] = useState(0);

  // Use effect to set user name after client hydration
  useEffect(() => {
    if (session) {
      setUserName(session.user?.name || 'No Name Available');
    }
  }, [session]);

  // Function to handle date change and calculate duration
  const handleDateChange = () => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const difference = Math.ceil((end - start) / (1000 * 60 * 60 * 24)); // Convert milliseconds to days
      setDuration(difference >= 0 ? difference : 0);
    } else {
      setDuration(0);
    }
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
          <h1 className="text-2xl font-bold text-black">Demande Congé</h1>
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
          <div className="mb-6"></div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-center text-xl font-semibold mb-4 text-black">Page Demande Congé</h2> {/* Centered title */}
            <form>
              <div className="mb-4 flex flex-col"> {/* Added flex-col for alignment */}
                <label className="block mb-2">Start Date:</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => {
                    setStartDate(e.target.value);
                    handleDateChange();
                  }}
                  className="p-2 border rounded transition bg-white hover:bg-blue-100" // Change color on hover
                />
              </div>
              <div className="mb-4 flex flex-col"> {/* Added flex-col for alignment */}
                <label className="block mb-2">End Date:</label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => {
                    setEndDate(e.target.value);
                    handleDateChange();
                  }}
                  className="p-2 border rounded transition bg-white hover:bg-blue-100" // Change color on hover
                />
              </div>
              <div className="mb-4 flex flex-col"> 
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
   )};