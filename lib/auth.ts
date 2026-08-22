// ============================================================================
// AUTH
// ----------------------------------------------------------------------------
// Single-owner portfolio: there's exactly one real account (you). NextAuth
// issues a signed, httpOnly session cookie on login — that's what makes
// `/dashboard/*` and private content genuinely inaccessible to visitors,
// unlike hiding elements with CSS. Every dashboard API route below calls
// requireSession() and returns 401 if there's no valid session — enforced
// on the server, not trusted from the client.
// ============================================================================

import { NextAuthOptions, getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";

export const authOptions: NextAuthOptions = {
  session: { strategy: "jwt" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;
        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user) return null;
        const valid = await bcrypt.compare(credentials.password, user.passwordHash);
        if (!valid) return null;
        return { id: user.id, email: user.email };
      },
    }),
  ],
  pages: { signIn: "/login" },
  callbacks: {
    // Without these, session.user.id (used throughout the API routes below
    // and in every dashboard page) would be undefined — NextAuth only puts
    // the user id on `token.sub` by default, not on the session object.
    async jwt({ token, user }) {
      if (user) token.id = (user as any).id;
      return token;
    },
    async session({ session, token }) {
      if (session.user) (session.user as any).id = token.id ?? token.sub;
      return session;
    },
  },
};

/** Call at the top of any dashboard/private API route. Throws a Response if unauthenticated. */
export async function requireSession() {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    throw new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401 });
  }
  return session;
}
