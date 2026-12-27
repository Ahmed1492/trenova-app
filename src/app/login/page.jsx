"use client";
import { useWixClient } from "@/hooks/useWixClient";
import { useState } from "react";
import { useCartStore } from "@/hooks/userCartStore";
import { LoginState } from "@wix/sdk";
import Cookies from "js-cookie";
import { SESSION_COOKIE } from "@/lib/sessionCookie";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Logo from "@/components/Logo";
import { useInvisibleRecaptcha, useCheckboxRecaptcha } from "@/hooks/useInvisibleRecaptcha";

const PHOTO =
  "https://images.pexels.com/photos/3735641/pexels-photo-3735641.jpeg?auto=compress&cs=tinysrgb&w=1920";
const FIELD =
  "w-full min-h-[48px] px-4 rounded-xl border border-[#DCD5DD] bg-white text-[#17131A] text-base outline-none focus:border-[#17131A] focus:ring-2 focus:ring-[#F5D3DF] transition";
const LABEL = "block mb-2 text-[15px] font-semibold text-[#17131A]";
const TEXT_LINK = "font-semibold text-[#B8234F] underline underline-offset-4 hover:text-[#7E1536]";

export default function LoginPage() {
  const [mode, setMode] = useState("login"); // login | register | resetPassword | emailCode
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [emailCode, setEmailCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const wixClient = useWixClient();
  const router = useRouter();
  const { getCart, moveGuestCartToUser } = useCartStore();
  // Wix requires reCAPTCHA: a ticked checkbox to sign up, an invisible check to sign in
  const { container: captchaRef, getToken } = useInvisibleRecaptcha(wixClient.auth.captchaInvisibleSiteKey);
  const signupCaptcha = useCheckboxRecaptcha(wixClient.auth.captchaVisibleSiteKey);

  // Read the visitor cart before the session switches to the member, then add
  // those items to the member's cart so nothing added as a guest is lost.
  const finishLogin = async (sessionToken) => {
    let guestItems = [];
    try {
      const guestCart = await wixClient.currentCart.getCurrentCart();
      guestItems = (guestCart?.lineItems || []).map((item) => ({
        catalogReference: item.catalogReference,
        quantity: item.quantity,
      }));
    } catch {
      // no visitor cart yet
    }
    // Wix only hands the tokens to addresses listed in its Headless settings
    // (e.g. http://localhost:3000); from any other address this never finishes.
    const tokens = await Promise.race([
      wixClient.auth.getMemberTokensForDirectLogin(sessionToken),
      new Promise((_, reject) =>
        setTimeout(() => reject(new Error("DIRECT_LOGIN_TIMEOUT")), 20000)
      ),
    ]);
    wixClient.auth.setTokens(tokens);
    Cookies.set(SESSION_COOKIE, JSON.stringify(tokens.refreshToken), { expires: 2 });
    await moveGuestCartToUser(wixClient, guestItems);
    await getCart(wixClient);
    router.push("/");
    router.refresh();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (mode === "register" && !signupCaptcha.token) {
      setError("Please tick \"I'm not a robot\" first.");
      return;
    }
    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      let response;
      let captchaTokens;
      if (mode === "register") {
        captchaTokens = { recaptchaToken: signupCaptcha.token };
      } else if (mode === "login") {
        try {
          captchaTokens = { invisibleRecaptchaToken: await getToken() };
        } catch {
          // reCAPTCHA blocked or unavailable: try anyway; Wix says if it is required
        }
      }
      if (mode === "login") {
        response = await wixClient.auth.login({ email, password, captchaTokens });
      } else if (mode === "register") {
        response = await wixClient.auth.register({
          email,
          password,
          profile: { nickname: username },
          captchaTokens,
        });
      } else if (mode === "resetPassword") {
        // takes the address itself (it was given an object), plus where to return
        response = await wixClient.auth.sendPasswordResetEmail(email, `${window.location.origin}/login`);
      } else if (mode === "emailCode") {
        response = await wixClient.auth.processVerification({ verificationCode: emailCode });
      }

      if (response?.loginState === LoginState.SUCCESS) {
        setMessage("Success! Redirecting...");
        await finishLogin(response.data.sessionToken);
      } else if (response?.loginState === LoginState.EMAIL_VERIFICATION_REQUIRED) {
        // New accounts must confirm their email; this state used to be ignored
        setMode("emailCode");
        setMessage("We sent a code to your email. Enter it below.");
      } else if (response?.loginState === LoginState.OWNER_APPROVAL_REQUIRED) {
        setMessage("Your account is waiting for the store owner's approval.");
      } else if (response?.loginState === LoginState.FAILURE) {
        const code = response.errorCode;
        if (code === "invalidEmail" || code === "invalidPassword") setError("Invalid email or password.");
        else if (code === "emailAlreadyExists") setError("Email already registered. Please log in.");
        else if (code === "resetPassword") setMessage("Check your email to reset your password.");
        else if (code === "missingCaptchaToken" || code === "invalidCaptchaToken")
          setError("We couldn't confirm you're not a robot. Please try again, and allow google.com if you use a blocker.");
        else if (mode === "emailCode") setError("That code is not valid. Please check it and try again.");
        else setError("Something went wrong. Please try again.");
      } else if (mode === "resetPassword") {
        setMessage("Reset link sent! Check your inbox.");
      }
    } catch (err) {
      if (err?.message === "DIRECT_LOGIN_TIMEOUT") {
        setMessage("");
        setError(
          `Your password was accepted, but sign-in couldn't finish: Wix doesn't allow this address (${window.location.origin}). Open the site at http://localhost:3000, or add this address in Wix Headless settings.`
        );
      } else if (err?.details?.applicationError?.code === "MEMBER_ALREADY_EXISTS" || err?.status === 409) {
        setError("Email already registered. Please log in.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      if (mode === "register") signupCaptcha.reset(); // each token works only once
      setIsLoading(false);
    }
  };

  const titles = {
    login: { heading: "Welcome back", sub: "Sign in to your account to continue" },
    register: { heading: "Create account", sub: "Save your details and track your orders" },
    resetPassword: { heading: "Forgot password?", sub: "Enter your email and we'll send a reset link" },
    emailCode: { heading: "Check your email", sub: "Enter the verification code we sent you" },
  };

  const switchTo = (next) => {
    setMode(next);
    setError("");
    setMessage("");
  };

  return (
    <main className="relative min-h-[calc(100vh-72px)] px-4 py-12 sm:py-16 flex items-center justify-center">
      <Image src={PHOTO} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-[#17131A]/30" aria-hidden="true" />

      <div className="relative w-full max-w-[440px] rounded-[20px] bg-white p-7 sm:p-10 text-[#17131A] shadow-[0_24px_60px_rgba(23,19,26,0.25)]">
        <Logo className="mb-8" />
        <h1 className="text-[32px] sm:text-[36px] font-semibold leading-tight tracking-[-0.04em]">{titles[mode].heading}</h1>
        <p className="mt-1.5 mb-7 text-[17px] text-[#57505A]">{titles[mode].sub}</p>

        <form onSubmit={handleSubmit} className="grid gap-4">
          {/* Invisible reCAPTCHA required by Wix; shows Google's small badge */}
          <div ref={captchaRef} />
          {mode === "register" && (
            <label>
              <span className={LABEL}>Username</span>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required autoComplete="nickname" className={FIELD} />
            </label>
          )}

          {mode !== "emailCode" && (
            <label>
              <span className={LABEL}>Email</span>
              <input
                type="email"
                value={email}
                placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                className={FIELD}
              />
            </label>
          )}

          {(mode === "login" || mode === "register") && (
            <div>
              <label htmlFor="password" className={LABEL}>Password</label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  className={`${FIELD} pr-20`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((p) => !p)}
                  aria-pressed={showPassword}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 min-h-[40px] px-3 rounded-lg text-[15px] font-semibold text-[#B8234F] hover:bg-[#F5F2F5]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              {mode === "login" && (
                <div className="mt-2.5 text-right">
                  <button type="button" onClick={() => switchTo("resetPassword")} className={`${TEXT_LINK} text-[15px]`}>
                    Forgot password?
                  </button>
                </div>
              )}
            </div>
          )}

          {mode === "emailCode" && (
            <label>
              <span className={LABEL}>Verification code</span>
              <input
                type="text"
                inputMode="numeric"
                value={emailCode}
                onChange={(e) => setEmailCode(e.target.value)}
                required
                autoComplete="one-time-code"
                className={`${FIELD} text-center text-lg tracking-widest`}
              />
            </label>
          )}

          {error && (
            <p role="alert" className="px-4 py-3 rounded-xl bg-[#FDE4E2] text-[15px] font-semibold text-[#B42318]">{error}</p>
          )}
          {message && (
            <p role="status" className="px-4 py-3 rounded-xl bg-[#DCF5E4] text-[15px] font-semibold text-[#166534]">{message}</p>
          )}

          {/* "I'm not a robot" checkbox, required by Wix to create an account.
              Always mounted (hidden outside sign-up) so the widget renders once. */}
          <div className={mode === "register" ? "min-h-[78px]" : "hidden"}>
            <div ref={signupCaptcha.container} />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="mt-2 w-full min-h-[50px] rounded-xl bg-[#D02E64] hover:bg-[#B8234F] text-white font-semibold transition-colors disabled:opacity-70"
          >
            {isLoading
              ? "Please wait…"
              : { login: "Sign in", register: "Create account", resetPassword: "Send reset link", emailCode: "Verify" }[mode]}
          </button>
        </form>

        <p className="mt-6 text-center text-[16px] text-[#57505A]">
          {mode === "login" && (
            <>New to Trenova? <button type="button" onClick={() => switchTo("register")} className={TEXT_LINK}>Create an account</button></>
          )}
          {mode === "register" && (
            <>Already have an account? <button type="button" onClick={() => switchTo("login")} className={TEXT_LINK}>Sign in</button></>
          )}
          {(mode === "resetPassword" || mode === "emailCode") && (
            <button type="button" onClick={() => switchTo("login")} className={TEXT_LINK}>Back to sign in</button>
          )}
        </p>
      </div>
    </main>
  );
}
