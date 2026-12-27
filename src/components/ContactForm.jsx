"use client";
import { useState } from "react";
import { BTN, FIELD } from "@/components/ui";

const SUBJECTS = ["Order issue", "Return and refund", "Product question", "Shipping", "Other"];
const TO = "ttesttt@gmail.com";

// There is no mail server behind the store, so the message opens in the
// visitor's own email app, already addressed and filled in.
export default function ContactForm() {
  const [form, setForm] = useState({ first: "", last: "", email: "", subject: SUBJECTS[0], message: "" });
  const [error, setError] = useState("");
  const [opened, setOpened] = useState(false);

  const onChange = (e) => {
    setError("");
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    if (!form.message.trim()) return setError("Please write a message.");
    const name = `${form.first} ${form.last}`.trim();
    const details = [name && `Name: ${name}`, form.email.trim() && `Email: ${form.email.trim()}`].filter(Boolean);
    const body = [form.message.trim(), ...(details.length ? ["", ...details] : [])].join("\n");
    window.location.href = `mailto:${TO}?subject=${encodeURIComponent(form.subject)}&body=${encodeURIComponent(body)}`;
    setOpened(true);
  };

  const label = "block mb-2 text-[15px] font-semibold";

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <div className="grid sm:grid-cols-2 gap-4">
        <label>
          <span className={label}>First name</span>
          <input name="first" value={form.first} onChange={onChange} autoComplete="given-name" className={FIELD} />
        </label>
        <label>
          <span className={label}>Last name</span>
          <input name="last" value={form.last} onChange={onChange} autoComplete="family-name" className={FIELD} />
        </label>
      </div>
      <label>
        <span className={label}>Email</span>
        <input name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" className={FIELD} />
      </label>
      <label>
        <span className={label}>Subject</span>
        <select name="subject" value={form.subject} onChange={onChange} className={`${FIELD} cursor-pointer`}>
          {SUBJECTS.map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>
        <span className={label}>Message</span>
        <textarea
          name="message"
          rows={5}
          value={form.message}
          onChange={onChange}
          placeholder="Tell us how we can help..."
          className={`${FIELD} py-3 resize-y`}
        />
      </label>
      {error && <p className="text-[15px] font-semibold text-[#B42318]" role="alert">{error}</p>}
      <div>
        <button type="submit" className={BTN}>Send message</button>
        <p className="mt-3 text-[15px] text-[#57505A]" role="status">
          {opened
            ? `Your email app should open with the message ready to send. If it doesn't, write to ${TO}.`
            : "This opens your email app with the message ready to send."}
        </p>
      </div>
    </form>
  );
}
