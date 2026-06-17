"use client";

import { useEffect } from "react";
import { useMsal } from "@azure/msal-react";
import { loginRequest } from "@/lib/msal";
import { Button } from "@/components/ui/button";

export default function MicrosoftLogin() {
  const { instance, accounts } = useMsal();

  const user = accounts[0];

  useEffect(() => {
    const account = instance.getAllAccounts()[0];

    if (account) {
      instance.setActiveAccount(account);
    }
  }, [instance]);

  async function login() {
    try {
      await instance.loginRedirect({
        ...loginRequest,
        prompt: "select_account",
      });
    } catch (error) {
      console.error("Microsoft login failed:", error);
    }
  }

  async function logout() {
    try {
      instance.setActiveAccount(null);
      const accounts = instance.getAllAccounts();

      accounts.forEach((account) => {
        instance.getLogger(); 
        instance.setActiveAccount(null);
      });

      sessionStorage.clear();

      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith("msal")) {
          localStorage.removeItem(key);
        }
      });

      console.log("Logout completed");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  }

  if (user) {
    return (
      <div className="flex items-center gap-3">
        <span className="text-sm">{user.username}</span>
        <Button variant="outline" onClick={logout}>
          Logout
        </Button>
      </div>
    );
  }

  return <Button onClick={login}>Connect OneDrive</Button>;
}