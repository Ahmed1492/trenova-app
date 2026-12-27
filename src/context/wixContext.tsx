"use client";
import { createClient, OAuthStrategy } from "@wix/sdk";
import { products, collections } from "@wix/stores";
import { currentCart } from "@wix/ecom";
import Cookies from "js-cookie";
import { createContext, ReactNode } from "react";
import { members } from "@wix/members";
import { SESSION_COOKIE, parseSession } from "@/lib/sessionCookie";

// The cookie may not be ours: cookies are shared by every app on the same host
// (e.g. all localhost ports), so fall back to a visitor session if it's invalid.
const getRefreshToken = () => {
  try {
    return parseSession(Cookies.get(SESSION_COOKIE)) || {};
  } catch {
    return {};
  }
};

const refreshToken = getRefreshToken();

const wixClient = createClient({
  modules: {
    products,
    collections,
    currentCart,
  },
  auth: OAuthStrategy({
    clientId: process.env.NEXT_PUBLIC_WIX_CLIENT_ID!,
    tokens: {
      refreshToken,
      accessToken: { value: "", expiresAt: 0 },
    },
  }),
});

export type WixClientType = typeof wixClient; // Renamed type
export const MyWixClientContext = createContext<WixClientType>(wixClient);

export const WixClientContextProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  return (
    <MyWixClientContext.Provider value={wixClient}>
      {children}
    </MyWixClientContext.Provider>
  );
};
