import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import ClassPhotos from "@/components/ClassPhotos";
import {
  DEC_50_COPY,
  DEC_50_END,
  DEC_50_START,
  DEC_50_TERMS,
  GIFT_PUSH_END_SHORT,
  isInGiftPushWindow,
  showDec50,
} from "@/lib/promo";
import { ADDRESS, BOOKING_URL, PHONE_DISPLAY, PHONE_HREF } from "@/lib/site";

// ── December 2026: 50% off the first month ─────────────────────────────
// Modeled on /november. Offer window: DEC_50_START..DEC_50_END in
// lib/promo.ts (Tue Dec 15 through Thu Dec 31, 2026 ET), right after Black
// Friday ends (Dec 14 11:59:59 PM ET). Hidden (404) outside that window
// unless ?promoPreview=dec. noindex, not in nav, footer, or app/sitemap.ts.
// Gift certificate section: shows Dec 15-20 (GIFT_PUSH_END), hidden after.
//
// Preview (only with ?promoPreview=dec):
//   &previewDate=2026-12-18            render as if it were that day (ET)
//   &preview=before | open | ended     force the offer state
//   &gift=on | off                     force the gift section on/off
// With ?promoPreview=dec and nothing else: offer open, gift section by today's date.
// Without ?promoPreview the page uses the real date (rendered per request).
//
// Free first class is the main path: same /kids-trial link /november uses.
// No December Gymdesk sign-up form exists, so there is no paid checkout
// button. Gift certificates: no purchase link exists in Gymdesk or on the
// site, so that section goes to phone / contact until Chuck sends one.

const CTA = "/kids-trial?utm_source=website&utm_campaign=dec-50";
const GIFT_URL: string = ""; // TODO(Chuck): real Gymdesk gift certificate link. Do not invent one.

const DEC_50_META_TITLE = "December Offer: 50% Off Your First Month";
const DEC_50_META_DESCRIPTION =
  "Enroll in Tang Soo Do at Prospect Martial Arts December 15 to 31 and your first month is 50% off. New students and former students gone 90 days or more. Book a free first class in Prospect, CT.";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };
type Phase = "before" | "open" | "ended";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: DEC_50_META_TITLE,
    description:
      DEC_50_META_DESCRIPTION,
    alternates: { canonical: "/december" },
    robots: { index: false, follow: false },
  };
}

const programs = [
  {
    image: "/images/program-card-little-tigers.png",
    name: "Little Tigers",
    ages: "Ages 3–4",
    blurb: "Short, fun classes that build listening, coordination, and confidence.",
  },
  {
    image: "/images/program-card-little-dragons.png",
    name: "Little Dragons",
    ages: "Ages 5–7",
    blurb: "More structure, real belt goals, and confidence that grows every class.",
  },
  {
    image: "/images/gallery/promo-class.jpg",
    name: "Kids & Teens",
    ages: "Ages 8+",
    blurb: "Traditional Tang Soo Do forms, self-defense, and sparring.",
  },
  {
    image: "/images/program-card-adult-tang-soo-do.png",
    name: "Adults",
    ages: "Ages 17+",
    blurb: "A real workout, practical self-defense, and evening classes. No experience needed.",
  },
];

function phaseFor(now: Date): Phase {
  if (now < new Date(DEC_50_START)) return "before";
  if (now <= new Date(DEC_50_END)) return "open";
  return "ended";
}

function Headline() {
  const h = DEC_50_COPY.headline;
  const em = DEC_50_COPY.headlineEmphasis;
  const i = em ? h.indexOf(em) : -1;
  if (i < 0) return <>{h}</>;
  return (
    <>
      {h.slice(0, i)}
      <span style={{ color: "#E22D33" }}>{em}</span>
      {h.slice(i + em.length)}
    </>
  );
}

