'use client'; // Add this directive at the top of the file

import Image from "next/image";
import { useState } from "react";

export default function FichedepaiePage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [matricule, setMatricule] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
  
    try {
      const res = await fetch('http://172.20.200.10/graphql', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query: `
            mutation {
              signup(
                name: "${name}",
                email: "${email}",
                password: "${password}",
                matricule: "${matricule}"
              ) {
                access_token
                token_type
                expires_in
                user {
                  id
                  name
                  email
                  matricule
                }
              }
            }
          `,
        }),
      });
  
      if (!res.ok) {
        const errorText = await res.text(); // Read the error response
        throw new Error(`Network response was not ok: ${errorText}`);
      }
  
      const data = await res.json();
  
      if (data.errors) {
        console.error('Sign-up failed:', data.errors);
        setError('Sign-up failed. Please try again.');
        return;
      }
  
      const user = data.data.signup.user;
      const token = data.data.signup.access_token;
  
      window.location.href = '/dashboard'; // Redirect to the dashboard or another page
    } catch (error) {
      console.error('Error during sign-up:', error);
      setError('An error occurred. Please try again.');
    }
  };

  return (
    <div className="grid grid-rows-[20px_1fr_20px] items-center justify-items-center min-h-screen p-8 pb-20 gap-16 sm:p-20 font-[family-name:var(--font-geist-sans)] bg-gradient-to-b from-blue-300 to-blue-600">
      <main className="flex flex-col gap-8 row-start-2 items-center bg-white rounded-lg shadow-lg p-8">
        <Image
          className="mx-auto"
          src="/images/oct_logo1.png"
          alt="OCT logo"
          width={180}
          height={38}
          priority
        />
        
        {error && <p className="text-red-500">{error}</p>} {/* Display error message */}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 w-full max-w-sm">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-black">
              Name
            </label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="mt-1 p-2 border border-gray-300 rounded-md text-gray-800"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-black">
              Email
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 p-2 border border-gray-300 rounded-md text-gray-800"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-black">
              Password
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 p-2 border border-gray-300 rounded-md text-gray-800"
              placeholder="********"
            />
          </div>
          <div>
            <label htmlFor="matricule" className="block text-sm font-medium text-black">
              Matricule
            </label>
            <input
              type="text"
              id="matricule"
              value={matricule}
              onChange={(e) => setMatricule(e.target.value)}
              required
              className="mt-1 p-2 border border-gray-300 rounded-md text-gray-800"
              placeholder="ABC123"
            />
          </div>
          <button
            type="submit"
            className="rounded-full bg-blue-500 text-white h-10 sm:h-12 px-4 transition-colors hover:bg-blue-600"
          >
            Sign Up
          </button>
        </form>
      </main>
    </div>
  );
}