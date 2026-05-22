import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
// import axios from "axios";
// import jwt from "jsonwebtoken";

// const url = process.env.URL_INSTANCE;
// const db_instance = process.env.DB_INSTANCE;
// const secretKey = process.env.NEXTAUTH_SECRET;

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      id: "credentials",
      credentials: {
        user_id: { label: "User", type: "number", placeholder: "jsmith" },
        fullname: { label: "Name", type: "text", placeholder: "jsmith" },
        session_id: { label: "Session", type: "text", placeholder: "jsmith" },
        csrf_token: { label: "Csrf", type: "text", placeholder: "jsmith" },
        check: { label: "Check", type: "text", placeholder: "jsmith" },
        email: { label: "Email", type: "text", placeholder: "jsmith" },
        taxpayer_id: {label: "Taxpayer", type: "number", placeholder: "jsmith"},
        taxpayer_session: {label: "Taxpayer", type: "number", placeholder: "jsmith"},
        profile: { label: "profile", type: "text", placeholder: "jsmith" },
        params: { label: "Params", type: "text", placeholder: "{}" },
      },

      // Se requiere hacer un SET de las credenciales para devolverlas a su valor original

      async authorize(credentials) {
        const data = {
          user_id: credentials?.user_id,
          fullname: credentials?.fullname,
          session_id: credentials?.session_id,
          csrf_token: credentials?.csrf_token,
          check: credentials?.check,
          email: credentials?.email,
          taxpayer_id: credentials?.taxpayer_id,
          taxpayer_session: credentials?.taxpayer_session,
          profile: credentials?.profile,
          params:  credentials?.params ? JSON.parse(credentials.params) : {},
        };
        console.log(data);
        if (data.check === "false") {
          throw new Error("check");
        }
        console.log("Usuario sesionado");

        return data;
      },
    }),
  ],
  pages: {
    signIn: "/", // Página de inicio de sesión
  },

  session: {
    strategy: "jwt", // Usar JWT para manejar la sesión
    maxAge: 12 * 60 * 60, //  12 horas en segundos
    updateAge: 60 * 60, // Renovar la sesión después de 1 hora de inactividad
  },

  jwt: {
    secret: process.env.NEXTAUTH_SECRET, // Clave secreta para firmar el JWT
    maxAge: 12 * 60 * 60, // 12 horas en segundos
  },

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.user = user; // Agregar los datos del usuario al token
      }
      return token;
    },

    async session({ session, token }) {
      session.user = token.user; // Agregar los datos del usuario a la sesión
      return session;
    },
  },

  secret: process.env.NEXTAUTH_SECRET, // Clave secreta para NextAuth
});

export { handler as GET, handler as POST };