function GiftSection({ featured }: { featured: boolean }) {
  return (
    <section
      id="gift"
      className={`px-4 scroll-mt-24 ${featured ? "pt-0 pb-12 bg-pma-navy" : "py-12 bg-pma-cream"}`}
      aria-label="Gift certificates"
    >
      <div
        className="max-w-4xl mx-auto rounded-2xl bg-white border-4 border-l-[10px] overflow-hidden md:flex"
        style={{ borderColor: "#003B6F", borderLeftColor: "#E22D33" }}
      >
        <div className="relative md:w-2/5 aspect-[4/3] md:aspect-auto md:min-h-[260px]">
          <Image
            src="/images/gallery/promo-punch-line.jpg"
            alt="Kids training in Tang Soo Do class"
            fill
            className="object-cover object-top"
            sizes="(max-width: 768px) 100vw, 40vw"
          />
        </div>
        <div className="md:w-3/5 px-6 py-7 md:px-8 text-pma-navy">
          {featured && (
            <span className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-3 uppercase tracking-widest text-white bg-pma-red">
              Holiday gift idea · through {GIFT_PUSH_END_SHORT}
            </span>
          )}
          <h2 className="text-2xl md:text-3xl font-extrabold mb-3">Give the gift of Tang Soo Do</h2>
          <p className="text-gray-700 mb-5">
            Our gift certificates make a great holiday present for a child, a teen, or an adult who wants to get
            stronger, more focused, and more confident. Call or text us, and we will set one up for you.
          </p>
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3">
            {GIFT_URL ? (
              <a href={GIFT_URL} className="inline-block text-center px-6 py-3 rounded-full font-bold text-white bg-pma-red shadow hover:opacity-90">
                Buy a gift certificate
              </a>
            ) : (
              <a href={PHONE_HREF} className="inline-block whitespace-nowrap text-center px-6 py-3 rounded-full font-bold text-white bg-pma-red shadow hover:opacity-90">
                Call {PHONE_DISPLAY}
              </a>
            )}
            <a href="/contact" className="inline-block whitespace-nowrap text-center px-6 py-3 rounded-full font-bold border-2 border-pma-navy text-pma-navy hover:bg-pma-navy hover:text-white">
              Contact us
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default async function DecemberPage({ searchParams }: Props) {
  const sp = await searchParams;
  const previewing = one(sp.promoPreview) === "dec";
  if (!showDec50(sp.promoPreview)) notFound();

  // ?previewDate=YYYY-MM-DD (preview only) renders the page as of noon ET that day.
  const pd = one(sp.previewDate);
  const pdDate = previewing && pd && /^\d{4}-\d{2}-\d{2}$/.test(pd) ? new Date(`${pd}T12:00:00-05:00`) : null;
  const now = pdDate && !Number.isNaN(pdDate.getTime()) ? pdDate : new Date();
  const pv = one(sp.preview);
  const phase: Phase =
    previewing && (pv === "before" || pv === "open" || pv === "ended")
      ? pv
      : previewing && !pdDate
        ? "open"
        : phaseFor(now);
  const g = one(sp.gift);
  const showGift = previewing && (g === "on" || g === "off") ? g === "on" : isInGiftPushWindow(now);
  const open = phase === "open";

  return (
    <>
      <section className="py-20 px-4 text-center text-white bg-pma-navy">
        <div className="max-w-3xl mx-auto">
          <span className="inline-block text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest bg-pma-red">
            {phase === "ended" ? "Free first class" : DEC_50_COPY.label}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold mb-4">
            {phase === "ended" ? <>{DEC_50_COPY.endedHeadline}</> : <Headline />}
          </h1>
          <p className="text-blue-100 text-lg max-w-xl mx-auto mb-3">
            {phase === "before" && DEC_50_COPY.beforeText}
            {open && DEC_50_COPY.heroText}
            {phase === "ended" && DEC_50_COPY.endedText}
          </p>
          <p className="text-white font-semibold mb-8">No uniform needed. Wear comfortable clothes.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href={CTA} className="inline-block bg-pma-red text-white font-bold text-lg px-8 py-4 rounded-full shadow-lg hover:opacity-90">
              Book Your Free Class
            </a>
            <a href={PHONE_HREF} className="inline-block text-white font-bold text-lg px-8 py-4 rounded-full border-2 border-white hover:bg-white hover:text-pma-navy">
              Call {PHONE_DISPLAY}
            </a>
          </div>
          {phase !== "ended" && (
            <p className="mt-6 text-blue-200 text-sm">
              {DEC_50_COPY.eligibility} · {DEC_50_COPY.noCombine}
            </p>
          )}
        </div>
      </section>

      {showGift && phase !== "ended" && <GiftSection featured />}

      <ClassPhotos />

      {phase !== "ended" && (
        <section className="py-12 px-4 bg-pma-cream" aria-label="December offer details">
          <div
            className="max-w-3xl mx-auto rounded-2xl bg-white border-4 border-l-[10px] px-6 py-7 md:px-10"
            style={{ borderColor: "#003B6F", borderLeftColor: "#E22D33", color: "#003B6F" }}
          >
            <h2 className="text-2xl md:text-3xl font-extrabold mb-4">How the December offer works</h2>
            <ul className="space-y-3 text-gray-700">
              {DEC_50_TERMS.map((t) => (
                <li key={t} className="flex gap-3">
                  <span
                    className="flex-shrink-0 mt-1 w-5 h-5 rounded-full text-white text-xs font-bold flex items-center justify-center"
                    style={{ background: "#E22D33" }}
                  >
                    ✓
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
            <ol className="mt-6 grid gap-3 sm:grid-cols-3 text-sm">
              {[
                ["1. Book a free class", "Pick a class time that works for you. Nothing to pay to book."],
                ["2. Try it", "No uniform needed. Wear comfortable clothes."],
                ["3. Enroll in December", `Love it? ${DEC_50_COPY.step3}`],
              ].map(([h, b]) => (
                <li key={h} className="rounded-xl bg-pma-light px-4 py-3">
                  <p className="font-extrabold text-pma-navy">{h}</p>
                  <p className="text-gray-700">{b}</p>
                </li>
              ))}
            </ol>
            <div className="mt-6 text-center">
              <a href={CTA} className="inline-block px-8 py-3 rounded-full font-bold text-white shadow hover:opacity-90" style={{ background: "#E22D33" }}>
                Book Your Free Class
              </a>
              <p className="mt-3 text-sm text-gray-600">
                Prefer to book on Gymdesk?{" "}
                <a href={BOOKING_URL} className="font-semibold text-pma-navy underline">
                  Open our free class booking page
                </a>
              </p>
            </div>
          </div>
        </section>
      )}

      <section className="py-14 px-4 bg-white" aria-label="Programs">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold text-pma-navy text-center mb-3">Programs for every age</h2>
          <p className="text-center text-gray-700 max-w-2xl mx-auto mb-8">
            Our students train in traditional Tang Soo Do with instructors who know every student by name.
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {programs.map((p) => (
              <li key={p.name} className="rounded-2xl overflow-hidden shadow-md bg-white border border-gray-100">
                <div className="relative w-full aspect-[4/3]">
                  <Image src={p.image} alt={`${p.name} class at Prospect Martial Arts`} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" />
                </div>
                <div className="p-5">
                  <h3 className="font-extrabold text-lg text-pma-navy leading-tight">{p.name}</h3>
                  <span className="text-xs font-bold px-2 py-1 rounded-full text-white inline-block mt-1 mb-2 bg-pma-red">{p.ages}</span>
                  <p className="text-gray-600 text-sm">{p.blurb}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-8 text-center">
            <a href={CTA} className="inline-block bg-pma-red text-white font-bold px-8 py-3 rounded-full shadow hover:opacity-90">
              Book Your Free Class
            </a>
          </div>
        </div>
      </section>


      <section className="py-12 px-4 bg-white">
        <div className="max-w-3xl mx-auto text-center text-gray-700">
          <h2 className="text-2xl font-extrabold text-pma-navy mb-3">Visit us</h2>
          <p>{ADDRESS.full}</p>
          <p className="mt-2">
            Questions? Call or text{" "}
            <a href={PHONE_HREF} className="font-semibold text-pma-navy underline">
              {PHONE_DISPLAY}
            </a>
            .
          </p>
        </div>
      </section>
    </>
  );
}
