import NextAuth, { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import type { JWT } from 'next-auth/jwt';
import type { Session, User } from 'next-auth';

// Extend the User type to include `id`
declare module 'next-auth' {
  interface User {
    id: string;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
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

        // Simplified login logic (Replace with your backend authentication logic)
        if (email === 'test@gmail.com' && password === 'pass') {
          return { id: '1', name: 'User1', email: 'test@gmail.com' }; // Include id
        }
        return null; // Invalid credentials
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
      console.log('JWT Callback - Token before:', token);
      if (user) {
        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        console.log('JWT Callback - Token updated with user info:', token);
      }
      return token;
    },
    async session({ session, token }) {
      console.log('Session Callback - Token:', token);
      if (token) {
        session.user = {
          id: token.id as string,
          name: token.name as string,
          email: token.email as string,
        };
        console.log('Session Callback - Session updated:', session);
      }
      return session;
    },
  },
  
  secret: process.env.NEXTAUTH_SECRET, // Secret for signing tokens
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST }; // Export GET and POST methods
