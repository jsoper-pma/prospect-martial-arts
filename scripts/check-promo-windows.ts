import {
  getActivePromo,
  isBfLive,
  isNovBogoLive,
  showBf,
  showNovBogo,
  NOV_BOGO_END,
  BLACK_FRIDAY_START,
  BLACK_FRIDAY_END,
  DEC_50_START,
  DEC_50_END,
  isInDec50Window,
  isInGiftPushWindow,
  showDec50,
  isDec50Live,
  getPreviewPromo,
} from "../lib/promo";
import { getTrialOfferKey } from "../lib/trialOffer";

type Row = { label: string; iso: string; expect: "nov-2026-bogo" | "black-friday-2026" | "dec-2026-50-off" | null };

const rows: Row[] = [
  { label: "Nov 25 11:59 PM ET", iso: "2026-11-25T23:59:59-05:00", expect: "nov-2026-bogo" },
  { label: "Nov 26 12:00 AM ET", iso: "2026-11-26T00:00:00-05:00", expect: "black-friday-2026" },
  { label: "Nov 26 12:00 PM ET", iso: "2026-11-26T12:00:00-05:00", expect: "black-friday-2026" },
  { label: "Nov 26 11:59:59 PM ET", iso: "2026-11-26T23:59:59-05:00", expect: "black-friday-2026" },
  { label: "Nov 27 12:00 AM ET", iso: "2026-11-27T00:00:00-05:00", expect: "black-friday-2026" },
  { label: "Dec 14 12:00 PM ET", iso: "2026-12-14T12:00:00-05:00", expect: "black-friday-2026" },
  { label: "Dec 14 11:59:59 PM ET", iso: "2026-12-14T23:59:59-05:00", expect: "black-friday-2026" },
  // December 50% off takes over the moment Black Friday ends (no overlap).
  { label: "Dec 15 12:00 AM ET", iso: "2026-12-15T00:00:00-05:00", expect: "dec-2026-50-off" },
  { label: "Dec 20 12:00 PM ET", iso: "2026-12-20T12:00:00-05:00", expect: "dec-2026-50-off" },
  { label: "Dec 31 11:59:59 PM ET", iso: "2026-12-31T23:59:59-05:00", expect: "dec-2026-50-off" },
  { label: "Jan 1 12:00 AM ET", iso: "2027-01-01T00:00:00-05:00", expect: null },
];

function trialExpect(id: string | null): string {
  if (id === "nov-2026-bogo") return "nov-bogo";
  if (id === "black-friday-2026") return "black-friday";
  if (id === "dec-2026-50-off") return "dec-50";
  return "none";
}

let failed = 0;
console.log(`NOV_BOGO_END=${NOV_BOGO_END}`);
console.log(`BLACK_FRIDAY_START=${BLACK_FRIDAY_START}`);
console.log(`BLACK_FRIDAY_END=${BLACK_FRIDAY_END}`);
console.log("");

for (const row of rows) {
  const now = new Date(row.iso);
  const promo = getActivePromo(now);
  const id = promo?.id ?? null;
  const bogo = isNovBogoLive(now);
  const bf = isBfLive(now);
  const showBogo = showNovBogo(undefined, now);
  const showBlack = showBf(undefined, now);
  const decLive = isDec50Live(now);
  const trial = getTrialOfferKey(now);
  const ok =
    id === row.expect &&
    bogo === (row.expect === "nov-2026-bogo") &&
    bf === (row.expect === "black-friday-2026") &&
    showBogo === bogo &&
    showBlack === bf &&
    decLive === (row.expect === "dec-2026-50-off") &&
    trial === trialExpect(row.expect);
  if (!ok) failed += 1;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${row.label.padEnd(24)}  promo=${id ?? "none"}  bogo=${bogo}  bf=${bf}  trial=${trial}  (expected ${row.expect ?? "none"})`
  );
}

// December 50% off: /december window (pure date check) and the gift push.
console.log("");
console.log(`DEC_50_START=${DEC_50_START}`);
console.log(`DEC_50_END=${DEC_50_END}`);
type DecRow = { label: string; iso: string; dec: boolean; gift: boolean; banner: string | null };
const decRows: DecRow[] = [
  { label: "Nov 20 12:00 PM ET", iso: "2026-11-20T12:00:00-05:00", dec: false, gift: false, banner: "nov-2026-bogo" },
  { label: "Nov 30 11:59:59 PM ET", iso: "2026-11-30T23:59:59-05:00", dec: false, gift: false, banner: "black-friday-2026" },
  { label: "Dec 1 12:00 AM ET", iso: "2026-12-01T00:00:00-05:00", dec: false, gift: false, banner: "black-friday-2026" },
  { label: "Dec 7 12:00 AM ET", iso: "2026-12-07T00:00:00-05:00", dec: false, gift: true, banner: "black-friday-2026" },
  { label: "Dec 14 11:59:59 PM ET", iso: "2026-12-14T23:59:59-05:00", dec: false, gift: true, banner: "black-friday-2026" },
  { label: "Dec 15 12:00 AM ET", iso: "2026-12-15T00:00:00-05:00", dec: true, gift: true, banner: "dec-2026-50-off" },
  { label: "Dec 20 11:59:59 PM ET", iso: "2026-12-20T23:59:59-05:00", dec: true, gift: true, banner: "dec-2026-50-off" },
  { label: "Dec 21 12:00 AM ET", iso: "2026-12-21T00:00:00-05:00", dec: true, gift: false, banner: "dec-2026-50-off" },
  { label: "Dec 31 11:59:59 PM ET", iso: "2026-12-31T23:59:59-05:00", dec: true, gift: false, banner: "dec-2026-50-off" },
  { label: "Jan 1 12:00 AM ET", iso: "2027-01-01T00:00:00-05:00", dec: false, gift: false, banner: null },
];
for (const row of decRows) {
  const now = new Date(row.iso);
  const dec = isInDec50Window(now);
  const gift = isInGiftPushWindow(now);
  const show = showDec50(undefined, now);
  const banner = getActivePromo(now)?.id ?? null;
  const ok = dec === row.dec && show === row.dec && gift === row.gift && banner === row.banner;
  if (!ok) failed += 1;
  console.log(
    `${ok ? "PASS" : "FAIL"}  ${row.label.padEnd(24)}  december=${dec}  gift=${gift}  banner=${banner ?? "none"}  (expected december=${row.dec} gift=${row.gift} banner=${row.banner ?? "none"})`
  );
}
{
  const ok = showDec50("dec", new Date("2026-11-20T12:00:00-05:00")) && getPreviewPromo("dec")?.id === "dec-2026-50-off";
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"}  ?promoPreview=dec shows /december on Nov 20`);
}

console.log("");
console.log(failed === 0 ? "All date checks passed." : `${failed} date check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
