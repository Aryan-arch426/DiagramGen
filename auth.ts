import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Auth.js manages OAuth state, PKCE, CSRF protection and encrypted JWT sessions.
// Credentials are read only on the server by the Google provider.
export const { handlers, auth } = NextAuth({
  providers: [Google],
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
});
