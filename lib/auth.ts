import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import prisma from "@/lib/db";
import bcrypt from "bcrypt";

export const authOptions: AuthOptions = {
    providers: [
        CredentialsProvider({
            name: 'credentials',
            credentials: {
                email: { label: "Email", type: "email" },
                password: { label: "Password", type: "password" }
            },
            async authorize(credentials) {
                if (!credentials || !credentials.email || !credentials.password) return null;
                const user = await prisma.admin.findUnique({
                    where: { email: credentials.email }
                });
                if (!user) {
                    return null;
                }
                const isPasswordValid = await bcrypt.compare(credentials.password, user.password);
                if (isPasswordValid) {
                    return {
                        id: String(user.id),
                        name: user.name,
                        email: user.email,
                    };
                }
                return null;
            }
        })
    ],
    session: {
        strategy: 'jwt'
    },
    secret: process.env.NEXTAUTH_SECRET
}
