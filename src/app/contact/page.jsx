import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import Icon from "@/components/Icon";
import { PAGE, TILE } from "@/components/ui";

export const metadata = { title: "Contact | Trenova" };

const PHOTO =
  "https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?auto=compress&cs=tinysrgb&w=1400";

const FAQS = [
  {
    q: "How long does shipping take?",
    a: "Standard shipping takes 3–7 business days. Express options are available at checkout.",
  },
  {
    q: "Can I return an item?",
    a: "Yes, we offer free returns within 30 days of purchase for all unused items.",
  },
  {
    q: "How do I track my order?",
    a: "Once your order ships, you'll receive a tracking link via email.",
  },
  {
    q: "Do you ship internationally?",
    a: "Yes! We ship to over 50 countries worldwide.",
  },
];

// Studio layout: photo and contact tiles on the left, the form in a white tile on the right
export default function ContactPage() {
  return (
    <main className={`${PAGE} pt-10 pb-24`}>
      <header className="max-w-[620px]">
        <h1 className="text-[36px] sm:text-[44px] font-semibold leading-none">
          Contact us
        </h1>
        <p className="mt-4 text-[17px] leading-relaxed text-[#57505A]">
          Have a question or need help? Send us a message and we&apos;ll get
          back to you as soon as possible.
        </p>
      </header>

      <div className="mt-8 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] gap-3 sm:gap-3.5">
        <div className="grid grid-cols-2 grid-rows-[1fr_auto] gap-3 sm:gap-3.5">
          <div className="col-span-2 relative min-h-[260px] sm:min-h-[320px] rounded-[20px] overflow-hidden bg-[#E9EAEE]">
            <Image
              src={PHOTO}
              alt="Bright clothing store with a rail of clothes and plants"
              fill
              sizes="(max-width: 1024px) 100vw, 600px"
              className="object-cover"
            />
            <span className="absolute left-4 bottom-4 rounded-[10px] bg-white px-3.5 py-2 text-sm font-semibold">
              Our showroom in Cairo
            </span>
          </div>

          <a
            href="mailto:ttesttt@gmail.com"
            className="group col-span-2 sm:col-span-1 rounded-[20px] bg-[#D02E64] text-white p-6 flex flex-col justify-between gap-8 min-h-[180px] hover:bg-[#B8234F] transition-colors"
          >
            <span className="flex items-center justify-between">
              <span className="text-[13px] font-semibold tracking-[0.06em] uppercase">
                Email us
              </span>
              <Icon name="mail" size={22} />
            </span>
            <span>
              <span className="block text-[20px] font-semibold tracking-[-0.03em] underline-offset-4 group-hover:underline break-all">
                ahmed.m.14.092@gmail.com
              </span>
              <span className="mt-1 block text-[14px] text-white/80">
                We reply within 24 hours
              </span>
            </span>
          </a>

          <div className="col-span-2 sm:col-span-1 rounded-[20px] bg-[#FFD9E5] p-6 flex flex-col justify-between gap-8 min-h-[180px]">
            <span className="flex items-center justify-between">
              <span className="text-[13px] font-semibold tracking-[0.06em] uppercase">
                Visit us
              </span>
              <Icon name="pin" size={22} />
            </span>
            <span>
              <span className="block text-[20px] font-semibold tracking-[-0.03em]">
                Cairo, Egypt
              </span>
              <span className="mt-1 block text-[14px] text-[#57505A]">
                Mon–Fri, 9am–6pm
              </span>
            </span>
          </div>
        </div>

        <section aria-labelledby="form-title" className={`${TILE} p-6 sm:p-9`}>
          <h2
            id="form-title"
            className="text-[24px] sm:text-[28px] font-semibold leading-tight"
          >
            Send a message
          </h2>
          <p className="mt-2 mb-7 text-[15px] text-[#57505A]">
            Fill in the form and choose a subject so we can help faster.
          </p>
          <ContactForm />
        </section>
      </div>

      <section className="pt-16 lg:pt-20 grid lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] gap-x-10 gap-y-6 items-start">
        <div>
          <h2 className="text-[26px] sm:text-[32px] font-semibold leading-tight">
            Frequently asked questions
          </h2>
          <p className="mt-3 text-[15px] text-[#57505A]">
            Can&apos;t find your answer? Email us and we&apos;ll help.
          </p>
        </div>
        <div className={`${TILE} px-6 sm:px-8 py-2`}>
          {FAQS.map((f, i) => (
            <details
              key={f.q}
              open={i === 0}
              className={`group ${i ? "border-t border-[#ECE8EC]" : ""}`}
            >
              <summary className="flex items-center justify-between gap-4 min-h-[64px] py-3 cursor-pointer list-none text-[16px] font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span
                  aria-hidden="true"
                  className="w-8 h-8 flex-shrink-0 rounded-[9px] bg-[#FFE4EC] text-[#D02E64] flex items-center justify-center"
                >
                  <span className="flex transition-transform group-open:rotate-45">
                    <Icon name="plus" size={16} />
                  </span>
                </span>
              </summary>
              <p className="pb-5 pr-12 text-[15px] leading-relaxed text-[#57505A]">
                {f.a}
              </p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
