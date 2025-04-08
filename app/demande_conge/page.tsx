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
  const [leaveType, setLeaveType] = useState('full day');
  const [errorMessage, setErrorMessage] = useState('');
  const solde = 8; // your fixed solde


  // Use effect to set user name after client hydration
  useEffect(() => {
    if (session) {
      setUserName(session.user?.nom || 'No Name Available');
    }
  }, [session]);
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
        const difference = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) - 1;
        setDuration(difference >= 0 ? difference : 0);
      } else {
        setDuration(0);
      }
    } else {
      setDuration(0);
    }
  }, [startDate, endDate]);
  
  useEffect(() => {
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (start > end) {
        setErrorMessage('Start date cannot be after end date.');
      } else if (duration > solde) {
        setErrorMessage('Duration exceeds your available solde.');
      } else {
        setErrorMessage('');
      }
    } else {
      setErrorMessage('');
    }
  }, [startDate, endDate, duration]);
  

// Function to handle date change and calculate duration
const handleDateChange = () => {
  if (startDate && endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);

    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
      const difference = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) - 1; // Subtract 1 to exclude start and end date
      setDuration(difference >= 0 ? difference : 0);
    } else {
      setDuration(0); // Handle invalid date case
    }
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
        <div className="p-6 pt-16 text-black"> {/* Set text color to black */}
  <div className="mb-6"></div>
  <div className="bg-white rounded-lg shadow-lg p-6">
    <form>
      <div className="mb-4 flex flex-col"> {/* Start Date */}
        <label className="block mb-2">Start Date:</label>
        <input
  type="date"
  value={startDate}
  onChange={e => {
-    setStartDate(e.target.value);
-    handleDateChange();
+    setStartDate(e.target.value);
  }}
  className="p-2 border rounded transition bg-white hover:bg-blue-100"
/>

<input
  type="date"
  value={endDate}
  onChange={e => {
-    setEndDate(e.target.value);
-    handleDateChange();
+    setEndDate(e.target.value);
  }}
  className="p-2 border rounded transition bg-white hover:bg-blue-100"
/>

      </div>
      {/* Read-only Duration Field */}
      <div className="mb-4 flex flex-col">
        <label className="block mb-2">Duration (Days):</label>
        <input
          type="text"
          value={duration}
          readOnly
          className="p-2 border rounded bg-gray-200" // Make it visually distinct
        />
      </div>
      {/* Read-only Solde Field */}
      <div className="mb-4 flex flex-col">
        <label className="block mb-2">Solde:</label>
        <input
          type="text"
          value="8" // Fixed value
          readOnly
          className="p-2 border rounded bg-gray-200" // Make it visually distinct
        />
      </div>
      {/* Leave Type Dropdown */}
<div className="mb-4 flex flex-col">
  <label className="block mb-2">Leave Type:</label>
  <select
    value={leaveType}
    onChange={(e) => setLeaveType(e.target.value)}
    className="p-2 border rounded bg-white hover:bg-blue-100"
  >
    <option value="full day">Full Day</option>
    <option value="half day">Half Day</option>
  </select>
</div>

{/* Error Message */}
{errorMessage && (
  <div className="mb-4 text-red-500 font-semibold">
    {errorMessage}
  </div>
)}

{/* Submit Button */}
<div className="flex justify-center">
  <button
    type="submit"
    disabled={!!errorMessage}
    className={`p-2 rounded ${
      errorMessage ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-500 hover:bg-blue-600'
    } text-white font-semibold`}
  >
    Submit
  </button>
</div>


    </form>
  </div>
</div>
      </div>
    </div>
   )};