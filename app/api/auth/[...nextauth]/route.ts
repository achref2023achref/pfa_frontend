import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';

declare module 'next-auth' {
  interface User {
    id: string;
    nom: string;
    prenom: string;
    email: string;
    matricule: string;
    accessToken?: string; // Optional accessToken property
    role: string;         // <-- Add this
    department: string; 
  }

  interface Session {
    user: {
      id: string;
      nom: string;
      prenom: string;
      email: string;
      matricule: string;
      role: string;        // <-- Add this
      department: string;  // <-- And this
      accessToken?: string;
    };
  }
}

const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'text', placeholder: 'Email' },
        password: { label: 'Password', type: 'password', placeholder: 'Password' },
      },
      async authorize(credentials) {
        const { email, password } = credentials as { email: string; password: string };

        // Perform the GraphQL login mutation
        const res = await fetch('http://172.20.200.10/graphql', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            query: `
              mutation {
                login(email: "${email}", password: "${password}") {
                  access_token
                  token_type
                  expires_in
                  user {
                    id
                    nom
                    prenom
                    email
                    matricule
                    role           
                    department     
                  }
                }
              }
            `,
          }),
          
        });

        const data = await res.json();

        // Check for errors in the response
        if (data.errors) {
          console.error('Login failed:', data.errors);
          return null; // Invalid credentials
        }

        const user = data.data.login.user;
        const token = data.data.login.access_token;

        return {
          id: user.id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          matricule: user.matricule,
          role: user.role,            // <-- Add this
          department: user.department, // <-- And this
          accessToken: token as string | undefined,
        };
        
      },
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
        return {
          ...token,
          id: user.id,
          nom: user.nom,
          prenom: user.prenom,
          email: user.email,
          matricule: user.matricule,
          role: user.role,           // <-- Add this
          department: user.department, // <-- And this
          accessToken: user.accessToken,
        };
      }
      return token;
    }
    ,
    async session({ session, token }) {
      if (token) {
        session.user = {
          id: token.id as string,
          nom: token.nom as string,
          prenom: token.prenom as string,
          email: token.email as string,
          matricule: token.matricule as string,
          role: token.role as string,         // <-- Add this
          department: token.department as string, // <-- And this
          accessToken: token.accessToken as string | undefined,
        };
      }
      return session;
    }
    ,
  },
  
  
  secret: process.env.NEXTAUTH_SECRET, // Secret for signing tokens
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST }; // Export GET and POST methods