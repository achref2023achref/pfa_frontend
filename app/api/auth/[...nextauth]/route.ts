import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

declare module 'next-auth' {
  interface User {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    matricule: string;
    accessToken?: string;
    role: string;
    department: string;
    departmentId: string;     // ✅ New
    isValidator: boolean;     // ✅ New
    isSuperAdmin: boolean;     // ✅ New

    modules: { id: number; name: string }[];
    
  }

  interface Session {
    user: {
      id: string;
      nom: string;
      prenom: string;
      email: string;
      matricule: string;
      role: string;
      department: string;
      departmentId: string;   // ✅ New
      isValidator: boolean;   // ✅ New
      isSuperAdmin: boolean;   // ✅ New
      accessToken?: string;
      modules: { id: number; name: string }[];
    };
  }
}

const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'text', placeholder: 'Email' },
        password: { label: 'Password', type: 'password', placeholder: 'Password' },
      },
      async authorize(credentials) {
        // Check if email and password are provided 
        console.log("🚀 AUTHORIZE FUNCTION CALLED WITH:", typeof credentials);
        const { email, password } = credentials as { email: string; password: string };
        
        console.log("📧 Email:", email);
        console.log("🔑 Password:", password ? "***" : "undefined");
        
        if (!email || !password) {
          console.error("❌ Missing email or password");
          return null;
        }

        try {
          // For server-side fetch, we must use an absolute URL.
          // Since NEXT_PUBLIC_API_URL might be a relative proxy path (like /graphql),
          // we use the actual backend URL here.
          const apiUrl = process.env.INTERNAL_API_URL || "http://127.0.0.1:8000/graphql";
          console.log("🌐 Server-side API URL:", apiUrl);

          console.log("🔐 Attempting login to:", apiUrl);
          
          // Use GraphQL variables to prevent injection issues
          const body = JSON.stringify({
            query: `
              mutation Login($email: String!, $password: String!) {
                login(email: $email, password: $password) {
                  access_token
                  token_type
                  expires_in
                  user {
                    id
                    nom
                    prenom
                    email
                    matricule
                    department
                    departmentId
                    isValidator
                    isSuperAdmin
                    role
                    modules {
                      id
                      name
                    }
                  }
                }
              }
            `,
            variables: {
              email,
              password,
            },
          });

          console.log("📤 Sending request to GraphQL...");
          
          let res;
          try {
            res = await fetch(apiUrl, {
              method: "POST",
              headers: { 
                "Content-Type": "application/json",
                "Accept": "application/json",
              },
              body,
            });
            console.log("✅ Fetch succeeded");
          } catch (fetchErr) {
            console.error("❌ FETCH ERROR:", fetchErr);
            throw fetchErr;
          }

          console.log("📥 Response status:", res.status);
          
          let responseText;
          try {
            responseText = await res.text();
            console.log("📋 Raw response text length:", responseText.length);
            console.log("📋 Raw response:", responseText.substring(0, 500));
          } catch (textErr) {
            console.error("❌ Failed to read response text:", textErr);
            throw textErr;
          }
          
          let data;
          try {
            data = JSON.parse(responseText);
            console.log("✅ JSON parsed successfully");
          } catch (e) {
            console.error("❌ Failed to parse JSON:", e);
            console.error("Response text was:", responseText);
            return null;
          }
          
          if (data.errors) {
            console.error("❌ GraphQL errors:", JSON.stringify(data.errors, null, 2));
            return null;
          }

          const user = data.data?.login?.user;
          const token = data.data?.login?.access_token;

          if (!user || !token) {
            console.error("❌ Missing user or token in response:", { user, token: !!token });
            console.error("📋 Full response:", JSON.stringify(data, null, 2));
            return null;
          }

          console.log("✅ Authenticated user:", user.email);

          return {
            id: String(user.id),
            nom: user.nom || "",
            prenom: user.prenom || "",
            email: user.email || "",
            matricule: user.matricule || "",
            role: user.role || "employe",
            department: user.department || "",
            departmentId: user.departmentId ?? "",
            isValidator: Boolean(user.isValidator),
            isSuperAdmin: Boolean(user.isSuperAdmin),
            accessToken: token,
            modules: user.modules || [],
          };
        } catch (err) {
          console.error("❌ EXCEPTION in authorize():", err);
          if (err instanceof Error) {
            console.error("   Error message:", err.message);
            console.error("   Stack:", err.stack);
          }
          return null;
        }
      }
      
      ,
    }),
  ],
  pages: {
    signIn: '/', // Redirect to login page
  },
  session: {
    strategy: 'jwt', // Use JWT for session management
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        console.log("🧠 JWT callback - user:", user);
        return {
          ...token,
          id: user.id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          matricule: user.matricule,
          role: user.role,
          department: user.department,
          departmentId: user.departmentId ?? "",
          isValidator: Boolean(user.isValidator),
          isSuperAdmin: Boolean(user.isSuperAdmin),
          accessToken: user.accessToken,
          modules: user.modules || [],

        };
      }
      console.log("🧠 JWT callback - token (no new user):", token);
      return token;
    }
    
    
    ,
    async session({ session, token }) {
      console.log("💾 SESSION callback - token:", token);
      session.user = {
        id: token.id as string,
        nom: token.nom as string,
        prenom: token.prenom as string,
        email: token.email as string,
        matricule: token.matricule as string,
        role: token.role as string,
        department: token.department as string,
        departmentId: token.departmentId as string,
        isValidator: token.isValidator as boolean,
        isSuperAdmin: token.isSuperAdmin as boolean,
        accessToken: token.accessToken as string,
        modules: (token.modules as { id: number; name: string }[]) || [],

      };
      console.log("💾 SESSION callback - session.user:", session.user);
      return session;
    }
    
    
    ,
  },
  
  
  secret: process.env.NEXTAUTH_SECRET, // Secret for signing tokens
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST }; // Export GET and POST methods