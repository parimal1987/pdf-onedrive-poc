"use client";

import { useEffect } from "react";
import { MsalProvider } from "@azure/msal-react";
import { msalInstance } from "@/lib/msal";

export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    async function init() {
      try {
        const response =
          await msalInstance.handleRedirectPromise();
        if (response?.account) {
          msalInstance.setActiveAccount(response.account);

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
          return;
        }
        const account = msalInstance.getAllAccounts()[0];

        if (account) {
          msalInstance.setActiveAccount(account);
        }
      } catch (error) {
        console.error("MSAL redirect handling error:", error);
      }
    }

    init();
  }, []);

  return (
    <MsalProvider instance={msalInstance}>
      {children}
    </MsalProvider>
  );
}