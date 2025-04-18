'use client'; // Add this directive at the top of the file

import Image from "next/image";
import { signIn } from "next-auth/react";
import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = await signIn('credentials', {
      redirect: false,
      email,
      password,
      callbackUrl: '/dashboard', // ✅ Fix here
    });
    
    console.log("🔁 SignIn Result:", result);


    if (result?.error) {
      setError('Invalid email or password');
    } else {
      window.location.href = '/dashboard'; // Redirect to the dashboard after successful login
    }
  };

  const handleSignUp = () => {
    window.location.href = '/signup'; // Redirect to the sign-up page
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
          <button
            type="submit"
            className="rounded-full bg-blue-500 text-white h-10 sm:h-12 px-4 transition-colors hover:bg-blue-600"
          >
            Login
          </button>
        </form>

        <p className="mt-4 text-blue-500 cursor-pointer" onClick={handleSignUp}>
          Sign Up
        </p>
      </main>
    </div>
  );
}