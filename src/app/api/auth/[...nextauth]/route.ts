import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Facebook from "next-auth/providers/facebook";
import { odooApiUrl } from "@/lib/server/odoo";

const { handlers } = NextAuth({
  secret: process.env.NEXTAUTH_SECRET,
  // Necesario fuera de Vercel (servidor propio, localhost): acepta la dirección de la propia web
  trustHost: true,
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Facebook({
      clientId: process.env.FACEBOOK_CLIENT_ID!,
      clientSecret: process.env.FACEBOOK_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (account && user) {
        try {
          const res = await fetch(
            `${odooApiUrl()}/auth/oauth-login`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                // Secreto compartido con Odoo (KORA_OAUTH_SECRET): solo NextAuth puede usar este login
                "X-Kora-OAuth-Secret": process.env.KORA_OAUTH_SECRET ?? "",
              },
              // Odoo comprueba este token con Google/Facebook y saca de ahí el email, nombre y foto
              body: JSON.stringify({
                provider: account.provider,
                accessToken: account.access_token,
              }),
            }
          );
          if (res.ok) {
            const data = await res.json();
            token.backendToken = data.token;
          } else {
            console.error("Odoo rechazó el login social:", res.status, await res.text());
          }
        } catch (e) {
          console.error("No se pudo conectar con Odoo para el login social:", e);
        }
      }
      return token;
    },
    // El token de Odoo NO se pasa a la sesión de NextAuth (la página podría leerla):
    // /api/auth/oauth-complete lo saca del JWT cifrado de NextAuth en el servidor.
    async session({ session }) {
      return session;
    },
  },
  pages: { signIn: "/auth" },
});

export const GET = handlers.GET;
export const POST = handlers.POST;
