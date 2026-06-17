export async function graphFetch(
  accessToken: string,
  url: string,
  options?: RequestInit
) {
  return fetch(
    `https://graph.microsoft.com/v1.0${url}`,
    {
      ...options,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(options?.headers ?? {}),
      },
    }
  );
}