import { members } from "@wix/members";
import { wixClientServer } from "./wixClientServer";

// The logged-in Wix member for this request (read from the refreshToken cookie),
// or null for visitors. API routes use this instead of trusting ids sent by the browser.
export async function getCurrentMember() {
  try {
    const wixClient = await wixClientServer();
    if (!wixClient.auth.loggedIn()) return null;
    const res = await wixClient.members.getCurrentMember({
      fieldsets: [members.Set.FULL],
    });
    const member = res?.member;
    if (!member?.contactId) return null;
    return member;
  } catch {
    return null;
  }
}

// Orders, users and reviews in MongoDB are keyed by the member's contactId.
export async function getCurrentUserId() {
  const member = await getCurrentMember();
  return member?.contactId || null;
}
