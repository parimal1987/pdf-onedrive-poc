import { msalInstance, loginRequest } from "./msal";

import { InteractionRequiredAuthError } from "@azure/msal-browser";

export async function uploadPdfToOneDrive(
  fileName: string,
  file: ArrayBuffer,
  mimeType: string,
) {
  let account = msalInstance.getActiveAccount();

  if (!account) {
    account = msalInstance.getAllAccounts()[0];
  }

  if (!account) {
    sessionStorage.setItem(
      "pendingUpload",
      JSON.stringify({
        fileName,
        mimeType,
      }),
    );

    msalInstance.loginRedirect({
      ...loginRequest,
      prompt: "select_account",
    });
    return;
  }

  let tokenResponse;

  try {
    tokenResponse = await msalInstance.acquireTokenSilent({
      ...loginRequest,
      account,
    });
  } catch (error) {
    if (error instanceof InteractionRequiredAuthError) {
      sessionStorage.setItem(
        "pendingUpload",
        JSON.stringify({
          fileName,
          mimeType,
        }),
      );

      msalInstance.acquireTokenRedirect({
        ...loginRequest,
        account,
      });

      return;
    }

    throw error;
  }

  const accessToken = tokenResponse.accessToken;

  await ensureFolder(accessToken);

  const response = await fetch(
    `https://graph.microsoft.com/v1.0/me/drive/root:/MyApp Downloads/${encodeURIComponent(
      fileName,
    )}:/content`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": mimeType,
      },
      body: file,
    },
  );

  if (!response.ok) {
    const err = await response.text();
    console.error("OneDrive upload error:", err);
    throw new Error("Failed to upload PDF to OneDrive.");
  }

  const data = await response.json();

  return {
    id: data.id,
    name: data.name,
    webUrl: data.webUrl || null,
  };
}

async function ensureFolder(accessToken: string) {
  const folderName = "MyApp Downloads";

  const check = await fetch(
    `https://graph.microsoft.com/v1.0/me/drive/root:/${folderName}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    },
  );

  if (check.ok) return;

  await fetch(`https://graph.microsoft.com/v1.0/me/drive/root/children`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: folderName,
      folder: {},
      "@microsoft.graph.conflictBehavior": "rename",
    }),
  });
}
