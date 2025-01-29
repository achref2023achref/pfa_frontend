"use client"; // Mark this component as a Client Component

import Image from "next/image";
import { useSession } from "next-auth/react";
import Chatbot from "../chatbot/Chatbot";

export default function DashboardPage() {
  const { data: session, status } = useSession(); // Get session and loading status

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
          {['Dashboard', 'Profile', 'Settings', 'Statistics'].map((item) => (
            <li key={item} className="mb-2">
              <a
                href="#"
                className="block p-3 text-md font-medium text-gray-700 rounded-lg transition duration-300 ease-in-out hover:bg-blue-500 hover:text-white hover:shadow-lg"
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
          <h1 className="text-2xl font-bold text-black">Dashboard</h1>
          <div className="flex items-center">
            <span className="text-black font-semibold">
              {session?.user?.name || 'Loading ...'}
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
          {/* Added margin for spacing */}
          <div className="mb-6"></div>
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold mb-4 text-black">Welcome to your Dashboard</h2>
            <p className="text-black">This is your dashboard where you can manage your account and settings.</p>
            {/* Additional dashboard content can go here */}
          </div>
        </div>
      </div>

      {/* Chatbot positioned at the bottom right */}
      <div className="fixed bottom-4 right-4">
        <Chatbot />
      </div>
    </div>
  );
}