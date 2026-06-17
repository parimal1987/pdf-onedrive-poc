import NextAuth from "next-auth";
import MicrosoftEntraID from "next-auth/providers/microsoft-entra-id";

async function refreshAccessToken(token: any) {
  try {
    const response = await fetch(
      "https://login.microsoftonline.com/common/oauth2/v2.0/token",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          client_id:
            process.env.AUTH_MICROSOFT_ENTRA_ID_ID!,
          client_secret:
            process.env.AUTH_MICROSOFT_ENTRA_ID_SECRET!,
          grant_type: "refresh_token",
          refresh_token:
            token.refreshToken,
        }),
      }
    );

    const refreshedTokens =
      await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    return {
      ...token,
      accessToken:
        refreshedTokens.access_token,
      expiresAt:
        Date.now() +
        refreshedTokens.expires_in *
          1000,
      refreshToken:
        refreshedTokens.refresh_token ??
        token.refreshToken,
    };
  } catch (error) {
    console.error(
      "Refresh Access Token Error",
      error
    );

    return {
      ...token,
      error: "RefreshAccessTokenError",
    };
  }
}

export const {
  handlers,
  auth,
  signIn,
  signOut,
} = NextAuth({
  providers: [
    MicrosoftEntraID({
      authorization: {
        params: {
          scope:
            "openid profile email offline_access User.Read Files.ReadWrite",
        },
      },
    }),
  ],

  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },

  callbacks: {
    async jwt({ token, account }) {
      if (account) {
        return {
          ...token,
          accessToken:
            account.access_token,
          refreshToken:
            account.refresh_token,
          expiresAt:
            Date.now() +
            (account.expires_in ?? 3600) *
              1000,
        };
      }

      if (
        token.expiresAt &&
        Date.now() <
          Number(token.expiresAt)
      ) {
        return token;
      }

      return refreshAccessToken(token);
    },

    async session({
      session,
      token,
    }) {
      (session as any).accessToken =
        token.accessToken;

      (session as any).error =
        token.error;

      return session;
    },
  },
});