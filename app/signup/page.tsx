'use client';

import Image from "next/image";
import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/graphql";

type GraphQLErrorItem = {
  message?: string;
  extensions?: {
    validation?: Record<string, string[]>;
  };
};

function getSignupErrorMessage(errors: GraphQLErrorItem[]): string {
  const firstError = errors[0];
  const validation = firstError?.extensions?.validation;

  if (validation) {
    const details = Object.values(validation).flat().filter(Boolean);
    if (details.length > 0) {
      const joinedDetails = details.join(" ");

      if (joinedDetails.toLowerCase().includes("email has already been taken")) {
        return "Ce compte semble deja cree avec cet email. Essayez de vous connecter.";
      }

      if (joinedDetails.toLowerCase().includes("matricule")) {
        return "Ce matricule est deja utilise ou invalide.";
      }

      return joinedDetails;
    }
  }

  const fallbackMessage = firstError?.message || "Echec de l'inscription.";

  if (fallbackMessage.toLowerCase().includes("email already exists")) {
    return "Ce compte semble deja cree avec cet email. Essayez de vous connecter.";
  }

  if (fallbackMessage.toLowerCase().includes("matricule already exists")) {
    return "Un compte existe deja pour ce matricule. Connectez-vous a la place.";
  }

  if (fallbackMessage.toLowerCase().includes("matricule does not exist")) {
    return "Ce matricule n'existe pas dans la base des agents.";
  }

  return fallbackMessage;
}

function isExistingAccountMessage(message: string): boolean {
  const normalized = message.toLowerCase();

  return (
    normalized.includes("email has already been taken") ||
    normalized.includes("email already exists") ||
    normalized.includes("matricule already exists")
  );
}

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [matricule, setMatricule] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const tryAutoLogin = async () => {
    const loginResult = await signIn("credentials", {
      redirect: false,
      email: email.trim(),
      password,
      callbackUrl: "/dashboard",
    });

    if (!loginResult?.error) {
      window.location.href = "/dashboard";
      return true;
    }

    return false;
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: `
            mutation Signup($email: String!, $password: String!, $matricule: String!) {
              signup(email: $email, password: $password, matricule: $matricule) {
                access_token
                token_type
                expires_in
                user {
                  id
                  nom
                  prenom
                  email
                  matricule
                }
              }
            }
          `,
          variables: {
            email: email.trim(),
            password,
            matricule: matricule.trim(),
          },
        }),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erreur reseau: ${errorText}`);
      }

      const data = await res.json();

      if (data.errors?.length) {
        const signupError = getSignupErrorMessage(data.errors);

        if (isExistingAccountMessage(signupError)) {
          const loggedIn = await tryAutoLogin();
          if (loggedIn) {
            return;
          }

          setSuccess("Le compte a deja ete cree avec succes. Vous pouvez maintenant vous connecter.");
          return;
        }

        setError(signupError);
        return;
      }

      const loggedIn = await tryAutoLogin();
      if (!loggedIn) {
        setSuccess("Compte cree avec succes. La connexion automatique a echoue, mais vous pouvez maintenant vous connecter.");
        return;
      }
    } catch (err) {
      console.error("Erreur lors de l'inscription:", err);
      const message = err instanceof Error ? err.message : "";

      if (
        message.toLowerCase().includes("failed to fetch") ||
        message.toLowerCase().includes("network") ||
        message.toLowerCase().includes("fetch")
      ) {
        setError(`Backend indisponible: verifiez que l'API tourne sur ${API_URL}.`);
      } else {
        setError(message || "Une erreur est survenue. Veuillez reessayer.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: "url('/images/oct_logo1.png')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <div className="absolute inset-0 bg-[#004571]/90 backdrop-blur-sm"></div>
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-sm">
          <div className="bg-white/95 backdrop-blur-sm rounded-xl shadow-2xl p-6 border border-white/20">
            <div className="text-center mb-4">
              <Image
                src="/images/oct_logo1.png"
                alt="Logo OCT"
                width={150}
                height={38}
                className="mx-auto mb-2"
                priority
              />
              <h1 className="text-xl font-bold text-[#004571]">Office de Commerce de la Tunisie</h1>
              <p className="text-xs text-gray-600">Unite Informatique - Espace agent</p>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-3 py-2 rounded mb-3 text-xs">
                {error}
              </div>
            )}

            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 px-3 py-2 rounded mb-3 text-xs">
                {success}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-3 py-2 border text-gray-500 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004571] focus:border-transparent transition-colors text-sm bg-white/80"
                  placeholder="Email"
                />
              </div>

              <div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full px-3 py-2 border text-gray-500 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004571] focus:border-transparent transition-colors text-sm bg-white/80"
                  placeholder="Mot de passe"
                />
              </div>

              <div>
                <input
                  type="text"
                  value={matricule}
                  onChange={(e) => setMatricule(e.target.value)}
                  required
                  className="w-full px-3 py-2 border text-gray-500 border-gray-300 rounded-lg focus:ring-2 focus:ring-[#004571] focus:border-transparent transition-colors text-sm bg-white/80"
                  placeholder="Matricule"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#004571] text-white py-2 px-3 rounded-lg text-sm font-medium hover:bg-[#003a5e] transition-colors disabled:opacity-70"
              >
                {loading ? "Inscription..." : "S'inscrire"}
              </button>
            </form>

            <div className="mt-5">
              <h3 className="text-sm font-semibold text-[#004571] mb-2">Recapitulatif</h3>
              <div className="overflow-hidden rounded-lg border border-gray-200">
                <table className="min-w-full text-xs">
                  <thead className="bg-gray-100 text-gray-700">
                    <tr>
                      <th className="px-3 py-2 text-left border-b">Champ</th>
                      <th className="px-3 py-2 text-left border-b">Valeur</th>
                    </tr>
                  </thead>
                  <tbody className="text-gray-700 bg-white">
                    <tr>
                      <td className="px-3 py-2 border-b font-medium">Email</td>
                      <td className="px-3 py-2 border-b">{email || "-"}</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 border-b font-medium">Matricule</td>
                      <td className="px-3 py-2 border-b">{matricule || "-"}</td>
                    </tr>
                    <tr>
                      <td className="px-3 py-2 font-medium">Mot de passe</td>
                      <td className="px-3 py-2">{password ? "*".repeat(password.length) : "-"}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-4 text-center">
              <p className="text-xs text-gray-600">
                Vous avez deja un compte ?{" "}
                <Link href="/" className="font-medium text-[#004571] hover:text-[#003a5e]">
                  Se connecter
                </Link>
              </p>
            </div>

            <div className="mt-4 text-center text-xs text-gray-500">
              <p>Copyright {new Date().getFullYear()} Office de Commerce de la Tunisie</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
