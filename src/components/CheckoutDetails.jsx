"use client";
import { useState } from "react";
import Link from "next/link";
import axios from "axios";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/hooks/userCartStore";
import { useWixClient } from "@/hooks/useWixClient";
import { useNotificationStore } from "../hooks/userNotificationsSrore";
import CartLines, { SummaryRows, cartTotal } from "@/components/CartLines";
import { BTN, BTN_SEC, BOX, FIELD, LINK } from "@/components/ui";

const COUNTRIES = [
  "Egypt", "United States", "United Kingdom", "Canada", "Germany",
  "France", "Saudi Arabia", "UAE", "Jordan", "Kuwait",
];
const PAYMENTS = ["Visa", "Mastercard", "PayPal"];
const STEPS = ["Contact", "Delivery", "Payment", "Review"];

function Field({ label, name, value, onChange, required, type = "text", autoComplete, placeholder }) {
  return (
    <label className="block">
      <span className="block mb-2 text-[15px] font-semibold">
        {label} {required ? <span className="text-[#B8234F]" aria-hidden="true">*</span> : <span className="font-normal text-[#57505A]">(optional)</span>}
      </span>
      <input
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className={FIELD}
      />
    </label>
  );
}

function Stepper({ step, reached, goTo }) {
  return (
    <ol className="grid grid-cols-4 gap-3 mb-8" aria-label="Checkout steps">
      {STEPS.map((label, i) => {
        const done = i <= reached;
        const content = (
          <>
            <span className={`block h-1 rounded-full mb-2.5 ${i <= step ? "bg-[#D02E64]" : "bg-[#E4DEE5]"}`} />
            <span className={`text-[15px] ${i === step ? "font-bold" : "font-medium"} ${done ? "text-[#17131A]" : "text-[#8A828C]"}`}>
              {i + 1}. <span className="hidden sm:inline">{label}</span>
              <span className="sm:hidden">{i === step ? label : ""}</span>
            </span>
          </>
        );
        return (
          <li key={label} aria-current={i === step ? "step" : undefined}>
            {done && i !== step ? (
              <button type="button" onClick={() => goTo(i)} className="w-full text-left">{content}</button>
            ) : (
              content
            )}
          </li>
        );
      })}
    </ol>
  );
}

function ReviewCard({ title, onEdit, children }) {
  return (
    <div className={`${BOX} !p-5 sm:!p-6`}>
      <div className="flex justify-between items-baseline mb-2.5">
        <h3 className="text-[17px] font-semibold">{title}</h3>
        <button type="button" onClick={onEdit} className={`${LINK} text-[15px]`}>
          Edit<span className="sr-only"> {title.toLowerCase()}</span>
        </button>
      </div>
      <div className="text-[16px] leading-relaxed text-[#57505A]">{children}</div>
    </div>
  );
}

