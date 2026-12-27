import Image from "next/image";
import Link from "next/link";
import Icon from "@/components/Icon";
import { getStoreStats } from "@/lib/storeData";
import { PAGE, BTN, CtaBand } from "@/components/ui";

export const revalidate = 300;
export const metadata = { title: "About | Trenova" };

const HERO =
  "https://images.pexels.com/photos/3965545/pexels-photo-3965545.jpeg?auto=compress&cs=tinysrgb&w=1920";

const VALUES = [
  {
    icon: "star",
    title: "Quality first",
    text: "Every product is carefully curated and quality-checked before it reaches you.",
  },
  {
    icon: "truck",
    title: "Fast delivery",
    text: "We partner with top logistics providers to get your order to you quickly.",
  },
  {
    icon: "lock",
    title: "Secure shopping",
    text: "Your data and payments are always protected with industry-standard encryption.",
  },
  {
    icon: "chat",
    title: "Friendly support",
    text: "Questions about an order? We're here Monday to Friday, 9am to 6pm.",
  },
];

const TEAM = [{ name: "Ahmed Mohamed", role: "Founder", initials: "AM" }];

const H2 =
  "text-[28px] sm:text-[30px] font-bold leading-tight tracking-[-0.03em] mb-7";

export default async function AboutPage() {
  // Live numbers from the store, never invented ones
  const stats = await getStoreStats();

  return (
    <main className={`${PAGE} pt-6 sm:pt-10 pb-24 text-[#17131A]`}>
      <section className="relative min-h-[440px] sm:min-h-[500px] rounded-3xl overflow-hidden bg-[#E9EAEE] flex items-end p-4 sm:p-6">
        <Image
          src={HERO}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="relative w-full max-w-[460px] rounded-2xl bg-white p-7 sm:p-9">
          <h1 className="text-[38px] sm:text-[44px] font-semibold leading-[1.04] tracking-[-0.04em]">
            Great fashion, for everyone
          </h1>
          <p className="mt-3.5 text-[17px] text-[#57505A]">
            We started with a simple idea: make great everyday products easy to
            find and easy to buy.
          </p>
        </div>
      </section>

      <section className="pt-20 grid lg:grid-cols-2 gap-x-14 gap-y-6">
        <h2 className="text-[32px] sm:text-[42px] font-semibold leading-[1.12] tracking-[-0.04em]">
          Fashion that fits your life, not the other way around.
        </h2>
        <div className="text-[18px] leading-relaxed text-[#57505A]">
          <p>
            We believe everyone deserves to look and feel their best without
            breaking the bank. Our platform connects you with the best brands
            and independent designers from around the world.
          </p>
          <p className="mt-4 mb-6">
            From everyday essentials to statement pieces, we&apos;ve got
            something for every style, every occasion, and every budget. Today
            that&apos;s {stats.products} products across {stats.categories}{" "}
            categories.
          </p>
          <Link href="/shop" className={BTN}>
            Explore the shop
          </Link>
        </div>
      </section>

      <section className="pt-20">
        <h2 className={H2}>What we stand for</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-7 gap-y-9">
          {VALUES.map((v) => (
            <div key={v.title}>
              <span className="text-[#D02E64]">
                <Icon name={v.icon} size={30} />
              </span>
              <h3 className="mt-3 mb-1.5 text-[19px] font-semibold">
                {v.title}
              </h3>
              <p className="text-[#57505A]">{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pt-20">
        <h2 className={H2}>Meet the team</h2>
        <div className="flex flex-wrap gap-7">
          {TEAM.map((t) => (
            <div key={t.name} className="w-[200px]">
              <div
                aria-hidden="true"
                className="w-24 h-24 rounded-full bg-[#F5F2F5] text-[#B8234F] text-[30px] font-bold flex items-center justify-center"
              >
                {t.initials}
              </div>
              <h3 className="mt-4 text-[18px] font-semibold">{t.name}</h3>
              <p className="text-[15px] text-[#57505A]">{t.role}</p>
            </div>
          ))}
        </div>
      </section>

      <CtaBand title="Ready to start shopping?" />
    </main>
  );
}
