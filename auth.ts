import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "@/lib/auth/auth.config";
import { LoginSchema } from "@/schemas/auth.schema";
import { userRepository } from "@/server/modules/user/user.repository";
import { verifyPassword } from "@/lib/password";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";

// Compared against when the email is unknown so response time doesn't reveal
// whether an account exists.
const DUMMY_HASH =
  "$2b$10$vPaMD.hUMUGjSvJ6bTZo6.EGuZ2C23B9JNThXvtHfe2HjGj0cqiRy";

const RECHECK_MS = 60 * 1000;

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  callbacks: {
    ...authConfig.callbacks,
    async jwt({ token, user, trigger }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.departmentId = user.departmentId;
        token.tokenVersion = user.tokenVersion;
        token.checkedAt = Date.now();
        return token;
      }

      const stale =
        !token.checkedAt || Date.now() - token.checkedAt > RECHECK_MS;

      if (token.id && (trigger === "update" || stale)) {
        const fresh = await userRepository.findById(token.id);

        // Deleted, deactivated, or signed out everywhere (password reset).
        if (
          !fresh ||
          !fresh.isActive ||
          fresh.tokenVersion !== token.tokenVersion
        ) {
          return null;
        }

        token.name = fresh.fullName;
        token.email = fresh.email;
        token.role = fresh.role;
        token.departmentId = fresh.departmentId;
        token.checkedAt = Date.now();
      }
      return token;
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, request) {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();
        const ip = clientIp(request.headers);
        const byEmail = `login:email:${email}`;
        const byIp = `login:ip:${ip}`;

        // 5 attempts / 15 min per account, 20 / 15 min per IP.
        const window = { windowMs: 15 * 60 * 1000 };
        if (
          !rateLimit(byEmail, { limit: 5, ...window }).ok ||
          !rateLimit(byIp, { limit: 20, ...window }).ok
        ) {
          return null;
        }

        const user = await userRepository.findByEmail(parsed.data.email);
        const ok = await verifyPassword(
          parsed.data.password,
          user?.passwordHash ?? DUMMY_HASH,
        );
        if (!user || !ok || !user.isActive) return null;

        resetRateLimit(byEmail);

        return {
          id: user.id,
          email: user.email,
          name: user.fullName,
          role: user.role,
          departmentId: user.departmentId,
          tokenVersion: user.tokenVersion,
        };
      },
    }),
  ],
});
