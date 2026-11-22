import type { NextAuthConfig } from "next-auth";
import type { JWT } from "next-auth/jwt";

export const authConfig = {
  pages: { signIn: "/login" },
  session: {
    strategy: "jwt",
    maxAge: 30 * 60,
    updateAge: 5 * 60,
  },
  callbacks: {
    authorized({ auth, request }) {
      const isLoggedIn = !!auth?.user;
      const { pathname } = request.nextUrl;
      const isProtected =
        pathname.startsWith("/admin") ||
        pathname.startsWith("/settings") ||
        pathname.startsWith("/supervisor") ||
        pathname.startsWith("/attache");

      if (!isProtected) return true;
      if (!isLoggedIn) return false;

      if (pathname.startsWith("/admin") && auth.user.role !== "ADMIN")
        return false;
      if (pathname.startsWith("/supervisor") && auth.user.role !== "SUPERVISOR")
        return false;
      if (pathname.startsWith("/attache") && auth.user.role !== "ATTACHE")
        return false;

      return true;
    },

    async jwt({ token, user }: { token: JWT; user?: any }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.departmentId = user.departmentId;
      }
      return token;
    },

    async session({ session, token }: { session: any; token: JWT }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.departmentId = token.departmentId;
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
