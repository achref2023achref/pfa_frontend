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
      callbackUrl: '/dashboard',
    });
    
    if (result?.error) {
      setError('Email ou mot de passe incorrect');
    } else {
      window.location.href = '/dashboard';
    }
  };

  const handleSignUp = () => {
    window.location.href = '/signup'; // Redirect to the sign-up page
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#004571] to-[#002b4d] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-xl shadow-2xl p-8">
          {/* En-tête */}
          <div className="text-center mb-8">
            <Image
              src="/images/oct_logo1.png"
              alt="Logo OCT"
              width={200}
              height={50}
              className="mx-auto mb-4"
              priority
            />
            <h1 className="text-2xl font-bold text-[#004571] mb-2">
              Office de Commerce de la Tunisie
            </h1>
            <p className="text-sm text-gray-600">
              Unité Informatique - Système de Gestion des Ressources Humaines
            </p>
          </div>

          {/* Message d'erreur */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4 text-sm">
              {error}
            </div>
          )}

          {/* Formulaire */}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                Adresse Email
              </label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004571] focus:border-transparent transition-colors"
                placeholder="votre.email@oct.tn"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                Mot de passe
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004571] focus:border-transparent transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#004571] text-white py-3 px-4 rounded-lg font-medium hover:bg-[#003a5e] transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#004571]"
            >
              Se connecter
            </button>
          </form>

          {/* Pied de page */}
          <div className="mt-6 text-center text-sm text-gray-500">
            <p>© {new Date().getFullYear()} Office de Commerce de la Tunisie</p>
            <p className="mt-1">Tous droits réservés</p>
          </div>
        </div>
      </div>
    </div>
  );
}