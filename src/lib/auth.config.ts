import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe auth config shared by middleware and the full server config.
 * Must not import bcrypt or Prisma — middleware runs on the Edge runtime.
 */
export const authConfig = {
  // Required for self-hosted dev servers reached from a non-localhost origin
  // (LAN IP, forwarded port, container hostname, etc.) — without it Auth.js
  // throws an "UntrustedHost" error for requests whose Host header doesn't
  // match AUTH_URL/NEXTAUTH_URL.
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [],
  callbacks: {
    authorized({ auth }) {
      return !!auth?.user;
    },
  },
} satisfies NextAuthConfig;
