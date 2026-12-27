import { createClient, OAuthStrategy } from "@wix/sdk";
import { products, collections } from "@wix/stores";
import { currentCart } from "@wix/ecom";
import { cookies } from "next/headers";
import { members } from "@wix/members";
import { SESSION_COOKIE, parseSession } from "@/lib/sessionCookie";

// Cache the anonymous access token for 30 minutes to avoid re-fetching on every request
let cachedAnonToken: { value: string; expiresAt: number } | null = null;

const readRefreshToken = () => {
  try {
    return parseSession(cookies().get(SESSION_COOKIE)?.value) || {};
  } catch {
    return {};
  }
};

export const wixClientServer = async () => {
  const refreshToken = readRefreshToken();

  // Visitors also carry a refreshToken cookie (set by middleware so their cart
  // survives a refresh); only a member token needs a per-user session here.
  const isMember = refreshToken?.role === "member" && !!refreshToken?.value;

  // For anonymous users, reuse cached access token if still valid
  const now = Math.floor(Date.now() / 1000);
  const accessToken =
    !isMember && cachedAnonToken && cachedAnonToken.expiresAt > now + 60
      ? cachedAnonToken
      : { value: "", expiresAt: 0 };

  const wixClient = createClient({
    modules: {
      products,
      collections,
      members,
      currentCart,
    },
    auth: OAuthStrategy({
      clientId: process.env.NEXT_PUBLIC_WIX_CLIENT_ID!,
      tokens: {
        refreshToken: isMember ? refreshToken : {},
        accessToken,
      },
    }),
  });

  // After client is created, cache the token it generates for anonymous users
  if (!isMember && accessToken.value === "") {
    try {
      const tokens = await wixClient.auth.generateVisitorTokens();
      if (tokens?.accessToken) {
        cachedAnonToken = tokens.accessToken;
      }
    } catch {
      // ignore — will just re-fetch next time
    }
  }

  return wixClient;
};
