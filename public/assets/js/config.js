/* ==========================================================================
   SHOKTI — OWNER CONFIG
   Edit this file only. Everything on the site reads from CONFIG.
   After changing the WhatsApp number or payment details, refresh every page.
   ========================================================================== */

const CONFIG = {
  /* Brand ------------------------------------------------------------------ */
  brandName: "Shokti",
  brandTagline: "Small gifts. Big change.",
  refPrefix: "CF",

  /* WhatsApp — international format, digits only, no + or spaces ---------- */
  whatsappNumber: "8801817807594",
  phoneDisplay: "+880 1817 807594",
  email: "hello@shokti.org",
  address: "House 18, Road 7, Dhanmondi, Dhaka 1205",
  hours: "Saturday–Thursday, 10am–7pm",

  /* Display --------------------------------------------------------------- */
  currency: "৳",
  locale: "en-IN",

  /* Manual payment details ------------------------------------------------
     Supporters pay from their own bKash / Nagad / Rocket app or bank, then
     type the transaction ID (TrxID) on the contribute page. We never ask for
     a PIN, OTP, card number or password anywhere.                         */
  payment: {
    bkash:  { label: "bKash",  number: "01712345678", type: "Personal" },
    nagad:  { label: "Nagad",  number: "01712345678", type: "Personal" },
    rocket: { label: "Rocket", number: "017123456789", type: "Personal" },
    bank: {
      label: "Bank transfer",
      name: "BRAC Bank",
      account: "1234 5678 9012 3",
      branch: "Dhanmondi, Dhaka",
      routing: "060261234",
      holder: "Shokti Foundation"
    }
  },

  /* Optional tip to keep verification and payment fees running ----------- */
  platformTipPercents: [0, 5, 10],
  minContribution: 100,

  /* Browser storage keys — versioned so old data never breaks a new theme - */
  storageKeys: {
    cart: "cf.cart.v1",
    supporter: "cf.supporter.v1",
    draft: "cf.startDraft.v1",
    history: "cf.history.v1",
    theme: "cf.theme.v1",
    bubble: "cf.bubble.v1",
    recent: "cf.recent.v1",
    tip: "cf.tip.v1"
  }
};

/* Expose the object for the page modules, then keep it immutable. */
window.CONFIG = CONFIG;
if (typeof Object.freeze === "function") Object.freeze(CONFIG);
