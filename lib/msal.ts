import { PublicClientApplication } from "@azure/msal-browser";

export const msalInstance = new PublicClientApplication({
  auth: {
    clientId: process.env.NEXT_PUBLIC_MICROSOFT_CLIENT_ID!,
    authority: "https://login.microsoftonline.com/common",
    redirectUri: process.env.NEXT_PUBLIC_APP_URL,
    postLogoutRedirectUri: process.env.NEXT_PUBLIC_APP_URL,
  },
});

await msalInstance.initialize();

export const loginRequest = {
  scopes: ["openid", "profile", "email", "User.Read", "Files.ReadWrite"],
  prompt: "select_account",
};