const CheckoutDetails = ({ user, prefill }) => {
  const { cart, resetCart } = useCartStore();
  const wixClient = useWixClient();
  const router = useRouter();
  const { addNotification } = useNotificationStore();

  const [step, setStep] = useState(0);
  const [reached, setReached] = useState(0);
  const [payment, setPayment] = useState(PAYMENTS[0]);
  const [error, setError] = useState("");
  const [isLoading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form fields only. Items and total are read from the Wix cart on the server
  // when the order is placed, so they are never out of date.
  const [form, setForm] = useState({
    firstname: prefill?.firstname || "",
    lastname: prefill?.lastname || "",
    phone: prefill?.phone || "",
    email: prefill?.email || "",
    country: COUNTRIES[0], address: "", city: "", zip: "",
  });

  const items = cart?.lineItems || [];
  const total = cartTotal(cart);

  const onChange = (e) => {
    setError("");
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const goTo = (i) => {
    setError("");
    setStep(i);
    setReached((r) => Math.max(r, i));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const next = (e) => {
    e.preventDefault();
    if (step === 0 && (!form.firstname.trim() || !form.phone.trim())) {
      return setError("Please enter your first name and phone number.");
    }
    if (step === 1 && !form.address.trim()) {
      return setError("Please enter your street address.");
    }
    goTo(step + 1);
  };

  const notify = (bought) => {
    bought?.forEach((item) => {
      addNotification({
        id: `${user?.contactId}-${item.id}`,
        productId: item.id,
        slug: item.slug,
        productName: item.productName || "",
        productImage: item.img,
        message: `Thanks for buying ${(item.productName || "").slice(0, 6)}...! Drop a review?`,
        date: new Date().toLocaleString(),
      });
    });
  };

  const placeOrder = async () => {
    if (!items.length) return setError("Your cart is empty.");
    try {
      setLoading(true);
      setError("");
      // Make sure the customer has a record (used for profile and reviews)
      await axios.post("/api/createUser").catch(() => {});
      const address = [form.address, form.city, form.zip, form.country]
        .map((part) => part.trim())
        .filter(Boolean)
        .join(", ");
      const response = await axios.post("/api/createOrder", {
        receiverName: `${form.firstname} ${form.lastname}`.trim(),
        receiverEmail: form.email.trim() || user?.loginEmail,
        phone: form.phone,
        address,
      });
      const { orderId, selectedItem } = response.data.result;
      setSuccess(true);
      notify(selectedItem);
      await resetCart(wixClient);
      setTimeout(() => router.push(`/orders/${orderId}`), 1800);
    } catch (err) {
      console.log(err);
      setError(err?.response?.data?.error || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!items.length && !success) {
    return (
      <div className="py-16 text-center">
        <h1 className="text-[36px] font-semibold tracking-[-0.04em]">Your cart is empty</h1>
        <p className="mt-2 mb-7 text-[#57505A]">Add something to your cart to check out.</p>
        <Link href="/shop" className={BTN}>Browse products</Link>
      </div>
    );
  }

  if (success) {
    return (
      <div className="py-24 text-center" role="status">
        <h1 className="text-[36px] sm:text-[44px] font-semibold tracking-[-0.04em]">Order placed</h1>
        <p className="mt-2 text-[17px] text-[#57505A]">Thank you! Taking you to your order…</p>
      </div>
    );
  }

  const title = ["Your details", "Delivery address", "Payment", "Review your order"][step];

  return (
    <div>
      <h1 className="text-[36px] sm:text-[42px] font-semibold leading-tight tracking-[-0.04em]">{title}</h1>
      <p className="mt-1.5 mb-6 text-[17px] text-[#57505A]">
        Signed in as {user?.loginEmail}.
      </p>
      <Stepper step={step} reached={reached} goTo={goTo} />

      <div className="grid lg:grid-cols-[1fr_400px] gap-8 items-start">
        <div>
          {step < 3 ? (
            <form onSubmit={next} noValidate className={`${BOX} flex flex-col gap-5`}>
              {step === 0 && (
                <div className="grid sm:grid-cols-2 gap-5">
                  <Field label="First name" name="firstname" value={form.firstname} onChange={onChange} required autoComplete="given-name" />
                  <Field label="Last name" name="lastname" value={form.lastname} onChange={onChange} autoComplete="family-name" />
                  <Field label="Phone" name="phone" type="tel" value={form.phone} onChange={onChange} required autoComplete="tel" />
                  <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" placeholder={user?.loginEmail} />
                </div>
              )}
              {step === 1 && (
                <>
                  <label className="block">
                    <span className="block mb-2 text-[15px] font-semibold">Country or region</span>
                    <select name="country" value={form.country} onChange={onChange} className={`${FIELD} cursor-pointer`} autoComplete="country-name">
                      {COUNTRIES.map((c) => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                  <Field label="Street address" name="address" value={form.address} onChange={onChange} required autoComplete="street-address" />
                  <div className="grid sm:grid-cols-2 gap-5">
                    <Field label="City" name="city" value={form.city} onChange={onChange} autoComplete="address-level2" />
                    <Field label="Postal code" name="zip" value={form.zip} onChange={onChange} autoComplete="postal-code" />
                  </div>
                </>
              )}
              {step === 2 && (
                <fieldset>
                  <legend className="mb-3 text-[15px] font-semibold">How would you like to pay?</legend>
                  <div className="flex flex-col gap-3">
                    {PAYMENTS.map((p) => (
                      <label
                        key={p}
                        className={`flex items-center gap-3 min-h-[56px] px-4 rounded-xl border cursor-pointer transition-colors ${
                          payment === p ? "border-[#17131A] bg-[#F5F2F5]" : "border-[#D8D1D9] hover:border-[#17131A]"
                        }`}
                      >
                        <input type="radio" name="payment" checked={payment === p} onChange={() => setPayment(p)} className="w-[18px] h-[18px] accent-[#D02E64]" />
                        <span className="font-semibold">{p}</span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-4 text-[15px] text-[#57505A]">
                    This is a demo store: no payment is taken and no card details are needed.
                  </p>
                </fieldset>
              )}

              {error && <p className="text-[15px] font-semibold text-[#B42318]" role="alert">{error}</p>}

              <div className="flex flex-wrap gap-3 pt-1">
                <button type="submit" className={BTN}>Continue</button>
                {step > 0 && (
                  <button type="button" onClick={() => goTo(step - 1)} className={BTN_SEC}>Back</button>
                )}
              </div>
            </form>
          ) : (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <ReviewCard title="Contact" onEdit={() => goTo(0)}>
                  {`${form.firstname} ${form.lastname}`.trim()}<br />
                  {form.phone}<br />
                  {form.email.trim() || user?.loginEmail}
                </ReviewCard>
                <ReviewCard title="Delivery" onEdit={() => goTo(1)}>
                  {form.address}<br />
                  {[form.city, form.zip].filter((v) => v.trim()).join(" ")}
                  {(form.city.trim() || form.zip.trim()) && <br />}
                  {form.country}
                </ReviewCard>
                <ReviewCard title="Payment" onEdit={() => goTo(2)}>
                  {payment}<br />
                  No payment is taken (demo store)
                </ReviewCard>
              </div>
              <div className="pt-6">
                <CartLines items={items} editable={false} size="w-20 h-20" />
              </div>
              <Link href="/cart" className={`${LINK} inline-block mt-4`}>Change items in your cart</Link>
            </>
          )}
        </div>

        <aside className={`${BOX} lg:sticky lg:top-28`} aria-label="Order summary">
          <h2 className="mb-4 text-[22px] font-semibold tracking-[-0.04em]">
            Order summary <span className="text-[16px] font-medium text-[#57505A]">({items.length} {items.length === 1 ? "item" : "items"})</span>
          </h2>
          <SummaryRows total={total} />
          {step === 3 ? (
            <>
              {error && <p className="mt-4 text-[15px] font-semibold text-[#B42318]" role="alert">{error}</p>}
              <button type="button" onClick={placeOrder} disabled={isLoading} className={`${BTN} w-full mt-6 min-h-[56px] text-[17px]`}>
                {isLoading ? "Placing order…" : "Place order"}
              </button>
              <p className="mt-3 text-center text-sm text-[#57505A]">
                Demo store: orders are saved as &quot;pending&quot;.
              </p>
            </>
          ) : (
            <p className="mt-5 text-[15px] text-[#57505A]">You&apos;ll review everything before placing your order.</p>
          )}
        </aside>
      </div>
    </div>
  );
};

export default CheckoutDetails;
