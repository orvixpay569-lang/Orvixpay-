'use strict';
// Env values pasted with surrounding quotes break Firebase/CORS — clean them before anything reads them
require('dotenv').config();
for (const k of Object.keys(process.env)) {
  if (/^(FIREBASE_(?!PRIVATE_KEY)|FRONTEND_URL$|ADMIN_SECRET$)/.test(k)) process.env[k] = process.env[k].trim().replace(/^(\\?["'])+|(\\?["'])+$/g, '');
}
const __mods={},__cache={};
function __load(i){if(__cache[i])return __cache[i].exports;const m={exports:{}};__cache[i]=m;__mods[i](m,m.exports);return m.exports;}

// ---- config/constants.js ----
__mods[0]=function(module,exports){
// config/constants.js - Application Constants

module.exports = {
  ROLES: {
    USER: 'user',
    ADMIN: 'admin',
  },

  PAYMENT_STATUS: {
    PENDING: 'pending',
    SUCCESS: 'success',
    FAILED: 'failed',
    TIMEOUT: 'timeout',
    CANCELLED: 'cancelled',
    // Amount+Time mode only (see fampayService.verifyPayment): more than
    // one pending order matched the same amount within the same payment's
    // valid window and the correct one could not be determined
    // deterministically. Never auto-resolved — stays available for manual
    // UTR entry (checkUtrForOrder still runs normally against it) and for
    // the next poll, since a sibling order finishing first can resolve the
    // ambiguity on its own.
    AMBIGUOUS: 'ambiguous',
  },

  // Verification method recorded on a payment / verification log entry —
  // see VERIFICATION_TIMEOUT_MS below and fampayService.js for where each
  // is produced.
  VERIFICATION_METHOD: {
    AUTO_PURPOSE: 'AUTO_PURPOSE',       // Normal Mode auto-match (amount + time, Note/Purpose used as a corroborating signal)
    AUTO_AMOUNT_TIME: 'AUTO_AMOUNT_TIME', // Amount + Time Mode auto-match (Note/Purpose never consulted)
    MANUAL_UTR: 'MANUAL_UTR',           // User-submitted UTR/Txn ID, verified against the mailbox record
  },

  // Order payment-window (checkout timer) duration per verification mode.
  // Toggled centrally by Admin Settings -> "Amount + Time Verification
  // Mode" (settings.amountTimeVerificationMode) rather than hard-coded at
  // each call site — see utils/checkoutUrlBuilder.js (frontend countdown)
  // and services/fampayService.js (server-side auto-verify window).
  VERIFICATION_TIMEOUT_MS: {
    NORMAL: 8 * 60 * 1000,      // Normal Mode (Note/Purpose-era default) — unchanged
    AMOUNT_TIME: 3 * 60 * 1000, // Amount + Time Mode — tighter window since Note/Purpose can no longer disambiguate
  },

  WITHDRAWAL_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  },

  PAYMENT_LINK_STATUS: {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    DISABLED: 'disabled',
  },

  SUBSCRIPTION_STATUS: {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled',
  },

  // Multi-month subscription discount tiers. `months` multiplies a plan's
  // monthly `price`; `discountPercent` is then taken off that total. This
  // is the ONLY place these numbers live — subscriptionService reads it
  // to price every purchase server-side, and the frontend fetches it via
  // GET /subscription/duration-options so both always agree.
  SUBSCRIPTION_DURATIONS: [
    { months: 1,  discountPercent: 0  },
    { months: 3,  discountPercent: 2  },
    { months: 6,  discountPercent: 5  },
    { months: 12, discountPercent: 12 },
    { months: 24, discountPercent: 25 },
  ],

  // How many staff accounts a merchant may create, per plan. Blaze (free)
  // = 0 → Staff Management is locked. A plan document in the database may
  // override this with its own numeric `staffLimit` field.
  STAFF_LIMITS_BY_PLAN: {
    blaze: 0,
    bronze: 2,
    silver: 5,
    gold: 10,
    developer: 25,
    business: 50,
  },

  NOTIFICATION_TYPE: {
    PAYMENT: 'payment',
    WITHDRAWAL: 'withdrawal',
    GENERAL: 'general',
    SYSTEM: 'system',
    SUBSCRIPTION: 'subscription',
    SECURITY: 'security',
    ADMIN_NOTICE: 'admin_notice',
  },

  DB_PATHS: {
    USERS: 'users',
    PAYMENTS: 'payments',
    WITHDRAWALS: 'withdrawals',
    NOTIFICATIONS: 'notifications',
    SETTINGS: 'settings',
    PROCESSED_ORDERS: 'processedOrders',
    ACTIVITY_LOGS: 'activityLogs',
    PLANS: 'plans',
    USER_SUBSCRIPTIONS: 'userSubscriptions',
    PAYMENT_LINKS: 'paymentLinks',
    COMMISSION_LOGS: 'commissionLogs',
    REFERRALS: 'referrals',
    REFERRAL_CODES: 'referralCodes',
    PROMO_CODES: 'promoCodes',
    PROMO_REDEMPTIONS: 'promoRedemptions',
    SUPPORT_MESSAGES: 'supportMessages',
    SUPPORT_THREADS: 'supportThreads',
    API_TOKENS: 'apiTokens', // OrvixAPI key -> uid reverse-lookup index (Developer Portal)
    STORES: 'stores', // per-user store settings + products (Store Portal)
    STORE_ID_INDEX: 'storeIdIndex', // public storeId -> uid reverse-lookup index (store.html)
    STAFF: 'staff', // staff/{ownerUid}/{staffId} — sub-accounts a merchant creates (Management → Staff)
    STAFF_INDEX: 'staffIndex', // staffIndex/{username} -> { ownerUid, staffId } (login lookup + unique usernames)
    MERCHANT_PROMOS: 'merchantPromos', // merchantPromos/{ownerUid}/{CODE} — promo codes a merchant gives THEIR customers
    MERCHANT_PROMO_REDEMPTIONS: 'merchantPromoRedemptions', // .../{ownerUid}/{CODE}/{orderId} — paid redemptions
    EMAIL_OTPS: 'emailOtps', // emailOtps/<purpose>/<email> -> { hash, expiresAt, attempts } for /api/otp
    WEBHOOKS: 'webhooks', // webhooks/<uid>/<webhookId> -> { url, isActive, createdAt, lastTriggeredAt, lastStatus }
    AGENT_CONVERSATIONS: 'agentConversations', // agentConversations/<uid>/<conversationId> -> { title, createdAt, updatedAt, messages: [...] }
    REWARD_SUBMISSIONS: 'rewardSubmissions', // rewardSubmissions/<id> -> { userId, type: 'video'|'bug', title, videoLink|images[], description, status, adminComment, reward, createdAt, resolvedAt, resolvedByUid }
    USER_COUPONS: 'userCoupons', // userCoupons/<uid>/<couponId> -> { discountPercent, source, status: 'unused'|'saved'|'used', grantedAt, expiresAt, usedAt, usedOnOrderId }
    AIRDROP_CLAIMS: 'airdropClaims', // airdropClaims/<uid>/<weekKey> -> { claimedAt, discountPercent, couponId } — one claim per ISO week per user
    // verificationLogs/<pushId> -> { orderId, amount, paymentTime, utrMasked,
    // verificationMethod, verificationMode, result, reason, processingTimeMs,
    // createdAt }. Deliberately NEVER contains: user email, IMAP
    // credentials, raw email body/subject, or unmasked UTR — see the
    // privacy note in fampayService.js's logVerificationAttempt().
    VERIFICATION_LOGS: 'verificationLogs',
  },

  // Quick-pick reasons shown to admin when banning a user (also usable as-is as
  // the message the banned user sees). Admin can still type a custom reason.
  BAN_REASON_TEMPLATES: [
    'Your account has been suspended due to detected scamming or fraudulent activity.',
    'Your account has been suspended due to multiple user complaints against you.',
    'Your account has been suspended for suspicious or illegal activity on the platform.',
    'Your account has been suspended for violating our Terms & Conditions.',
    'Your account has been suspended for using the platform to facilitate gambling or betting transactions.',
  ],

  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '30d',

  ZAP_API_URL: process.env.ZAP_API_URL || 'https://pay.zapupi.com/api',

  // Orvix Credit — one-time signup grant for every user (new signups get it
  // immediately; existing users are backfilled once on next login)
  ZAP_CREDIT_SIGNUP_GRANT: 50,
  ZAP_CREDIT_LOW_BALANCE_THRESHOLD: 10,

  DEFAULT_SETTINGS: {
    minWithdrawal: 100,
    commissionPercent: 5,
    maintenanceMode: false,
    siteName: 'OrvixPay',
    supportEmail: (process.env.SUPPORT_EMAIL || process.env.SMTP_USER || ''),
    // Agentic Support — admin on/off switch + which underlying model each
    // of ZPP-X / ZPP-Y actually calls. When agenticSupportEnabled is false,
    // the ENTIRE Agentic Support section is hidden everywhere in the panel
    // (sidebar item, Support page's promo card, and /agent.html itself —
    // see routes/user.js's getPublicConfig and agent.html's own guard).
    // Model fields default to null, meaning "use the env var" (see
    // services/agentService.js's getModelConfig) — set here only to
    // override without a redeploy.
    agenticSupportEnabled: true,
    zppXPrimaryModel: null,
    zppXFallbackModel: null,
    zppYPrimaryModel: null,
    zppYFallbackModel: null,
    systemRoutingMode: 'zapupi', // 'zapupi' or 'self' (ADDED FOR ADMIN CASHIER)
    systemRoutingAdminUid: null, // (ADDED FOR ADMIN CASHIER)
    // Hide Wallet System — when true, the platform stops acting as a
    // pass-through for third-party funds: Orvix Cash can no longer be
    // topped up (existing balance can still be spent/withdrawn), and
    // merchants must connect their own cashier (FamPay/Paytm) before
    // their payment links or OrvixAPI can accept money at all. See
    // controllers/paymentLinkController.js, developerController.js, and
    // walletController.js for the enforcement points.
    hideWalletSystemEnabled: false,
    // Amount + Time Verification Mode — added because FamPay stopped
    // including Note/Purpose in its payment-alert emails, which the
    // original IMAP verifier relied on as its primary match signal.
    // OFF (default): Normal Mode — 8-minute order timeout; automatic
    //   verification is amount + payment time, with Note/Purpose (when
    //   present) used as an extra corroborating check, exactly as
    //   before. This is the original behavior and stays the default so
    //   nothing changes for merchants until they opt in.
    // ON: Amount + Time Mode — 3-minute order timeout; Note/Purpose is
    //   never consulted; automatic verification is amount + payment
    //   time only, with stricter window enforcement (payment must land
    //   within the 3-minute window, not just after order-creation) and
    //   an ambiguous-match guard (see fampayService.js). Manual UTR
    //   verification remains available in both modes.
    // See services/fampayService.js and config/constants.js's
    // VERIFICATION_TIMEOUT_MS / VERIFICATION_METHOD for the actual
    // enforcement — this flag is the single on/off switch for both.
    amountTimeVerificationMode: false,
    minZapCreditPurchase: 25, // smallest amount a user may add to Orvix Credit in one go (via convert-from-cash OR direct UPI recharge — both enforce this same setting)
    fampayInviteLink: 'https://get.fampay.in/SOVIOEMTW-100P', // shown as "Download FamPay from Playstore" on the FamPay Connect page
    // imgbb API key — powers the store-logo upload on the Customize page
    // (zenith theme only): merchant picks an image from their gallery,
    // panel uploads it to imgbb using this key, imgbb returns a hosted
    // URL, that URL is what actually gets saved as storeLogoUrl. Editable
    // here so the key can be rotated without a code deploy if it's ever
    // revoked/rate-limited.
    imgbbApiKey: '0f270edf1ce1f0a091cbd5acf6b4ab4d',
    // Referral program
    signupBonus: 100,                   
    referralCommissionPercent: 25,      
    referralQualifyingMinDeposit: 100,  
    signupZapCredit: 50,                
    // Social / contact links
    socialLinks: {
      telegram:  { url: '', enabled: false },
      instagram: { url: '', enabled: false },
      youtube:   { url: '', enabled: false },
      whatsapp:  { url: '', enabled: false },
    },
  },

  // Default promo codes
  DEFAULT_PROMO_CODES: {
    WELCM5: {
      code: 'WELCM5',
      type: 'fixed',
      value: 5,
      maxUses: -1,
      usedCount: 0,
      perUserLimit: 1,
      isActive: true,
      description: 'Welcome bonus — ₹5 Orvix Bonus credit',
      createdAt: Date.now(),
    },
  },

  // Default plans
  DEFAULT_PLANS: {
    blaze: {
      id: 'blaze',
      name: '⚡ Blaze',
      badge: 'Free',
      price: 0,
      walletLimit: 500,
      paymentLinksPerMonth: 100,
      linkExpiryDays: 7,
      commissionPercent: 5,
      withdrawalCount: 1,
      withdrawalPeriod: 'week',
      webhookLimit: 3,
      features: ['100 Payment Links/month', '7 Day Link Expiry', '₹500 Wallet Limit', '1 Withdrawal/week', '5% Commission', '3 Webhooks', 'Unlock premium themes (Silver+)', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: true,
      displayOrder: 1,
    },
    bronze: {
      id: 'bronze',
      name: '🥉 Bronze',
      badge: 'Starter',
      price: 29,
      walletLimit: 1000,
      paymentLinksPerMonth: 250,
      linkExpiryDays: 15,
      commissionPercent: 3.5,
      withdrawalCount: 3,
      withdrawalPeriod: 'week',
      webhookLimit: 5,
      features: ['250 Payment Links/month', '15 Day Link Expiry', '₹1,000 Wallet Limit', '3 Withdrawals/week', '3.5% Commission', '5 Webhooks', 'Unlock premium themes (Silver+)', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: false,
      displayOrder: 2,
    },
    silver: {
      id: 'silver',
      name: '🥈 Silver',
      badge: 'Most Popular',
      price: 59,
      walletLimit: 3000,
      paymentLinksPerMonth: 1000,
      linkExpiryDays: 30,
      commissionPercent: 2,
      withdrawalCount: 1,
      withdrawalPeriod: 'day',
      webhookLimit: 10,
      features: ['1,000 Payment Links/month', '30 Day Link Expiry', '₹3,000 Wallet Limit', '1 Withdrawal/day', '2% Commission', '10 Webhooks', 'Unlock premium themes', 'Free Store Access'],
      isActive: true,
      isHighlighted: true,
      isDefault: false,
      displayOrder: 3,
    },
    gold: {
      id: 'gold',
      name: '🥇 Gold',
      badge: 'Premium',
      price: 149,
      walletLimit: 7500,
      paymentLinksPerMonth: 3000,
      linkExpiryDays: 90,
      commissionPercent: 1,
      withdrawalCount: 3,
      withdrawalPeriod: 'day',
      webhookLimit: 25,
      features: ['3,000 Payment Links/month', '90 Day Link Expiry', '₹7,500 Wallet Limit', '3 Withdrawals/day', '1% Commission', '25 Webhooks', 'Unlock premium themes', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: false,
      displayOrder: 4,
    },
    developer: {
      id: 'developer',
      name: '👨‍💻 Developer',
      badge: 'Unlimited',
      price: 299,
      walletLimit: 20000,
      paymentLinksPerMonth: -1,
      linkExpiryDays: -1,
      commissionPercent: 0.5,
      withdrawalCount: 10,
      withdrawalPeriod: 'day',
      webhookLimit: -1,
      features: ['Unlimited Payment Links', 'No Link Expiry', '₹20,000 Wallet Limit', '10 Withdrawals/day', '0.5% Commission', 'Unlimited Webhooks', 'Unlock premium themes', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: false,
      displayOrder: 5,
    },
    business: {
      id: 'business',
      name: '💼 Business',
      badge: 'Everything Unlimited',
      price: 499,
      // NOTE: walletLimit and withdrawalCount can't use this codebase's
      // -1-means-unlimited convention (used elsewhere for
      // paymentLinksPerMonth/linkExpiryDays/webhookLimit) — those two are
      // used in actual arithmetic across 11+ call sites (e.g.
      // `balance >= plan.walletLimit`, `plan.walletLimit - balance`,
      // `withdrawalController`'s per-period count check), where -1 would
      // make every wallet look permanently "full" and break withdrawals
      // entirely instead of unlocking them. A large practical ceiling
      // achieves the same "unlimited in practice" outcome without
      // corrupting that math. paymentLinksPerMonth/linkExpiryDays/
      // webhookLimit ARE safe as -1 — those only ever appear in
      // `=== -1 ? unlimited : count` style checks, never subtracted from.
      walletLimit: 100000000, // ₹10 crore — no real merchant will hit this
      paymentLinksPerMonth: -1,
      linkExpiryDays: -1,
      commissionPercent: 0,
      withdrawalCount: 1000, // per period (see withdrawalPeriod) — effectively unlimited
      withdrawalPeriod: 'day',
      webhookLimit: -1,
      features: ['Unlimited Payment Links', 'No Link Expiry', 'Unlimited Wallet Limit', 'Unlimited Withdrawals', '0% Commission', 'Unlimited Webhooks', 'Unlock premium themes', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: false,
      displayOrder: 6,
    },
  },
};

};

// ---- config/staffPermissions.js ----
__mods[1]=function(module,exports){
// config/staffPermissions.js
// Single source of truth for what a staff account can do.
//
// A staff login receives a token that acts on the OWNER's data (same uid),
// but middleware/auth.js runs every staff request through checkStaffAccess()
// below. It is DEFAULT-DENY: a route that is not listed here is owner-only.
// That means a new endpoint added later can never be reached by staff by
// accident — it has to be added to ROUTE_RULES on purpose.

const PERMISSIONS = {
  dashboard: {
    label: 'Dashboard & balance',
    desc: 'See the wallet balance, overview and notifications.',
    icon: 'bi-grid-fill',
  },
  transactions: {
    label: 'Transactions',
    desc: 'View payment history and check the status of an order.',
    icon: 'bi-clock-history',
  },
  payment_links: {
    label: 'Payment Links',
    desc: 'Create, edit, enable, disable and delete payment links.',
    icon: 'bi-link-45deg',
  },
  withdrawals_view: {
    label: 'Withdrawal history (view only)',
    desc: 'See past withdrawals. Staff can never request a withdrawal or change payout details.',
    icon: 'bi-arrow-up-right-circle',
  },
  promo: {
    label: 'Promo codes',
    desc: 'Create, edit and delete promo codes for customers.',
    icon: 'bi-ticket-perforated-fill',
  },
};

const PERMISSION_KEYS = Object.keys(PERMISSIONS);

// One-tap starting points in the "Add staff" form. The owner can still tick
// any combination — these only pre-fill the checkboxes.
const ROLE_PRESETS = [
  { id: 'support', label: 'Support Agent', permissions: ['dashboard', 'transactions'] },
  { id: 'accountant', label: 'Accountant', permissions: ['dashboard', 'transactions', 'withdrawals_view'] },
  { id: 'manager', label: 'Manager', permissions: ['dashboard', 'transactions', 'payment_links', 'withdrawals_view', 'promo'] },
  { id: 'marketing', label: 'Marketing', permissions: ['dashboard', 'promo', 'payment_links'] },
];

// [HTTP method or '*', RegExp tested against the path AFTER "/api", permission | null]
// null = any logged-in staff member (no specific permission needed).
const ROUTE_RULES = [
  ['GET', /^\/auth\/me$/, null],
  ['POST', /^\/auth\/logout$/, null],
  ['GET', /^\/subscription\/my$/, null],

  ['GET', /^\/wallet\/balance$/, 'dashboard'],
  ['GET', /^\/notification\/(count|list)$/, 'dashboard'],
  ['PUT', /^\/notification\/(read\/[^/]+|read-all)$/, 'dashboard'],

  ['GET', /^\/payment\/(history|status\/[^/]+)$/, 'transactions'],

  ['*', /^\/payment-link\/(create|list|[^/]+|[^/]+\/(disable|enable|edit))$/, 'payment_links'],

  ['GET', /^\/withdrawal\/history$/, 'withdrawals_view'],

  ['*', /^\/promo-manager\/(list|create|[A-Za-z0-9]+|[A-Za-z0-9]+\/redemptions)$/, 'promo'],
];

/**
 * @param {string} method       HTTP method
 * @param {string} apiPath      path after "/api", e.g. "/payment-link/list"
 * @param {string[]} granted    permissions on the staff record
 * @returns {{allowed: boolean, needs?: string|null}}
 */
function checkStaffAccess(method, apiPath, granted) {
  const path = String(apiPath || '').replace(/\/+$/, '') || '/';
  const m = String(method || '').toUpperCase();
  for (const [ruleMethod, re, perm] of ROUTE_RULES) {
    if (ruleMethod !== '*' && ruleMethod !== m) continue;
    if (!re.test(path)) continue;
    if (perm === null) return { allowed: true };
    return { allowed: Array.isArray(granted) && granted.includes(perm), needs: perm };
  }
  return { allowed: false, needs: null };
}

module.exports = { PERMISSIONS, PERMISSION_KEYS, ROLE_PRESETS, ROUTE_RULES, checkStaffAccess };

};

// ---- constants.js ----
__mods[2]=function(module,exports){
// config/constants.js - Application Constants

module.exports = {
  ROLES: {
    USER: 'user',
    ADMIN: 'admin',
  },

  PAYMENT_STATUS: {
    PENDING: 'pending',
    SUCCESS: 'success',
    FAILED: 'failed',
    TIMEOUT: 'timeout',
  },

  WITHDRAWAL_STATUS: {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
  },

  PAYMENT_LINK_STATUS: {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    DISABLED: 'disabled',
  },

  SUBSCRIPTION_STATUS: {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    CANCELLED: 'cancelled',
  },

  // Multi-month subscription discount tiers. `months` multiplies a plan's
  // monthly `price`; `discountPercent` is then taken off that total. This
  // is the ONLY place these numbers live — subscriptionService reads it
  // to price every purchase server-side, and the frontend fetches it via
  // GET /subscription/duration-options so both always agree.
  SUBSCRIPTION_DURATIONS: [
    { months: 1,  discountPercent: 0  },
    { months: 3,  discountPercent: 2  },
    { months: 6,  discountPercent: 5  },
    { months: 12, discountPercent: 12 },
    { months: 24, discountPercent: 25 },
  ],

  NOTIFICATION_TYPE: {
    PAYMENT: 'payment',
    WITHDRAWAL: 'withdrawal',
    GENERAL: 'general',
    SYSTEM: 'system',
    SUBSCRIPTION: 'subscription',
    SECURITY: 'security',
    ADMIN_NOTICE: 'admin_notice',
  },

  DB_PATHS: {
    USERS: 'users',
    PAYMENTS: 'payments',
    WITHDRAWALS: 'withdrawals',
    NOTIFICATIONS: 'notifications',
    SETTINGS: 'settings',
    PROCESSED_ORDERS: 'processedOrders',
    ACTIVITY_LOGS: 'activityLogs',
    PLANS: 'plans',
    USER_SUBSCRIPTIONS: 'userSubscriptions',
    PAYMENT_LINKS: 'paymentLinks',
    COMMISSION_LOGS: 'commissionLogs',
    REFERRALS: 'referrals',
    REFERRAL_CODES: 'referralCodes',
    PROMO_CODES: 'promoCodes',
    PROMO_REDEMPTIONS: 'promoRedemptions',
    SUPPORT_MESSAGES: 'supportMessages',
    SUPPORT_THREADS: 'supportThreads',
    API_TOKENS: 'apiTokens', // OrvixAPI key -> uid reverse-lookup index (Developer Portal)
    STORES: 'stores', // per-user store settings + products (Store Portal)
    STORE_ID_INDEX: 'storeIdIndex', // public storeId -> uid reverse-lookup index (store.html)
  },

  // Quick-pick reasons shown to admin when banning a user (also usable as-is as
  // the message the banned user sees). Admin can still type a custom reason.
  BAN_REASON_TEMPLATES: [
    'Your account has been suspended due to detected scamming or fraudulent activity.',
    'Your account has been suspended due to multiple user complaints against you.',
    'Your account has been suspended for suspicious or illegal activity on the platform.',
    'Your account has been suspended for violating our Terms & Conditions.',
    'Your account has been suspended for using the platform to facilitate gambling or betting transactions.',
  ],

  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '30d',

  ZAP_API_URL: process.env.ZAP_API_URL || 'https://pay.zapupi.com/api',

  DEFAULT_SETTINGS: {
    minWithdrawal: 100,
    commissionPercent: 5,
    maintenanceMode: false,
    siteName: 'OrvixPay',
    supportEmail: (process.env.SUPPORT_EMAIL || process.env.SMTP_USER || ''),
    // Referral program
    signupBonus: 100,                   // ₹ credited to a NEW user who signs up via a referral link
    referralCommissionPercent: 25,      // % of the referred user's qualifying deposit paid to the referrer
    referralQualifyingMinDeposit: 100,  // minimum wallet top-up (₹) that counts as a "qualifying" deposit
    // Social / contact links — edit url + enabled per channel (enabled controls visibility on Contact Us page)
    socialLinks: {
      telegram:  { url: '', enabled: false },
      instagram: { url: '', enabled: false },
      youtube:   { url: '', enabled: false },
      whatsapp:  { url: '', enabled: false },
    },
  },

  // Default promo codes — seeded once, never overwritten by backend (admin can edit later)
  DEFAULT_PROMO_CODES: {
    WELCM5: {
      code: 'WELCM5',
      type: 'fixed',       // 'fixed' = flat ₹ credit, 'percent' = % of next deposit (reserved for future use)
      value: 5,
      maxUses: -1,          // -1 = unlimited
      usedCount: 0,
      perUserLimit: 1,
      isActive: true,
      description: 'Welcome bonus — ₹5 Orvix Bonus credit',
      createdAt: Date.now(),
    },
  },

  // Default plans — seeded once, never overwritten by backend
  DEFAULT_PLANS: {
    blaze: {
      id: 'blaze',
      name: '⚡ Blaze',
      badge: 'Free',
      price: 0,
      walletLimit: 500,
      paymentLinksPerMonth: 100,
      linkExpiryDays: 7,
      commissionPercent: 5,
      withdrawalCount: 1,
      withdrawalPeriod: 'week',
      features: ['100 Payment Links/month', '7 Day Link Expiry', '₹500 Wallet Limit', '1 Withdrawal/week', '5% Commission', 'Unlock premium themes (Silver+)', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: true,
      displayOrder: 1,
    },
    bronze: {
      id: 'bronze',
      name: '🥉 Bronze',
      badge: 'Starter',
      price: 29,
      walletLimit: 1000,
      paymentLinksPerMonth: 250,
      linkExpiryDays: 15,
      commissionPercent: 3.5,
      withdrawalCount: 3,
      withdrawalPeriod: 'week',
      features: ['250 Payment Links/month', '15 Day Link Expiry', '₹1,000 Wallet Limit', '3 Withdrawals/week', '3.5% Commission', 'Unlock premium themes (Silver+)', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: false,
      displayOrder: 2,
    },
    silver: {
      id: 'silver',
      name: '🥈 Silver',
      badge: 'Most Popular',
      price: 59,
      walletLimit: 3000,
      paymentLinksPerMonth: 1000,
      linkExpiryDays: 30,
      commissionPercent: 2,
      withdrawalCount: 1,
      withdrawalPeriod: 'day',
      features: ['1,000 Payment Links/month', '30 Day Link Expiry', '₹3,000 Wallet Limit', '1 Withdrawal/day', '2% Commission', 'Unlock premium themes', 'Free Store Access'],
      isActive: true,
      isHighlighted: true, // Silver is Most Popular
      isDefault: false,
      displayOrder: 3,
    },
    gold: {
      id: 'gold',
      name: '🥇 Gold',
      badge: 'Premium',
      price: 149,
      walletLimit: 7500,
      paymentLinksPerMonth: 3000,
      linkExpiryDays: 90,
      commissionPercent: 1,
      withdrawalCount: 3,
      withdrawalPeriod: 'day',
      features: ['3,000 Payment Links/month', '90 Day Link Expiry', '₹7,500 Wallet Limit', '3 Withdrawals/day', '1% Commission', 'Unlock premium themes', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: false,
      displayOrder: 4,
    },
    developer: {
      id: 'developer',
      name: '👨‍💻 Developer',
      badge: 'Unlimited',
      price: 299,
      walletLimit: 20000,
      paymentLinksPerMonth: -1,
      linkExpiryDays: -1,
      commissionPercent: 0.5,
      withdrawalCount: 10,
      withdrawalPeriod: 'day',
      features: ['Unlimited Payment Links', 'No Link Expiry', '₹20,000 Wallet Limit', '10 Withdrawals/day', '0.5% Commission', 'Unlock premium themes', 'Free Store Access'],
      isActive: true,
      isHighlighted: false,
      isDefault: false,
      displayOrder: 5,
    },
  },
};

};

// ---- controllers/adminController.js ----
__mods[3]=function(module,exports){
// controllers/adminController.js - Admin Panel Controller
const { body, validationResult } = require('express-validator');
const jwt = require('jsonwebtoken');
const firebaseService = __load(85);
const walletService = __load(99);
const subscriptionService = __load(97);
const referralService = __load(93);
const notificationService = __load(88);
const supportService = __load(98);
const response = __load(34);
const logger = __load(105);

/**
 * GET /api/admin/dashboard
 * Dashboard analytics
 */
const getDashboard = async (req, res) => {
  try {
    const [users, payments, withdrawals, settings] = await Promise.all([
      firebaseService.getAllUsers(),
      firebaseService.getAllPayments(500),
      firebaseService.getAllWithdrawals(),
      firebaseService.getSettings(),
    ]);

    const totalUsers = users.filter((u) => u.role !== 'admin').length;
    // isTest orders are simulated in Test Mode (test.html) — never real
    // money, so they're excluded from every revenue/volume figure below.
    // getAllPayments() below still returns them (with isTest visible per
    // row) for admin support visibility, just not summed into these totals.
    const realPayments = payments.filter((p) => !p.isTest);
    const totalPayments = realPayments.filter((p) => p.status === 'success').length;
    const totalRevenue = realPayments
      .filter((p) => p.status === 'success')
      .reduce((sum, p) => sum + (p.payAmount || p.amount || 0), 0);
    const pendingWithdrawals = withdrawals.filter((w) => w.status === 'pending').length;
    const totalWalletBalance = users.reduce((sum, u) => sum + (u.walletBalance || 0), 0);

    // Last 7 days payments
    const now = Date.now();
    const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;
    const recentPayments = realPayments.filter(
      (p) => p.status === 'success' && p.createdAt > sevenDaysAgo
    ).length;

    return response.success(res, 'Dashboard data fetched', {
      stats: {
        totalUsers,
        totalPayments,
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        pendingWithdrawals,
        totalWalletBalance: Math.round(totalWalletBalance * 100) / 100,
        recentPayments,
      },
      settings,
    });
  } catch (err) {
    logger.error('Dashboard error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/users
 */
const getUsers = async (req, res) => {
  try {
    const users = await firebaseService.getAllUsers();
    return response.success(res, 'Users fetched', { users, total: users.length });
  } catch (err) {
    logger.error('Get users error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/users/:uid
 */
const getUserDetail = async (req, res) => {
  try {
    const { ref } = __load(33);
    const { DB_PATHS } = __load(0);
    const uid = req.params.uid;

    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    const [payments, withdrawals, notifications, subscription, referralData, linksSnap] = await Promise.all([
      firebaseService.getUserPayments(uid, 50),
      firebaseService.getUserWithdrawals(uid),
      notificationService.getUserNotifications(uid, 200),
      subscriptionService.getUserSubscription(uid).catch(() => null),
      referralService.getReferralData(uid).catch(() => null),
      ref(DB_PATHS.PAYMENT_LINKS).orderByChild('userId').equalTo(uid).once('value'),
    ]);

    const links = [];
    if (linksSnap.exists()) linksSnap.forEach((child) => links.push(child.val()));

    const realPayments = payments.filter((p) => !p.isTest);
    const successfulPayments = realPayments.filter((p) => p.status === 'success');
    const stats = {
      payments: {
        total: realPayments.length,
        successful: successfulPayments.length,
        totalReceived: successfulPayments.reduce((s, p) => s + (p.amount || 0), 0),
        testOrders: payments.filter((p) => p.isTest).length,
      },
      withdrawals: {
        total: withdrawals.length,
        approved: withdrawals.filter((w) => w.status === 'approved').length,
        pending: withdrawals.filter((w) => w.status === 'pending').length,
        totalWithdrawn: withdrawals.filter((w) => w.status === 'approved').reduce((s, w) => s + (w.amount || 0), 0),
      },
      notifications: {
        total: notifications.length,
        unread: notifications.filter((n) => !n.isRead).length,
      },
      paymentLinks: {
        total: links.length,
        active: links.filter((l) => l.status === 'active').length,
      },
      referrals: {
        total: referralData?.totalReferrals || 0,
        completed: (referralData?.referrals || []).filter((r) => r.status === 'completed').length,
      },
      plan: subscription?.plan?.name || 'Blaze',
      planExpiresAt: subscription?.endDate || null,
    };

    return response.success(res, 'User detail fetched', { user, payments, withdrawals, stats });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/users/:uid/ban
 * body: { reason } — only used/stored when the action is a ban (not an unban)
 */
const toggleBan = async (req, res) => {
  try {
    const { uid } = req.params;
    const { reason } = req.body;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    const newBanStatus = !user.isBanned;
    await firebaseService.setBanStatus(uid, newBanStatus, reason);

    const action = newBanStatus ? 'banned' : 'unbanned';
    logger.info(`User ${uid} ${action} by admin ${req.user.uid}`);

    // Notify the user — this also lands in their Notifications list (kept
    // reachable for banned users; see routes/notification.js) so the ban
    // reason is visible there too, not just on the suspended screen.
    const cleanReason = (reason || '').trim();
    await notificationService.createNotification(uid, newBanStatus ? {
      type: 'security',
      title: 'Account Suspended',
      message: cleanReason || 'Your account has been suspended for violating our Terms of Service.',
    } : {
      type: 'security',
      title: 'Account Reinstated',
      message: 'Your account has been reviewed and reinstated. You now have full access again.',
    }).catch((e) => logger.error('Ban notification failed:', e.message));

    // Two log entries on purpose: one under the admin (accountability —
    // "who banned whom"), one under the target (so it actually shows up
    // when Controller → Activity Log is opened for THIS user).
    await firebaseService.logActivity(req.user.uid, `USER_${action.toUpperCase()}`, { targetUid: uid, reason: newBanStatus ? cleanReason : '' });
    await firebaseService.logActivity(uid, `USER_${action.toUpperCase()}`, { byAdmin: req.user.uid, reason: newBanStatus ? cleanReason : '' });

    return response.success(res, `User ${action} successfully`, { isBanned: newBanStatus, banReason: newBanStatus ? (reason || '').trim() : '' });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/users/:uid/clear-device
 * Frees a merchant's single-device login slot — needed when a user loses
 * access to their old device (lost/stolen/reset phone, cleared browser
 * data, etc.) and can no longer log out from it themselves.
 */
const clearUserDevice = async (req, res) => {
  try {
    const { uid } = req.params;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    await firebaseService.clearActiveDevice(uid);
    await firebaseService.logActivity(req.user.uid, 'DEVICE_LOCK_CLEARED', { targetUid: uid });

    return response.success(res, 'Device lock cleared. User can now log in from a new device.');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/users/delete-unverified
 * Bulk-deletes accounts with no name, no email, AND no wallet balance in
 * one shot. Any account with at least one of those three is untouched.
 */
const deleteUnverifiedUsers = async (req, res) => {
  try {
    const deletedUids = await firebaseService.deleteUnverifiedUsers();
    logger.info(`${deletedUids.length} unverified users deleted by admin ${req.user.uid}`);
    if (deletedUids.length > 0) {
      await firebaseService.logActivity(req.user.uid, 'BULK_DELETE_UNVERIFIED', { count: deletedUids.length });
    }
    return response.success(res, `${deletedUids.length} unverified user(s) deleted`, { deletedCount: deletedUids.length, deletedUids });
  } catch (err) {
    logger.error('Delete unverified users error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * DELETE /api/admin/users/:uid
 * Permanently removes a user's profile from the database.
 */
const deleteUser = async (req, res) => {
  try {
    const { uid } = req.params;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');
    if (user.role === 'admin') return response.error(res, 'Cannot delete an admin account.');

    const balance = user.wallet?.balance || 0;
    if (balance > 0 && req.query.force !== 'true') {
      return response.error(res, `This user still has ₹${balance} in their wallet. Confirm again to delete anyway.`);
    }

    await firebaseService.deleteUser(uid);
    logger.info(`User ${uid} deleted by admin ${req.user.uid}`);
    await firebaseService.logActivity(req.user.uid, 'USER_DELETED', { targetUid: uid, walletBalanceAtDeletion: balance });

    return response.success(res, 'User deleted successfully');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/wallet/adjust
 * Manual wallet credit or debit
 */
const adjustWallet = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const { userId, amount, reason } = req.body;
    const walletType = ['bonus', 'credit'].includes(req.body.walletType) ? req.body.walletType : 'cash';
    const adjustAmount = parseFloat(amount);

    const user = await firebaseService.getUser(userId);
    if (!user) return response.notFound(res, 'User not found');

    let newBalance;
    if (walletType === 'bonus') newBalance = await walletService.adminAdjustBonusWallet(userId, adjustAmount, reason || 'Admin adjustment');
    else if (walletType === 'credit') newBalance = await walletService.adminAdjustZapCredit(userId, adjustAmount, reason || 'Admin adjustment');
    else newBalance = await walletService.adminAdjustWallet(userId, adjustAmount, reason || 'Admin adjustment');
    if (walletType === 'cash' && adjustAmount > 0) {
      try { await subscriptionService.maybeAutoUpgrade(userId); } catch (e) { logger.error('Auto-upgrade check failed: ' + e.message); }
    }

    const label = walletType === 'bonus' ? 'Orvix Bonus' : walletType === 'credit' ? 'Orvix Credit' : 'Orvix Cash';
    await notificationService.createNotification(userId, {
      title: adjustAmount > 0 ? `💰 ${label} Credited` : `💸 ${label} Debited`,
      message: `${adjustAmount > 0 ? '₹' + adjustAmount + ' added to' : '₹' + Math.abs(adjustAmount) + ' deducted from'} your ${label} by admin. Reason: ${reason || 'N/A'}`,
      type: 'general',
    });

    await firebaseService.logActivity(req.user.uid, 'ADMIN_WALLET_ADJUST', {
      targetUid: userId,
      walletType,
      amount: adjustAmount,
      reason: reason || '',
    });
    await firebaseService.logActivity(userId, 'ADMIN_WALLET_ADJUST', {
      byAdmin: req.user.uid,
      walletType,
      amount: adjustAmount,
      reason: reason || '',
    });

    return response.success(res, `${label} adjusted`, { newBalance, walletType });
  } catch (err) {
    if (err.message === 'INSUFFICIENT_BALANCE' || err.message === 'INSUFFICIENT_BONUS_BALANCE' || err.message === 'INSUFFICIENT_ZAP_CREDIT') {
      return response.error(res, 'User has insufficient balance for debit');
    }
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/payments
 */
const getAllPayments = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 500);
    const payments = await firebaseService.getAllPayments(limit);
    return response.success(res, 'Payments fetched', { payments, total: payments.length });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/withdrawals
 */
const getAllWithdrawals = async (req, res) => {
  try {
    const withdrawals = await firebaseService.getAllWithdrawals();
    return response.success(res, 'Withdrawals fetched', { withdrawals });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * PUT /api/admin/withdrawals/:id/approve
 */
const approveWithdrawal = async (req, res) => {
  try {
    const withdrawal = await firebaseService.getWithdrawal(req.params.id);
    if (!withdrawal) return response.notFound(res, 'Withdrawal not found');
    if (withdrawal.status !== 'pending') {
      return response.error(res, `Withdrawal is already ${withdrawal.status}`);
    }

    await firebaseService.updateWithdrawalStatus(req.params.id, 'approved', req.body.note || '');

    await notificationService.notifyWithdrawalStatus(withdrawal.userId, withdrawal.netAmount, 'approved');

    await firebaseService.logActivity(req.user.uid, 'WITHDRAWAL_APPROVED', {
      withdrawalId: req.params.id,
      userId: withdrawal.userId,
      amount: withdrawal.amount,
    });
    await firebaseService.logActivity(withdrawal.userId, 'WITHDRAWAL_APPROVED', {
      withdrawalId: req.params.id,
      byAdmin: req.user.uid,
      amount: withdrawal.amount,
    });

    return response.success(res, 'Withdrawal approved successfully');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * PUT /api/admin/withdrawals/:id/reject
 */
const rejectWithdrawal = async (req, res) => {
  try {
    const withdrawal = await firebaseService.getWithdrawal(req.params.id);
    if (!withdrawal) return response.notFound(res, 'Withdrawal not found');
    if (withdrawal.status !== 'pending') {
      return response.error(res, `Withdrawal is already ${withdrawal.status}`);
    }

    const note = req.body.note || 'Request rejected by admin';

    await firebaseService.updateWithdrawalStatus(req.params.id, 'rejected', note);

    // Refund wallet on rejection
    await walletService.creditWallet(withdrawal.userId, withdrawal.amount, 'Withdrawal refund');

    await notificationService.notifyWithdrawalStatus(withdrawal.userId, withdrawal.amount, 'rejected', note);

    await firebaseService.logActivity(req.user.uid, 'WITHDRAWAL_REJECTED', {
      withdrawalId: req.params.id,
      userId: withdrawal.userId,
      reason: note,
    });
    await firebaseService.logActivity(withdrawal.userId, 'WITHDRAWAL_REJECTED', {
      withdrawalId: req.params.id,
      byAdmin: req.user.uid,
      reason: note,
    });

    return response.success(res, 'Withdrawal rejected and amount refunded');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/settings
 */
const getSettings = async (req, res) => {
  try {
    const settings = await firebaseService.getSettings();
    const { ref } = __load(33);
    const { DB_PATHS } = __load(0);
    const adminsSnap = await ref(DB_PATHS.USERS).orderByChild('role').equalTo('admin').once('value');
    const adminCashiers = [];
    if (adminsSnap.exists()) {
        adminsSnap.forEach(child => {
            const u = child.val();
            if (u.fampay && u.fampay.isConnected) {
                adminCashiers.push({ uid: u.uid, name: u.displayName || u.email, upiId: u.fampay.upiId, checkoutTheme: u.checkoutTheme || 'zenith' });
            }
        });
    }
    return response.success(res, 'Settings fetched', { settings, adminCashiers });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/verification-logs
 * Read-only feed of recent payment-verification decisions (auto or
 * manual). Deliberately never includes the merchant's connected mailbox
 * address, IMAP credentials, or raw email content — see
 * firebaseService.logVerificationAttempt() / fampayService.js for what
 * is and isn't written into a log entry in the first place. Optional
 * ?orderId= filters to one order's history; otherwise returns the most
 * recent entries across all orders.
 */
const getVerificationLogs = async (req, res) => {
  try {
    const { orderId } = req.query;
    const limit = Math.min(parseInt(req.query.limit, 10) || 100, 300);
    const logs = await firebaseService.getVerificationLogs({ orderId, limit });
    return response.success(res, 'Verification logs fetched', { logs });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * PUT /api/admin/settings
 */
const updateSettings = async (req, res) => {
  try {
    const allowed = [
      'minWithdrawal', 'commissionPercent', 'maintenanceMode', 'siteName', 'supportEmail',
      'signupBonus', 'referralCommissionPercent', 'referralQualifyingMinDeposit', 'signupZapCredit', 'socialLinks',
      'systemRoutingMode', 'systemRoutingAdminUid', 'hideWalletSystemEnabled', 'minZapCreditPurchase', 'fampayInviteLink', 'imgbbApiKey',
      'amountTimeVerificationMode',
      // Agentic Support — see config/constants.js's DEFAULT_SETTINGS comment
      // for what each of these does.
      'agenticSupportEnabled', 'zppXPrimaryModel', 'zppXFallbackModel', 'zppYPrimaryModel', 'zppYFallbackModel',
    ];
    const update = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    });

    await firebaseService.updateSettings(update);
    await firebaseService.logActivity(req.user.uid, 'SETTINGS_UPDATED', update);

    return response.success(res, 'Settings updated');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};


/**
 * Documentation settings (API base URL, text replacements, notice banner).
 * Stored at the PUBLIC path `publicDocs` so the docs page can read it straight from
 * Firebase even while the backend itself is being moved. Values are validated against a
 * strict character whitelist because they are substituted into the docs page source.
 */
const DOCS_SAFE = /^[A-Za-z0-9 .,:;\/@#%()+=?!*_\-]*$/;
const DOCS_URL = /^https?:\/\/[A-Za-z0-9.\-]+(:\d{1,5})?(\/[A-Za-z0-9_\-.\/]*)?$/;

const getDocsConfig = async (req, res) => {
  try {
    const { ref } = __load(33);
    const snap = await ref('publicDocs').once('value');
    const v = snap.val() || {};
    return response.success(res, 'Docs config', {
      apiBaseUrl: v.apiBaseUrl || '',
      notice: v.notice || '',
      rules: Array.isArray(v.rules) ? v.rules : [],
      updatedAt: v.updatedAt || null,
    });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const saveDocsConfig = async (req, res) => {
  try {
    const { ref } = __load(33);
    const body = req.body || {};
    if (body.reset === true) {
      await ref('publicDocs').remove();
      await firebaseService.logActivity(req.user.uid, 'DOCS_CONFIG_RESET', {});
      return response.success(res, 'Documentation reset to defaults');
    }

    let apiBaseUrl = String(body.apiBaseUrl || '').trim().replace(/\/+$/, '');
    if (apiBaseUrl && !DOCS_URL.test(apiBaseUrl)) {
      return response.error(res, 'API base URL must look like https://api.example.com (no spaces, no trailing path characters).', 400);
    }
    const notice = String(body.notice || '').trim();
    if (notice.length > 300 || !DOCS_SAFE.test(notice)) {
      return response.error(res, 'Notice: max 300 characters; letters, numbers and . , : ; / @ # % ( ) + = ? ! * _ - only.', 400);
    }
    const rawRules = Array.isArray(body.rules) ? body.rules : [];
    if (rawRules.length > 40) return response.error(res, 'At most 40 replacement rules are allowed.', 400);
    const rules = [];
    for (const r of rawRules) {
      const find = String((r && r.find) || '');
      const replace = String((r && r.replace) || '');
      if (!find && !replace) continue;
      if (!find || find.length > 200) return response.error(res, 'Each rule needs a "find" text of up to 200 characters.', 400);
      if (replace.length > 400 || !DOCS_SAFE.test(replace)) {
        return response.error(res, 'Replacement text: max 400 characters; letters, numbers and . , : ; / @ # % ( ) + = ? ! * _ - only.', 400);
      }
      rules.push({ find, replace });
    }

    const doc = { apiBaseUrl, notice, rules, updatedAt: Date.now() };
    await ref('publicDocs').set(doc);
    await firebaseService.logActivity(req.user.uid, 'DOCS_CONFIG_UPDATED', { apiBaseUrl, rules: rules.length, notice: !!notice });
    return response.success(res, 'Documentation settings saved', doc);
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/notifications/send
 * Broadcast notification to all users
 */
const sendBroadcast = async (req, res) => {
  try {
    const { title, message, type } = req.body;
    if (!title || !message) return response.error(res, 'Title and message required');

    const count = await notificationService.broadcastNotification({ title, message, type });

    return response.success(res, `Notification sent to ${count} users`);
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/referrals
 * All referral relationships across the platform, for oversight
 */
const getAllReferrals = async (req, res) => {
  try {
    const { ref } = __load(33);
    const { DB_PATHS } = __load(0);
    const snap = await ref(DB_PATHS.REFERRALS).once('value');
    const referrals = [];
    if (snap.exists()) {
      snap.forEach((referrerSnap) => {
        referrerSnap.forEach((r) => referrals.push(r.val()));
      });
    }
    referrals.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    const totalCommissionPaid = referrals.reduce((s, r) => s + (r.commission || 0), 0);
    return response.success(res, 'Referrals fetched', {
      referrals,
      total: referrals.length,
      completed: referrals.filter((r) => r.status === 'completed').length,
      totalCommissionPaid,
    });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const adjustWalletValidation = [
  body('userId').notEmpty().withMessage('User ID required'),
  body('amount').isFloat({ min: -100000, max: 100000 }).withMessage('Invalid amount'),
  body('reason').optional().isLength({ max: 200 }).trim().escape(),
  body('walletType').optional().isIn(['cash', 'bonus', 'credit']).withMessage('Invalid wallet type'),
];

/**
 * GET /api/admin/support
 * Inbox — every user's support thread, most recently active first.
 */
const getSupportThreads = async (req, res) => {
  try {
    const threads = await supportService.getAllThreads();
    return response.success(res, 'Support threads fetched', { threads });
  } catch (err) {
    logger.error('Get support threads error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/admin/support/:uid
 * One user's full conversation. Marks it read for admin.
 */
const getSupportThreadMessages = async (req, res) => {
  try {
    const { uid } = req.params;
    const [messages, user] = await Promise.all([
      supportService.getMessages(uid),
      firebaseService.getUser(uid),
    ]);
    await supportService.markReadByAdmin(uid);
    return response.success(res, 'Messages fetched', {
      messages,
      user: user ? { uid: user.uid, displayName: user.displayName, email: user.email, isBanned: !!user.isBanned, banReason: user.banReason || '' } : null,
    });
  } catch (err) {
    logger.error('Get support thread error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/support/:uid/reply
 */
const replySupportThread = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const { uid } = req.params;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    await supportService.sendAdminReply(uid, req.body.message);
    const messages = await supportService.getMessages(uid);
    return response.success(res, 'Reply sent', { messages });
  } catch (err) {
    logger.error('Reply support thread error:', err.message);
    return response.serverError(res, err.message);
  }
};

const replySupportValidation = [
  body('message').trim().notEmpty().withMessage('Message cannot be empty').isLength({ max: 1000 }).withMessage('Message too long'),
];

/**
 * PUT /api/admin/support/:uid/message/:messageId
 */
const editSupportMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());
    const { uid, messageId } = req.params;
    await supportService.editAdminMessage(uid, messageId, req.body.message);
    const messages = await supportService.getMessages(uid);
    return response.success(res, 'Message updated', { messages });
  } catch (err) {
    return response.error(res, err.message || 'Failed to edit message');
  }
};

/**
 * DELETE /api/admin/support/:uid/message/:messageId
 */
const deleteSupportMessage = async (req, res) => {
  try {
    const { uid, messageId } = req.params;
    await supportService.deleteAdminMessage(uid, messageId);
    const messages = await supportService.getMessages(uid);
    return response.success(res, 'Message deleted', { messages });
  } catch (err) {
    return response.error(res, err.message || 'Failed to delete message');
  }
};

const editSupportMessageValidation = [
  body('message').trim().notEmpty().withMessage('Message cannot be empty').isLength({ max: 1000 }).withMessage('Message too long'),
];

/**
 * GET /api/admin/users/:uid/activity
 * Full activity timeline for the Controller → Activity Log view.
 */
const getUserActivity = async (req, res) => {
  try {
    const { uid } = req.params;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');
    const logs = await firebaseService.getUserActivityLog(uid);
    return response.success(res, 'Activity fetched', {
      logs,
      user: { uid: user.uid, displayName: user.displayName, email: user.email },
    });
  } catch (err) {
    logger.error('Get user activity error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/users/:uid/notify
 * Send a one-off "Notice" to a single user — Controller → Notification.
 * Always type 'admin_notice' — this is what tells the user panel to show
 * it as a one-time popup (not just a bell-icon list item), see index.html.
 */
const sendUserNotification = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const { uid } = req.params;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    const { title, message } = req.body;
    await notificationService.createNotification(uid, {
      title: title.trim(),
      message: message.trim(),
      type: 'admin_notice',
    });

    await firebaseService.logActivity(req.user.uid, 'ADMIN_NOTIFICATION_SENT', { targetUid: uid, title: title.trim() });
    await firebaseService.logActivity(uid, 'ADMIN_NOTIFICATION_SENT', { byAdmin: req.user.uid, title: title.trim() });

    return response.success(res, 'Notice sent');
  } catch (err) {
    logger.error('Send user notification error:', err.message);
    return response.serverError(res, err.message);
  }
};

const sendUserNotificationValidation = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('message').trim().notEmpty().withMessage('Message is required').isLength({ max: 500 }),
];

/**
 * POST /api/admin/users/:uid/impersonate
 * "Login as User" — issues a short-lived (1h) token for the target user's
 * own account, so admin can view their dashboard/activity exactly as they
 * see it. Money-moving actions (withdrawal requests, payout-detail edits)
 * stay blocked on this token via blockIfImpersonating — investigation only.
 * Heavily logged both ends, precisely so a later fraud dispute has a clear,
 * timestamped record of who looked at what and when.
 */
const impersonateUser = async (req, res) => {
  try {
    const { uid } = req.params;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    const token = jwt.sign(
      { uid, email: user.email, role: user.role || 'user', impersonatedBy: req.user.uid },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );

    await firebaseService.logActivity(req.user.uid, 'ADMIN_IMPERSONATION_STARTED', { targetUid: uid, targetEmail: user.email || '' });
    await firebaseService.logActivity(uid, 'ADMIN_IMPERSONATION_STARTED', { byAdmin: req.user.uid });
    logger.info(`Admin ${req.user.uid} started impersonating user ${uid}`);

    return response.success(res, 'Impersonation token issued', {
      token,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: user.role,
        walletBalance: user.wallet?.balance || 0,
        isBanned: !!user.isBanned,
        banReason: user.banReason || '',
        isNewUser: false,
      },
    });
  } catch (err) {
    logger.error('Impersonate user error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/admin/users/:uid/reset-login-activity
 * Force-invalidates every outstanding login session for this account by
 * bumping tokenVersion — any JWT issued before this call stops verifying
 * on the very next request (see middleware/auth.js), so the account comes
 * back completely fresh: every device that was logged in gets kicked out
 * and has to sign in again. This is now the tool for "something's wrong
 * with this account's sessions, start clean" — replacing the old
 * single-device lock, which this same reset used to just clear.
 * Does not touch the account itself (wallet, plan, bans, etc.) — only
 * session state.
 */
const adminResetLoginActivity = async (req, res) => {
  try {
    const { ref } = __load(33);
    const { DB_PATHS } = __load(0);
    const { uid } = req.params;
    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    const nextVersion = (user.tokenVersion || 0) + 1;
    await ref(`${DB_PATHS.USERS}/${uid}`).update({
      tokenVersion: nextVersion,
      activeDevice: null, // clear any stale slot left over from the old single-device system
    });

    await firebaseService.logActivity(req.user.uid, 'ADMIN_RESET_LOGIN_ACTIVITY', { targetUid: uid, targetEmail: user.email || '' });
    logger.info(`Admin ${req.user.uid} reset login activity for user ${uid}`);

    return response.success(res, 'Login activity reset — this account is signed out everywhere and can log in fresh on any device.');
  } catch (err) {
    logger.error('Reset login activity error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * "Earn & Rewards" admin review — one list endpoint shared by both
 * submission types (video, bug), filterable by type and/or status so
 * the panel can show "Pending videos" / "Pending bugs" tabs from the
 * same list call.
 */
const getRewardSubmissions = async (req, res) => {
  try {
    const rewardService = __load(94);
    const { type, status } = req.query;
    const submissions = await rewardService.adminListSubmissions({ type, status });

    // Submitter's name/email is genuinely useful context for a reviewer
    // and isn't stored on the submission itself — attach it here rather
    // than making rewardService reach into user records (keeps that
    // service free of any admin-only concerns).
    const uids = [...new Set(submissions.map((s) => s.userId))];
    const users = await Promise.all(uids.map((uid) => firebaseService.getUser(uid).catch(() => null)));
    const userMap = {};
    uids.forEach((uid, i) => { userMap[uid] = users[i]; });

    const enriched = submissions.map((s) => ({
      ...s,
      submitterName: userMap[s.userId]?.name || userMap[s.userId]?.email || s.userId,
      submitterEmail: userMap[s.userId]?.email || '',
    }));

    return response.success(res, 'Submissions fetched', { submissions: enriched });
  } catch (err) {
    logger.error('getRewardSubmissions error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * Approve/reject a video or bug submission, with a required comment and
 * an optional reward grant (only applied on approval — see
 * rewardService.applyReward for what each reward type does).
 */
const resolveRewardSubmission = async (req, res) => {
  try {
    const rewardService = __load(94);
    const { id } = req.params;
    const { status, comment, reward } = req.body;

    const result = await rewardService.resolveSubmission(id, { status, comment, reward }, req.user.uid);

    await firebaseService.logActivity(req.user.uid, 'REWARD_SUBMISSION_RESOLVED', {
      submissionId: id, type: result.type, status, rewardType: reward?.type || 'none',
    });

    return response.success(res, `Submission ${status}`, { submission: result });
  } catch (err) {
    logger.error('resolveRewardSubmission error:', err.message);
    return response.error(res, err.message || 'Failed to resolve submission', 400);
  }
};

module.exports = {
  getDashboard,
  getUsers,
  getUserDetail,
  toggleBan,
  clearUserDevice,
  adminResetLoginActivity,
  deleteUser,
  deleteUnverifiedUsers,
  adjustWallet,
  adjustWalletValidation,
  getAllPayments,
  getAllWithdrawals,
  approveWithdrawal,
  rejectWithdrawal,
  getSettings,
  updateSettings,
  getDocsConfig,
  saveDocsConfig,
  getVerificationLogs,
  sendBroadcast,
  getAllReferrals,
  getSupportThreads,
  getSupportThreadMessages,
  replySupportThread,
  replySupportValidation,
  editSupportMessage,
  deleteSupportMessage,
  editSupportMessageValidation,
  getUserActivity,
  sendUserNotification,
  sendUserNotificationValidation,
  impersonateUser,
  getRewardSubmissions,
  resolveRewardSubmission,
};

};

// ---- controllers/adminMgmtController.js ----
__mods[4]=function(module,exports){
// controllers/adminMgmtController.js
// Admin-side oversight of the Management features: staff accounts,
// merchant promo codes and the Weekly Airdrop.
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const firebaseService = __load(85);
const staffService = __load(95);
const airdropService = __load(79);
const notificationService = __load(88);
const response = __load(34);
const logger = __load(105);

const wrap = (label, fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err instanceof staffService.StaffError) return response.error(res, err.message, err.status, err.extra);
    logger.error(`${label} error: ${err.stack || err.message}`);
    return response.serverError(res, err.message || 'Something went wrong.');
  }
};

async function userMap() {
  const users = await firebaseService.getAllUsers();
  const map = {};
  users.forEach((u) => { map[u.uid] = u; });
  return map;
}
const ownerInfo = (map, uid) => ({ ownerUid: uid, ownerEmail: map[uid]?.email || '', ownerName: map[uid]?.displayName || map[uid]?.name || '' });
const audit = (req, action, details) => firebaseService.logActivity(req.user.uid, action, details).catch(() => {});

/* ───────────── Staff accounts ───────────── */
// GET /api/admin/staff[?uid=ownerUid]
const listStaff = wrap('Admin list staff', async (req, res) => {
  const snap = await ref(DB_PATHS.STAFF).once('value');
  const tree = snap.exists() ? snap.val() : {};
  const users = await userMap();
  const onlyUid = req.query.uid ? String(req.query.uid) : null;
  const rows = [];
  Object.entries(tree).forEach(([ownerUid, members]) => {
    if (onlyUid && ownerUid !== onlyUid) return;
    Object.values(members || {}).forEach((s) => rows.push({ ...staffService.publicView(s), ...ownerInfo(users, ownerUid) }));
  });
  rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const stats = {
    owners: new Set(rows.map((r) => r.ownerUid)).size,
    total: rows.length,
    active: rows.filter((r) => r.isActive && !r.suspendedByPlan).length,
    disabled: rows.filter((r) => !r.isActive).length,
    overPlan: rows.filter((r) => r.suspendedByPlan).length,
  };
  return response.success(res, 'Staff fetched', { staff: rows, stats });
});

// POST /api/admin/staff/:ownerUid/:staffId/status  { isActive }
const setStaffStatus = wrap('Admin set staff status', async (req, res) => {
  const { ownerUid, staffId } = req.params;
  if (typeof req.body.isActive !== 'boolean') return response.error(res, 'isActive (true/false) is required.');
  const staff = await staffService.updateStaff(ownerUid, staffId, { isActive: req.body.isActive });
  audit(req, 'ADMIN_STAFF_STATUS', { ownerUid, staffId, isActive: req.body.isActive });
  return response.success(res, req.body.isActive ? 'Staff account enabled' : 'Staff account disabled', { staff });
});

// POST /api/admin/staff/:ownerUid/:staffId/logout
const forceStaffLogout = wrap('Admin force staff logout', async (req, res) => {
  await staffService.forceLogout(req.params.ownerUid, req.params.staffId);
  audit(req, 'ADMIN_STAFF_LOGOUT', { ownerUid: req.params.ownerUid, staffId: req.params.staffId });
  return response.success(res, 'Staff member signed out everywhere');
});

// DELETE /api/admin/staff/:ownerUid/:staffId
const removeStaff = wrap('Admin remove staff', async (req, res) => {
  await staffService.removeStaff(req.params.ownerUid, req.params.staffId);
  audit(req, 'ADMIN_STAFF_REMOVED', { ownerUid: req.params.ownerUid, staffId: req.params.staffId });
  return response.success(res, 'Staff account removed');
});

/* ───────────── Merchant promo codes ───────────── */
// GET /api/admin/merchant-promos[?uid=ownerUid]
const listMerchantPromos = wrap('Admin list merchant promos', async (req, res) => {
  const snap = await ref(DB_PATHS.MERCHANT_PROMOS).once('value');
  const tree = snap.exists() ? snap.val() : {};
  const users = await userMap();
  const onlyUid = req.query.uid ? String(req.query.uid) : null;
  const now = Date.now();
  const rows = [];
  Object.entries(tree).forEach(([ownerUid, codes]) => {
    if (onlyUid && ownerUid !== onlyUid) return;
    Object.values(codes || {}).forEach((p) => rows.push({
      code: p.code, type: p.type, value: p.value, minOrder: p.minOrder || 0, maxDiscount: p.maxDiscount || null,
      maxUses: p.maxUses === undefined ? -1 : p.maxUses, used: p.used || 0, discountGiven: Math.round((p.discountGiven || 0) * 100) / 100,
      pending: p.holds ? Object.keys(p.holds).length : 0, isActive: !!p.isActive, adminLocked: !!p.adminLocked,
      expiresAt: p.expiresAt || null, expired: !!(p.expiresAt && now > p.expiresAt), note: p.note || '',
      createdAt: p.createdAt || null, createdBy: p.createdBy || '', ...ownerInfo(users, ownerUid),
    }));
  });
  rows.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const stats = {
    merchants: new Set(rows.map((r) => r.ownerUid)).size,
    total: rows.length,
    active: rows.filter((r) => r.isActive && !r.expired).length,
    redemptions: rows.reduce((s, r) => s + r.used, 0),
    discountGiven: Math.round(rows.reduce((s, r) => s + r.discountGiven, 0) * 100) / 100,
  };
  return response.success(res, 'Merchant promo codes fetched', { promos: rows, stats });
});

// PUT /api/admin/merchant-promos/:ownerUid/:code/toggle
// Disabling by admin LOCKS the code (the merchant cannot switch it back on).
const toggleMerchantPromo = wrap('Admin toggle merchant promo', async (req, res) => {
  const { ownerUid } = req.params;
  const code = String(req.params.code || '').toUpperCase();
  const pRef = ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${code}`);
  const snap = await pRef.once('value');
  if (!snap.exists()) return response.notFound(res, 'Promo code not found');
  const nowActive = !snap.val().isActive;
  await pRef.update({ isActive: nowActive, adminLocked: !nowActive, updatedAt: Date.now() });
  audit(req, 'ADMIN_MERCHANT_PROMO_TOGGLED', { ownerUid, code, isActive: nowActive });
  return response.success(res, nowActive ? 'Promo code re-enabled' : 'Promo code disabled and locked', { isActive: nowActive });
});

// DELETE /api/admin/merchant-promos/:ownerUid/:code
const deleteMerchantPromo = wrap('Admin delete merchant promo', async (req, res) => {
  const { ownerUid } = req.params;
  const code = String(req.params.code || '').toUpperCase();
  const pRef = ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${code}`);
  const snap = await pRef.once('value');
  if (!snap.exists()) return response.notFound(res, 'Promo code not found');
  await pRef.remove();
  audit(req, 'ADMIN_MERCHANT_PROMO_DELETED', { ownerUid, code });
  return response.success(res, 'Promo code deleted');
});

/* ───────────── Weekly Airdrop ───────────── */
// GET /api/admin/airdrop
const airdropOverview = wrap('Admin airdrop overview', async (req, res) => {
  const [claimsSnap, couponsSnap] = await Promise.all([
    ref(DB_PATHS.AIRDROP_CLAIMS).once('value'),
    ref(DB_PATHS.USER_COUPONS).once('value'),
  ]);
  const claims = claimsSnap.exists() ? claimsSnap.val() : {};
  const couponTree = couponsSnap.exists() ? couponsSnap.val() : {};
  const users = await userMap();
  const weekKey = airdropService.getWeekKey();
  const now = Date.now();

  let totalClaims = 0;
  let claimsThisWeek = 0;
  Object.values(claims).forEach((weeks) => {
    Object.keys(weeks || {}).forEach((wk) => { totalClaims++; if (wk === weekKey) claimsThisWeek++; });
  });

  const coupons = [];
  Object.entries(couponTree).forEach(([uid, list]) => {
    Object.values(list || {}).forEach((c) => {
      const expired = c.status === 'active' && c.expiresAt && now > c.expiresAt;
      coupons.push({ ...c, uid, status: expired ? 'expired' : c.status, userEmail: users[uid]?.email || '', userName: users[uid]?.displayName || users[uid]?.name || '' });
    });
  });
  coupons.sort((a, b) => (b.grantedAt || 0) - (a.grantedAt || 0));

  const byPercent = {};
  coupons.forEach((c) => { byPercent[c.discountPercent] = (byPercent[c.discountPercent] || 0) + 1; });
  const stats = {
    weekKey, claimsThisWeek, totalClaims,
    issued: coupons.length,
    active: coupons.filter((c) => c.status === 'active').length,
    used: coupons.filter((c) => c.status === 'used').length,
    expired: coupons.filter((c) => c.status === 'expired').length,
    revoked: coupons.filter((c) => c.status === 'revoked').length,
    byPercent,
  };
  return response.success(res, 'Airdrop overview fetched', { stats, coupons: coupons.slice(0, 100) });
});

// POST /api/admin/airdrop/grant  { email | uid, discountPercent, validityDays }
const airdropGrant = wrap('Admin airdrop grant', async (req, res) => {
  const { email, uid, discountPercent, validityDays } = req.body || {};
  const users = await firebaseService.getAllUsers();
  const target = uid
    ? users.find((u) => u.uid === uid)
    : users.find((u) => String(u.email || '').toLowerCase() === String(email || '').trim().toLowerCase());
  if (!target) return response.error(res, 'No user found with that email.', 404);
  let coupon;
  try {
    coupon = await airdropService.adminGrantCoupon(target.uid, discountPercent, validityDays);
  } catch (e) {
    return response.error(res, e.message, 400);
  }
  notificationService.createNotification(target.uid, {
    title: 'You received a coupon!',
    message: `${coupon.discountPercent}% off your next subscription is waiting in My Coupons. Valid for ${validityDays} days.`,
  }).catch(() => {});
  audit(req, 'ADMIN_COUPON_GRANTED', { toUid: target.uid, couponId: coupon.id, discountPercent: coupon.discountPercent });
  return response.success(res, 'Coupon granted', { coupon: { ...coupon, uid: target.uid, userEmail: target.email } }, 201);
});

// POST /api/admin/airdrop/revoke  { uid, couponId }
const airdropRevoke = wrap('Admin airdrop revoke', async (req, res) => {
  const { uid, couponId } = req.body || {};
  if (!uid || !couponId) return response.error(res, 'uid and couponId are required.');
  try {
    await airdropService.adminRevokeCoupon(uid, couponId);
  } catch (e) {
    return response.error(res, e.message, 400);
  }
  audit(req, 'ADMIN_COUPON_REVOKED', { uid, couponId });
  return response.success(res, 'Coupon revoked');
});

module.exports = { listStaff, setStaffStatus, forceStaffLogout, removeStaff, listMerchantPromos, toggleMerchantPromo, deleteMerchantPromo, airdropOverview, airdropGrant, airdropRevoke };

};

// ---- controllers/agentController.js ----
__mods[5]=function(module,exports){
// controllers/agentController.js
// Agentic Support — conversation management + the streaming chat endpoint.
// All routes here are dashboard-authenticated (JWT); every read/write is
// scoped to req.user.uid so one user can never see or touch another
// user's conversations.
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);
const agentService = __load(78);
const firebaseService = __load(85);
const response = __load(34);
const logger = __load(105);

const MAX_MESSAGE_LENGTH = 6000;
const MAX_STORED_MESSAGES = 200;   // per conversation, oldest trimmed first
const CONTEXT_WINDOW_MESSAGES = 20; // how many recent messages are actually sent to the model

function convRef(uid, conversationId) {
  return ref(`${DB_PATHS.AGENT_CONVERSATIONS}/${uid}/${conversationId}`);
}

/** Turns a user's first message into a short conversation title. */
function makeTitle(firstMessage) {
  const clean = String(firstMessage || '').replace(/\s+/g, ' ').trim();
  if (!clean) return 'New chat';
  return clean.length > 48 ? clean.slice(0, 48).trim() + '…' : clean;
}

/**
 * GET /api/agent/conversations
 * List this user's conversations (id, title, updatedAt only — not the
 * full message bodies, to keep this list call light).
 */
async function listConversations(req, res) {
  try {
    const snap = await ref(`${DB_PATHS.AGENT_CONVERSATIONS}/${req.user.uid}`).once('value');
    if (!snap.exists()) return response.success(res, 'Conversations fetched', { conversations: [] });
    const val = snap.val();
    const conversations = Object.keys(val).map((id) => ({
      id,
      title: val[id].title || 'New chat',
      updatedAt: val[id].updatedAt || val[id].createdAt || 0,
    })).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    return response.success(res, 'Conversations fetched', { conversations });
  } catch (err) {
    logger.error('listConversations error: ' + err.message);
    return response.serverError(res, 'Could not load your chat history.');
  }
}

/**
 * POST /api/agent/conversations
 * Creates a new, empty conversation and returns its id — the frontend
 * calls this when the user clicks "New Chat".
 */
async function createConversation(req, res) {
  try {
    if (!(await agentService.isAgenticSupportEnabled())) {
      return response.error(res, 'Agentic Support is currently disabled.', 403);
    }
    const newRef = ref(`${DB_PATHS.AGENT_CONVERSATIONS}/${req.user.uid}`).push();
    const record = { title: 'New chat', createdAt: serverTimestamp(), updatedAt: serverTimestamp(), messages: [] };
    await newRef.set(record);
    return response.success(res, 'Conversation created', { id: newRef.key });
  } catch (err) {
    logger.error('createConversation error: ' + err.message);
    return response.serverError(res, 'Could not start a new chat.');
  }
}

/**
 * GET /api/agent/conversations/:id
 * Full message history for one conversation.
 */
async function getConversation(req, res) {
  try {
    const snap = await convRef(req.user.uid, req.params.id).once('value');
    if (!snap.exists()) return response.error(res, 'Conversation not found.', 404);
    const val = snap.val();
    return response.success(res, 'Conversation fetched', {
      id: req.params.id,
      title: val.title || 'New chat',
      messages: val.messages || [],
    });
  } catch (err) {
    logger.error('getConversation error: ' + err.message);
    return response.serverError(res, 'Could not load this conversation.');
  }
}

/**
 * PUT /api/agent/conversations/:id
 * Body: { title } — manual rename from the history drawer.
 */
async function renameConversation(req, res) {
  try {
    const title = String(req.body.title || '').trim().slice(0, 80);
    if (!title) return response.error(res, 'Title cannot be empty.', 400);
    const targetRef = convRef(req.user.uid, req.params.id);
    const snap = await targetRef.once('value');
    if (!snap.exists()) return response.error(res, 'Conversation not found.', 404);
    await targetRef.update({ title, updatedAt: serverTimestamp() });
    return response.success(res, 'Renamed');
  } catch (err) {
    logger.error('renameConversation error: ' + err.message);
    return response.serverError(res, 'Could not rename this conversation.');
  }
}

/**
 * DELETE /api/agent/conversations/:id
 */
async function deleteConversation(req, res) {
  try {
    const targetRef = convRef(req.user.uid, req.params.id);
    const snap = await targetRef.once('value');
    if (!snap.exists()) return response.error(res, 'Conversation not found.', 404);
    await targetRef.remove();
    return response.success(res, 'Conversation deleted');
  } catch (err) {
    logger.error('deleteConversation error: ' + err.message);
    return response.serverError(res, 'Could not delete this conversation.');
  }
}

/**
 * POST /api/agent/conversations/:id/messages
 * Body: { message, thinking }
 * Streams the assistant's reply back as Server-Sent Events, then persists
 * both the user's message and the assistant's full reply to the
 * conversation once streaming completes.
 */
async function sendMessage(req, res) {
  const { id } = req.params;
  const userMessage = String(req.body.message || '').trim();
  const thinking = !!req.body.thinking;
  const modelId = agentService.MODELS[req.body.model] ? req.body.model : agentService.DEFAULT_MODEL_ID;

  // Loaded once and threaded through both calls below, so a toggle flip
  // mid-request can't leave the enabled-check and the model-resolution
  // looking at two different settings snapshots, and so this doesn't
  // read Settings from the DB twice for one request.
  let settings;
  try {
    settings = await firebaseService.getSettings();
  } catch (e) {
    settings = null; // getModelConfig/isAgenticSupportEnabled both fail open to env/hardcoded defaults if this is null.
  }

  // Checked BEFORE anything else — including before the SSE headers are
  // sent below — so a disabled feature returns a normal JSON error the
  // frontend can show inline, not a broken half-started stream. This is
  // also the enforcement point that matters: even if the panel hides the
  // Agentic Support entry point entirely, this check is what actually
  // stops someone from calling the API directly while it's turned off.
  const agenticEnabled = await agentService.isAgenticSupportEnabled(settings);
  if (!agenticEnabled) {
    return response.error(res, 'Agentic Support is currently disabled.', 403);
  }

  const modelCfg = await agentService.getModelConfig(modelId, settings);

  if (!userMessage) return response.error(res, 'Message cannot be empty.', 400);
  if (userMessage.length > MAX_MESSAGE_LENGTH) {
    return response.error(res, `Message is too long (max ${MAX_MESSAGE_LENGTH} characters).`, 400);
  }

  const targetRef = convRef(req.user.uid, id);
  let existing;
  try {
    const snap = await targetRef.once('value');
    if (!snap.exists()) return response.error(res, 'Conversation not found.', 404);
    existing = snap.val();
  } catch (err) {
    logger.error('sendMessage load error: ' + err.message);
    return response.serverError(res, 'Could not load this conversation.');
  }

  const history = Array.isArray(existing.messages) ? existing.messages : [];
  const isFirstMessage = history.length === 0;

  // Build the message array actually sent to the model: system prompt +
  // a bounded recent window of history + the new user message. The FULL
  // history is still what gets persisted below — this window only limits
  // what's sent to the model each turn, to keep latency/cost bounded on
  // long-running conversations.
  const recentHistory = history.slice(-CONTEXT_WINDOW_MESSAGES).map((m) => ({ role: m.role, content: m.content }));
  const modelMessages = [
    { role: 'system', content: agentService.buildSystemPrompt(modelCfg.label, modelCfg.tag) },
  ];

  // If the frontend reports an active artifact (stored in the user's own
  // browser localStorage — never on our server), give the model its
  // CURRENT content fresh on every turn. This is what makes multi-step
  // "read the file, then edit it" reliable: without this, the model would
  // only know the file as it was when first created, and a second/third
  // edit request could reference text an earlier edit already changed.
  const activeArtifact = req.body.activeArtifact;
  if (activeArtifact && activeArtifact.filename && typeof activeArtifact.content === 'string') {
    const truncated = activeArtifact.content.length > 8000
      ? activeArtifact.content.slice(0, 8000) + '\n... (truncated, file continues)'
      : activeArtifact.content;
    modelMessages.push({
      role: 'system',
      content: `The current active artifact is "${activeArtifact.filename}" (version ${activeArtifact.version || 1}). Its exact current content is:\n\n\`\`\`${activeArtifact.language || ''}\n${truncated}\n\`\`\`\n\nWhen the user asks for a change, use this exact content for your OLD: text in {{edit_artifact}} blocks — it must match precisely.`,
    });
  }

  modelMessages.push(...recentHistory, { role: 'user', content: userMessage });

  // ── Set up SSE ──
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // disable proxy buffering where applicable
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  const send = (payload) => { try { res.write(`data: ${JSON.stringify(payload)}\n\n`); } catch (e) {} };

  // If the client disconnects (Stop button click aborts the fetch, or they
  // just close the tab), abort the upstream NVIDIA request too — otherwise
  // we'd keep paying for/generating a full reply nobody is watching anymore.
  const upstreamController = new AbortController();
  req.on('close', () => upstreamController.abort());

  try {
    const { content, reasoning } = await agentService.streamChat({
      modelId,
      messages: modelMessages,
      thinking,
      signal: upstreamController.signal,
      settings,
      onDelta: (chunk) => send({ type: 'content', chunk }),
      onReasoningDelta: (chunk) => send({ type: 'reasoning', chunk }),
    });

    const now = Date.now();
    const newMessages = [
      ...history,
      { role: 'user', content: userMessage, ts: now },
      { role: 'assistant', content, reasoning: reasoning || null, ts: now, model: modelId },
    ].slice(-MAX_STORED_MESSAGES); // trim oldest first if this conversation has gotten very long

    const updates = { messages: newMessages, updatedAt: serverTimestamp() };
    if (isFirstMessage) updates.title = makeTitle(userMessage);
    await targetRef.update(updates);

    send({ type: 'done', title: updates.title || existing.title || 'New chat', ts: now });
  } catch (err) {
    logger.error('sendMessage stream error: ' + err.message);
    send({ type: 'error', message: err.message || 'Something went wrong. Please try again.', suggestSwitchTo: err.suggestSwitchTo || null });
  } finally {
    res.end();
  }
}

/**
 * GET /api/agent/models
 * Lets the frontend render the model picker without hardcoding the list.
 */
async function listModels(req, res) {
  const enabled = await agentService.isAgenticSupportEnabled();
  return response.success(res, 'Models fetched', {
    models: agentService.listModels(),
    default: agentService.DEFAULT_MODEL_ID,
    enabled, // lets the frontend hide/disable the whole feature from one call, without a separate config round-trip
  });
}

module.exports = {
  listConversations,
  createConversation,
  getConversation,
  renameConversation,
  deleteConversation,
  sendMessage,
  listModels,
};

};

// ---- controllers/airdropController.js ----
__mods[6]=function(module,exports){
const airdropService = __load(79);
const response = __load(34);

const getStatus = async (req, res) => {
  try {
    const status = await airdropService.getClaimStatus(req.user.uid);
    return response.success(res, 'Status fetched', status);
  } catch (err) { return response.serverError(res, err.message); }
};

const claim = async (req, res) => {
  try {
    const coupon = await airdropService.claimWeeklyAirdrop(req.user.uid);
    return response.success(res, 'Airdrop claimed!', { coupon });
  } catch (err) {
    return response.error(res, err.message, err.alreadyClaimed ? 409 : 400);
  }
};

const listCoupons = async (req, res) => {
  try {
    const coupons = await airdropService.listMyCoupons(req.user.uid);
    return response.success(res, 'Coupons fetched', { coupons });
  } catch (err) { return response.serverError(res, err.message); }
};

module.exports = { getStatus, claim, listCoupons };

};

// ---- controllers/amazonController.js ----
__mods[7]=function(module,exports){
// controllers/amazonController.js
//
// Multi-account Amazon Pay Connect — the counterpart of fampayController.
// A merchant saves up to 3 Amazon Pay accounts (each: Amazon Pay UPI ID,
// mobile, Gmail + App Password), sees them with a 4-digit cashier ID and
// Active/Inactive status, and toggles exactly one as the account checkout
// uses.
//
// Storage: user.amazonAccounts = { <cashierId>: { upiId, mobile, email,
// password (encrypted), isVerified, isActive, createdAt } }
//
// Like FamPay/Paytm, the single active account is mirrored to user.amazon
// (the object every payment-routing controller reads) and routing is
// switched to 'amazon_cashier'.
const encryption = __load(104);
const response = __load(34);
const firebaseService = __load(85);
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const logger = __load(105);
const { fetchAmazonHistory } = __load(12);

const MAX_ACCOUNTS = 3;
const IMAP_CALL_TIMEOUT_MS = 20000;
const ENGINE = 'amazon_cashier';

function withTimeout(promise, ms, timeoutMessage) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(timeoutMessage)), ms)),
  ]);
}

function generateCashierId(existingIds) {
  let id;
  do {
    id = String(Math.floor(1000 + Math.random() * 9000));
  } while (existingIds.includes(id));
  return id;
}

// Mirrors the active account onto user.amazon. When `switchRouting` is
// true (verify / activate) routing moves to Amazon; when the last active
// account disappears, routing falls back to 'wallet' ONLY if Amazon was
// the engine in use — removing an Amazon account must never knock a
// merchant off FamPay or Paytm.
async function syncActiveAccountToLegacyField(uid, accounts, switchRouting) {
  const activeEntry = Object.entries(accounts || {}).find(([, acc]) => acc.isActive);

  if (!activeEntry) {
    await ref(`${DB_PATHS.USERS}/${uid}/amazon`).remove();
    const user = await firebaseService.getUser(uid);
    if (user?.apiRoutingEngine === ENGINE) {
      await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: 'wallet' });
    }
    return;
  }

  const [, acc] = activeEntry;
  await ref(`${DB_PATHS.USERS}/${uid}/amazon`).set({
    upiId: acc.upiId,
    email: acc.email,
    password: acc.password,
    mobile: acc.mobile,
    isConnected: true,
    connectedAt: acc.createdAt,
  });
  if (switchRouting) {
    await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: ENGINE });
  }
}

const getAmazonAccounts = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.amazonAccounts || {};

    const list = Object.entries(accounts).map(([cashierId, acc]) => ({
      cashierId,
      upiId: acc.upiId,
      mobile: acc.mobile,
      email: acc.email,
      isVerified: !!acc.isVerified,
      isActive: !!acc.isActive,
      createdAt: acc.createdAt,
      // Password is intentionally never sent back to the frontend.
    })).sort((a, b) => a.createdAt - b.createdAt);

    return response.success(res, 'Amazon Pay accounts fetched', {
      accounts: list,
      maxAccounts: MAX_ACCOUNTS,
      canAddMore: list.length < MAX_ACCOUNTS,
    });
  } catch (err) {
    logger.error('Get Amazon Accounts Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Step 1: Amazon Pay UPI ID + mobile only. Saved immediately as
// Inactive / unverified.
const addAmazonAccountBasic = async (req, res) => {
  try {
    const { upiId, mobile } = req.body;
    if (!upiId || !mobile) {
      return response.error(res, 'UPI ID and mobile number are required', 400);
    }
    if (!/^[\w.\-]{2,}@[a-z][a-z0-9]{1,}$/i.test(upiId.trim())) {
      return response.error(res, 'Amazon Pay UPI ID should look like 9876543210@apl', 400);
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return response.error(res, 'Enter a valid 10-digit mobile number', 400);
    }

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.amazonAccounts || {};
    const existingIds = Object.keys(accounts);

    if (existingIds.length >= MAX_ACCOUNTS) {
      return response.error(res, `You can connect up to ${MAX_ACCOUNTS} Amazon Pay accounts. Remove one before adding another.`, 400);
    }

    const cashierId = generateCashierId(existingIds);
    await ref(`${DB_PATHS.USERS}/${req.user.uid}/amazonAccounts/${cashierId}`).set({
      upiId: upiId.trim(),
      mobile: mobile.trim(),
      email: null,
      password: null,
      isVerified: false,
      isActive: false,
      createdAt: Date.now(),
    });

    return response.success(res, 'Account created — now verify your Gmail to activate it', { cashierId });
  } catch (err) {
    logger.error('Add Amazon Account (basic) Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Step 2: Gmail + App Password, checked with a real IMAP login. The
// merchant's first verified account auto-activates.
const verifyAmazonAccount = async (req, res) => {
  try {
    const { cashierId, email, password } = req.body;
    if (!cashierId || !email || !password) {
      return response.error(res, 'Email and App Password are required', 400);
    }

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.amazonAccounts || {};
    if (!accounts[cashierId]) {
      return response.error(res, 'Account not found', 404);
    }

    let result;
    try {
      result = await withTimeout(
        fetchAmazonHistory(email, password, 1),
        IMAP_CALL_TIMEOUT_MS,
        'Gmail took too long to respond. Please try again in a moment.'
      );
    } catch (timeoutErr) {
      return response.error(res, timeoutErr.message, 408);
    }
    if (!result || !result.status) {
      const detail = (result && result.error) || 'IMAP Auth failed.';
      return response.error(res, 'Invalid Email or App Password: ' + detail, 400);
    }

    const encryptedPassword = encryption.encrypt(password);
    const hasAnyVerifiedAccount = Object.values(accounts).some(acc => acc.isVerified);
    const willBeActive = hasAnyVerifiedAccount ? !!accounts[cashierId].isActive : true;

    await ref(`${DB_PATHS.USERS}/${req.user.uid}/amazonAccounts/${cashierId}`).update({
      email,
      password: encryptedPassword,
      isVerified: true,
      isActive: willBeActive,
    });

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.amazonAccounts || {}, willBeActive);

    return response.success(res, 'Amazon Pay account verified successfully');
  } catch (err) {
    logger.error('Verify Amazon Account Error:', err.message);
    return response.serverError(res, 'Verification failed: ' + err.message);
  }
};

// Explicit single-active toggle, enforced server-side.
const setActiveAmazonAccount = async (req, res) => {
  try {
    const { cashierId } = req.body;
    if (!cashierId) return response.error(res, 'cashierId is required', 400);

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.amazonAccounts || {};
    if (!accounts[cashierId]) return response.error(res, 'Account not found', 404);
    if (!accounts[cashierId].isVerified) {
      return response.error(res, 'Verify this account (connect Gmail) before activating it.', 400);
    }

    const updates = {};
    Object.keys(accounts).forEach(id => {
      updates[`amazonAccounts/${id}/isActive`] = (id === cashierId);
    });
    await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update(updates);

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.amazonAccounts || {}, true);

    return response.success(res, 'Active Amazon Pay account updated');
  } catch (err) {
    logger.error('Set Active Amazon Account Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const removeAmazonAccount = async (req, res) => {
  try {
    const { cashierId } = req.body;
    if (!cashierId) return response.error(res, 'cashierId is required', 400);

    await ref(`${DB_PATHS.USERS}/${req.user.uid}/amazonAccounts/${cashierId}`).remove();

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.amazonAccounts || {}, false);
    await firebaseService.logActivity(req.user.uid, 'AMAZON_ACCOUNT_REMOVED', { cashierId });

    return response.success(res, 'Account removed');
  } catch (err) {
    logger.error('Remove Amazon Account Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getAmazonStatus = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);

    if (user && user.amazon && user.amazon.isConnected) {
      return response.success(res, 'Amazon Pay is connected', {
        isConnected: true,
        upiId: user.amazon.upiId,
        email: user.amazon.email,
        mobile: user.amazon.mobile,
      });
    }

    return response.success(res, 'Amazon Pay is disconnected', { isConnected: false });
  } catch (err) {
    logger.error('Get Amazon Status Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const disconnectAmazon = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);
    await ref(`${DB_PATHS.USERS}/${req.user.uid}/amazon`).remove();
    if (user?.apiRoutingEngine === ENGINE) {
      await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update({ apiRoutingEngine: 'wallet' });
    }
    await firebaseService.logActivity(req.user.uid, 'AMAZON_DISCONNECTED', { routingResetTo: 'wallet' });
    return response.success(res, 'Amazon Pay disconnected successfully');
  } catch (err) {
    logger.error('Disconnect Amazon Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Live Email History for the Amazon Connect page.
const getHistory = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);

    if (!user || !user.amazon || !user.amazon.isConnected) {
      return response.error(res, 'Amazon Pay is not connected. Please connect first.', 400);
    }

    const rawPassword = encryption.decrypt(user.amazon.password);
    if (!rawPassword) {
      return response.error(res, 'Failed to decrypt app password. Please reconnect Amazon Pay.', 400);
    }

    let result;
    try {
      result = await withTimeout(
        fetchAmazonHistory(user.amazon.email, rawPassword, 15),
        IMAP_CALL_TIMEOUT_MS,
        'Gmail took too long to respond. Please try again in a moment.'
      );
    } catch (timeoutErr) {
      return response.error(res, timeoutErr.message, 408);
    }

    if (!result || !result.status) {
      return response.error(res, result?.error || 'Failed to fetch emails from server.', 400);
    }

    return response.success(res, 'History fetched', result.data);
  } catch (err) {
    logger.error('Fetch Amazon History Error:', err.message);
    return response.serverError(res, 'Error fetching history: ' + err.message);
  }
};

module.exports = {
  getAmazonAccounts,
  addAmazonAccountBasic,
  verifyAmazonAccount,
  setActiveAmazonAccount,
  removeAmazonAccount,
  getAmazonStatus,
  disconnectAmazon,
  getHistory,
};

};

// ---- controllers/authController.js ----
__mods[8]=function(module,exports){
// controllers/authController.js
const jwt = require('jsonwebtoken');
const { getAuth } = __load(33);
const firebaseService = __load(85);
const response = __load(34);
const logger = __load(105);

/**
 * POST /api/auth/google
 * Works for ALL Firebase auth methods:
 * - Google Sign-In
 * - Email/Password Sign-In
 * - Email/Password Register
 * Firebase issues same ID token format for all methods.
 */
const googleAuth = async (req, res) => {
  try {
    const { idToken, referralCode, deviceId, deviceLabel } = req.body;
    if (!idToken) return response.error(res, 'Firebase ID token is required');

    // Verify Firebase ID token (works for any Firebase auth provider)
    let decodedToken;
    try {
      decodedToken = await getAuth().verifyIdToken(idToken);
    } catch (err) {
      logger.warn(`Invalid Firebase token: ${err.message}`);
      return response.unauthorized(res, 'Invalid or expired token. Please sign in again.');
    }

    const { uid, email, name, picture, firebase } = decodedToken;

    // Check maintenance mode
    const settings = await firebaseService.getSettings();
    const existingUser = await firebaseService.getUser(uid);

    // Banned users are still allowed to log in — the frontend shows them a
    // dedicated suspended screen (with the reason + a support chat) instead
    // of the dashboard. Every other endpoint stays off-limits to them via
    // the blockIfBanned middleware. They also bypass maintenance mode so
    // they can always reach that screen.
    if (settings.maintenanceMode && existingUser?.role !== 'admin' && !existingUser?.isBanned) {
      return response.error(res, 'Platform is under maintenance. Please try again later.', 503);
    }

    // Multi-device login is now allowed — an account can be signed in on
    // any number of devices at once. (Previously this blocked a second
    // device unless the first was logged out; removed per product
    // decision. See adminResetLoginActivity in adminController.js for the
    // admin-side "force everyone out" tool that replaces the old
    // single-device lock as the way to fully reset a compromised account.)

    // Upsert user — works for both Google and Email/Password
    const user = await firebaseService.upsertUser(uid, {
      email,
      displayName: name || email?.split('@')[0] || 'User',
      photoURL: picture || '',
      authProvider: firebase?.sign_in_provider || 'unknown',
      referralCode,
    });

    // Multi-device login: no device slot is claimed anymore, so nothing
    // to set here — every device gets its own valid token independently.

    // Generate JWT — tokenVersion is embedded so admin's "Reset Login
    // Activity" can invalidate every outstanding token for this account at
    // once (bump the stored version; old tokens carry the old number and
    // stop verifying) without needing a device concept at all.
    const token = jwt.sign(
      { uid, email, role: user.role, tokenVersion: user.tokenVersion || 0 },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '30d' }
    );

    await firebaseService.logActivity(uid, 'LOGIN', {
      method: firebase?.sign_in_provider || 'unknown',
      ip: req.ip,
      deviceLabel: deviceLabel || '',
    });

    logger.info(`User logged in: ${email} [${firebase?.sign_in_provider}]`);

    return response.success(res, 'Login successful', {
      token,
      user: {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        role: user.role,
        walletBalance: user.wallet?.balance || 0,
        isBanned: !!user.isBanned,
        banReason: user.banReason || '',
        isNewUser: !!user.isNewUser,
        authProvider: user.authProvider || '',
      },
    });
  } catch (err) {
    logger.error('Auth error:', err.message);
    return response.serverError(res, 'Authentication failed. Please try again.');
  }
};

/** GET /api/auth/me */
const getMe = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);
    if (!user) return response.notFound(res, 'User not found');

    // Staff session: never hand back the owner's private profile (email, UPI,
    // bank details, balances) — just what the panel needs to render.
    if (req.user.staff) {
      return response.success(res, 'User fetched', {
        uid: user.uid,
        email: req.user.staff.username,
        displayName: req.user.staff.name,
        photoURL: '',
        role: 'user',
        isStaff: true,
        staff: req.user.staff,
        merchantDisplayName: user.merchantDisplayName || '',
        showOnboarding: false,
        isBanned: !!user.isBanned,
        banReason: user.banReason || '',
        impersonating: false,
      });
    }

    return response.success(res, 'User fetched', {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      phone: user.phone || '',
      upiId: user.upiId || '',
      upiHolderName: user.upiHolderName || '',
      bankDetails: user.bankDetails || null,
      checkoutTheme: (['zenith', 'aurora-x', 'prism'].includes(user.checkoutTheme)) ? user.checkoutTheme : 'zenith',
      checkoutThemeColor: user.checkoutThemeColor || '',
      // Payment Link now has exactly one theme (Aurora) — not really a
      // per-merchant choice anymore, but still returned for the
      // Customize Page to render its (single-option) picker and color
      // swatch consistently. Blue is the platform default color.
      paymentLinkTheme: 'aurora',
      paymentLinkThemeColor: user.paymentLinkThemeColor || '#2563EB',
      // Defaults to true (not false) so every EXISTING user — who never
      // had this field before today — keeps seeing onboarding popups
      // exactly like before; only explicitly saving showOnboarding=false
      // from the toggle turns it off.
      showOnboarding: user.showOnboarding !== false,
      // Hide Intent UPI Button — defaults to ON for everyone.
      hideIntent: user.hideIntent !== false,
      authProvider: user.authProvider || '',
      role: user.role,
      walletBalance: user.wallet?.balance || 0,
      bonusBalance: user.wallet?.bonusBalance || 0,
      isBanned: !!user.isBanned,
      banReason: user.banReason || '',
      impersonating: !!req.user.impersonatedBy,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/** POST /api/auth/logout */
const logout = async (req, res) => {
  try {
    // A staff member signing out must not touch the OWNER's device/session state.
    if (req.user.staff) return response.success(res, 'Logged out successfully');
    await firebaseService.clearActiveDevice(req.user.uid);
    await firebaseService.logActivity(req.user.uid, 'LOGOUT', { ip: req.ip });
  } catch {}
  return response.success(res, 'Logged out successfully');
};

module.exports = { googleAuth, getMe, logout };

};

// ---- controllers/developerController.js ----
__mods[9]=function(module,exports){
// controllers/developerController.js - OrvixAPI Developer Platform
const { body, validationResult } = require('express-validator');
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const zapService = __load(101);
const firebaseService = __load(85);
const walletService = __load(99);
const subscriptionService = __load(97);
const apiTokenService = __load(81);
const gatewayModeService = __load(86);
const webhookService = __load(100);
const response = __load(34);
const logger = __load(105);
const { buildCheckoutUrl } = __load(103);

const getMyToken = async (req, res) => {
  try {
    const record = await apiTokenService.getOrCreateToken(req.user.uid);
    const mode = await gatewayModeService.getMode(req.user.uid);
    const user = await firebaseService.getUser(req.user.uid); 
    const cashierConnected = !!(user?.fampay?.isConnected);
    const paytmCashierConnected = __load(116).sessionReady(user, 'paytm');
    const mobikwikCashierConnected = __load(116).sessionReady(user, 'mobikwik');
    const amazonCashierConnected = !!(user?.amazon?.isConnected);
    const naviCashierConnected = !!(user?.navi?.isConnected && !user.navi.sessionExpired);
    // If Cashier/Paytm Cashier was previously selected but that gateway
    // has since been disconnected, don't report a routing engine the
    // merchant can no longer actually use.
    let reportedRoutingEngine = user?.apiRoutingEngine || 'wallet';
    if (reportedRoutingEngine === 'cashier' && !cashierConnected) reportedRoutingEngine = 'wallet';
    if (reportedRoutingEngine === 'paytm_cashier' && !paytmCashierConnected) reportedRoutingEngine = 'wallet';
    if (reportedRoutingEngine === 'amazon_cashier' && !amazonCashierConnected) reportedRoutingEngine = 'wallet';
    if (reportedRoutingEngine === 'navi_cashier' && !naviCashierConnected) reportedRoutingEngine = 'wallet';
    if (reportedRoutingEngine === 'mobikwik_cashier' && !mobikwikCashierConnected) reportedRoutingEngine = 'wallet';
    if (reportedRoutingEngine === 'upi_manual' && !__load(30).activeApp(user)) reportedRoutingEngine = 'wallet';
    return response.success(res, 'OrvixAPI key fetched', {
      apiKey: record.key,
      createdAt: record.createdAt,
      lastUsedAt: record.lastUsedAt || null,
      mode,
      routingEngine: reportedRoutingEngine,
      cashierConnected,
      paytmCashierConnected,
      amazonCashierConnected,
      naviCashierConnected,
      mobikwikCashierConnected,
    });
  } catch (err) {
    logger.error('Get OrvixAPI token error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getMode = async (req, res) => {
  try {
    const mode = await gatewayModeService.getMode(req.user.uid);
    return response.success(res, 'Gateway mode fetched', { mode });
  } catch (err) {
    logger.error('Get gateway mode error:', err.message);
    return response.serverError(res, err.message);
  }
};

const setMode = async (req, res) => {
  try {
    const { mode } = req.body;
    if (mode !== 'live' && mode !== 'test') {
      return response.error(res, "Mode must be 'live' or 'test'");
    }
    await gatewayModeService.setMode(req.user.uid, mode);
    await firebaseService.logActivity(req.user.uid, 'gateway_mode_changed', { mode });
    return response.success(res, `Gateway switched to ${mode === 'test' ? 'Test' : 'Live'} Mode`, { mode });
  } catch (err) {
    logger.error('Set gateway mode error:', err.message);
    return response.serverError(res, err.message);
  }
};

const setRoutingEngine = async (req, res) => {
  try {
    const { routingEngine } = req.body;
    if (!['wallet', 'cashier', 'paytm_cashier', 'mobikwik_cashier', 'amazon_cashier', 'navi_cashier', 'upi_manual'].includes(routingEngine)) return response.error(res, 'Invalid engine');
    if (routingEngine === 'upi_manual') {
      const user = await firebaseService.getUser(req.user.uid);
      if (!__load(30).activeApp(user)) {
        return response.error(res, 'Connect a UPI ID first (Cashier Connect → UPI Apps).');
      }
    }

    // Cashier/Paytm Cashier routing only makes sense once that gateway is
    // actually connected — otherwise there's no UPI ID to build the
    // direct-QR checkout with, and every payment would silently fail.
    // Block the switch at the source instead of letting the frontend be
    // the only thing enforcing this.
    if (routingEngine === 'cashier') {
      const user = await firebaseService.getUser(req.user.uid);
      if (!user?.fampay?.isConnected) {
        return response.error(res, 'Connect FamPay first before switching to Cashier routing.');
      }
    }
    if (routingEngine === 'paytm_cashier') {
      const user = await firebaseService.getUser(req.user.uid);
      if (!user?.paytm?.isConnected) {
        return response.error(res, 'Connect Paytm first before switching to Paytm Cashier routing.');
      }
      if (!__load(116).sessionReady(user, 'paytm')) {
        return response.error(res, 'Your Paytm login has expired. Reconnect Paytm with a new OTP first.');
      }
    }
    if (routingEngine === 'mobikwik_cashier') {
      const user = await firebaseService.getUser(req.user.uid);
      if (!user?.mobikwik?.isConnected) {
        return response.error(res, 'Connect MobiKwik first before switching to MobiKwik Cashier routing.');
      }
      if (!__load(116).sessionReady(user, 'mobikwik')) {
        return response.error(res, 'Your MobiKwik login has expired. Reconnect MobiKwik with a new OTP first.');
      }
    }

    if (routingEngine === 'amazon_cashier') {
      const user = await firebaseService.getUser(req.user.uid);
      if (!user?.amazon?.isConnected) {
        return response.error(res, 'Connect Amazon Pay first before switching to Amazon Pay Cashier routing.');
      }
    }

    if (routingEngine === 'navi_cashier') {
      const user = await firebaseService.getUser(req.user.uid);
      if (!user?.navi?.isConnected) {
        return response.error(res, 'Connect Navi first before switching to Navi Cashier routing.');
      }
      if (user.navi.sessionExpired) {
        return response.error(res, 'Your Navi login has expired. Reconnect Navi with a new OTP first.');
      }
    }

    await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update({ apiRoutingEngine: routingEngine });
    return response.success(res, 'Routing updated', { routingEngine });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const regenerateMyToken = async (req, res) => {
  try {
    const record = await apiTokenService.regenerateToken(req.user.uid);
    await firebaseService.logActivity(req.user.uid, 'zapapi_key_regenerated', {});
    return response.success(res, 'OrvixAPI key regenerated', {
      apiKey: record.key,
      createdAt: record.createdAt,
    });
  } catch (err) {
    logger.error('Regenerate OrvixAPI token error:', err.message);
    return response.serverError(res, err.message);
  }
};


// ─────────────────────────────────────────────────────────────────────
// SDK support: builds the raw UPI deep-link string for a given order so
// a merchant's OWN checkout UI (via the OrvixPay Checkout SDK) can render
// its own QR code, instead of being handed a pre-built checkout page
// URL to redirect/iframe to. Exactly the same string check.html itself
// builds client-side (see Frontend_root_folder/check.html's QR BUILD
// section) — kept in one place so both stay in sync.
function buildUpiDeepLink(upiId, amount, orderId, payeeName) {
  if (!upiId) return null;
  const fmtAmt = Number(amount).toFixed(2);
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName || 'OrvixPay Merchant',
    cu: 'INR',
    am: fmtAmt,
    tn: (/^OP/i.test(orderId) ? '' : 'OP') + orderId,
  });
  return 'upi://pay?' + params.toString();
}

const createOrderValidation = [
  body('amount').notEmpty().withMessage('Amount is required').isFloat({ min: 1, max: 5000 }).withMessage('Amount must be between ₹1 and ₹5,000'),
  body('title').optional({ checkFalsy: true }).isLength({ max: 100 }).withMessage('Title must be under 100 characters').trim(),
  body('customer_mobile').optional({ checkFalsy: true }).isMobilePhone('en-IN').withMessage('Invalid mobile number'),
];

const createOrder = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const userId = req.user.uid;
    const { amount, title, customer_mobile, redirect_url, useEmbedded, routingEngine } = req.body;
    const amt = parseFloat(amount);
    const orderId = zapService.generateOrderId(userId);
    const remark = title || 'OrvixPay Payment';

    const gatewayMode = await gatewayModeService.getMode(userId);

    // TEST MODE
    if (gatewayMode === 'test') {
      await firebaseService.createPayment(orderId, {
        userId, amount: amt, remark, customerMobile: customer_mobile || '',
        type: 'api', isTest: true, testRedirectUrl: redirect_url || null, testUseEmbedded: !!useEmbedded,
      });
      webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'test' }).catch((e) => {});

      // The customer lands on the SAME checkout page the merchant picked
      // on the Customize Page (Zenith / Aurora X / Prism) — not a separate
      // test.html — with &test_mode=1 so that page shows its own floating
      // test button (bottom-right) for simulating Success / Failed /
      // Cancelled. UPI id is a clearly-fake placeholder: the QR and app
      // buttons still render so the page looks real, but there's no real
      // account behind it for money to ever reach.
      const merchantForTest = await firebaseService.getUser(userId);
      const testModeSettings = await firebaseService.getSettings();
      const testCheckoutUrl = buildCheckoutUrl(merchantForTest, {
        orderId, amount: amt, upiId: 'test@zappay', redirectUrl: redirect_url || '', testMode: true,
        timeoutSec: testModeSettings.amountTimeVerificationMode ? 180 : 480,
      });
      return response.success(res, 'Order created (Test Mode)', {
        order_id: orderId, payment_url: testCheckoutUrl, amount: amt, mode: 'test',
        upi_id: 'test@zappay', qr_string: buildUpiDeepLink('test@zappay', amt, orderId, merchantForTest?.merchantDisplayName),
      });
    }

    const settings = await firebaseService.getSettings();
    if (settings.maintenanceMode) return response.error(res, 'Payment system is under maintenance.', 503);
    // Drives the checkout page's countdown timer — see
    // utils/checkoutUrlBuilder.js and config/constants.js's
    // VERIFICATION_TIMEOUT_MS for the matching server-side window.
    const checkoutTimeoutSec = settings.amountTimeVerificationMode ? 180 : 480;

    const sub = await subscriptionService.getUserSubscription(userId);
    const balance = await walletService.getBalance(userId);
    if (balance + amt > sub.plan.walletLimit) {
      return response.error(res, 'Your OrvixPay wallet is full. Upgrade your plan or withdraw first.');
    }

    // ─── Orvix Credit gate ─────────────────────────────────────────
    const commissionPercent = sub.plan.commissionPercent ?? 5;
    const creditCheck = await walletService.checkSufficientCreditForOrder(userId, amt, commissionPercent);
    if (!creditCheck.ok) {
      logger.warn(`Insufficient Orvix Credit for OrvixAPI order: user=${userId} required=${creditCheck.required} available=${creditCheck.available}`);
      return response.error(res, 'Insufficient Orvix Credit. Please recharge Orvix Credit before accepting this payment.');
    }

    const merchantUser = await firebaseService.getUser(userId);
    // Routing is an account-wide setting controlled only from the Developer
    // Portal (apiRoutingEngine) — never a per-request choice, and never
    // honored as 'cashier'/'paytm_cashier' unless that gateway is actually
    // connected right now (it may have been disconnected since
    // apiRoutingEngine was last set).
    const cashierConnected = !!merchantUser?.fampay?.isConnected;
    const paytmCashierConnected = __load(116).sessionReady(merchantUser, 'paytm');
    const mobikwikCashierConnected = __load(116).sessionReady(merchantUser, 'mobikwik');
    const amazonCashierConnected = !!merchantUser?.amazon?.isConnected;
    const naviCashierConnected = !!(merchantUser?.navi?.isConnected && !merchantUser.navi.sessionExpired);
    const upiManualApp = __load(30).activeApp(merchantUser);
    const finalRoutingEngine =
      (merchantUser?.apiRoutingEngine === 'upi_manual' && upiManualApp) ? 'upi_manual' :
      (merchantUser?.apiRoutingEngine === 'navi_cashier' && naviCashierConnected) ? 'navi_cashier' :
      (merchantUser?.apiRoutingEngine === 'amazon_cashier' && amazonCashierConnected) ? 'amazon_cashier' :
      (merchantUser?.apiRoutingEngine === 'paytm_cashier' && paytmCashierConnected) ? 'paytm_cashier' :
      (merchantUser?.apiRoutingEngine === 'mobikwik_cashier' && mobikwikCashierConnected) ? 'mobikwik_cashier' :
      (merchantUser?.apiRoutingEngine === 'cashier' && cashierConnected) ? 'cashier' : 'wallet';

    // Hide Wallet System: an order that would fall back to 'wallet' means
    // this merchant has no cashier actually connected right now — once the
    // toggle is on, that's not allowed. This mirrors the check in
    // paymentLinkController's initiatePayment (same rule, OrvixAPI's own
    // order-creation path instead of a payment link's checkout).
    if (settings.hideWalletSystemEnabled && finalRoutingEngine === 'wallet') {
      return response.error(res, 'Connect your own FamPay or Paytm cashier before creating orders. Go to Orvix API → Payment Routing to connect one.', 403, { requiresCashierConnect: true });
    }

    // PAYTM CASHIER FLOW
    // The merchant's own Paytm UPI ID collects the money; paytmService
    // verifies it against the incoming transactions of the Paytm account
    // the merchant connected with their own OTP login.
    if (finalRoutingEngine === 'paytm_cashier') {
      const upiIdToUse = merchantUser?.paytm?.upiId || '';
      await firebaseService.createPayment(orderId, {
        userId, amount: amt, remark, customerMobile: customer_mobile || '', type: 'api',
        routingEngine: 'paytm_cashier', paymentMethod: 'paytm', cashierUpiId: upiIdToUse,
        status: 'pending', commissionPercent,
      });

      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: amt, upiId: upiIdToUse, redirectUrl: redirect_url || '', method: 'paytm', timeoutSec: checkoutTimeoutSec });

      logger.info(`Paytm Cashier OrvixAPI order created: ${orderId} by user ${userId} for ₹${amt}`);
      webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});

      return response.success(res, 'Order created via Paytm Cashier', {
        order_id: orderId, payment_url: checkoutUrl, amount: amt, mode: 'live', method: 'paytm_cashier',
        upi_id: upiIdToUse, qr_string: buildUpiDeepLink(upiIdToUse, amt, orderId, merchantUser?.merchantDisplayName),
      });
    }

    // MOBIKWIK CASHIER FLOW
    // The merchant's own MobiKwik UPI ID collects the money; mobikwikService
    // verifies it against the incoming transactions of the MobiKwik account
    // the merchant connected with their own OTP login.
    if (finalRoutingEngine === 'mobikwik_cashier') {
      const upiIdToUse = merchantUser?.mobikwik?.upiId || '';
      await firebaseService.createPayment(orderId, {
        userId, amount: amt, remark, customerMobile: customer_mobile || '', type: 'api',
        routingEngine: 'mobikwik_cashier', paymentMethod: 'mobikwik', cashierUpiId: upiIdToUse,
        status: 'pending', commissionPercent,
      });

      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: amt, upiId: upiIdToUse, redirectUrl: redirect_url || '', method: 'mobikwik', timeoutSec: checkoutTimeoutSec });

      logger.info(`MobiKwik Cashier OrvixAPI order created: ${orderId} by user ${userId} for ₹${amt}`);
      webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});

      return response.success(res, 'Order created via MobiKwik Cashier', {
        order_id: orderId, payment_url: checkoutUrl, amount: amt, mode: 'live', method: 'mobikwik_cashier',
        upi_id: upiIdToUse, qr_string: buildUpiDeepLink(upiIdToUse, amt, orderId, merchantUser?.merchantDisplayName),
      });
    }

    // DIRECT UPI APP FLOW (Navi / PhonePe / Google Pay / CRED / Slice ...)
    // The customer pays the merchant's own UPI ID; the merchant approves the UTR in their panel.
    if (finalRoutingEngine === 'upi_manual') {
      const upiIdToUse = upiManualApp.upiId;
      await firebaseService.createPayment(orderId, {
        userId, amount: amt, remark, customerMobile: customer_mobile || '', type: 'api',
        routingEngine: 'upi_manual', paymentMethod: 'upi_manual', cashierUpiId: upiIdToUse,
        status: 'pending', commissionPercent,
      });
      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: amt, upiId: upiIdToUse, redirectUrl: redirect_url || '', method: 'upi_manual', timeoutSec: checkoutTimeoutSec });
      logger.info(`UPI app OrvixAPI order created: ${orderId} by user ${userId} for ₹${amt}`);
      webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});
      return response.success(res, 'Order created via UPI app', {
        order_id: orderId, payment_url: checkoutUrl, amount: amt, mode: 'live', method: 'upi_manual',
        upi_id: upiIdToUse, qr_string: buildUpiDeepLink(upiIdToUse, amt, orderId, merchantUser?.merchantDisplayName),
      });
    }

    // NAVI CASHIER FLOW
    // Same shape as the Amazon Pay flow below: the merchant's own Navi UPI
    // ID collects the money, and naviService verifies it against the
    // incoming transactions of the Navi account the merchant connected with
    // their own OTP login.
    if (finalRoutingEngine === 'navi_cashier') {
      const upiIdToUse = merchantUser?.navi?.upiId || '';
      await firebaseService.createPayment(orderId, {
        userId, amount: amt, remark, customerMobile: customer_mobile || '', type: 'api',
        routingEngine: 'navi_cashier', paymentMethod: 'navi', cashierUpiId: upiIdToUse,
        status: 'pending', commissionPercent,
      });

      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: amt, upiId: upiIdToUse, redirectUrl: redirect_url || '', method: 'navi', timeoutSec: checkoutTimeoutSec });

      logger.info(`Navi Cashier OrvixAPI order created: ${orderId} by user ${userId} for ₹${amt}`);
      webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});

      return response.success(res, 'Order created via Navi Cashier', {
        order_id: orderId, payment_url: checkoutUrl, amount: amt, mode: 'live', method: 'navi_cashier',
        upi_id: upiIdToUse, qr_string: buildUpiDeepLink(upiIdToUse, amt, orderId, merchantUser?.merchantDisplayName),
      });
    }

    // AMAZON PAY CASHIER FLOW
    // Same shape as the FamPay cashier flow below: the merchant's own
    // Amazon Pay UPI ID collects the money, and amazonService verifies it
    // from the merchant's Gmail ("You have added ₹X ... Amazon Pay Wallet").
    if (finalRoutingEngine === 'amazon_cashier') {
      const upiIdToUse = merchantUser?.amazon?.upiId || '';
      await firebaseService.createPayment(orderId, {
        userId, amount: amt, remark, customerMobile: customer_mobile || '', type: 'api',
        routingEngine: 'amazon_cashier', paymentMethod: 'amazon', cashierUpiId: upiIdToUse,
        status: 'pending', commissionPercent,
      });

      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: amt, upiId: upiIdToUse, redirectUrl: redirect_url || '', method: 'amazon', timeoutSec: checkoutTimeoutSec });

      logger.info(`Amazon Pay Cashier OrvixAPI order created: ${orderId} by user ${userId} for ₹${amt}`);
      webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});

      return response.success(res, 'Order created via Amazon Pay Cashier', {
        order_id: orderId, payment_url: checkoutUrl, amount: amt, mode: 'live', method: 'amazon_cashier',
        upi_id: upiIdToUse, qr_string: buildUpiDeepLink(upiIdToUse, amt, orderId, merchantUser?.merchantDisplayName),
      });
    }

    // CASHIER FLOW
    if (finalRoutingEngine === 'cashier') {
      await firebaseService.createPayment(orderId, { userId, amount: amt, remark, customerMobile: customer_mobile || '', type: 'api', routingEngine: 'cashier', paymentMethod: 'fampay', status: 'pending', commissionPercent });
      
      const upiIdToUse = merchantUser?.fampay?.upiId || merchantUser?.upiId || ''; 
      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: amt, upiId: upiIdToUse, redirectUrl: redirect_url || '', timeoutSec: checkoutTimeoutSec });

      logger.info(`Cashier OrvixAPI order created: ${orderId} by user ${userId} for ₹${amt}`);
      webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});

      return response.success(res, 'Order created via Cashier', {
        order_id: orderId, payment_url: checkoutUrl, amount: amt, mode: 'live', method: 'cashier',
        upi_id: upiIdToUse, qr_string: buildUpiDeepLink(upiIdToUse, amt, orderId, merchantUser?.merchantDisplayName),
      });
    }

    let isSystemCashier = false;
    let sysAdminUser = null;
    if (settings.systemRoutingMode === 'self' && settings.systemRoutingAdminUid) {
      sysAdminUser = await firebaseService.getUser(settings.systemRoutingAdminUid);
      if (sysAdminUser && sysAdminUser.fampay && sysAdminUser.fampay.isConnected) isSystemCashier = true;
    }

    await firebaseService.createPayment(orderId, { 
        userId, amount: amt, remark, customerMobile: customer_mobile || '', type: 'api', 
        routingEngine: isSystemCashier ? 'system_cashier' : 'wallet', 
        status: 'pending', commissionPercent,
        paymentMethod: isSystemCashier ? 'fampay' : 'zapupi',
        cashierUpiId: isSystemCashier ? sysAdminUser.fampay.upiId : null,
        fampayVerifyUid: isSystemCashier ? sysAdminUser.uid : null
    });

    const redirectParams = (result) => redirect_url ? `${redirect_url}${redirect_url.includes('?') ? '&' : '?'}zp_order=${orderId}&zp_result=${result}` : undefined;
    
    if (isSystemCashier) {
        // Theme/customization comes from merchantUser (whoever's OrvixAPI key
        // created this order), not sysAdminUser — the checkout page shows
        // to THIS merchant's customer, so it should carry this merchant's
        // branding even though the UPI collection itself routes through
        // the system admin's connected FamPay.
        const successRedir = redirectParams('success');
        const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: amt, upiId: sysAdminUser.fampay.upiId, redirectUrl: successRedir || '', timeoutSec: checkoutTimeoutSec });
        webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});
        return response.success(res, 'Order created via System Cashier', {
          order_id: orderId, payment_url: checkoutUrl, amount: amt, mode: 'live', method: 'system_cashier',
          upi_id: sysAdminUser.fampay.upiId, qr_string: buildUpiDeepLink(sysAdminUser.fampay.upiId, amt, orderId, merchantUser?.merchantDisplayName),
        });
    }

    // WALLET FLOW
    const zapOrder = await zapService.createOrder({
      orderId, amount: String(amt.toFixed(2)), customerMobile: customer_mobile || '', remark,
      omitRedirectUrls: !!useEmbedded && !redirect_url,
      ...(redirect_url ? { successUrl: redirectParams('success'), failedUrl: redirectParams('failed'), timeoutUrl: redirectParams('failed') } : {}),
    });

    // Defensive patch: ZapUPI's own create-order API (pay.zapupi.com,
    // external — not our code) is expected to return a payment_url that
    // already carries order_id + amount when it points at our own
    // checkout.html. It has been observed NOT to (payment_url comes back
    // as e.g. "checkout.html?amount=1&redirect_url=..." with order_id
    // missing entirely) — since we can't fix ZapUPI's own response
    // construction from here, we make sure checkout.html always gets
    // what it needs by injecting order_id ourselves whenever the
    // returned payment_url is one of our own checkout.html links and is
    // missing it. Left untouched for any other (genuinely external)
    // payment_url, so this can't accidentally corrupt a real ZapUPI-
    // hosted checkout page URL that has its own unrelated structure.
    let finalPaymentUrl = zapOrder.paymentUrl;
    try {
      const u = new URL(finalPaymentUrl);
      if (u.pathname.endsWith('/checkout.html') && !u.searchParams.has('order_id')) {
        u.searchParams.set('order_id', orderId);
        if (!u.searchParams.has('amount')) u.searchParams.set('amount', String(amt));
        finalPaymentUrl = u.toString();
        logger.warn(`ZapUPI payment_url was missing order_id for order ${orderId} — patched before returning to client.`);
      }
    } catch (e) {
      // If paymentUrl isn't a parseable absolute URL for some reason,
      // leave it exactly as ZapUPI returned it rather than guessing.
    }

    logger.info(`OrvixAPI order created: ${orderId} by user ${userId} for ₹${amt}`);
    webhookService.notifyUserWebhooks(userId, 'order.pending', { order_id: orderId, status: 'pending', amount: amt, mode: 'live' }).catch((e) => {});

    return response.success(res, 'Order created', {
      order_id: orderId, payment_url: finalPaymentUrl, amount: amt, mode: 'live', method: 'wallet',
      // Wallet-routed orders settle through ZapUPI's own hosted checkout,
      // not a UPI ID this backend controls — there is no deep-link to
      // build, so the SDK falls back to iframe/redirect for these.
      upi_id: null, qr_string: null,
    });
  } catch (err) {
    logger.error('OrvixAPI create-order error:', err.message);
    return response.error(res, err.message || 'Failed to create order');
  }
};

const getOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await firebaseService.getPayment(orderId);
    if (!payment || payment.userId !== req.user.uid) return response.notFound(res, 'Order not found');
    return response.success(res, 'Status fetched', { order_id: orderId, status: payment.status, amount: payment.amount, ...__load(87).orderPromoFields(payment) });
  } catch (err) {
    logger.error('OrvixAPI order-status error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getPublicOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return response.notFound(res, 'Order not found');

    // Test Mode orders (isTest) are resolved ONLY by the simulator
    // (gatewayTestController.simulateResult, via the floating test button
    // on the checkout page) — never by real verification. Without this
    // guard, polling a pending test order every 15s would run
    // fampayService.verifyPayment against the merchant's REAL FamPay
    // inbox: wasted IMAP scans at best, and at worst a coincidental
    // amount match could mark a fake test order "success" and burn a real
    // customer's UTR. Just report the stored status back as-is.
    if (payment.isTest) {
      return response.success(res, 'Status fetched', {
        order_id: orderId,
        status: payment.status,
        amount: payment.amount,
        utr: null,
        mode: 'test',
      });
    }

    // 'ambiguous' (Amount+Time Mode — fampayService.verifyPayment) is kept
    // re-checkable here exactly like 'pending': the colliding sibling
    // order may have resolved since the last poll, which can turn an
    // ambiguous match into a deterministic one on the next check.
    if (payment.status === 'pending' || payment.status === 'ambiguous') {
      const now = Date.now();
      const lastCheck = payment.lastImapCheck || 0;
      
      // 5s, not 15s: amount-only matching against the single latest email
      // (fampayService.verifyPayment) is cheap and safe enough to run
      // this often — see that file's top-of-function notes for why the
      // old time-window matching was dropped entirely in favor of this.
      if (now - lastCheck > 2000) {
        await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ lastImapCheck: now });
        
        try {
          // Dispatch to the right verifier for how this order was routed —
          // a Paytm-routed order (has its own paytmTxnRef) is checked
          // against Paytm's own order-status API; everything else falls
          // back to the FamPay inbox-scraping verifier as before.
          const verifierService = __load(116).forPayment(payment);
          if (verifierService && typeof verifierService.verifyPayment === 'function') {
            await verifierService.verifyPayment(orderId);
          }
        } catch (verifyErr) {
          logger.warn(`Auto-verify trigger warning for ${orderId}:`, verifyErr.message);
        }
        
        const updatedPayment = await firebaseService.getPayment(orderId);
        if (updatedPayment) {
          payment.status = updatedPayment.status;
          payment.utr = updatedPayment.utr || updatedPayment.txnId;
          payment.payerName = updatedPayment.payerName || null;
        }
      }
    }

    return response.success(res, 'Status fetched', { 
      order_id: orderId, 
      status: payment.status, 
      amount: payment.amount,
      utr: payment.utr || payment.txnId || null,
      ...__load(87).orderPromoFields(payment),
      // Sender name as FamPay's own email stated it (fampayService.js /
      // historyController.js's `name` field) — shown on the checkout
      // page's success popup so the merchant/customer can see who the
      // money actually came from. Only ever present once status is
      // 'success'; null otherwise.
      payerName: payment.payerName || null,
    });
  } catch (err) {
    logger.error('Public order-status error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/developer/public-order-peek/:orderId
 * Public (No Auth Required) — backs the checkout page's manual "Refresh
 * if payment not verified" button. Unlike getPublicOrderStatus above
 * (which self-throttles the real mailbox check to once every 5s so the
 * page's own background polling doesn't hammer Gmail), a human
 * deliberately tapping Refresh gets an immediate, unthrottled check —
 * and if that still doesn't verify the order (e.g. the match is
 * ambiguous, or nothing's arrived yet), also returns a non-committing
 * "peek" at the mailbox's latest email so the page can show "₹X from
 * <name> was just detected" even while the order itself stays pending.
 * See fampayService.peekLatestTransaction for why that peek can only
 * ever be for THIS order's exact amount, never anyone else's.
 */
const publicOrderPeek = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return response.error(res, 'Order not found.', 404);

    if (payment.isTest) {
      return response.success(res, 'Status fetched', {
        order_id: orderId, status: payment.status, amount: payment.amount,
        utr: null, payerName: null, peek: null, mode: 'test',
      });
    }

    if (payment.status === 'pending' || payment.status === 'ambiguous') {
      try {
        const verifierService = __load(116).forPayment(payment);
        if (verifierService && typeof verifierService.verifyPayment === 'function') {
          await verifierService.verifyPayment(orderId);
        }
      } catch (verifyErr) {
        logger.warn(`publicOrderPeek verify trigger warning for ${orderId}:`, verifyErr.message);
      }
    }

    const updated = await firebaseService.getPayment(orderId);

    let peek = null;
    if (updated.status === 'pending' || updated.status === 'ambiguous') {
      peek = await __load(116).forPayment(payment).peekLatestTransaction(orderId);
    }

    return response.success(res, 'Status fetched', {
      order_id: orderId,
      status: updated.status,
      amount: updated.amount,
      utr: updated.utr || updated.txnId || null,
      payerName: updated.payerName || null,
      peek,
    });
  } catch (err) {
    logger.error('Public order-peek error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/developer/cancel-order
 * Public (No Auth Required) — called from checkout.html when the customer
 * confirms "Cancel Order", or when the payment session times out. Marks
 * the order 'cancelled'/'timeout' server-side so it actually stops here
 * instead of the button only *looking* like it worked while the order
 * stays 'pending' forever (and could still be paid/marked success later
 * by a stray webhook or a slow UPI confirmation).
 * Body: { orderId, reason? } — reason is 'cancelled' (default) or 'timeout'.
 */
const cancelOrder = async (req, res) => {
  try {
    const { orderId } = req.body;
    const reason = req.body.reason === 'timeout' ? 'timeout' : 'cancelled';
    if (!orderId) return response.error(res, 'Order ID is required', 400);

    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return response.notFound(res, 'Order not found');

    // Already-final states must not be clobbered by a late/duplicate cancel
    // click — e.g. the UPI payment actually went through a second before
    // the customer hit Cancel (or right as the timer hit 0), or they
    // double-tap the confirm button / the timer fires while a cancel
    // request is already in flight.
    if (payment.status === 'success') {
      return response.error(res, 'This order is already paid and cannot be cancelled', 409, { status: 'success' });
    }
    if (payment.status === 'cancelled' || payment.status === 'timeout') {
      return response.success(res, `Order already ${payment.status}`, { order_id: orderId, status: payment.status });
    }
    if (payment.status !== 'pending') {
      return response.error(res, `Order cannot be cancelled (current status: ${payment.status})`, 409, { status: payment.status });
    }

    await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({
      status: reason,
      updatedAt: Date.now(),
    });

    webhookService.notifyUserWebhooks(payment.userId, reason === 'timeout' ? 'order.timeout' : 'order.cancelled', {
      order_id: orderId,
      status: reason,
      amount: payment.amount,
    }).catch(() => {});

    logger.info(`Order ${reason} by customer: ${orderId}`);

    return response.success(res, `Order ${reason} successfully`, { order_id: orderId, status: reason });
  } catch (err) {
    logger.error('Cancel order error:', err.message);
    return response.serverError(res, err.message);
  }
};

const verifyUtr = async (req, res) => {
  try {
    const { orderId, utr } = req.body;
    if (!orderId || !utr) {
      return response.error(res, 'Order ID and UTR/Txn ID are required', 400);
    }

    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return response.notFound(res, 'Order not found');

    // Test Mode orders (isTest) are only ever resolved by the simulator
    // (gatewayTestController.simulateResult) — never by a typed-in UTR,
    // and never with a real order.success webhook. Without this guard a
    // test order could be flipped to 'success' here and fire a REAL
    // webhook at the merchant's server for money that never existed.
    if (payment.isTest) {
      return response.error(res, 'This is a Test Mode order — use the test button on the checkout page to simulate a result.', 400);
    }

    if (payment.status === 'success') {
      return response.success(res, 'Order is already verified', { order_id: orderId, status: 'success', utr: payment.utr });
    }

    await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ 
      utr: utr, 
      status: 'success',
      updatedAt: Date.now()
    });

    webhookService.notifyUserWebhooks(payment.userId, 'order.success', { 
      order_id: orderId, 
      status: 'success', 
      amount: payment.amount, 
      utr: utr 
    }).catch((e) => {});
    
    logger.info(`Manual UTR verified successfully for order: ${orderId} with UTR: ${utr}`);

    return response.success(res, 'Verified successfully', { order_id: orderId, status: 'success', utr });
  } catch (err) {
    logger.error('Verify UTR error:', err.message);
    return response.serverError(res, err.message);
  }
};

const checkFullOrderJson = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return res.status(404).json({ success: false, message: 'Order not found' });
    return res.status(200).json({ success: true, message: 'Full order details', data: payment });
  } catch (err) {
    logger.error('Check Full Order error:', err.message);
    return res.status(500).json({ success: false, message: 'Server Error: ' + err.message });
  }
};

module.exports = {
  getMyToken,
  regenerateMyToken,
  createOrder,
  createOrderValidation,
  getOrderStatus,
  getMode,
  setMode,
  setRoutingEngine,
  getPublicOrderStatus,
  publicOrderPeek,
  cancelOrder,
  verifyUtr,
  checkFullOrderJson
};

};

// ---- controllers/fampayController.js ----
__mods[10]=function(module,exports){
// controllers/fampayController.js
//
// Multi-account FamPay Connect: a merchant can save up to 3 FamPay
// accounts (each with its own phone/UPI ID/Gmail/app-password), see them
// in a list with a 4-digit cashier ID and Active/Inactive status, and
// toggle exactly one as the account actually used for checkout.
//
// Storage shape: user.fampayAccounts = { <cashierId>: { upiId, mobile,
// email, password (encrypted), isVerified, isActive, createdAt } }
//
// IMPORTANT — backward compatibility: every payment-routing controller
// across the codebase (paymentController, paymentLinkController,
// storeController, storePublicController, developerController,
// adminController, fampayService) reads a single user.fampay object
// directly and has no awareness of accounts/lists. Rather than touching
// all of those call sites, this controller keeps user.fampay mirrored to
// whichever account in fampayAccounts is currently isActive — so
// switching the active account here transparently changes what every one
// of those existing routes uses, with zero changes needed there.
const encryption = __load(104);
const response = __load(34);
const firebaseService = __load(85);
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const logger = __load(105);
const { fetchFamPayHistory } = __load(12);

const MAX_ACCOUNTS = 3;

// Both callers of fetchFamPayHistory below (step-2 verify, and the
// Live Email History sync) used to call out to the legacy
// https://YOUR-DOMAIN.com/history.php PHP endpoint via axios with NO
// timeout configured at all — if that remote server (or the IMAP
// connection it was making) ever hung, the request to OUR backend hung
// right along with it, forever, which is exactly the infinite
// "Verifying..." / "Reading emails securely... Please wait" spinners
// this was causing. fetchFamPayHistory() is the same in-process,
// already-hardened IMAP fetcher services/fampayService.js uses for
// live payment verification — no external PHP hop, and wrapped here in
// a hard ceiling so a stuck IMAP connection can never hang this
// endpoint indefinitely either.
const IMAP_CALL_TIMEOUT_MS = 20000;
function withTimeout(promise, ms, timeoutMessage) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(timeoutMessage)), ms)),
  ]);
}

// 4-digit numeric id, unique within this merchant's own account list —
// short enough to read at a glance (matches the "440" / "2700" style ids
// in the competitor screenshot), collision-checked against what this
// merchant already has rather than being globally unique (no need for
// that — these ids are only ever looked up scoped to one merchant).
function generateCashierId(existingIds) {
  let id;
  do {
    id = String(Math.floor(1000 + Math.random() * 9000));
  } while (existingIds.includes(id));
  return id;
}

// Re-applies whichever account is isActive (if any) onto user.fampay —
// the single-object mirror every other controller reads. Called after
// every mutation (add/verify/toggle/remove) so that mirror never drifts
// from the account list's own idea of what's active.
async function syncActiveAccountToLegacyField(uid, accounts) {
  const activeEntry = Object.entries(accounts || {}).find(([, acc]) => acc.isActive);

  if (!activeEntry) {
    await ref(`${DB_PATHS.USERS}/${uid}/fampay`).remove();
    await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: 'wallet' });
    return;
  }

  const [, acc] = activeEntry;
  await ref(`${DB_PATHS.USERS}/${uid}/fampay`).set({
    upiId: acc.upiId,
    email: acc.email,
    password: acc.password,
    mobile: acc.mobile,
    isConnected: true,
    connectedAt: acc.createdAt,
  });
  await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: 'cashier' });
}

// One-time backward migration: a merchant who connected FamPay BEFORE
// multi-account support existed only has legacy user.fampay populated —
// fampayAccounts would be empty even though they genuinely have a
// working, verified connection. Rather than making that account
// invisible in the new list UI (and implicitly asking them to
// re-verify something that already works), fold it into fampayAccounts
// as a real, already-active, already-verified entry the first time this
// is read after the update. Runs at most once per merchant — after this,
// fampayAccounts is non-empty and this branch never runs again for them.
async function migrateLegacyFampayIfNeeded(uid, user) {
  const hasAccounts = user?.fampayAccounts && Object.keys(user.fampayAccounts).length > 0;
  if (hasAccounts) return user.fampayAccounts;
  if (!user?.fampay || !user.fampay.isConnected) return {};

  const cashierId = generateCashierId([]);
  const migrated = {
    upiId: user.fampay.upiId || '',
    mobile: user.fampay.mobile || '',
    email: user.fampay.email || null,
    password: user.fampay.password || null, // already encrypted — carried over as-is, not re-encrypted
    isVerified: true, // it was working under the old single-account system, so it already passed a real Gmail check
    isActive: true,
    createdAt: user.fampay.connectedAt || Date.now(),
  };
  await ref(`${DB_PATHS.USERS}/${uid}/fampayAccounts/${cashierId}`).set(migrated);
  return { [cashierId]: migrated };
}

const getFampayAccounts = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);
    const accounts = await migrateLegacyFampayIfNeeded(req.user.uid, user);

    const list = Object.entries(accounts).map(([cashierId, acc]) => ({
      cashierId,
      upiId: acc.upiId,
      mobile: acc.mobile,
      email: acc.email,
      isVerified: !!acc.isVerified,
      isActive: !!acc.isActive,
      createdAt: acc.createdAt,
      // Password is intentionally never sent back to the frontend.
    })).sort((a, b) => a.createdAt - b.createdAt);

    return response.success(res, 'FamPay accounts fetched', {
      accounts: list,
      maxAccounts: MAX_ACCOUNTS,
      canAddMore: list.length < MAX_ACCOUNTS,
    });
  } catch (err) {
    logger.error('Get FamPay Accounts Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Step 1 of the add-account popup: phone + UPI ID only, no verification
// yet. Saved immediately as isVerified:false / isActive:false — the
// account shows up in the list right away (Status: Inactive) even if the
// user abandons step 2, rather than silently losing what they entered.
const addFampayAccountBasic = async (req, res) => {
  try {
    const { upiId, mobile } = req.body;
    if (!upiId || !mobile) {
      return response.error(res, 'UPI ID and mobile number are required', 400);
    }
    if (!/^[\w.\-]+@fam$/i.test(upiId.trim())) {
      return response.error(res, 'FamPay UPI ID should look like username@fam', 400);
    }
    if (!/^[6-9]\d{9}$/.test(mobile.trim())) {
      return response.error(res, 'Enter a valid 10-digit mobile number', 400);
    }

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.fampayAccounts || {};
    const existingIds = Object.keys(accounts);

    if (existingIds.length >= MAX_ACCOUNTS) {
      return response.error(res, `You can connect up to ${MAX_ACCOUNTS} FamPay accounts. Remove one before adding another.`, 400);
    }

    const cashierId = generateCashierId(existingIds);
    await ref(`${DB_PATHS.USERS}/${req.user.uid}/fampayAccounts/${cashierId}`).set({
      upiId: upiId.trim(),
      mobile: mobile.trim(),
      email: null,
      password: null,
      isVerified: false,
      isActive: false,
      createdAt: Date.now(),
    });

    return response.success(res, 'Account created — now verify your Gmail to activate it', { cashierId });
  } catch (err) {
    logger.error('Add FamPay Account (basic) Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Step 2: Gmail + app password, verified against history.php the same
// way the old single-account connectFampay did. On success this marks
// the account isVerified:true — it still isn't necessarily the ACTIVE
// one (that's a separate, explicit toggle) unless this is the merchant's
// first-ever verified account, in which case it's activated automatically
// so a brand-new merchant doesn't have to know to flip a switch just to
// get their first account working.
const verifyFampayAccount = async (req, res) => {
  try {
    const { cashierId, email, password } = req.body;
    if (!cashierId || !email || !password) {
      return response.error(res, 'Email and App Password are required', 400);
    }

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.fampayAccounts || {};
    if (!accounts[cashierId]) {
      return response.error(res, 'Account not found', 404);
    }

    let result;
    try {
      result = await withTimeout(
        fetchFamPayHistory(email, password, 1),
        IMAP_CALL_TIMEOUT_MS,
        'Gmail took too long to respond. Please try again in a moment.'
      );
    } catch (timeoutErr) {
      return response.error(res, timeoutErr.message, 408);
    }
    if (!result || !result.status) {
      const detail = (result && result.error) || 'IMAP Auth failed.';
      return response.error(res, 'Invalid Email or App Password: ' + detail, 400);
    }

    const encryptedPassword = encryption.encrypt(password);
    const hasAnyVerifiedAccount = Object.values(accounts).some(acc => acc.isVerified);

    await ref(`${DB_PATHS.USERS}/${req.user.uid}/fampayAccounts/${cashierId}`).update({
      email,
      password: encryptedPassword,
      isVerified: true,
      // First verified account for this merchant auto-activates; if they
      // already have one active, leave activation to the explicit toggle
      // below so verifying a 2nd/3rd account never silently switches
      // which one checkout is using.
      isActive: hasAnyVerifiedAccount ? !!accounts[cashierId].isActive : true,
    });

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.fampayAccounts || {});

    return response.success(res, 'FamPay account verified successfully');
  } catch (err) {
    logger.error('Verify FamPay Account Error:', err.message);
    return response.serverError(res, 'Verification failed: ' + err.message);
  }
};

// Explicit single-active toggle — activating one account deactivates
// every other one for this merchant, enforced server-side (not just left
// to the frontend) since this directly controls which inbox real
// payments get verified against.
const setActiveFampayAccount = async (req, res) => {
  try {
    const { cashierId } = req.body;
    if (!cashierId) return response.error(res, 'cashierId is required', 400);

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.fampayAccounts || {};
    if (!accounts[cashierId]) return response.error(res, 'Account not found', 404);
    if (!accounts[cashierId].isVerified) {
      return response.error(res, 'Verify this account (connect Gmail) before activating it.', 400);
    }

    const updates = {};
    Object.keys(accounts).forEach(id => {
      updates[`fampayAccounts/${id}/isActive`] = (id === cashierId);
    });
    await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update(updates);

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.fampayAccounts || {});

    return response.success(res, 'Active FamPay account updated');
  } catch (err) {
    logger.error('Set Active FamPay Account Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const removeFampayAccount = async (req, res) => {
  try {
    const { cashierId } = req.body;
    if (!cashierId) return response.error(res, 'cashierId is required', 400);

    await ref(`${DB_PATHS.USERS}/${req.user.uid}/fampayAccounts/${cashierId}`).remove();

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.fampayAccounts || {});
    await firebaseService.logActivity(req.user.uid, 'FAMPAY_ACCOUNT_REMOVED', { cashierId });

    return response.success(res, 'Account removed');
  } catch (err) {
    logger.error('Remove FamPay Account Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// ── Legacy single-account endpoints, kept working ──
// Some older frontend builds (or this same page mid-deploy) may still
// call /status, /connect, /disconnect directly. /status now reads the
// active account out of the new list; /connect and /disconnect are
// thin wrappers so nothing 404s during a rolling deploy.
const getFampayStatus = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);

    if (user && user.fampay && user.fampay.isConnected) {
      return response.success(res, 'FamPay is connected', {
        isConnected: true,
        upiId: user.fampay.upiId,
        email: user.fampay.email,
        mobile: user.fampay.mobile
      });
    }

    return response.success(res, 'FamPay is disconnected', { isConnected: false });
  } catch (err) {
    logger.error('Get FamPay Status Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const disconnectFampay = async (req, res) => {
  try {
    await ref(`${DB_PATHS.USERS}/${req.user.uid}/fampay`).remove();
    await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update({ apiRoutingEngine: 'wallet' });
    await firebaseService.logActivity(req.user.uid, 'FAMPAY_DISCONNECTED', { routingResetTo: 'wallet' });
    return response.success(res, 'FamPay disconnected successfully');
  } catch (err) {
    logger.error('Disconnect FamPay Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getHistory = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);

    if (!user || !user.fampay || !user.fampay.isConnected) {
      return response.error(res, 'FamPay is not connected. Please connect first.', 400);
    }

    const rawPassword = encryption.decrypt(user.fampay.password);
    if (!rawPassword) {
      return response.error(res, 'Failed to decrypt app password. Please reconnect FamPay.', 400);
    }

    let result;
    try {
      result = await withTimeout(
        fetchFamPayHistory(user.fampay.email, rawPassword, 15),
        IMAP_CALL_TIMEOUT_MS,
        'Gmail took too long to respond. Please try again in a moment.'
      );
    } catch (timeoutErr) {
      return response.error(res, timeoutErr.message, 408);
    }

    if (!result || !result.status) {
      return response.error(res, result?.error || 'Failed to fetch emails from server.', 400);
    }

    return response.success(res, 'History fetched', result.data);
  } catch (err) {
    logger.error('Fetch History Error:', err.message);
    return response.serverError(res, 'Error fetching history: ' + err.message);
  }
};

module.exports = {
  getFampayAccounts,
  addFampayAccountBasic,
  verifyFampayAccount,
  setActiveFampayAccount,
  removeFampayAccount,
  getFampayStatus,
  disconnectFampay,
  getHistory,
};

};

// ---- controllers/gatewayTestController.js ----
__mods[11]=function(module,exports){
// controllers/gatewayTestController.js - Gateway Test Mode simulator
//
// Backs test.html. When a merchant has switched their account to Test
// Mode, developerController.createOrder and paymentLinkController's
// initiatePayment both hand the customer a payment_url that points here
// instead of to the real Zap UPI Gateway. Nothing in this file ever calls
// walletService — a test order can only ever change a payment's `status`
// and send a clearly-labelled notification, never move real money.
//
// Both endpoints are public/unauthenticated by design, same as
// getLinkPublic/getLinkOrderStatus — the person hitting test.html is a
// merchant's own customer (or the merchant themselves while integrating),
// never a logged-in OrvixPay dashboard user. Safety instead comes from
// scoping: every lookup below requires payment.isTest === true, so this
// code can never read or touch a real, live order no matter what orderId
// is passed in.
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS, NOTIFICATION_TYPE } = __load(0);
const firebaseService = __load(85);
const notificationService = __load(88);
const gatewayModeService = __load(86);
const response = __load(34);
const logger = __load(105);

/**
 * Where test.html should send the customer after an outcome is chosen.
 * Mirrors exactly where a REAL Zap Gateway redirect would have sent them
 * for the same order, so nothing downstream needs to know it was a test.
 */
function buildRedirectUrl(payment, result) {
  const FRONTEND = gatewayModeService.getFrontendBase();

  // Payment-link order -> same verification round trip a real link
  // payment uses (pay.html re-checks status server-side before showing
  // success/failure, so this is safe even though the redirect itself is
  // just a query param set by the client).
  if (payment.linkId) {
    return `${FRONTEND}/pay.html?id=${payment.linkId}&order=${payment.orderId}&result=${result}`;
  }

  // Store Portal purchase -> back to the SAME storefront page the
  // customer bought from (root/store/index.html, YOUR-DOMAIN.com/store=<id>),
  // not pay.html or the merchant dashboard — it re-verifies via
  // getOrderStatus itself before showing the product's delivery link,
  // same safety principle as the pay.html path. Lives on the root domain,
  // not the panel FRONTEND base, so it gets its own base URL.
  if (payment.storeId) {
    const STORE_BASE = gatewayModeService.getStoreBase();
    return `${STORE_BASE}/store=${payment.storeId}?order=${payment.orderId}&result=${result}`;
  }

  // OrvixAPI order where the merchant supplied their own redirect_url ->
  // send them back there with the same zp_order/zp_result params a real
  // Zap Gateway redirect would use.
  if (payment.testRedirectUrl) {
    const sep = payment.testRedirectUrl.includes('?') ? '&' : '?';
    return `${payment.testRedirectUrl}${sep}zp_order=${payment.orderId}&zp_result=${result}`;
  }

  // OrvixAPI order opened via the zappay-pay.js widget popup -> no redirect
  // at all. The widget is already polling order-status and will close its
  // own popup the moment it sees the new status.
  if (payment.testUseEmbedded) {
    return null;
  }

  // Raw OrvixAPI call with no redirect_url given — same fallback
  // zapService.js itself uses for a live order in this situation.
  return `${FRONTEND}/index.html?payment=${result}&order=${payment.orderId}`;
}

/** Clearly-labelled Test Mode notification copy for each outcome. */
function buildNotification(payment, result) {
  const amountStr = `₹${Number(payment.amount).toFixed(2)}`;
  const via = payment.storeId ? 'store' : (payment.linkId ? 'payment link' : 'OrvixAPI');

  if (result === 'success') {
    return {
      title: '🧪 Test Payment Successful',
      message: `A ${amountStr} test payment was simulated via your ${via} (Order ${payment.orderId}). Test Mode — your wallet was NOT credited.`,
    };
  }
  if (result === 'cancelled') {
    return {
      title: '🧪 Test Payment Cancelled',
      message: `A ${amountStr} test payment via your ${via} was marked Cancelled (Order ${payment.orderId}). Test Mode — no money was involved.`,
    };
  }
  return {
    title: '🧪 Test Payment Failed',
    message: `A ${amountStr} test payment via your ${via} was marked Failed (Order ${payment.orderId}). Test Mode — no money was involved.`,
  };
}

/**
 * GET /api/gateway-test/:orderId
 * Public. Lets test.html render the order it's simulating a checkout for.
 */
const getTestOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await firebaseService.getPayment(orderId);

    if (!payment || !payment.isTest) {
      return response.notFound(res, 'Test order not found. It may have expired or this link was already used.');
    }

    let merchantName = 'OrvixPay Merchant';
    if (payment.linkId) {
      const linkSnap = await ref(`${DB_PATHS.PAYMENT_LINKS}/${payment.linkId}`).once('value');
      if (linkSnap.exists() && linkSnap.val().merchantName) merchantName = linkSnap.val().merchantName;
    } else {
      const merchant = await firebaseService.getUser(payment.userId);
      if (merchant && merchant.displayName) merchantName = merchant.displayName;
    }

    return response.success(res, 'Test order fetched', {
      orderId,
      amount: payment.amount,
      title: payment.remark || 'OrvixPay Payment',
      merchantName,
      status: payment.status, // 'pending' | 'success' | 'failed'
      testResult: payment.testResult || null,
    });
  } catch (err) {
    logger.error('Get test order error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/gateway-test/:orderId/simulate
 * Public. Body: { result: 'success' | 'failed' | 'cancelled' }
 *
 * The only three things this ever does: (1) update this ONE payment's
 * status, (2) send one clearly-labelled Test Mode notification to the
 * merchant, (3) hand back where test.html should send the customer next.
 * It never calls walletService, never touches commission/referral/
 * subscription logic, and is a no-op (idempotent) once an order has
 * already left 'pending'.
 */
const simulateResult = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { result } = req.body;

    if (!['success', 'failed', 'cancelled'].includes(result)) {
      return response.error(res, "result must be 'success', 'failed', or 'cancelled'");
    }

    const payment = await firebaseService.getPayment(orderId);
    if (!payment || !payment.isTest) {
      return response.notFound(res, 'Test order not found. It may have expired or this link was already used.');
    }

    // Idempotent: a refreshed tab or an accidental double-tap gets back the
    // same redirect instead of a second notification/activity-log entry.
    if (payment.status !== 'pending') {
      return response.success(res, 'Test result already recorded', {
        redirectUrl: buildRedirectUrl(payment, payment.testResult || payment.status),
      });
    }

    const normalizedStatus = result === 'success' ? 'success' : 'failed';

    await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({
      status: normalizedStatus,
      testResult: result,
      environment: 'test',
      updatedAt: serverTimestamp(),
    });

    const { title, message } = buildNotification(payment, result);
    await notificationService.createNotification(payment.userId, {
      title,
      message,
      type: NOTIFICATION_TYPE.PAYMENT,
    });

    await firebaseService.logActivity(payment.userId, 'test_payment_simulated', {
      orderId,
      result,
      amount: payment.amount,
    });

    logger.info(`[TEST MODE] Order ${orderId} simulated as '${result}'`);

    return response.success(res, 'Test result recorded', {
      redirectUrl: buildRedirectUrl(payment, result),
    });
  } catch (err) {
    logger.error('Simulate test result error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = {
  getTestOrder,
  simulateResult,
};

};

// ---- controllers/historyController.js ----
__mods[12]=function(module,exports){
// controllers/historyController.js
const imap = require('imap-simple');
const { simpleParser } = require('mailparser');
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const firebaseService = __load(85);
const walletService = __load(99);
const response = __load(34);
const logger = __load(105);

// All FamPay email times are IST. Server (Vercel) runs in UTC, so every
// conversion below is done explicitly against IST (+05:30) instead of
// relying on the server's local timezone.
const IST_OFFSET_MS = 330 * 60 * 1000;
const MONTH_IDX = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };

// "4:43 PM IST, 8 Oct 2026" -> real epoch ms (start of that minute)
function parseIstEmailTime(str) {
  if (!str) return null;
  const m = str.replace(/IST/i, '').match(/(\d{1,2}):(\d{2})\s*([AP])M\s*,?\s*(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/i);
  if (!m) return null;
  let h = parseInt(m[1], 10) % 12;
  if (m[3].toUpperCase() === 'P') h += 12;
  const mon = MONTH_IDX[m[5].slice(0, 3).toLowerCase()];
  if (mon === undefined) return null;
  return Date.UTC(parseInt(m[6], 10), mon, parseInt(m[4], 10), h, parseInt(m[2], 10)) - IST_OFFSET_MS;
}

// epoch ms -> "DD-MM-YYYY HH:mm:ss" in IST
function formatDate(ts) {
  const d = new Date(ts + IST_OFFSET_MS);
  const pad = (n) => n.toString().padStart(2, '0');
  return `${pad(d.getUTCDate())}-${pad(d.getUTCMonth() + 1)}-${d.getUTCFullYear()} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`;
}

/**
 * Core IMAP fetch + parse, as a plain reusable function — connects to
 * the given mailbox, reads up to `limit` of the newest emails, and
 * extracts whatever looks like a FamPay payment-received notification
 * from each one.
 *
 * THIS is the single source of truth for "what a FamPay payment email
 * says" — both the merchant-facing "Live Email History" sync
 * (fetchHistory below, called via POST /api/history/fetch) and the
 * backend auto-verifier (services/fampayService.js) call this same
 * function, so they can never silently disagree about what's in the
 * mailbox. Previously they didn't: fampayService.js was calling a
 * function named `fetchFamPayHistory` that this file never actually
 * exported (only the differently-shaped, req/res-based `fetchHistory`
 * existed) — every verification attempt was throwing
 * "fetchFamPayHistory is not a function", getting caught, and silently
 * returning false, no matter how correct the matching logic around it
 * was. That mismatch, not any matching-logic bug, was the real cause of
 * "payment genuinely went through, verification says no" across every
 * attempt before this one.
 *
 * Returns { status: true, data: [...] } on success (data possibly
 * empty), or { status: false, error } if the mailbox couldn't be read
 * at all (bad credentials, connection failure, etc.) — callers must
 * treat `status: false` as "couldn't check", not "no payment found".
 */
async function fetchFamPayHistory(email, pass, limit = 15, opts = {}) {
  const fetchLimit = Math.min(Math.max(limit, 1), 50);

  const config = {
    imap: {
      user: email,
      password: pass,
      host: 'imap.gmail.com',
      port: 993,
      tls: true,
      authTimeout: 10000,
      tlsOptions: { rejectUnauthorized: false }
    }
  };

  let connection;
  try {
    connection = await imap.connect(config);
    await connection.openBox('INBOX');

    // Two-phase fetch, mirroring the original purchased history.php
    // script's approach (which this Node version had drifted from and
    // was MUCH slower and less accurate for it):
    //
    // Phase 1 — a server-side-filtered, header-only search for
    // `SUBJECT "FamX account"` (the exact subject line FamPay's own
    // payment-received emails use). This is fast: Gmail's IMAP server
    // does the filtering and only returns matching UIDs + light
    // metadata, not any message content.
    //
    // Phase 2 — only the `fetchLimit` (default 15) most recent UIDs
    // from that filtered set get their full body fetched and parsed.
    //
    // The previous version searched `ALL` mail with `bodies: ['']` —
    // which, with imap-simple, fetches the FULL BODY of every single
    // message in the search result as part of the search call itself,
    // BEFORE any sorting/limiting happens. For any Gmail account with
    // more than a handful of emails ever (this account alone has
    // years of history), that meant downloading and parsing the
    // complete body of every message in the inbox on every single
    // call — easily tens of seconds to minutes, which is exactly why
    // this was timing out. It was also less accurate: without the
    // subject filter, the "does this look like a FamPay email" check
    // further down was a loose heuristic (any email mentioning
    // "received" and a rupee amount), which could pick up completely
    // unrelated emails.
    // SPEED: only look at recent mail (IMAP SINCE is day-granular, so go
    // back 1 extra day) instead of headers of every FamPay email ever
    // received, then fetch all needed bodies in ONE round trip and parse
    // them in parallel (was: one sequential IMAP round trip per email).
    const searchCriteria = [['SUBJECT', 'FamX account']];
    if (opts.sinceMs) searchCriteria.push(['SINCE', new Date(opts.sinceMs - 24 * 60 * 60 * 1000)]);
    const searchResults = await connection.search(searchCriteria, { bodies: ['HEADER'], struct: false, markSeen: false });
    searchResults.sort((a, b) => b.attributes.uid - a.attributes.uid);
    const limitedUids = searchResults.slice(0, fetchLimit).map((item) => item.attributes.uid);

    const parsedTransactions = [];

    let fetchedItems = [];
    if (limitedUids.length > 0) {
      fetchedItems = await connection.search([['UID', limitedUids.join(',')]], { bodies: [''], struct: true, markSeen: false });
      fetchedItems.sort((a, b) => b.attributes.uid - a.attributes.uid);
    }
    const parsedMails = await Promise.all(fetchedItems.map(async (item) => {
      const all = item.parts.find(part => part.which === '');
      if (!all) return null;
      try { return await simpleParser(all.body); } catch (e) { return null; }
    }));

    for (const mail of parsedMails) {
      if (!mail) continue;
      const subject = mail.subject || '';
      const body = mail.text || '';
      const dateFallback = mail.date;

      let amount = null, sender = 'NA', txn_id = 'NA', utr = 'NA', purpose = 'NA', txn_time = null, balance = null;

      const amtSubjMatch = subject.match(/(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)/i);
      if (amtSubjMatch) amount = parseFloat(amtSubjMatch[1].replace(/,/g, ''));

      // Account balance-after-transaction, as the original purchased
      // history.php script extracted it (e.g. "...your balance is
      // ₹59..."). Lost when this function replaced that PHP script —
      // this object never carried a `balance` field, which is exactly
      // why the FamPay Connect page's "FamPay Balance" stat went blank
      // even though everything else kept working.
      const balanceMatch = body.match(/balance\s+is\s+(?:₹|Rs\.?)\s*([\d,]+(?:\.\d+)?)/i);
      if (balanceMatch) balance = parseFloat(balanceMatch[1].replace(/,/g, ''));

      const amtBodyMatch = body.match(/received\s+(?:₹|Rs\.?)\s*([\d,]+(?:\.\d+)?)/i);
      if (amtBodyMatch) amount = parseFloat(amtBodyMatch[1].replace(/,/g, ''));

      const senderMatch = body.match(/from\s+([A-Za-z][A-Za-z0-9\s]{1,40}?)\s+at\s+\d/i);
      if (senderMatch) sender = senderMatch[1].trim();

      // Matches both "Transaction ID FMPIB..." (full prose, as seen in
      // some FamPay email bodies) and the app's own shorter "TXN ID:
      // FMPIB..." label — the earlier version of this regex only
      // matched the former, so FamPay-to-FamPay instant transfers
      // (which this account/app uses "TXN ID" for) were silently
      // parsed as txn_id: 'NA' even though the Live Email History UI,
      // which reads the same mailbox, clearly shows a TXN value for
      // them. "UTR" is intentionally excluded from this pattern so it
      // doesn't double-match the separate utr field below.
      const txnIdMatch = body.match(/\b(?:transaction\s*id|txn\s*\.?\s*id)[:\s]+([A-Z0-9]+)/i);
      if (txnIdMatch) txn_id = txnIdMatch[1];

      const utrMatch = body.match(/UTR[:\s]+(\d+)/i);
      if (utrMatch) utr = utrMatch[1];

      const timeMatch = body.match(/at\s+(\d{1,2}:\d{2}\s*[AP]M\s*IST,?\s*\d{1,2}\s+\w+\s+\d{4})/i);
      if (timeMatch) txn_time = timeMatch[1].trim();

      let finalDatetime = 'NA';
      let ts = null; // real epoch ms of the payment (minute precision when from body)
      if (txn_time) {
        ts = parseIstEmailTime(txn_time);
      }
      const mailTs = (dateFallback && !isNaN(new Date(dateFallback).getTime())) ? new Date(dateFallback).getTime() : null;
      if (ts === null && mailTs !== null) ts = mailTs;
      if (ts !== null) finalDatetime = formatDate(ts);

      if (amount && (subject.toLowerCase().includes('fam') || body.toLowerCase().includes('fam') || body.toLowerCase().includes('received'))) {
        parsedTransactions.push({ name: sender, utr, datetime: finalDatetime, ts, mailTs, amount, purpose, txn_id, balance });
      }
    }

    connection.end();
    return { status: true, data: parsedTransactions };
  } catch (error) {
    try { connection && connection.end(); } catch (_) {}
    logger.error('fetchFamPayHistory error:', error.message);
    return { status: false, error: error.message, data: [] };
  }
}

/**
 * POST /api/history/fetch — the merchant-facing "Live Email History"
 * sync button on the FamPay Connect page. Thin wrapper around
 * fetchFamPayHistory() above, plus the existing auto-sync-against-
 * pending-orders side effect (unchanged from before).
 */
const fetchHistory = async (req, res) => {
  const { email, pass, limit = 15 } = req.body;
  const userId = req.user?.uid;

  if (!email || !pass) {
    return response.error(res, 'Email and App Password are required.', 400);
  }

  const result = await fetchFamPayHistory(email, pass, limit);

  if (!result.status) {
    let friendlyError = 'Connection failed. Please check your credentials.';
    const errStr = (result.error || '').toLowerCase();
    if (errStr.includes('authenticationfailed') || errStr.includes('invalid credentials')) {
      friendlyError = 'Invalid App Password. Please check your Google App Password.';
    }
    return response.error(res, friendlyError);
  }

  const parsedTransactions = result.data;

  try {
    if (userId && parsedTransactions.length > 0) {
      const allOrdersSnap = await ref(DB_PATHS.PAYMENTS).orderByChild('userId').equalTo(userId).once('value');
      const usedIdentifiers = new Set();
      const pendingOrders = [];

      if (allOrdersSnap.exists()) {
        allOrdersSnap.forEach(child => {
          const o = child.val();
          if (o.status === 'success') {
            if (o.utr && o.utr !== 'NA') usedIdentifiers.add(o.utr);
            if (o.txn_id && o.txn_id !== 'NA') usedIdentifiers.add(o.txn_id);
          } else if (o.status === 'pending') {
            pendingOrders.push({ id: child.key, ...o });
          }
        });
      }

      const availableTransactions = parsedTransactions.filter(tx => {
        const hasUtr = tx.utr !== 'NA' && usedIdentifiers.has(tx.utr);
        const hasTxn = tx.txn_id !== 'NA' && usedIdentifiers.has(tx.txn_id);
        return !hasUtr && !hasTxn;
      });

      for (const order of pendingOrders) {
        const matchIndex = availableTransactions.findIndex(tx => parseFloat(tx.amount) === parseFloat(order.amount));

        if (matchIndex !== -1) {
          const match = availableTransactions[matchIndex];
          availableTransactions.splice(matchIndex, 1); // Mark as used

          await firebaseService.updatePaymentStatus(order.id, {
            status: 'success',
            txn_id: match.txn_id !== 'NA' ? match.txn_id : 'AUTO_SYNC',
            utr: match.utr !== 'NA' ? match.utr : 'AUTO_SYNC',
            payerName: match.name !== 'NA' ? match.name : null,
            environment: 'email_auto_sync'
          });

          try {
            const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`).once('value');
            const plan = subSnap.val()?.plan || { walletLimit: 500 };
            const balance = await walletService.getBalance(userId);
            const available = plan.walletLimit - balance;

            const credit = Math.min(order.amount, available);
            if (credit > 0) {
              await walletService.creditWallet(userId, credit, `Auto-Sync FamPay Order ${order.id}`);
            }

            const commissionPct = order.commissionPercent ?? plan.commissionPercent ?? 5;
            const creditCost = Math.round((order.amount * commissionPct) / 100 * 100) / 100;
            if (creditCost > 0) {
              try {
                await walletService.debitZapCredit(userId, creditCost, `Commission for Order ${order.id}`);
              } catch (e) {
                logger.error(`Orvix Credit debit failed for already-verified order ${order.id}: ${e.message}`);
              }
            }
          } catch (e) {
            logger.error('Error crediting wallet during auto-sync:', e.message);
          }
        }
      }
    }
  } catch (e) {
    logger.error('fetchHistory auto-sync side effect error:', e.message);
  }

  return response.success(res, 'History synced', parsedTransactions);
};

// ─────────────────────────────────────────────────────────────────────
// AMAZON PAY WALLET — "You have added ₹X successfully to your Amazon Pay
// Wallet" notification emails (sender: Amazon Pay India).
//
// Unlike FamPay, this email states only an "Order Date" (no time of day),
// so the payment's timestamp is the email's own Date header — second
// precision, and always AFTER the payment itself. That is what lets the
// verifier reject any email that arrived before an order was created.
// ─────────────────────────────────────────────────────────────────────
// Only Amazon's own mail domains are trusted (stops look-alike senders such as
// amazon-fake.com from forging a wallet-credit email). Extend here if Amazon
// ever sends from another domain.
const AMAZON_SENDER_DOMAIN_RE = /(^|\.)(amazon|amazonpay)\.(in|com)$/i;

function amazonMailText(mail) {
  let t = mail.text || '';
  if (!t && mail.html) {
    t = String(mail.html)
      .replace(/<(style|script)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|tr|td|li|h\d)\s*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/&#8377;/g, '₹');
  }
  return t.replace(/\s+/g, ' ').trim();
}

// Returns a normalized transaction, or null if this isn't a genuine
// Amazon Pay wallet-credit email (wrong sender, wrong shape, or missing
// any field verification depends on).
function parseAmazonMail(mail) {
  const fromAddr = String(mail.from?.value?.[0]?.address || '').toLowerCase();
  const domain = fromAddr.split('@')[1] || '';
  if (!AMAZON_SENDER_DOMAIN_RE.test(domain)) return null;

  const flat = amazonMailText(mail);
  if (!/Amazon Pay Wallet/i.test(flat) || !/UPI Reference ID/i.test(flat) || !/You have added/i.test(flat)) return null;

  // The deposited amount is ONLY the one in "You have added ₹X" — never
  // the "Updated Amazon Pay Balance" / Wallet / Gift Cards figures.
  const am = flat.match(/You have added\s*(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)/i);
  const ut = flat.match(/UPI Reference ID\s*[:\-]?\s*(\d{8,})/i);
  if (!am || !ut) return null;

  const mailTs = mail.date && !isNaN(new Date(mail.date).getTime()) ? new Date(mail.date).getTime() : null;
  if (mailTs === null) return null; // no usable timestamp => can't prove it isn't stale

  const od = flat.match(/Order Date\s*[:\-]?\s*(\d{1,2}\s+[A-Za-z]+\s+\d{4})/i);
  const bal = flat.match(/Updated Amazon Pay Balance\s*(?:₹|Rs\.?|INR)\s*([\d,]+(?:\.\d+)?)/i);

  return {
    name: 'Amazon Pay',
    utr: ut[1],
    txn_id: ut[1],
    datetime: formatDate(mailTs),
    ts: mailTs,
    mailTs,
    tsPrecisionMs: 0, // exact (email Date header), unlike FamPay's minute-only time
    amount: parseFloat(am[1].replace(/,/g, '')),
    purpose: 'Amazon Pay Wallet',
    balance: bal ? parseFloat(bal[1].replace(/,/g, '')) : null,
    orderDate: od ? od[1] : null,
  };
}

/**
 * Amazon Pay counterpart of fetchFamPayHistory — same contract:
 * { status: true, data: [newest-first transactions] } or
 * { status: false, error } when the mailbox couldn't be read at all.
 */
async function fetchAmazonHistory(email, pass, limit = 15, opts = {}) {
  const fetchLimit = Math.min(Math.max(limit, 1), 50);
  const config = {
    imap: {
      user: email, password: pass, host: 'imap.gmail.com', port: 993, tls: true,
      authTimeout: 10000, tlsOptions: { rejectUnauthorized: false },
    },
  };

  let connection;
  try {
    connection = await imap.connect(config);
    await connection.openBox('INBOX');

    const criteria = [['OR', ['SUBJECT', 'added to your Amazon Pay Wallet'], ['SUBJECT', 'You have added']]];
    if (opts.sinceMs) criteria.push(['SINCE', new Date(opts.sinceMs - 24 * 60 * 60 * 1000)]);

    const found = await connection.search(criteria, { bodies: ['HEADER'], struct: false, markSeen: false });
    found.sort((a, b) => b.attributes.uid - a.attributes.uid);
    const uids = found.slice(0, fetchLimit).map((it) => it.attributes.uid);

    let items = [];
    if (uids.length > 0) {
      items = await connection.search([['UID', uids.join(',')]], { bodies: [''], struct: true, markSeen: false });
      items.sort((a, b) => b.attributes.uid - a.attributes.uid);
    }
    const mails = await Promise.all(items.map(async (item) => {
      const all = item.parts.find((part) => part.which === '');
      if (!all) return null;
      try { return await simpleParser(all.body); } catch (e) { return null; }
    }));

    const data = [];
    for (const mail of mails) {
      if (!mail) continue;
      const tx = parseAmazonMail(mail);
      if (tx) data.push(tx);
    }
    data.sort((a, b) => b.ts - a.ts);

    connection.end();
    return { status: true, data };
  } catch (error) {
    try { connection && connection.end(); } catch (_) {}
    logger.error('fetchAmazonHistory error:', error.message);
    return { status: false, error: error.message, data: [] };
  }
}

module.exports = { fetchHistory, fetchFamPayHistory, fetchAmazonHistory, parseAmazonMail };


};

// ---- controllers/merchantPromoController.js ----
__mods[13]=function(module,exports){
// controllers/merchantPromoController.js
const promoSvc = __load(87);
const response = __load(34);
const logger = __load(105);

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err instanceof promoSvc.PromoError) return response.error(res, err.message, err.status, err.extra);
    logger.error(`Merchant promo controller error: ${err.stack || err.message}`);
    return response.serverError(res, 'Something went wrong. Please try again.');
  }
};

const actorOf = (req) => (req.user.staff ? `staff:${req.user.staff.name}` : 'owner');

/* ── merchant (owner, or staff with the "promo" permission) ── */
const list = wrap(async (req, res) => {
  const promos = await promoSvc.listPromos(req.user.uid);
  return response.success(res, 'Promo codes fetched', { promos, max: promoSvc.MAX_PROMOS_PER_MERCHANT, suggestion: promoSvc.generateCode() });
});

const create = wrap(async (req, res) => {
  const promo = await promoSvc.createPromo(req.user.uid, req.body || {}, actorOf(req));
  return response.success(res, 'Promo code created', { promo }, 201);
});

const update = wrap(async (req, res) => {
  const promo = await promoSvc.updatePromo(req.user.uid, req.params.code, req.body || {});
  return response.success(res, 'Promo code updated', { promo });
});

const remove = wrap(async (req, res) => {
  await promoSvc.deletePromo(req.user.uid, req.params.code);
  return response.success(res, 'Promo code deleted');
});

const redemptions = wrap(async (req, res) => {
  const rows = await promoSvc.listRedemptions(req.user.uid, req.params.code);
  return response.success(res, 'Redemptions fetched', { redemptions: rows });
});

/* ── customer (public, from the checkout page) ── */
const publicInfo = wrap(async (req, res) => {
  const info = await promoSvc.orderInfo(req.params.orderId);
  return response.success(res, 'OK', info);
});

const publicApply = wrap(async (req, res) => {
  const { orderId, code } = req.body || {};
  const result = await promoSvc.applyToOrder(orderId, code);
  return response.success(res, result.alreadyApplied ? 'Promo code already applied' : 'Promo code applied', result.applied);
});

const publicRemove = wrap(async (req, res) => {
  const result = await promoSvc.removeFromOrder((req.body || {}).orderId);
  return response.success(res, result.removed ? 'Promo code removed' : 'No promo code was applied', { amount: result.amount });
});

module.exports = { list, create, update, remove, redemptions, publicInfo, publicApply, publicRemove };

};

// ---- controllers/notificationController.js ----
__mods[14]=function(module,exports){
// controllers/notificationController.js - Notification Controller
const notificationService = __load(88);
const firebaseService = __load(85);
const fcmService = __load(84);
const response = __load(34);
const logger = __load(105);

/**
 * GET /api/notification/list
 * Get user notifications
 */
const getNotifications = async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 30, 50);
    const notifications = await notificationService.getUserNotifications(req.user.uid, limit);
    const unreadCount = notifications.filter((n) => !n.isRead).length;

    return response.success(res, 'Notifications fetched', { notifications, unreadCount });
  } catch (err) {
    logger.error('Get notifications error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * PUT /api/notification/read/:id
 * Mark a notification as read
 */
const markAsRead = async (req, res) => {
  try {
    await notificationService.markAsRead(req.user.uid, req.params.id);
    await firebaseService.logActivity(req.user.uid, 'NOTIFICATION_READ', { notificationId: req.params.id });
    return response.success(res, 'Notification marked as read');
  } catch (err) {
    logger.error('Mark read error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * PUT /api/notification/read-all
 * Mark all notifications as read
 */
const markAllAsRead = async (req, res) => {
  try {
    await notificationService.markAllAsRead(req.user.uid);
    await firebaseService.logActivity(req.user.uid, 'NOTIFICATION_READ_ALL', {});
    return response.success(res, 'All notifications marked as read');
  } catch (err) {
    logger.error('Mark all read error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/notification/count
 * Get unread notification count
 */
const getUnreadCount = async (req, res) => {
  try {
    const count = await notificationService.getUnreadCount(req.user.uid);
    return response.success(res, 'Count fetched', { unreadCount: count });
  } catch (err) {
    return response.success(res, 'Count fetched', { unreadCount: 0 });
  }
};

/**
 * POST /api/notification/fcm-token
 * Body: { token, platform? }
 * Registers (or refreshes) this device's push token for the logged-in
 * user. Called once the browser has granted notification permission and
 * the Firebase SDK has produced a token — see index.html's push-setup.
 */
const registerFcmToken = async (req, res) => {
  try {
    const { token, platform } = req.body;
    if (!token) return response.error(res, 'token is required');

    await fcmService.registerToken(req.user.uid, token, {
      platform,
      userAgent: req.headers['user-agent'] || '',
    });

    return response.success(res, 'Push notifications enabled');
  } catch (err) {
    logger.error('Register FCM token error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * DELETE /api/notification/fcm-token
 * Body: { token }
 * Called when the user turns push notifications off on this device.
 */
const unregisterFcmToken = async (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return response.error(res, 'token is required');

    await fcmService.unregisterToken(req.user.uid, token);
    return response.success(res, 'Push notifications disabled for this device');
  } catch (err) {
    logger.error('Unregister FCM token error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/notification/test-push
 * Sends a single push straight to the logged-in user's own devices,
 * bypassing payments/webhooks entirely — for isolating whether FCM
 * delivery itself works, separate from anything about Test Mode or
 * payment flows. Check your Vercel function logs right after calling
 * this; fcmService now logs the exact per-device FCM result.
 */
const sendTestPush = async (req, res) => {
  try {
    const result = await fcmService.sendPushToUser(req.user.uid, {
      title: '🔔 Test Push',
      message: 'If you see this as a real notification, push delivery is working.',
      type: 'general',
    });

    if (result.deviceCount === 0) {
      return response.error(res, `No push devices registered for your account (${result.reason}). Try Disable then Enable again.`);
    }
    if (result.ok) {
      return response.success(res, `Sent to ${result.successCount}/${result.deviceCount} device(s). If it still doesn't show up on your phone, that's a delivery/OS-level issue, not a send failure.`, result);
    }
    // Sent, but FCM itself rejected every device — this is the exact
    // error that was previously only visible in Vercel logs.
    const codes = result.errors.map(e => e.code).join(', ');
    return response.error(res, `FCM rejected the push for all ${result.deviceCount} device(s): ${codes}`, 502, result.errors);
  } catch (err) {
    logger.error('Send test push error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  registerFcmToken,
  unregisterFcmToken,
  sendTestPush,
};

};

// ---- controllers/npciUpiController.js ----
__mods[15]=function(module,exports){
// controllers/npciUpiController.js
// All UPI - NPCI UPI Controller
const { body, validationResult } = require('express-validator');
const npciUpiService = __load(89);

// Validation rules
const sendOtpValidation = [
  body('phone').isMobilePhone('en-IN').withMessage('Invalid Indian mobile number'),
  body('upiId').matches(/^[a-zA-Z0-9._-]+@[a-zA-Z0-9]+$/).withMessage('Invalid UPI ID format'),
  body('captcha').notEmpty().withMessage('Captcha is required'),
  body('cookies').notEmpty().withMessage('Session cookies required'),
];

const validateOtpValidation = [
  body('phone').notEmpty().withMessage('Phone is required'),
  body('upiId').notEmpty().withMessage('UPI ID is required'),
  body('otp').isLength({ min: 6, max: 6 }).isNumeric().withMessage('OTP must be 6 digits'),
  body('bankLast4').isLength({ min: 4, max: 4 }).isNumeric().withMessage('Bank last 4 must be 4 digits'),
  body('csrfToken').notEmpty().withMessage('CSRF token required'),
  body('cookies').notEmpty().withMessage('Session cookies required'),
];

// Get Captcha
// Get Captcha — with HTML debug
const getCaptcha = async () => {
  try {
    console.log('Fetching NPCI homepage...');
    
    const homeRes = await axios.get(NPCI_BASE_URL + '/', {
      headers: getHeaders(),
      timeout: 20000,
      maxRedirects: 5,
      validateStatus: () => true,
    });
    
    console.log('Homepage status:', homeRes.status);
    console.log('Homepage headers:', JSON.stringify(homeRes.headers).substring(0, 500));
    
    const html = homeRes.data;
    console.log('HTML length:', html.length);
    console.log('HTML first 500 chars:', html.substring(0, 500));
    
    // Save full HTML to log
    console.log('Full HTML:', html.substring(0, 2000));
    
    // ... rest of code
  } catch (error) {
    console.error('NPCI getCaptcha FULL ERROR:', error);
    console.error('Error response:', error.response?.data);
    console.error('Error status:', error.response?.status);
    return { 
      success: false, 
      message: error.message,
      errorDetails: {
        status: error.response?.status,
        data: error.response?.data?.substring?.(0, 500),
      }
    };
  }
};



// Send OTP
const sendOtp = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { phone, upiId, captcha, cookies } = req.body;
    const result = await npciUpiService.sendOtp(phone, upiId, captcha, cookies);

    if (result.success) {
      return res.json({
        success: true,
        data: {
          csrfToken: result.csrfToken,
          cookies: result.cookies,
        },
        message: result.message,
      });
    }

    return res.status(400).json({
      success: false,
      message: result.message,
    });
  } catch (error) {
    console.error('sendOtp error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// Validate OTP
const validateOtp = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array(),
      });
    }

    const { phone, upiId, otp, bankLast4, csrfToken, cookies } = req.body;
    const result = await npciUpiService.validateOtp(phone, upiId, otp, bankLast4, csrfToken, cookies);

    if (result.success) {
      return res.json({
        success: true,
        data: {
          upiId: upiId,
          phone: phone,
          session: result.session,
        },
        message: result.message,
      });
    }

    return res.status(400).json({
      success: false,
      message: result.message,
    });
  } catch (error) {
    console.error('validateOtp error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = {
  getCaptcha,
  sendOtp,
  validateOtp,
  sendOtpValidation,
  validateOtpValidation,
};

};

// ---- controllers/otpController.js ----
__mods[16]=function(module,exports){
// controllers/otpController.js
// Email OTP for two flows, both sharing the same generate/hash/verify core:
//   1. Signup verification — POST /api/otp/send  { email, name?, purpose:'signup' }
//                             POST /api/otp/verify { email, otp, purpose:'signup' }
//   2. Password reset       — POST /api/otp/send  { email, purpose:'reset' }
//                             POST /api/otp/reset-password { email, otp, newPassword }
//
// "purpose" separates the two so a signup code can't be replayed against
// the reset-password endpoint or vice versa — each is stored and looked up
// under its own DB_PATHS.EMAIL_OTPS/<purpose>/<email> key.
const crypto = require('crypto');
const { ref, serverTimestamp, getAuth } = __load(33);
const { DB_PATHS } = __load(0);
const emailService = __load(82);
const response = __load(34);
const logger = __load(105);
const axios = require('axios');

// ---- Optional external OTP provider (smart-otp-apis-free) ----
// Enabled when SMART_OTP_API_KEY is set. The provider generates, emails and verifies
// the code; we only keep its otpId. If it is unreachable on send we fall back to the
// built-in flow (own code + emailService), so users are never locked out.
const SMART_OTP_BASE = (process.env.SMART_OTP_BASE_URL || 'https://smart-otp-apis-free.vercel.app').replace(/\/+$/, '');
const smartOtpEnabled = () => !!process.env.SMART_OTP_API_KEY;
const smartOtpHeaders = () => ({ 'x-api-key': process.env.SMART_OTP_API_KEY, 'Content-Type': 'application/json' });

async function smartOtpSend(email, purpose) {
  const r = await axios.post(SMART_OTP_BASE + '/api/otp/send', {
    recipient: email,
    campaignName: purpose === 'reset' ? 'OrvixPay Gateway Password Reset' : 'OrvixPay Gateway Email Verification',
    digits: OTP_LENGTH,
    expiry: '5m',
    theme: 'dark',
  }, { headers: smartOtpHeaders(), timeout: 15000 });
  const otpId = r.data && r.data.otpId;
  if (!otpId) throw new Error('provider returned no otpId');
  return otpId;
}

/** Resolves { verified } for a definite answer; throws only when the provider can't be reached / 5xx. */
async function smartOtpVerify(otpId, email, code) {
  try {
    const r = await axios.post(SMART_OTP_BASE + '/api/otp/verify', { otpId, recipient: email, code },
      { headers: smartOtpHeaders(), timeout: 15000 });
    return { verified: !!(r.data && r.data.verified === true) };
  } catch (e) {
    if (e.response && e.response.status >= 400 && e.response.status < 500) return { verified: false };
    throw e;
  }
}

const OTP_LENGTH = 6;
const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes
const MAX_VERIFY_ATTEMPTS = 5;    // per issued code, on top of the route-level rate limiter
const VALID_PURPOSES = new Set(['signup', 'reset']);

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Random 6-digit code, zero-padded (crypto-random, not Math.random). */
function generateOtp() {
  const n = crypto.randomInt(0, 10 ** OTP_LENGTH);
  return String(n).padStart(OTP_LENGTH, '0');
}

/** Store only a salted hash of the OTP — never the raw code — so a DB read
 * or backup leak can't be used to log in as someone else. Purpose is folded
 * into the hash so a signup code and a reset code for the same email/otp
 * value can never be swapped for one another. */
function hashOtp(otp, email, purpose) {
  return crypto
    .createHash('sha256')
    .update(`${otp}:${email.toLowerCase()}:${purpose}:${process.env.JWT_SECRET || 'zappay'}`)
    .digest('hex');
}

function normalizePurpose(p) {
  const purpose = String(p || 'signup').trim().toLowerCase();
  return VALID_PURPOSES.has(purpose) ? purpose : null;
}

/** Firebase RTDB keys can't contain '.', '#', '$', '[', ']' — emails always
 * contain '.', so this makes a safe key without losing information. */
function encodeKey(email) {
  return Buffer.from(email).toString('base64url');
}

function otpRefFor(purpose, email) {
  return ref(`${DB_PATHS.EMAIL_OTPS}/${purpose}/${encodeKey(email)}`);
}

/**
 * POST /api/otp/send
 * Body: { email, name?, purpose? }  (purpose defaults to 'signup')
 *
 * For purpose='reset', this always responds with the same generic success
 * message whether or not the email is actually registered, so the endpoint
 * can't be used to enumerate which addresses have accounts. It still only
 * *sends* an email when the account exists — it just doesn't reveal that
 * distinction in the HTTP response.
 */
async function sendOtp(req, res) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const purpose = normalizePurpose(req.body.purpose);
    if (!purpose) {
      return response.error(res, 'Invalid request.', 400);
    }
    if (!email || !EMAIL_RE.test(email)) {
      return response.error(res, 'Please enter a valid email address.', 400);
    }

    // Optional — purely cosmetic (used to personalize "Hi {name}," in the
    // email). Capped at 60 chars so an oversized value can't bloat the DB
    // record or the email; sendOtpEmail() HTML-escapes it before use.
    const name = String(req.body.name || '').trim().slice(0, 60);

    if (purpose === 'reset') {
      // Only send if an account actually exists for this email — but
      // don't let the response reveal that either way.
      let userExists = true;
      try {
        await getAuth().getUserByEmail(email);
      } catch (e) {
        userExists = false;
      }
      if (!userExists) {
        return response.success(res, 'If an account exists for this email, a code has been sent.', {
          email,
          expiresInSeconds: OTP_TTL_MS / 1000,
        });
      }
    }

    let providerOtpId = null;
    if (smartOtpEnabled()) {
      try {
        providerOtpId = await smartOtpSend(email, purpose);
      } catch (e) {
        const detail = e.response && e.response.data ? JSON.stringify(e.response.data) : e.message;
        logger.warn('Smart OTP send failed, falling back to built-in email: ' + detail);
      }
    }

    if (providerOtpId) {
      const record = {
        provider: 'smart-otp',
        otpId: providerOtpId,
        expiresAt: Date.now() + OTP_TTL_MS,
        attempts: 0,
        createdAt: serverTimestamp(),
      };
      if (name) record.name = name;
      await otpRefFor(purpose, email).set(record);
    } else {
      const otp = generateOtp();
      const record = {
        hash: hashOtp(otp, email, purpose),
        expiresAt: Date.now() + OTP_TTL_MS,
        attempts: 0,
        createdAt: serverTimestamp(),
      };
      if (name) record.name = name;

      await otpRefFor(purpose, email).set(record);
      await emailService.sendOtpEmail(email, otp, name, purpose);
    }

    const successMsg = purpose === 'reset'
      ? 'If an account exists for this email, a code has been sent.'
      : 'OTP sent to your email address.';

    return response.success(res, successMsg, {
      email,
      expiresInSeconds: OTP_TTL_MS / 1000,
    });
  } catch (err) {
    logger.error('sendOtp error: ' + err.message);
    return response.serverError(res, 'Could not send OTP right now. Please try again shortly.');
  }
}

/**
 * Shared verify logic used by both /verify and /reset-password.
 * Returns { ok: true } on success (and deletes the record — one-time use),
 * or { ok: false, message, status } on failure. Does NOT send a response
 * itself, so callers can do more work (e.g. actually reset the password)
 * before responding.
 */
async function _checkOtp(email, otp, purpose) {
  const otpRef = otpRefFor(purpose, email);
  const snap = await otpRef.once('value');
  const record = snap.val();

  if (!record) {
    return { ok: false, status: 400, message: 'No code found for this email. Please request a new one.' };
  }
  if (Date.now() > record.expiresAt) {
    await otpRef.remove();
    return { ok: false, status: 400, message: 'This code has expired. Please request a new one.' };
  }
  if ((record.attempts || 0) >= MAX_VERIFY_ATTEMPTS) {
    await otpRef.remove();
    return { ok: false, status: 429, message: 'Too many incorrect attempts. Please request a new code.' };
  }

  if (record.provider === 'smart-otp') {
    let out;
    try {
      out = await smartOtpVerify(record.otpId, email, otp);
    } catch (e) {
      logger.error('Smart OTP verify error: ' + e.message);
      return { ok: false, status: 503, message: 'Could not verify the code right now. Please try again in a moment.' };
    }
    if (!out.verified) {
      await otpRef.update({ attempts: (record.attempts || 0) + 1 });
      return { ok: false, status: 400, message: 'Incorrect code. Please try again.' };
    }
    await otpRef.remove(); // one-time use
    return { ok: true };
  }

  const isMatch = record.hash === hashOtp(otp, email, purpose);
  if (!isMatch) {
    await otpRef.update({ attempts: (record.attempts || 0) + 1 });
    return { ok: false, status: 400, message: 'Incorrect code. Please try again.' };
  }

  await otpRef.remove(); // one-time use
  return { ok: true };
}

/**
 * POST /api/otp/verify
 * Body: { email, otp, purpose? }  (purpose defaults to 'signup')
 */
async function verifyOtp(req, res) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const purpose = normalizePurpose(req.body.purpose);

    if (!purpose) {
      return response.error(res, 'Invalid request.', 400);
    }
    if (!email || !EMAIL_RE.test(email)) {
      return response.error(res, 'Please enter a valid email address.', 400);
    }
    if (!/^\d{6}$/.test(otp)) {
      return response.error(res, 'Enter the 6-digit code.', 400);
    }

    const result = await _checkOtp(email, otp, purpose);
    if (!result.ok) {
      return response.error(res, result.message, result.status);
    }

    return response.success(res, 'Email verified successfully.', { email, verified: true });
  } catch (err) {
    logger.error('verifyOtp error: ' + err.message);
    return response.serverError(res, 'Could not verify OTP right now. Please try again shortly.');
  }
}

/**
 * POST /api/otp/reset-password
 * Body: { email, otp, newPassword }
 * Verifies the reset-purpose OTP, then uses Firebase Admin to set the new
 * password directly — no email link, no re-auth of the old password needed
 * (the OTP itself is the proof of ownership of the mailbox).
 */
async function resetPassword(req, res) {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const otp = String(req.body.otp || '').trim();
    const newPassword = String(req.body.newPassword || '');

    if (!email || !EMAIL_RE.test(email)) {
      return response.error(res, 'Please enter a valid email address.', 400);
    }
    if (!/^\d{6}$/.test(otp)) {
      return response.error(res, 'Enter the 6-digit code.', 400);
    }
    if (newPassword.length < 6) {
      return response.error(res, 'Password must be at least 6 characters.', 400);
    }

    const result = await _checkOtp(email, otp, 'reset');
    if (!result.ok) {
      return response.error(res, result.message, result.status);
    }

    let userRecord;
    try {
      userRecord = await getAuth().getUserByEmail(email);
    } catch (e) {
      // OTP was valid (so the record existed when sendOtp ran), but the
      // account is gone now — extremely unlikely, but fail safely.
      return response.error(res, 'No account found for this email.', 400);
    }

    await getAuth().updateUser(userRecord.uid, { password: newPassword });

    return response.success(res, 'Password reset successfully. You can now sign in with your new password.', { email });
  } catch (err) {
    logger.error('resetPassword error: ' + err.message);
    return response.serverError(res, 'Could not reset your password right now. Please try again shortly.');
  }
}

module.exports = { sendOtp, verifyOtp, resetPassword };

};

// ---- controllers/paymentController.js ----
__mods[17]=function(module,exports){
// controllers/paymentController.js - Payment Controller
const { body, validationResult } = require('express-validator');
const zapService = __load(101);
const firebaseService = __load(85);
const response = __load(34);
const logger = __load(105);
const { buildCheckoutUrl } = __load(103);

/**
 * Validation rules for creating an order
 */
const createOrderValidation = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 1, max: 100000 }).withMessage('Amount must be between ₹1 and ₹1,00,000'),
  body('remark')
    .optional()
    .isLength({ max: 100 }).withMessage('Remark must be under 100 characters')
    .trim()
    .escape(),
  body('customerMobile')
    .optional()
    .isMobilePhone('en-IN').withMessage('Invalid mobile number'),
];

/**
 * POST /api/payment/create-order
 * Create a Zap UPI payment order
 */
const createOrder = async (req, res) => {
  try {
    // Validate inputs
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return response.error(res, 'Validation failed', 400, errors.array());
    }

    const { amount, remark, customerMobile, type } = req.body;
    const userId = req.user.uid;

    // Check maintenance mode
    const settings = await firebaseService.getSettings();
    if (settings.maintenanceMode) {
      return response.error(res, 'Payment system is under maintenance.', 503);
    }

    // Wallet top-ups specifically need ₹50 minimum (matches the frontend's
    // Add Money modal). createOrderValidation's ₹1 floor above still stands
    // for other order types (payment links, quick links) — this is on top
    // of that, only for type === 'wallet_topup', enforced server-side so a
    // direct API call can't bypass the frontend's own ₹50 floor.
    if (type === 'wallet_topup' && parseFloat(amount) < 50) {
      return response.error(res, 'Minimum wallet top-up amount is ₹50', 400);
    }

    // Orvix Credit top-ups (the "Pay via UPI" option in the Add Orvix Credit
    // modal) share the same admin-editable minimum as the "Convert from
    // Orvix Cash" option (routes/wallet.js's convert-to-credit) — one
    // setting governs "smallest amount addable to Orvix Credit" regardless
    // of which of the two funding methods the merchant picks.
    if (type === 'zap_credit_topup') {
      const minTopup = settings.minZapCreditPurchase || 25;
      if (parseFloat(amount) < minTopup) {
        return response.error(res, `Minimum Orvix Credit top-up is ₹${minTopup}.`, 400);
      }
    }

    // Check if user is active
    const user = await firebaseService.getUser(userId);
    if (!user || user.isBanned) {
      return response.forbidden(res, 'Account is not active');
    }

    // Generate unique order ID
    const orderId = zapService.generateOrderId(userId);

    // Include userId in remark for webhook tracking
    const fullRemark = remark
      ? `${remark} | ${userId}`
      : `OrvixPay | ${userId}`;

    let isSystemCashier = false;
    let sysAdminUser = null;
    if (settings.systemRoutingMode === 'self' && settings.systemRoutingAdminUid) {
      sysAdminUser = await firebaseService.getUser(settings.systemRoutingAdminUid);
      if (sysAdminUser && sysAdminUser.fampay && sysAdminUser.fampay.isConnected) {
        isSystemCashier = true;
      }
    }

    // Create order record in DB FIRST (before calling Orvix API)
    await firebaseService.createPayment(orderId, {
      userId,
      amount: parseFloat(amount),
      remark: fullRemark,
      customerMobile: customerMobile || user.phone || '',
      type: type === 'wallet_topup' ? 'wallet_topup' : (type === 'zap_credit_topup' ? 'zap_credit_topup' : 'quick_link'),
      routingEngine: isSystemCashier ? 'system_cashier' : 'wallet',
      paymentMethod: isSystemCashier ? 'fampay' : 'zapupi',
      cashierUpiId: isSystemCashier ? sysAdminUser.fampay.upiId : null,
      fampayVerifyUid: isSystemCashier ? sysAdminUser.uid : null
    });

    if (isSystemCashier) {
        // Return success to the internal dashboard page
        // Same comma-separated FRONTEND_URL caveat as elsewhere — take only the first origin.
        const frontendUrl = (process.env.FRONTEND_URL || '').split(',')[0].trim().replace(/\/+$/, '');
        const dashboardRedir = `${frontendUrl}/index.html?payment=success&order=${orderId}`;
        // Checkout customization comes from sysAdminUser (the account
        // whose FamPay collects this payment), not the customer — same
        // reasoning as subscriptionController.js's plan-purchase flow.
        const checkoutUrl = buildCheckoutUrl(sysAdminUser, { orderId, amount, upiId: sysAdminUser.fampay.upiId, redirectUrl: dashboardRedir, timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });

        logger.info(`System Cashier topup order created: ${orderId} by user ${userId} for ₹${amount}`);
        
        return response.success(res, 'Order created successfully', {
            orderId: orderId,
            paymentUrl: checkoutUrl,
            amount: parseFloat(amount),
        });
    }

    // Call Zap UPI API (backend only - ZAP_KEY never exposed to frontend)
    const zapOrder = await zapService.createOrder({
      orderId,
      amount: String(parseFloat(amount).toFixed(2)),
      customerMobile: customerMobile || user.phone || '',
      remark: fullRemark,
    });

    logger.info(`Order created: ${orderId} by user ${userId} for ₹${amount}`);

    // Return payment URL to frontend (NOT the zap_key)
    return response.success(res, 'Order created successfully', {
      orderId: zapOrder.orderId,
      paymentUrl: zapOrder.paymentUrl,
      amount: parseFloat(amount),
    });

  } catch (err) {
    logger.error('Create order error:', err.message);
    return response.error(res, err.message || 'Failed to create payment order');
  }
};

/**
 * GET /api/payment/status/:orderId
 * Get payment status (from DB + optional API check)
 */
const getPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.params;

    if (!orderId) return response.error(res, 'Order ID required');

    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return response.notFound(res, 'Payment not found');

    // Only show payment to its owner (or admin)
    if (payment.userId !== req.user.uid && req.user.role !== 'admin') {
      return response.forbidden(res);
    }

    return response.success(res, 'Payment status fetched', {
      orderId: payment.orderId,
      amount: payment.amount,
      status: payment.status,
      type: payment.type,
      planId: payment.planId,
      txnId: payment.txnId || '',
      utr: payment.utr || '',
      createdAt: payment.createdAt,
      updatedAt: payment.updatedAt,
    });
  } catch (err) {
    logger.error('Get payment status error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/payment/history
 * Get payment history for current user
 */
const getPaymentHistory = async (req, res) => {
  try {
    const userId = req.user.uid;
    const limit = Math.min(parseInt(req.query.limit) || 50, 100);

    const payments = await firebaseService.getUserPayments(userId, limit);

    return response.success(res, 'Payment history fetched', { payments, total: payments.length });
  } catch (err) {
    logger.error('Get payment history error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = {
  createOrder,
  getPaymentStatus,
  getPaymentHistory,
  createOrderValidation,
};

};

// ---- controllers/paymentLinkController.js ----
__mods[18]=function(module,exports){
// controllers/paymentLinkController.js
const { body, validationResult } = require('express-validator');
const { ref } = __load(33);
const zapService = __load(101);
const firebaseService = __load(85);
const walletService = __load(99);
const notificationService = __load(88);
const subscriptionService = __load(97);
const gatewayModeService = __load(86);
const response = __load(34);
const logger = __load(105);
const { buildCheckoutUrl } = __load(103);
const { DB_PATHS } = __load(0);
const crypto = require('crypto');

function generateLinkId() {
  return crypto.randomBytes(4).toString('hex');
}

const createPaymentLink = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    // NOTE: routingEngine is intentionally NOT accepted here. Routing is an
    // account-wide setting (user.apiRoutingEngine, controlled only from the
    // Developer Portal / OrvixAPI section) — it must never be chosen per-link,
    // and every link always follows whatever the account is set to at the
    // moment it's actually paid (see initiatePayment below).
    const { amount, title, description, redirectUrl, usageLimit } = req.body;
    const userId = req.user.uid;

    const sub = await subscriptionService.getUserSubscription(userId);
    const plan = sub.plan;
    if (!plan) return response.error(res, 'Could not load your plan. Try again.');

    // Hide Wallet System: once enabled, a merchant must have their OWN
    // cashier (FamPay or Paytm) connected and selected before they can
    // create any new payment link at all — this is the actual prevention
    // point; creditWallet's own guard (walletService.js) is only a
    // backstop in case something slips past this. A merchant with no
    // cashier connected has nowhere legitimate for the link to route
    // money to once wallet top-ups are blocked, so refusing at creation
    // time (rather than letting them discover it later at checkout) is
    // the whole point of the popup this error is meant to trigger.
    const settings = await firebaseService.getSettings();
    if (settings.hideWalletSystemEnabled) {
      const merchantUser = await firebaseService.getUser(userId);
      const hasCashier =
        (merchantUser?.apiRoutingEngine === 'cashier' && merchantUser?.fampay?.isConnected) ||
        (merchantUser?.apiRoutingEngine === 'paytm_cashier' && __load(116).sessionReady(merchantUser, 'paytm')) ||
        (merchantUser?.apiRoutingEngine === 'mobikwik_cashier' && __load(116).sessionReady(merchantUser, 'mobikwik')) ||
        (merchantUser?.apiRoutingEngine === 'amazon_cashier' && merchantUser?.amazon?.isConnected) ||
        (merchantUser?.apiRoutingEngine === 'navi_cashier' && merchantUser?.navi?.isConnected && !merchantUser.navi.sessionExpired) ||
        (merchantUser?.apiRoutingEngine === 'upi_manual' && !!__load(30).activeApp(merchantUser));
      if (!hasCashier) {
        return response.error(res, 'Connect your own FamPay or Paytm cashier before creating payment links. Go to Orvix API → Payment Routing to connect one.', 403, { requiresCashierConnect: true });
      }
    }

    await subscriptionService.checkAndResetMonthlyLinks(userId);
    const linksUsed = sub.paymentLinksUsedThisMonth || 0;
    if (plan.paymentLinksPerMonth !== -1 && linksUsed >= plan.paymentLinksPerMonth) {
      return response.error(res, `You've used all ${plan.paymentLinksPerMonth} payment links this month. Upgrade your plan for more.`);
    }

    const balance = await walletService.getBalance(userId);
    if (balance >= plan.walletLimit) {
      return response.error(res, `Your wallet has reached its limit of ₹${plan.walletLimit}. Withdraw funds to create new links.`);
    }

    let linkId = generateLinkId();
    let exists = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    while (exists.exists()) {
      linkId = generateLinkId();
      exists = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    }

    let expiresAt;
    if (req.body.expiryDays !== undefined && req.body.expiryDays !== null && req.body.expiryDays !== '') {
      const days = parseInt(req.body.expiryDays, 10);
      expiresAt = (days > 0) ? Date.now() + days * 24 * 60 * 60 * 1000 : null;
    } else {
      expiresAt = plan.linkExpiryDays > 0 ? Date.now() + plan.linkExpiryDays * 24 * 60 * 60 * 1000 : null;
    }

    const user = await firebaseService.getUser(userId);

    const linkData = {
      id: linkId,
      userId,
      merchantName: user?.displayName || 'Merchant',
      title: title.trim(),
      description: description?.trim() || '',
      redirectUrl: redirectUrl?.trim() || '',
      amount: parseFloat(amount),
      status: 'active',
      expiresAt,
      planId: plan.id,
      planName: plan.name,
      commissionPercent: plan.commissionPercent,
      usageLimit: usageLimit ? parseInt(usageLimit, 10) : null, // NEW: Save Usage Limit
      createdAt: Date.now(),
      paidAt: null,
      paymentCount: 0,
      totalCollected: 0,
    };

    await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).set(linkData);
    await subscriptionService.incrementLinkCount(userId);

    await firebaseService.logActivity(userId, 'PAYMENT_LINK_CREATED', {
      linkId, title: linkData.title, amount: linkData.amount, expiresAt,
    });

    // FRONTEND_URL may hold a comma-separated list of live domains (see
    // server.js's CORS allowlist / zapService.js's PRIMARY_FRONTEND_URL for
    // the same pattern) — always take just the first entry for a public URL.
    const frontendUrl = (process.env.FRONTEND_URL || '').split(',')[0].trim().replace(/\/+$/, '');
    const publicUrl = `${frontendUrl}/pay.html?id=${linkId}`;
    logger.info(`Payment link created: ${linkId} by ${userId}`);

    return response.success(res, 'Payment link created!', {
      linkId, publicUrl, amount: linkData.amount, title: linkData.title, redirectUrl: linkData.redirectUrl,
      expiresAt, usageLimit: linkData.usageLimit,
      linksRemaining: plan.paymentLinksPerMonth === -1 ? 'Unlimited' : plan.paymentLinksPerMonth - linksUsed - 1,
    });
  } catch (err) {
    logger.error('Create payment link error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getUserLinks = async (req, res) => {
  try {
    const snap = await ref(DB_PATHS.PAYMENT_LINKS).orderByChild('userId').equalTo(req.user.uid).once('value');
    const links = [];
    if (snap.exists()) {
      snap.forEach((child) => {
        const link = child.val();
        if (link.expiresAt && Date.now() > link.expiresAt && link.status === 'active') {
          link.status = 'expired';
        }
        // Limit Check Logic
        if (link.usageLimit && link.paymentCount >= link.usageLimit && link.status === 'active') {
          link.status = 'expired'; // Treat as expired visually
        }
        links.push(link);
      });
    }
    links.sort((a, b) => b.createdAt - a.createdAt);
    return response.success(res, 'Links fetched', { links, total: links.length });
  } catch (err) {
    logger.error('Get user links error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getLinkPublic = async (req, res) => {
  try {
    const { linkId } = req.params;
    const snap = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Payment link not found');

    const link = snap.val();

    if (link.status === 'disabled') return response.error(res, 'This payment link has been disabled by the merchant.');
    if (link.expiresAt && Date.now() > link.expiresAt) return response.error(res, 'This payment link has expired.');
    
    // NEW: Usage Limit Check
    if (link.usageLimit && link.paymentCount >= link.usageLimit) {
      return response.error(res, 'This payment link has reached its maximum usage limit.');
    }

    const merchant = await firebaseService.getUser(link.userId);
    if (!merchant || merchant.isBanned) return response.error(res, 'This payment link is no longer available.');

    return response.success(res, 'Link details fetched', {
      linkId: link.id, merchantName: link.merchantName, title: link.title, description: link.description,
      amount: link.amount, expiresAt: link.expiresAt, status: link.status, redirectUrl: link.redirectUrl || '',
      // Payment Link now offers exactly ONE theme — Aurora — forced for
      // every merchant (this is not a per-merchant choice anymore; see
      // routes/user.js's paymentLinkTheme validator, which now only
      // accepts 'aurora'). Blue (#2563EB) is the platform default color;
      // a merchant can still repaint it via paymentLinkThemeColor on the
      // Customize Page. pay.html/link/index.html render Aurora as CSS
      // (aurora is a --brand-* palette on those files, not a dedicated
      // FILE like Zenith/Aurora X/Prism are for Checkout Page).
      checkoutTheme: 'aurora', checkoutThemeColor: merchant.paymentLinkThemeColor || '#2563EB',
      fampayConnected: !!merchant.fampay?.isConnected, fampayUpiId: merchant.fampay?.isConnected ? merchant.fampay.upiId : null,
      routingEngine: link.routingEngine || 'wallet',
    });
  } catch (err) {
    logger.error('Get link public error:', err.message);
    return response.serverError(res, err.message);
  }
};

const initiatePayment = async (req, res) => {
  try {
    const { linkId } = req.params;
    const { customerMobile, customerName, useEmbedded } = req.body;

    const snap = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Payment link not found');

    const link = snap.val();

    if (link.status === 'disabled') return response.error(res, 'This payment link is disabled.');
    if (link.expiresAt && Date.now() > link.expiresAt) return response.error(res, 'This payment link has expired.');
    
    // NEW: Usage Limit Check
    if (link.usageLimit && link.paymentCount >= link.usageLimit) {
      return response.error(res, 'This payment link has reached its maximum usage limit.');
    }

    const orderId = zapService.generateOrderId(link.userId);
    const gatewayMode = await gatewayModeService.getMode(link.userId);

    if (gatewayMode === 'test') {
      await firebaseService.createPayment(orderId, {
        userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId, isTest: true,
      });
      await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });

      // The customer lands on the SAME checkout page the merchant picked
      // on the Customize Page's Checkout Page Theme (Zenith / Aurora X /
      // Prism) — not the separate legacy test.html — with &test_mode=1 so
      // that page shows its own floating test button (bottom-right) for
      // simulating Success / Failed / Cancelled. Same fix as
      // developerController.js's OrvixAPI test-mode branch; this is the
      // Payment Link side of the same change. UPI id is a clearly-fake
      // placeholder: the QR and app buttons still render so the page
      // looks real, but there's no real account behind it for money to
      // ever reach.
      const merchantForTest = await firebaseService.getUser(link.userId);
      const testModeSettings = await firebaseService.getSettings();
      const testCheckoutUrl = buildCheckoutUrl(merchantForTest, {
        orderId, amount: link.amount, upiId: 'test@zappay', testMode: true,
        timeoutSec: testModeSettings.amountTimeVerificationMode ? 180 : 480,
      });
      return response.success(res, 'Payment initiated (Test Mode)', { paymentUrl: testCheckoutUrl, orderId, amount: link.amount, isTest: true });
    }

    const merchantSub = await subscriptionService.getUserSubscription(link.userId);
    const balance = await walletService.getBalance(link.userId);
    if (balance + link.amount > merchantSub.plan.walletLimit) {
      return response.error(res, 'Merchant wallet is full. Please contact the merchant.');
    }

    // ─── Orvix Credit gate ─────────────────────────────────────────
    // Every completed order costs the merchant commissionPercent% of the
    // order amount in Orvix Credit. If they don't have enough to cover it,
    // don't let the customer land on a checkout page at all — fail here,
    // before any order record or payment URL is created.
    const commissionPercent = merchantSub.plan.commissionPercent ?? 5;
    const creditCheck = await walletService.checkSufficientCreditForOrder(link.userId, link.amount, commissionPercent);
    if (!creditCheck.ok) {
      logger.warn(`Insufficient Orvix Credit for link ${linkId}: user=${link.userId} required=${creditCheck.required} available=${creditCheck.available}`);
      return response.error(res, 'Insufficient Orvix Credit. This merchant needs to recharge Orvix Credit before they can accept this payment.');
    }

    const settings = await firebaseService.getSettings();
    if (settings.maintenanceMode) return response.error(res, 'Payment system under maintenance.', 503);

    const merchantUser = await firebaseService.getUser(link.userId);
    const isFamPay = merchantUser?.fampay?.isConnected;
    const isPaytm = __load(116).sessionReady(merchantUser, 'paytm');
    const isMobikwik = __load(116).sessionReady(merchantUser, 'mobikwik');
    const isAmazon = merchantUser?.amazon?.isConnected;
    const isNavi = !!(merchantUser?.navi?.isConnected && !merchantUser.navi.sessionExpired);

    // Hide Wallet System backstop: covers a link created before the toggle
    // was turned on, or before the merchant's cashier got disconnected
    // afterward. createPaymentLink already refuses to make NEW links
    // without a connected cashier once this is on, but an existing link
    // could still be sitting out there — this is what actually stops a
    // customer from reaching checkout on one of those.
    const hasCashierNow =
      (merchantUser?.apiRoutingEngine === 'cashier' && isFamPay) ||
      (merchantUser?.apiRoutingEngine === 'paytm_cashier' && isPaytm) ||
      (merchantUser?.apiRoutingEngine === 'mobikwik_cashier' && isMobikwik) ||
      (merchantUser?.apiRoutingEngine === 'amazon_cashier' && isAmazon) ||
      (merchantUser?.apiRoutingEngine === 'navi_cashier' && isNavi) ||
      (merchantUser?.apiRoutingEngine === 'upi_manual' && !!__load(30).activeApp(merchantUser));
    if (settings.hideWalletSystemEnabled && !hasCashierNow) {
      return response.error(res, 'This merchant has not connected their own cashier to receive money. Payments cannot be accepted on this link right now.', 403);
    }

    // Routing is decided live, from the merchant's account-wide setting
    // (Developer Portal → Payment Routing), never from anything stored on
    // the link itself — a link created weeks ago must immediately reflect
    // a routing change made today. 'cashier' is only honored if FamPay is
    // ACTUALLY connected right now; if the merchant switched the setting
    // to cashier earlier but has since disconnected FamPay (or never
    // connected it), this safely falls through to the normal wallet flow
    // below instead of building a checkout with no UPI ID to pay to.
    const useCashier = merchantUser?.apiRoutingEngine === 'cashier' && isFamPay;
    const useAmazon = merchantUser?.apiRoutingEngine === 'amazon_cashier' && isAmazon;
    const useNavi = merchantUser?.apiRoutingEngine === 'navi_cashier' && isNavi;
    const usePaytm = merchantUser?.apiRoutingEngine === 'paytm_cashier' && isPaytm;
    const useMobikwik = merchantUser?.apiRoutingEngine === 'mobikwik_cashier' && isMobikwik;

    // Direct UPI app (Navi / PhonePe / Google Pay / CRED / Slice ...): customer pays the merchant's UPI ID,
    // merchant approves the UTR in the panel.
    const upiManualApp = merchantUser?.apiRoutingEngine === 'upi_manual' ? __load(30).activeApp(merchantUser) : null;
    if (upiManualApp) {
      await firebaseService.createPayment(orderId, {
        userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId,
        paymentMethod: 'upi_manual', cashierUpiId: upiManualApp.upiId, routingEngine: 'upi_manual', commissionPercent
      });
      await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });
      const manualRedirect = link.redirectUrl || `${(process.env.FRONTEND_URL || '').split(',')[0].trim()}/pay.html?id=${linkId}&order=${orderId}&result=success`;
      const manualCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: link.amount, upiId: upiManualApp.upiId, redirectUrl: manualRedirect, method: 'upi_manual', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Payment initiated via UPI app', { paymentUrl: manualCheckoutUrl, orderId, amount: link.amount, isTest: false, method: 'upi_manual' });
    }

    if (usePaytm) {
      await firebaseService.createPayment(orderId, {
        userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId,
        paymentMethod: 'paytm', cashierUpiId: merchantUser.paytm.upiId, routingEngine: 'paytm_cashier', commissionPercent
      });
      await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });
      const safeRedirect_paytm = link.redirectUrl || `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=success`;
      const paytmCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: link.amount, upiId: merchantUser.paytm.upiId, redirectUrl: safeRedirect_paytm, method: 'paytm', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Payment initiated via Paytm Cashier', { paymentUrl: paytmCheckoutUrl, orderId, amount: link.amount, isTest: false, method: 'paytm_cashier' });
    }

    if (useMobikwik) {
      await firebaseService.createPayment(orderId, {
        userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId,
        paymentMethod: 'mobikwik', cashierUpiId: merchantUser.mobikwik.upiId, routingEngine: 'mobikwik_cashier', commissionPercent
      });
      await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });
      const safeRedirect_mobikwik = link.redirectUrl || `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=success`;
      const mobikwikCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: link.amount, upiId: merchantUser.mobikwik.upiId, redirectUrl: safeRedirect_mobikwik, method: 'mobikwik', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Payment initiated via MobiKwik Cashier', { paymentUrl: mobikwikCheckoutUrl, orderId, amount: link.amount, isTest: false, method: 'mobikwik_cashier' });
    }

    if (useNavi) {
      await firebaseService.createPayment(orderId, {
        userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId,
        paymentMethod: 'navi', cashierUpiId: merchantUser.navi.upiId, routingEngine: 'navi_cashier', commissionPercent
      });
      await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });
      const safeRedirectNavi = link.redirectUrl || `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=success`;
      const naviCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: link.amount, upiId: merchantUser.navi.upiId, redirectUrl: safeRedirectNavi, method: 'navi', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Payment initiated via Navi Cashier', { paymentUrl: naviCheckoutUrl, orderId, amount: link.amount, isTest: false, method: 'navi_cashier' });
    }

    if (useAmazon) {
      await firebaseService.createPayment(orderId, {
        userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId,
        paymentMethod: 'amazon', cashierUpiId: merchantUser.amazon.upiId, routingEngine: 'amazon_cashier', commissionPercent
      });
      await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });
      const safeRedirectAmazon = link.redirectUrl || `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=success`;
      const amazonCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: link.amount, upiId: merchantUser.amazon.upiId, redirectUrl: safeRedirectAmazon, method: 'amazon', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Payment initiated via Amazon Pay Cashier', { paymentUrl: amazonCheckoutUrl, orderId, amount: link.amount, isTest: false, method: 'amazon_cashier' });
    }

    if (useCashier) {
      await firebaseService.createPayment(orderId, {
        userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId,
        paymentMethod: 'fampay', cashierUpiId: merchantUser.fampay.upiId, routingEngine: 'cashier', commissionPercent
      });
      await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });
      // Was: redirect_url only got appended when link.redirectUrl was set,
      // with no fallback — unlike the system_cashier branch below, which
      // always builds a safeRedirect. Since checkout.html is a full-page
      // navigation (not an iframe — window.location.href, not
      // ZapUPI.loadPayment), its own inIframe check is always false, so it
      // never posts back to a parent. Its ONLY way home is the redirect_url
      // param; missing that, it fell to document.referrer (unreliable across
      // WebViews/app browsers) or '/' — landing on the site root instead of
      // link.html, which is why the customer never saw their payment record.
      // Mirrors system_cashier's own default exactly, so both routes behave
      // the same when the merchant hasn't set a custom redirectUrl.
      const safeRedirect = link.redirectUrl || `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=success`;
      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: link.amount, upiId: merchantUser.fampay.upiId, redirectUrl: safeRedirect, timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Payment initiated via Cashier', { paymentUrl: checkoutUrl, orderId, amount: link.amount, isTest: false, method: 'cashier' });
    }

    let isSystemCashier = false;
    let sysAdminUser = null;
    if (!isFamPay && settings.systemRoutingMode === 'self' && settings.systemRoutingAdminUid) {
      sysAdminUser = await firebaseService.getUser(settings.systemRoutingAdminUid);
      if (sysAdminUser && sysAdminUser.fampay && sysAdminUser.fampay.isConnected) isSystemCashier = true;
    }

    await firebaseService.createPayment(orderId, {
      userId: link.userId, amount: link.amount, remark: `${link.title} | LinkID:${linkId}`, customerMobile: customerMobile || '', linkId,
      paymentMethod: isSystemCashier ? 'fampay' : 'zapupi', 
      cashierUpiId: isSystemCashier ? sysAdminUser.fampay.upiId : null, 
      routingEngine: isSystemCashier ? 'system_cashier' : 'wallet', 
      commissionPercent,
      fampayVerifyUid: isSystemCashier ? sysAdminUser.uid : null
    });

    await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ lastOrderId: orderId, lastCustomerName: customerName || '', lastCustomerMobile: customerMobile || '' });

    if (isSystemCashier) {
      // Was: always built the internal pay.html fallback here, completely
      // ignoring link.redirectUrl even when the merchant had explicitly
      // configured one on this Payment Link — unlike the useCashier branch
      // above it, which already correctly prefers link.redirectUrl. Since
      // most merchants don't have their own FamPay connected, THIS branch
      // (pooled/system cashier) is the common path for Payment Links, so
      // this one bug meant most merchants' configured redirect URLs were
      // silently never honored — the customer always ended up on OrvixPay's
      // own generic result page instead of the merchant's own site/app.
      // Now mirrors useCashier's logic exactly.
      const safeRedirect = link.redirectUrl || `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=success`;
      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount: link.amount, upiId: sysAdminUser.fampay.upiId, redirectUrl: safeRedirect, timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Payment initiated via System Cashier', { paymentUrl: checkoutUrl, orderId, amount: link.amount, isTest: false, method: 'system_cashier' });
    } else {
      // NOTE: previously there was an `else if (isFamPay)` branch here that
      // forced ANY merchant with FamPay connected through the cashier
      // checkout flow — even when their apiRoutingEngine was explicitly set
      // to 'wallet'. That silently broke "switch back to wallet routing"
      // (payments kept going through FamPay/checkout.html, and correctly-
      // routed wallet payments never got their commission-adjusted amount
      // credited via the normal handleLinkPayment path) and has been
      // removed. FamPay-connected merchants who are actually routed to
      // 'cashier' were already returned via the useCashier branch above —
      // reaching this point means the account is genuinely on wallet/ZapUPI
      // routing, so it must always go through the real ZapUPI order flow.
      const zapOrder = await zapService.createOrder({
        orderId, amount: String(link.amount.toFixed(2)), customerMobile: customerMobile || '', remark: link.title, omitRedirectUrls: !!useEmbedded,
        ...(useEmbedded ? {} : {
          successUrl: `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=success`,
          failedUrl:  `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=failed`,
          timeoutUrl: `${process.env.FRONTEND_URL}/pay.html?id=${linkId}&order=${orderId}&result=timeout`,
        }),
      });
      return response.success(res, 'Payment initiated', { paymentUrl: zapOrder.paymentUrl, orderId, amount: link.amount, isTest: false, method: 'zapupi' });
    }
  } catch (err) {
    logger.error('Initiate link payment error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getLinkOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    const payment = await firebaseService.getPayment(orderId);
    // Serves any cashier-routed order checkout.html might poll: payment
    // links (linkId), store products (storeId), and direct OrvixAPI orders
    // (type: 'api', no linkId/storeId of their own) — checkout.html polls
    // this same endpoint regardless of which of these created the order.
    if (!payment) return response.notFound(res, 'Order not found');

    if (payment.status === 'pending' && (payment.paymentMethod === 'fampay' || payment.routingEngine === 'cashier' || payment.routingEngine === 'system_cashier' || payment.paymentMethod === 'amazon' || payment.paymentMethod === 'navi' || payment.paymentMethod === 'mobikwik' || payment.paymentMethod === 'paytm')) {
      const verifier = __load(116).forPayment(payment);
      await verifier.verifyPayment(orderId);
      const updatedPayment = await firebaseService.getPayment(orderId);
      if (updatedPayment) payment.status = updatedPayment.status;
    }

    return response.success(res, 'Status fetched', { orderId, status: payment.status, linkId: payment.linkId || null });
  } catch (err) {
    logger.error('Get link order status error:', err.message);
    return response.serverError(res, err.message);
  }
};

const editPaymentLink = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const { linkId } = req.params;
    const snap = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Link not found');

    const link = snap.val();
    if (link.userId !== req.user.uid) return response.forbidden(res);

    const { amount, title, description, redirectUrl, usageLimit } = req.body;
    const updates = {
      amount: parseFloat(amount),
      title: title.trim(),
      description: description?.trim() || '',
      redirectUrl: redirectUrl?.trim() || '',
    };

    if (usageLimit !== undefined) {
      updates.usageLimit = usageLimit ? parseInt(usageLimit, 10) : null;
    }

    if (req.body.expiryDays !== undefined && req.body.expiryDays !== null && req.body.expiryDays !== '') {
      const days = parseInt(req.body.expiryDays, 10);
      updates.expiresAt = (days > 0) ? Date.now() + days * 24 * 60 * 60 * 1000 : null;
    }

    await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update(updates);

    await firebaseService.logActivity(req.user.uid, 'PAYMENT_LINK_EDITED', {
      linkId,
      before: { amount: link.amount, title: link.title, description: link.description || '', redirectUrl: link.redirectUrl || '', expiresAt: link.expiresAt ?? null },
      after: { amount: updates.amount, title: updates.title, description: updates.description, redirectUrl: updates.redirectUrl, expiresAt: updates.expiresAt !== undefined ? updates.expiresAt : (link.expiresAt ?? null) },
    });

    return response.success(res, 'Payment link updated');
  } catch (err) {
    logger.error('Edit payment link error:', err.message);
    return response.serverError(res, err.message);
  }
};

const deletePaymentLink = async (req, res) => {
  try {
    const { linkId } = req.params;
    const snap = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Link not found');

    const link = snap.val();
    if (link.userId !== req.user.uid) return response.forbidden(res);

    await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).remove();
    await subscriptionService.decrementLinkCount(link.userId);

    await firebaseService.logActivity(req.user.uid, 'PAYMENT_LINK_DELETED', { linkId, title: link.title, amount: link.amount });

    return response.success(res, 'Payment link deleted');
  } catch (err) {
    logger.error('Delete payment link error:', err.message);
    return response.serverError(res, err.message);
  }
};

const disableLink = async (req, res) => {
  try {
    const { linkId } = req.params;
    const snap = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Link not found');
    if (snap.val().userId !== req.user.uid) return response.forbidden(res);

    await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ status: 'disabled' });
    await firebaseService.logActivity(req.user.uid, 'PAYMENT_LINK_DISABLED', { linkId, title: snap.val().title });
    return response.success(res, 'Payment link disabled');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const enableLink = async (req, res) => {
  try {
    const { linkId } = req.params;
    const snap = await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Link not found');
    const link = snap.val();
    if (link.userId !== req.user.uid) return response.forbidden(res);
    if (link.expiresAt && Date.now() > link.expiresAt) return response.error(res, 'Cannot re-enable an expired link.');
    if (link.usageLimit && link.paymentCount >= link.usageLimit) return response.error(res, 'Cannot re-enable. Maximum usage limit reached.');

    await ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`).update({ status: 'active' });
    await firebaseService.logActivity(req.user.uid, 'PAYMENT_LINK_ENABLED', { linkId, title: link.title });
    return response.success(res, 'Payment link enabled');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const createLinkValidation = [
  body('amount').isFloat({ min: 1, max: 2000 }).withMessage('Amount must be between ₹1 and ₹2,000'),
  body('title').notEmpty().withMessage('Title is required').isLength({ max: 80 }).trim(),
  body('description').optional().isLength({ max: 300 }).trim().escape(),
  body('redirectUrl').optional({ checkFalsy: true }).isURL({ require_protocol: true }).withMessage('Redirect URL must be a valid URL starting with http:// or https://').isLength({ max: 500 }),
  body('expiryDays').optional({ checkFalsy: false }).custom((v) => {
    if (v === '' || v === null || v === undefined) return true;
    const n = parseInt(v, 10);
    if (n === -1 || n === 0) return true;
    if (n >= 1 && n <= 3650) return true;
    throw new Error('Expiry must be -1 (never) or between 1 and 3650 days');
  }),
  body('usageLimit').optional({ checkFalsy: true }).isInt({ min: 1 }).withMessage('Usage limit must be at least 1'),
];

const editLinkValidation = createLinkValidation;

module.exports = {
  createPaymentLink,
  getUserLinks,
  getLinkPublic,
  getLinkOrderStatus,
  initiatePayment,
  disableLink,
  enableLink,
  editPaymentLink,
  deletePaymentLink,
  createLinkValidation,
  editLinkValidation,
};

};

// ---- controllers/paytmController.js ----
__mods[19]=function(module,exports){
// controllers/paytmController.js — Paytm Connect via OTP login (see cashierController.js).
// Replaces the old Merchant-ID based flow.
module.exports = __load(112)({
  key: 'paytm', label: 'Paytm', engine: 'paytm_cashier', userField: 'paytm', service: __load(90),
});

};

// ---- controllers/phonepeController.js ----
__mods[20]=function(module,exports){
// controllers/phonepeController.js
// PhonePe Controller — Gateway Pattern

const phonepeService = __load(91);
const { body, validationResult } = require('express-validator');
const response = __load(34);
const logger = __load(105);

// Validation rules
const sendOtpValidation = [
  body('phone').isMobilePhone('en-IN').withMessage('Valid 10-digit Indian phone required')
];

const verifyOtpValidation = [
  body('sessionId').notEmpty().withMessage('Session ID required'),
  body('otp').isLength({ min: 4, max: 6 }).isNumeric().withMessage('Valid OTP required')
];

// Send OTP
const sendOtp = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return response.error(res, 'Validation failed', 400, errors.array());
    }

    const { phone } = req.body;
    const result = await phonepeService.sendOtp(phone);

    if (result.success) {
      return response.success(res, { sessionId: result.sessionId }, 'OTP sent successfully');
    }

    return response.error(res, result.message, 400);
  } catch (error) {
    logger.error('phonepeController.sendOtp error: ' + error.message);
    return response.error(res, 'Server error', 500);
  }
};

// Verify OTP
const verifyOtp = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return response.error(res, 'Validation failed', 400, errors.array());
    }

    const { sessionId, otp } = req.body;
    const result = await phonepeService.verifyOtp(sessionId, otp);

    if (result.success) {
      return response.success(res, {
        phone: result.phone,
        merchantId: result.merchantId
      }, 'PhonePe connected successfully');
    }

    return response.error(res, result.message, 400);
  } catch (error) {
    logger.error('phonepeController.verifyOtp error: ' + error.message);
    return response.error(res, 'Server error', 500);
  }
};

// Get History
const getHistory = async (req, res) => {
  try {
    const { phone } = req.query;
    const { from } = req.query;

    if (!phone) {
      return response.error(res, 'Phone number required', 400);
    }

    const result = await phonepeService.getHistory(phone, from ? parseInt(from) : null);

    if (result.success) {
      return response.success(res, { transactions: result.transactions }, 'History fetched');
    }

    return response.error(res, result.message, 400);
  } catch (error) {
    logger.error('phonepeController.getHistory error: ' + error.message);
    return response.error(res, 'Server error', 500);
  }
};

// Verify Payment
const verifyPayment = async (req, res) => {
  try {
    const { phone, utr, amount } = req.body;

    if (!phone || !utr || !amount) {
      return response.error(res, 'Phone, UTR, and amount required', 400);
    }

    const result = await phonepeService.verifyPayment(phone, utr, parseFloat(amount));

    if (result.success && result.verified) {
      return response.success(res, {
        verified: true,
        transaction: result.transaction
      }, 'Payment verified');
    }

    return response.success(res, { verified: false }, result.message || 'Not found');
  } catch (error) {
    logger.error('phonepeController.verifyPayment error: ' + error.message);
    return response.error(res, 'Server error', 500);
  }
};

// Get Status
const getStatus = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone) {
      return response.error(res, 'Phone number required', 400);
    }

    const result = await phonepeService.getStatus(phone);
    return response.success(res, result, 'Status fetched');
  } catch (error) {
    logger.error('phonepeController.getStatus error: ' + error.message);
    return response.error(res, 'Server error', 500);
  }
};

// Disconnect
const disconnect = async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone) {
      return response.error(res, 'Phone number required', 400);
    }

    const result = await phonepeService.disconnect(phone);

    if (result.success) {
      return response.success(res, null, 'PhonePe disconnected');
    }

    return response.error(res, result.message, 400);
  } catch (error) {
    logger.error('phonepeController.disconnect error: ' + error.message);
    return response.error(res, 'Server error', 500);
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
  getHistory,
  verifyPayment,
  getStatus,
  disconnect,
  sendOtpValidation,
  verifyOtpValidation
};

};

// ---- controllers/promoController.js ----
__mods[21]=function(module,exports){
// controllers/promoController.js
const { body, validationResult } = require('express-validator');
const promoService = __load(92);
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);
const response = __load(34);
const logger = __load(105);

/** POST /api/promo/apply */
const applyPromo = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const { code } = req.body;
    const result = await promoService.applyPromoCode(req.user.uid, code);

    return response.success(res, `Promo code applied! ₹${result.value} added to your ${result.label}.`, result);
  } catch (err) {
    // These are user-facing validation messages (invalid/expired/used code)
    return response.error(res, err.message || 'Failed to apply promo code');
  }
};

const applyPromoValidation = [
  body('code').notEmpty().withMessage('Promo code is required').isLength({ max: 30 }).trim(),
];

/** GET /api/admin/promo-codes — list all codes */
const adminGetPromoCodes = async (req, res) => {
  try {
    const snap = await ref(DB_PATHS.PROMO_CODES).once('value');
    const codes = [];
    if (snap.exists()) snap.forEach((c) => codes.push(c.val()));
    codes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    return response.success(res, 'Promo codes fetched', { codes });
  } catch (err) {
    logger.error('Admin get promo codes error:', err.message);
    return response.serverError(res, err.message);
  }
};

/** POST /api/admin/promo-codes — create a new code */
const adminCreatePromoCode = async (req, res) => {
  try {
    const { code, type, value, maxUses, perUserLimit, description, expiresAt, balanceType } = req.body;
    const cleanCode = (code || '').trim().toUpperCase();
    if (!cleanCode) return response.error(res, 'Code is required');
    if (!value || parseFloat(value) <= 0) return response.error(res, 'Value must be greater than 0');

    const existing = await ref(`${DB_PATHS.PROMO_CODES}/${cleanCode}`).once('value');
    if (existing.exists()) return response.error(res, `Promo code "${cleanCode}" already exists.`);

    await ref(`${DB_PATHS.PROMO_CODES}/${cleanCode}`).set({
      code: cleanCode,
      type: type === 'percent' ? 'percent' : 'fixed',
      balanceType: ['cash', 'credit'].includes(balanceType) ? balanceType : 'bonus',
      value: parseFloat(value),
      maxUses: maxUses === -1 || maxUses === undefined ? -1 : parseInt(maxUses),
      usedCount: 0,
      perUserLimit: parseInt(perUserLimit) || 1,
      isActive: true,
      description: description || '',
      expiresAt: expiresAt ? new Date(expiresAt).getTime() : null,
      createdAt: Date.now(),
    });

    return response.success(res, 'Promo code created', { code: cleanCode });
  } catch (err) {
    logger.error('Admin create promo code error:', err.message);
    return response.serverError(res, err.message);
  }
};

/** PUT /api/admin/promo-codes/:code/toggle — enable/disable a code */
const adminTogglePromoCode = async (req, res) => {
  try {
    const code = (req.params.code || '').toUpperCase();
    const snap = await ref(`${DB_PATHS.PROMO_CODES}/${code}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Promo code not found');
    const newStatus = !snap.val().isActive;
    await ref(`${DB_PATHS.PROMO_CODES}/${code}/isActive`).set(newStatus);
    return response.success(res, `Promo code ${newStatus ? 'activated' : 'deactivated'}`, { isActive: newStatus });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

/** PUT /api/admin/promo-codes/:code — edit an existing code's terms */
const adminUpdatePromoCode = async (req, res) => {
  try {
    const code = (req.params.code || '').toUpperCase();
    const snap = await ref(`${DB_PATHS.PROMO_CODES}/${code}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Promo code not found');

    const { value, maxUses, perUserLimit, description, expiresAt, balanceType } = req.body;
    if (value !== undefined && (!value || parseFloat(value) <= 0)) {
      return response.error(res, 'Value must be greater than 0');
    }

    // Code itself is immutable (it's the DB key) — only terms can change.
    // usedCount/createdAt/isActive are left untouched: usage history and
    // toggle status shouldn't reset just because the terms were edited.
    const updates = {};
    if (value !== undefined) updates.value = parseFloat(value);
    if (maxUses !== undefined) updates.maxUses = (maxUses === -1 || maxUses === '-1') ? -1 : parseInt(maxUses);
    if (perUserLimit !== undefined) updates.perUserLimit = parseInt(perUserLimit) || 1;
    if (description !== undefined) updates.description = description;
    if (expiresAt !== undefined) updates.expiresAt = expiresAt ? new Date(expiresAt).getTime() : null;
    if (balanceType !== undefined && ['cash', 'credit', 'bonus'].includes(balanceType)) updates.balanceType = balanceType;

    await ref(`${DB_PATHS.PROMO_CODES}/${code}`).update(updates);
    return response.success(res, 'Promo code updated', { code });
  } catch (err) {
    logger.error('Admin update promo code error:', err.message);
    return response.serverError(res, err.message);
  }
};

/** DELETE /api/admin/promo-codes/:code — permanently remove a code */
const adminDeletePromoCode = async (req, res) => {
  try {
    const code = (req.params.code || '').toUpperCase();
    const snap = await ref(`${DB_PATHS.PROMO_CODES}/${code}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Promo code not found');

    // Deletes the code definition only. Past redemptions already recorded
    // elsewhere (user wallet history, referral logs, etc.) are untouched —
    // this can't claw back credit already granted, it only stops the code
    // from being redeemed again.
    await ref(`${DB_PATHS.PROMO_CODES}/${code}`).remove();
    return response.success(res, 'Promo code deleted');
  } catch (err) {
    logger.error('Admin delete promo code error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = {
  applyPromo, applyPromoValidation,
  adminGetPromoCodes, adminCreatePromoCode, adminTogglePromoCode,
  adminUpdatePromoCode, adminDeletePromoCode,
};

};

// ---- controllers/referralController.js ----
__mods[22]=function(module,exports){
// controllers/referralController.js
const referralService = __load(93);
const firebaseService = __load(85);
const response = __load(34);
const logger = __load(105);

/** Mask a name like "Rahul Kumar" -> "S***" (matches ZapUPI's display style) */
function maskName(name) {
  if (!name) return '***';
  const parts = name.trim().split(/\s+/);
  return parts.map((p) => p.charAt(0).toUpperCase() + '***').join(' ');
}

/** Mask an email like "name@gmail.com" -> "na***@gmail.com" */
function maskEmail(email) {
  if (!email || !email.includes('@')) return '***';
  const [local, domain] = email.split('@');
  return `${local.slice(0, 2)}***@${domain}`;
}

/** GET /api/referral/my */
const getMyReferral = async (req, res) => {
  try {
    const data = await referralService.getReferralData(req.user.uid);
    data.referrals = data.referrals.map((r) => ({
      ...r,
      name: maskName(r.name),
      email: maskEmail(r.email),
    }));
    const settings = await firebaseService.getSettings();
    data.signupBonus = settings.signupBonus || 0;
    return response.success(res, 'Referral data fetched', data);
  } catch (err) {
    logger.error('Get referral data error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = { getMyReferral };

};

// ---- controllers/rewardController.js ----
__mods[23]=function(module,exports){
// controllers/rewardController.js
const rewardService = __load(94);
const response = __load(34);
const logger = __load(105);

const submitVideo = async (req, res) => {
  try {
    const record = await rewardService.submitVideo(req.user.uid, req.body);
    return response.success(res, 'Video submitted for review', { submission: record });
  } catch (err) {
    return response.error(res, err.message || 'Failed to submit video', 400);
  }
};

const submitBug = async (req, res) => {
  try {
    const record = await rewardService.submitBug(req.user.uid, req.body);
    return response.success(res, 'Bug report submitted for review', { submission: record });
  } catch (err) {
    return response.error(res, err.message || 'Failed to submit bug report', 400);
  }
};

const getMySubmissions = async (req, res) => {
  try {
    const submissions = await rewardService.getUserSubmissions(req.user.uid);
    return response.success(res, 'Submissions fetched', { submissions });
  } catch (err) {
    logger.error('getMySubmissions error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = {
  submitVideo,
  submitBug,
  getMySubmissions,
};

};

// ---- controllers/smsWebhookController.js ----
__mods[24]=function(module,exports){
// controllers/smsWebhookController.js
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const firebaseService = __load(85);
const walletService = __load(99);
const fampayService = __load(83);
const notificationService = __load(88);
const logger = __load(105);
const crypto = require('crypto');

// These two endpoints can mark an order as PAID without any mailbox check, so they are only
// usable by a trusted caller that knows SMS_WEBHOOK_SECRET. If the secret is not configured
// they are switched off completely (previously an unset secret let anyone through).
function hasValidWebhookSecret(provided) {
  const expected = process.env.SMS_WEBHOOK_SECRET || '';
  if (!expected || typeof provided !== 'string' || !provided) return false;
  const a = Buffer.from(provided), b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function notifyVerifiedOrder(order, orderId, amount) {
  let title = '💰 Payment Received';
  let message = `₹${amount} credited to your wallet. Order: ${orderId}`;
  if (order.storeId && order.productId) {
    try {
      const productSnap = await ref(`${DB_PATHS.STORES}/${order.userId}/products/${order.productId}`).once('value');
      const productData = productSnap.val();
      if (productData) {
        title = '🛍️ Product Sold!';
        message = `"${productData.title || 'Product'}" sold for ₹${amount}. Order: ${orderId}`;
        await ref(`${DB_PATHS.STORES}/${order.userId}/products/${order.productId}`).update({
          salesCount: (productData.salesCount || 0) + 1,
          totalCollected: (productData.totalCollected || 0) + amount,
          lastSoldAt: Date.now(),
        });
      }
    } catch (e) {
      logger.warn(`Product stats update failed for ${orderId}: ${e.message}`);
    }
  } else if (order.linkId) {
    title = '💰 Payment Received via Link';
    message = `₹${amount} credited to your wallet. Order: ${orderId}`;
  }
  await notificationService.createNotification(order.userId, { title, message, type: 'payment' });
}

const processIncomingSms = async (req, res) => {
  try {
    const { secret, orderId, utr, status } = req.body;

    if (!hasValidWebhookSecret(secret)) {
      return res.status(401).json({ success: false, message: 'Unauthorized webhook secret' });
    }

    if (!orderId) {
      return res.status(400).json({ success: false, message: 'Order ID is required' });
    }

    const orderSnap = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).once('value');
    if (!orderSnap.exists()) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const targetOrder = orderSnap.val();
    if (targetOrder.status === 'success') {
      return res.status(200).json({ success: true, message: 'Order already processed' });
    }

    await firebaseService.markOrderProcessed(orderId, 'Success');
    await firebaseService.updatePaymentStatus(orderId, { 
      status: 'Success', 
      txn_id: utr || 'ONLINE_VERIFIED', 
      utr: utr || 'ONLINE_VERIFIED',
      environment: 'direct_online_webhook'
    });

    const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${targetOrder.userId}`).once('value');
    const plan = subSnap.val()?.plan || { walletLimit: 500 };
    const balance = await walletService.getBalance(targetOrder.userId);
    const available = plan.walletLimit - balance;

    if (!__load(116).DIRECT_ENGINES.includes(targetOrder.routingEngine)) {
      const credit = Math.min(targetOrder.amount, available);
      if (credit > 0) {
        await walletService.creditWallet(targetOrder.userId, credit, `Online Gateway Order ${orderId}`);
      }
    }

    const commissionPct = targetOrder.commissionPercent ?? plan.commissionPercent ?? 5;
    const creditCost = Math.round((targetOrder.amount * commissionPct) / 100 * 100) / 100;
    if (creditCost > 0) {
      try {
        await walletService.debitZapCredit(targetOrder.userId, creditCost, `Commission for Order ${orderId}`);
      } catch (e) {
        logger.error(`Orvix Credit debit failed for already-verified order ${orderId}: ${e.message}`);
      }
    }

    await notifyVerifiedOrder(targetOrder, orderId, targetOrder.amount);

    logger.info(`Online Verification Success: Order ${orderId}`);
    return res.status(200).json({ success: true, message: 'Payment verified successfully' });

  } catch (error) {
    logger.error(`Webhook Error: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

const verifyManualUtr = async (req, res) => {
  try {
    const { orderId, utr } = req.body;

    if (!orderId || !utr || utr.length < 5) {
      return res.status(400).json({ success: false, message: 'Valid Order ID and UTR/Txn ID are required' });
    }

    const orderSnap = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).once('value');
    if (!orderSnap.exists()) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const targetOrder = orderSnap.val();
    if (targetOrder.status === 'success') {
      return res.status(200).json({ success: true, message: 'Already verified' });
    }

    // Direct UPI app (Navi / PhonePe / Google Pay / CRED / Slice ...): there is no mailbox to
    // check, so the UTR is handed to the merchant who confirms it in their own app.
    if (targetOrder.routingEngine === 'upi_manual') {
      const out = await __load(30).recordCustomerUtr(orderId, targetOrder, utr.trim());
      return res.status(out.status).json({ success: out.ok, message: out.message, pending_review: !!out.pending });
    }

    const allPaymentsSnap = await ref(DB_PATHS.PAYMENTS)
      .orderByChild('utr')
      .equalTo(utr.trim())
      .once('value');
    if (allPaymentsSnap.exists()) {
      let used = false;
      allPaymentsSnap.forEach(child => {
        const p = child.val();
        if (p.status === 'success' && p.utr === utr.trim()) used = true;
      });
      if (used) {
        await firebaseService.logVerificationAttempt({
          orderId, amount: targetOrder.amount,
          utrMasked: firebaseService.maskIdentifier(utr.trim()),
          verificationMethod: 'MANUAL_UTR', verificationMode: null,
          result: 'REJECTED', reason: 'UTR/Txn ID already used for a different order',
        });
        return res.status(400).json({ success: false, message: 'This UTR/Txn ID has already been used for another order.' });
      }
    }

    const verifierForUtr = __load(116).forPayment(targetOrder);
    const verified = await verifierForUtr.checkUtrForOrder(orderId, utr.trim());

    if (!verified) {
      await firebaseService.logVerificationAttempt({
        orderId, amount: targetOrder.amount,
        utrMasked: firebaseService.maskIdentifier(utr.trim()),
        verificationMethod: 'MANUAL_UTR', verificationMode: null,
        result: 'REJECTED', reason: 'No matching mailbox record found for this UTR/Txn ID within the valid window',
      });
      return res.status(400).json({ success: false, message: 'Payment not found with this UTR/Txn ID. Please check and try again.' });
    }

    await firebaseService.markOrderProcessed(orderId, 'Success');
    await firebaseService.updatePaymentStatus(orderId, { 
      status: 'Success', 
      txn_id: utr.trim(), 
      utr: utr.trim(),
      environment: 'manual_fallback'
    });

    const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${targetOrder.userId}`).once('value');
    const plan = subSnap.val()?.plan || { walletLimit: 500 };
    const balance = await walletService.getBalance(targetOrder.userId);
    const available = plan.walletLimit - balance;
    
    if (!__load(116).DIRECT_ENGINES.includes(targetOrder.routingEngine)) {
      const credit = Math.min(targetOrder.amount, available);
      if (credit > 0) {
        await walletService.creditWallet(targetOrder.userId, credit, `Manual Verify Order ${orderId}`);
      }
    }

    const commissionPct = targetOrder.commissionPercent ?? plan.commissionPercent ?? 5;
    const creditCost = Math.round((targetOrder.amount * commissionPct) / 100 * 100) / 100;
    if (creditCost > 0) {
      try {
        await walletService.debitZapCredit(targetOrder.userId, creditCost, `Commission for Order ${orderId}`);
      } catch (e) {
        logger.error(`Orvix Credit debit failed for already-verified order ${orderId}: ${e.message}`);
      }
    }

    await notifyVerifiedOrder(targetOrder, orderId, targetOrder.amount);
    __load(100).notifyUserWebhooks(targetOrder.userId, 'order.success', {
      order_id: orderId, status: 'success', amount: targetOrder.amount, utr: utr.trim(),
    }).catch(() => {});

    logger.info(`Manual verification success: Order ${orderId}, ID: ${utr}`);
    return res.status(200).json({ success: true, message: 'Verified successfully!' });

  } catch (error) {
    logger.error('Manual verification error:', error.message);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

/**
 * Confirm a payment that checkout.html has ALREADY verified against the
 * live mailbox itself (via verify_status.php), for the system_cashier
 * flow where checkUtrForOrder's per-merchant FamPay lookup doesn't apply
 * (system_cashier orders aren't tied to one user's connected mailbox).
 * This performs the exact same DB write / wallet credit / commission /
 * notification steps as verifyManualUtr — it just skips re-querying the
 * mailbox a second time, since checkout.html already did that check and
 * is reporting a confirmed result, not a user-typed guess.
 */
const confirmCheckoutPaid = async (req, res) => {
  try {
    const { orderId, utr, secret } = req.body;

    // Never trust a browser to say "this order is paid". Only a caller holding the
    // server-side secret may use this endpoint (nothing in the site calls it).
    if (!hasValidWebhookSecret(secret)) {
      return res.status(403).json({ success: false, message: 'Not allowed' });
    }

    if (!orderId || !utr || String(utr).length < 3) {
      return res.status(400).json({ success: false, message: 'Valid Order ID and UTR/Txn ID are required' });
    }

    const orderSnap = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).once('value');
    if (!orderSnap.exists()) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }

    const targetOrder = orderSnap.val();
    if (targetOrder.status === 'success') {
      return res.status(200).json({ success: true, message: 'Already verified' });
    }

    const utrTrimmed = String(utr).trim();

    const allPaymentsSnap = await ref(DB_PATHS.PAYMENTS)
      .orderByChild('utr')
      .equalTo(utrTrimmed)
      .once('value');
    if (allPaymentsSnap.exists()) {
      let used = false;
      allPaymentsSnap.forEach(child => {
        const p = child.val();
        if (p.status === 'success' && p.utr === utrTrimmed) used = true;
      });
      if (used) {
        return res.status(400).json({ success: false, message: 'This UTR/Txn ID has already been used for another order.' });
      }
    }

    await firebaseService.markOrderProcessed(orderId, 'Success');
    await firebaseService.updatePaymentStatus(orderId, {
      status: 'Success',
      txn_id: utrTrimmed,
      utr: utrTrimmed,
      environment: 'checkout_confirmed'
    });

    const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${targetOrder.userId}`).once('value');
    const plan = subSnap.val()?.plan || { walletLimit: 500 };
    const balance = await walletService.getBalance(targetOrder.userId);
    const available = plan.walletLimit - balance;

    if (!__load(116).DIRECT_ENGINES.includes(targetOrder.routingEngine)) {
      const credit = Math.min(targetOrder.amount, available);
      if (credit > 0) {
        await walletService.creditWallet(targetOrder.userId, credit, `Checkout Confirmed Order ${orderId}`);
      }
    }

    const commissionPct = targetOrder.commissionPercent ?? plan.commissionPercent ?? 5;
    const creditCost = Math.round((targetOrder.amount * commissionPct) / 100 * 100) / 100;
    if (creditCost > 0) {
      try {
        await walletService.debitZapCredit(targetOrder.userId, creditCost, `Commission for Order ${orderId}`);
      } catch (e) {
        logger.error(`Orvix Credit debit failed for checkout-confirmed order ${orderId}: ${e.message}`);
      }
    }

    await notifyVerifiedOrder(targetOrder, orderId, targetOrder.amount);

    logger.info(`Checkout-confirmed payment: Order ${orderId}, UTR: ${utrTrimmed}`);
    return res.status(200).json({ success: true, message: 'Order confirmed', order_id: orderId, status: 'success' });

  } catch (error) {
    logger.error('Confirm checkout paid error:', error.message);
    return res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

module.exports = { processIncomingSms, verifyManualUtr, confirmCheckoutPaid };

};

// ---- controllers/staffController.js ----
__mods[25]=function(module,exports){
// controllers/staffController.js
const jwt = require('jsonwebtoken');
const staffService = __load(95);
const firebaseService = __load(85);
const { PERMISSIONS, ROLE_PRESETS } = __load(1);
const response = __load(34);
const logger = __load(105);

const STAFF_TOKEN_TTL = '12h';

const wrap = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (err) {
    if (err instanceof staffService.StaffError) return response.error(res, err.message, err.status, err.extra);
    logger.error(`Staff controller error: ${err.stack || err.message}`);
    return response.serverError(res, 'Something went wrong. Please try again.');
  }
};

/** Staff members can never manage staff — owner only (also enforced by default-deny in auth middleware). */
const ownerOnly = (req, res, next) => {
  if (req.user && req.user.staff) {
    return response.error(res, 'Only the account owner can manage staff.', 403);
  }
  next();
};

// POST /api/staff/login  (public)
const login = wrap(async (req, res) => {
  const { username, password } = req.body || {};
  const { owner, staff } = await staffService.login(username, password);
  const token = jwt.sign(
    { uid: owner.uid, email: owner.email, role: 'user', staffId: staff.id, tokenVersion: staff.tokenVersion || 0 },
    process.env.JWT_SECRET,
    { expiresIn: STAFF_TOKEN_TTL }
  );
  firebaseService.logActivity(owner.uid, 'STAFF_LOGIN', { staffId: staff.id, staffName: staff.name, ip: req.ip }).catch(() => {});
  return response.success(res, 'Signed in', { token, user: staffService.sessionUser(owner, staff) });
});

// GET /api/staff
const list = wrap(async (req, res) => {
  const data = await staffService.listStaff(req.user.uid);
  return response.success(res, 'Staff fetched', {
    ...data,
    permissionsMeta: PERMISSIONS,
    rolePresets: ROLE_PRESETS,
    limitsByPlan: staffService.STAFF_LIMITS_BY_PLAN,
  });
});

// POST /api/staff
const create = wrap(async (req, res) => {
  const staff = await staffService.createStaff(req.user.uid, req.body || {}, 'owner');
  firebaseService.logActivity(req.user.uid, 'STAFF_CREATED', { staffId: staff.id, username: staff.username }).catch(() => {});
  return response.success(res, 'Staff account created', { staff }, 201);
});

// PUT /api/staff/:id
const update = wrap(async (req, res) => {
  const staff = await staffService.updateStaff(req.user.uid, req.params.id, req.body || {});
  return response.success(res, 'Staff account updated', { staff });
});

// POST /api/staff/:id/reset-password
const resetPassword = wrap(async (req, res) => {
  await staffService.resetPassword(req.user.uid, req.params.id, (req.body || {}).password);
  firebaseService.logActivity(req.user.uid, 'STAFF_PASSWORD_RESET', { staffId: req.params.id }).catch(() => {});
  return response.success(res, 'Password updated. The staff member was signed out everywhere.');
});

// DELETE /api/staff/:id
const remove = wrap(async (req, res) => {
  await staffService.removeStaff(req.user.uid, req.params.id);
  firebaseService.logActivity(req.user.uid, 'STAFF_REMOVED', { staffId: req.params.id }).catch(() => {});
  return response.success(res, 'Staff account removed');
});

module.exports = { ownerOnly, login, list, create, update, resetPassword, remove };

};

// ---- controllers/storeController.js ----
__mods[26]=function(module,exports){
// controllers/storeController.js - Store Portal (merchant-facing, JWT auth)
// Everything here is scoped to req.user.uid — a merchant can only ever
// read/write their OWN store settings and products through these routes.
// The public storefront (store.html) talks to storePublicController
// instead, which is read-only plus the purchase flow.
const storeService = __load(96);
const firebaseService = __load(85);
const walletService = __load(99);
const subscriptionService = __load(97);
const zapService = __load(101);
const gatewayModeService = __load(86);
const notificationService = __load(88);
const response = __load(34);
const logger = __load(105);
const { buildCheckoutUrl } = __load(103);

// One-time fee to unlock Customize Store + Store Settings for anyone not
// on a plan that already includes it for free (see FREE_ACCESS_PLAN_IDS).
// Fixed here, server-side, on purpose — never trust a client-sent amount
// for this, same principle subscriptionController already follows for
// plan prices.
const STORE_UNLOCK_PRICE = 29;
const FREE_ACCESS_PLAN_IDS = ['gold', 'developer'];

/**
 * True if this merchant can use Customize Store / Store Settings right
 * now — either their current plan includes it for free, or they've paid
 * the one-time unlock fee before. My Store (product management) is never
 * gated by this; only the other two Store Portal pages are.
 */
async function hasStoreAccess(uid) {
  const sub = await subscriptionService.getUserSubscription(uid);
  if (FREE_ACCESS_PLAN_IDS.includes(sub?.plan?.id)) return true;
  const settings = await storeService.getOrCreateSettings(uid);
  return !!settings.unlocked;
}

/** GET /api/store/settings */
const getSettings = async (req, res) => {
  try {
    const settings = await storeService.getOrCreateSettings(req.user.uid);
    return response.success(res, 'Store settings fetched', settings);
  } catch (err) {
    logger.error('Get store settings error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * PUT /api/store/settings
 * Body: { storeName?, logoUrl?, theme?, socialLinks?: {telegram,whatsapp,youtube,instagram} }
 * Every field optional — only what's sent gets changed.
 */
const updateSettings = async (req, res) => {
  try {
    const settings = await storeService.updateSettings(req.user.uid, req.body || {});
    await firebaseService.logActivity(req.user.uid, 'store_settings_updated', {});
    return response.success(res, 'Store settings updated', settings);
  } catch (err) {
    logger.error('Update store settings error:', err.message);
    return response.error(res, err.message);
  }
};

/** GET /api/store/products */
const getProducts = async (req, res) => {
  try {
    const products = await storeService.getProducts(req.user.uid);
    return response.success(res, 'Products fetched', { products });
  } catch (err) {
    logger.error('Get products error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/store/products
 * Body: { imageUrl, title, description, originalPrice,        <- required
 *         discountPrice?, productLink?, screenshotUrls?[≤8] }  <- optional
 */
const createProduct = async (req, res) => {
  try {
    const product = await storeService.createProduct(req.user.uid, req.body || {});
    await firebaseService.logActivity(req.user.uid, 'store_product_created', { productId: product.id, title: product.title });
    return response.success(res, 'Product added', product, 201);
  } catch (err) {
    logger.error('Create product error:', err.message);
    return response.error(res, err.message, 400, err.validationErrors || null);
  }
};

/** PUT /api/store/products/:id — every field optional, only what's sent changes */
const updateProduct = async (req, res) => {
  try {
    const product = await storeService.updateProduct(req.user.uid, req.params.id, req.body || {});
    await firebaseService.logActivity(req.user.uid, 'store_product_updated', { productId: req.params.id });
    return response.success(res, 'Product updated', product);
  } catch (err) {
    logger.error('Update product error:', err.message);
    if (err.notFound) return response.notFound(res, 'Product not found');
    return response.error(res, err.message, 400, err.validationErrors || null);
  }
};

/** DELETE /api/store/products/:id */
const deleteProduct = async (req, res) => {
  try {
    await storeService.deleteProduct(req.user.uid, req.params.id);
    await firebaseService.logActivity(req.user.uid, 'store_product_deleted', { productId: req.params.id });
    return response.success(res, 'Product deleted');
  } catch (err) {
    logger.error('Delete product error:', err.message);
    if (err.notFound) return response.notFound(res, 'Product not found');
    return response.serverError(res, err.message);
  }
};

/** GET /api/store/access */
const getAccess = async (req, res) => {
  try {
    const hasAccess = await hasStoreAccess(req.user.uid);
    return response.success(res, 'Access checked', { hasAccess, unlockPrice: STORE_UNLOCK_PRICE });
  } catch (err) {
    logger.error('Get store access error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/store/unlock/upi
 * Creates a real Zap UPI order for the flat unlock fee. Deliberately
 * ALWAYS real money regardless of the merchant's own Gateway Mode — that
 * toggle exists to sandbox COLLECTING FROM customers, not to let a
 * merchant fake-pay their own platform fee, same reasoning
 * subscription/wallet-topup purchases already follow.
 */
const initiateUnlockUpi = async (req, res) => {
  try {
    const uid = req.user.uid;
    if (await hasStoreAccess(uid)) return response.error(res, 'Your store is already unlocked.');

    const orderId = zapService.generateOrderId(uid);
    const settings = await firebaseService.getSettings();
    let isSystemCashier = false;
    let sysAdminUser = null;
    if (settings.systemRoutingMode === 'self' && settings.systemRoutingAdminUid) {
      sysAdminUser = await firebaseService.getUser(settings.systemRoutingAdminUid);
      if (sysAdminUser && sysAdminUser.fampay && sysAdminUser.fampay.isConnected) isSystemCashier = true;
    }

    await firebaseService.createPayment(orderId, {
      userId: uid,
      amount: STORE_UNLOCK_PRICE,
      remark: 'OrvixPay Store Unlock (One-Time)',
      type: 'store_unlock',
      routingEngine: isSystemCashier ? 'system_cashier' : 'wallet',
      paymentMethod: isSystemCashier ? 'fampay' : 'zapupi',
      cashierUpiId: isSystemCashier ? sysAdminUser.fampay.upiId : null,
      fampayVerifyUid: isSystemCashier ? sysAdminUser.uid : null
    });

    // Land back on Store Portal specifically (not the generic dashboard
    // default) with a flag index.html's own JS checks for on load to
    // show the same premium unlock celebration the wallet-pay path shows
    // immediately — the webhook will have already confirmed and unlocked
    // by the time a real UPI redirect completes.
    const DASH = gatewayModeService.getFrontendBase();

    if (isSystemCashier) {
        const safeRedirect = `${DASH}/index.html?storeUnlock=success&order=${orderId}`;
        // Checkout customization comes from sysAdminUser, not the merchant
        // unlocking store access — same reasoning as elsewhere: the admin's
        // FamPay is what's actually collecting this payment.
        const checkoutUrl = buildCheckoutUrl(sysAdminUser, { orderId, amount: STORE_UNLOCK_PRICE, upiId: sysAdminUser.fampay.upiId, redirectUrl: safeRedirect, timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
        logger.info(`Store unlock order created (System Cashier): ${orderId}`);
        return response.success(res, 'Payment order created', {
            orderId: orderId,
            paymentUrl: checkoutUrl,
            amount: STORE_UNLOCK_PRICE,
        });
    }

    const zapOrder = await zapService.createOrder({
      orderId,
      amount: String(STORE_UNLOCK_PRICE.toFixed(2)),
      remark: 'OrvixPay Store Unlock',
      successUrl: `${DASH}/index.html?storeUnlock=success&order=${orderId}`,
      failedUrl:  `${DASH}/index.html?storeUnlock=failed&order=${orderId}`,
      timeoutUrl: `${DASH}/index.html?storeUnlock=failed&order=${orderId}`,
    });

    logger.info(`Store unlock order created: ${orderId} by user ${uid}`);
    return response.success(res, 'Payment order created', {
      orderId: zapOrder.orderId,
      paymentUrl: zapOrder.paymentUrl,
      amount: STORE_UNLOCK_PRICE,
    });
  } catch (err) {
    logger.error('Initiate store unlock (UPI) error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/store/unlock/wallet
 * Instant unlock straight from wallet balance — same "debit now, mark
 * order Success immediately, no webhook needed" pattern
 * purchasePlanWithWallet already uses for plan upgrades.
 */
const unlockViaWallet = async (req, res) => {
  try {
    const uid = req.user.uid;
    if (await hasStoreAccess(uid)) return response.error(res, 'Your store is already unlocked.');

    const balance = await walletService.getBalance(uid);
    if (balance < STORE_UNLOCK_PRICE) {
      return response.error(res, `Insufficient wallet balance. You need ₹${STORE_UNLOCK_PRICE}, available: ₹${balance.toFixed(2)}`);
    }

    try {
      await walletService.debitWallet(uid, STORE_UNLOCK_PRICE, 'Store Unlock (One-Time)');
    } catch (debitErr) {
      if (debitErr.message === 'INSUFFICIENT_BALANCE') return response.error(res, 'Insufficient wallet balance.');
      throw debitErr;
    }

    await storeService.setUnlocked(uid, true);

    const orderId = zapService.generateOrderId(uid);
    await firebaseService.createPayment(orderId, {
      userId: uid,
      amount: STORE_UNLOCK_PRICE,
      remark: 'OrvixPay Store Unlock (Wallet)',
      type: 'store_unlock',
    });
    await firebaseService.updatePaymentStatus(orderId, {
      status: 'Success', txn_id: 'WALLET', utr: '', amount: STORE_UNLOCK_PRICE, pay_amount: STORE_UNLOCK_PRICE,
    });

    await notificationService.createNotification(uid, {
      title: '🎉 Store Unlocked!',
      message: 'Your OrvixPay Store is now unlocked — customize it and start selling!',
      type: 'general',
    });
    await firebaseService.logActivity(uid, 'STORE_UNLOCKED_WALLET', { amount: STORE_UNLOCK_PRICE });

    logger.info(`Store unlocked via wallet: ${uid}`);
    return response.success(res, 'Store unlocked!', { unlocked: true });
  } catch (err) {
    logger.error('Unlock store via wallet error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = {
  getSettings,
  updateSettings,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getAccess,
  initiateUnlockUpi,
  unlockViaWallet,
};

};

// ---- controllers/storePublicController.js ----
__mods[27]=function(module,exports){
// controllers/storePublicController.js - Store Portal (public, no auth)
const { ref } = __load(33);
const zapService = __load(101);
const firebaseService = __load(85);
const walletService = __load(99);
const subscriptionService = __load(97);
const gatewayModeService = __load(86);
const storeService = __load(96);
const response = __load(34);
const logger = __load(105);
const { buildCheckoutUrl } = __load(103);
const { DB_PATHS } = __load(0);

function publicProduct(p) {
  return {
    id: p.id,
    imageUrl: p.imageUrl,
    title: p.title,
    description: p.description,
    screenshotUrls: p.screenshotUrls || [],
    videoLink: p.videoLink || null,
    originalPrice: p.originalPrice,
    discountPrice: p.discountPrice,
    categoryId: p.categoryId || null,
  };
}

async function loadActiveMerchantStore(storeId) {
  const uid = await storeService.getUidByStoreId(storeId);
  if (!uid) return { error: 'Store not found' };

  const merchant = await firebaseService.getUser(uid);
  if (!merchant || merchant.isBanned) return { error: 'This store is no longer available.' };

  const settingsSnap = await ref(`${DB_PATHS.STORES}/${uid}/settings`).once('value');
  if (!settingsSnap.exists()) return { error: 'Store not found' };

  return { uid, merchant, settings: settingsSnap.val() };
}

const getStorePublic = async (req, res) => {
  try {
    const { storeId } = req.params;
    const { uid, settings, error } = await loadActiveMerchantStore(storeId);
    if (error) return response.notFound(res, error);

    const products = await storeService.getProducts(uid);

    return response.success(res, 'Store fetched', {
      storeId,
      storeName: settings.storeName,
      logoUrl: settings.logoUrl,
      theme: settings.theme,
      socialLinks: settings.socialLinks,
      showSortButton: settings.showSortButton || false,
      categories: settings.categories || [],
      products: products.map(publicProduct),
    });
  } catch (err) {
    logger.error('Get store public error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getProductPublic = async (req, res) => {
  try {
    const { storeId, productId } = req.params;
    const { uid, settings, error } = await loadActiveMerchantStore(storeId);
    if (error) return response.notFound(res, error);

    const product = await storeService.getProduct(uid, productId);
    if (!product) return response.notFound(res, 'Product not found');

    return response.success(res, 'Product fetched', {
      storeId,
      storeName: settings.storeName,
      theme: settings.theme,
      product: publicProduct(product),
    });
  } catch (err) {
    logger.error('Get product public error:', err.message);
    return response.serverError(res, err.message);
  }
};

const initiatePurchase = async (req, res) => {
  try {
    const { storeId, productId } = req.params;
    const { customerName, customerMobile, customerEmail } = req.body;

    const { uid, error } = await loadActiveMerchantStore(storeId);
    if (error) return response.notFound(res, error);

    const product = await storeService.getProduct(uid, productId);
    if (!product) return response.notFound(res, 'Product not found');

    const amount = product.discountPrice != null && product.discountPrice > 0
      ? product.discountPrice
      : product.originalPrice;
    const orderId = zapService.generateOrderId(uid);
    const remark = `${product.title} | StoreID:${storeId} | ProductID:${productId}`;
    const gatewayMode = await gatewayModeService.getMode(uid);

    if (gatewayMode === 'test') {
      await firebaseService.createPayment(orderId, {
        userId: uid, amount, remark, customerMobile: customerMobile || '',
        customerName: customerName || '', customerEmail: customerEmail || '',
        storeId, productId, isTest: true,
      });
      // Same fix as developerController.js/paymentLinkController.js's test-
      // mode branches: the customer lands on the merchant's own selected
      // Checkout Page Theme (Zenith/Aurora X/Prism) with its floating test
      // button, instead of the separate legacy test.html simulator.
      const merchantForTest = await firebaseService.getUser(uid);
      const testModeSettings = await firebaseService.getSettings();
      const testCheckoutUrl = buildCheckoutUrl(merchantForTest, {
        orderId, amount, upiId: 'test@zappay', testMode: true,
        timeoutSec: testModeSettings.amountTimeVerificationMode ? 180 : 480,
      });
      return response.success(res, 'Purchase initiated (Test Mode)', {
        paymentUrl: testCheckoutUrl,
        orderId, amount, isTest: true,
      });
    }

    const sub = await subscriptionService.getUserSubscription(uid);
    const balance = await walletService.getBalance(uid);
    if (balance + amount > sub.plan.walletLimit) {
      return response.error(res, 'This store is temporarily unable to accept payments. Please try again shortly.');
    }

    const commissionPercent = sub.plan.commissionPercent ?? 5;
    const creditCheck = await walletService.checkSufficientCreditForOrder(uid, amount, commissionPercent);
    if (!creditCheck.ok) {
      return response.error(res, 'Insufficient Orvix Credit. This store is temporarily unable to accept payments.');
    }

    const settings = await firebaseService.getSettings();
    if (settings.maintenanceMode) return response.error(res, 'Payment system under maintenance.', 503);

    const merchantUser = await firebaseService.getUser(uid);
    const isFamPay = merchantUser?.fampay?.isConnected;

    if (merchantUser?.apiRoutingEngine === 'paytm_cashier' && __load(116).sessionReady(merchantUser, 'paytm')) {
      await firebaseService.createPayment(orderId, {
        userId: uid, amount, remark, customerMobile: customerMobile || '', customerName: customerName || '', customerEmail: customerEmail || '', storeId, productId, commissionPercent,
        paymentMethod: 'paytm', cashierUpiId: merchantUser.paytm.upiId, routingEngine: 'paytm_cashier',
      });
      const PAYTM_STORE_BASE = gatewayModeService.getStoreBase();
      const paytmRedirectUrl = `${PAYTM_STORE_BASE}/store=${storeId}?order=${orderId}`;
      const paytmCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount, upiId: merchantUser.paytm.upiId, redirectUrl: paytmRedirectUrl, method: 'paytm', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Purchase initiated via Paytm Cashier', {
        paymentUrl: paytmCheckoutUrl, orderId, amount, isTest: false, method: 'paytm_cashier',
      });
    }

    if (merchantUser?.apiRoutingEngine === 'mobikwik_cashier' && __load(116).sessionReady(merchantUser, 'mobikwik')) {
      await firebaseService.createPayment(orderId, {
        userId: uid, amount, remark, customerMobile: customerMobile || '', customerName: customerName || '', customerEmail: customerEmail || '', storeId, productId, commissionPercent,
        paymentMethod: 'mobikwik', cashierUpiId: merchantUser.mobikwik.upiId, routingEngine: 'mobikwik_cashier',
      });
      const MOBIKWIK_STORE_BASE = gatewayModeService.getStoreBase();
      const mobikwikRedirectUrl = `${MOBIKWIK_STORE_BASE}/store=${storeId}?order=${orderId}`;
      const mobikwikCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount, upiId: merchantUser.mobikwik.upiId, redirectUrl: mobikwikRedirectUrl, method: 'mobikwik', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Purchase initiated via MobiKwik Cashier', {
        paymentUrl: mobikwikCheckoutUrl, orderId, amount, isTest: false, method: 'mobikwik_cashier',
      });
    }

    if (merchantUser?.apiRoutingEngine === 'navi_cashier' && merchantUser?.navi?.isConnected && !merchantUser.navi.sessionExpired) {
      await firebaseService.createPayment(orderId, {
        userId: uid, amount, remark, customerMobile: customerMobile || '', customerName: customerName || '', customerEmail: customerEmail || '', storeId, productId, commissionPercent,
        paymentMethod: 'navi', cashierUpiId: merchantUser.navi.upiId, routingEngine: 'navi_cashier',
      });
      const NAVI_STORE_BASE = gatewayModeService.getStoreBase();
      const naviRedirectUrl = `${NAVI_STORE_BASE}/store=${storeId}?order=${orderId}`;
      const naviCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount, upiId: merchantUser.navi.upiId, redirectUrl: naviRedirectUrl, method: 'navi', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Purchase initiated via Navi Cashier', {
        paymentUrl: naviCheckoutUrl, orderId, amount, isTest: false, method: 'navi_cashier',
      });
    }

    if (merchantUser?.apiRoutingEngine === 'amazon_cashier' && merchantUser?.amazon?.isConnected) {
      await firebaseService.createPayment(orderId, {
        userId: uid, amount, remark, customerMobile: customerMobile || '', customerName: customerName || '', customerEmail: customerEmail || '', storeId, productId, commissionPercent,
        paymentMethod: 'amazon', cashierUpiId: merchantUser.amazon.upiId, routingEngine: 'amazon_cashier',
      });
      const AMAZON_STORE_BASE = gatewayModeService.getStoreBase();
      const amazonRedirectUrl = `${AMAZON_STORE_BASE}/store=${storeId}?order=${orderId}`;
      const amazonCheckoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount, upiId: merchantUser.amazon.upiId, redirectUrl: amazonRedirectUrl, method: 'amazon', timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Purchase initiated via Amazon Pay Cashier', {
        paymentUrl: amazonCheckoutUrl, orderId, amount, isTest: false, method: 'amazon_cashier',
      });
    }

    // Same live, connection-verified routing check as payment links and
    // OrvixAPI orders — 'cashier' is only honored while FamPay is actually
    // connected right now, so a stale apiRoutingEngine value left over
    // from a since-disconnected FamPay account can't build a checkout
    // with no real UPI ID behind it.
    if (merchantUser?.apiRoutingEngine === 'cashier' && isFamPay) {
      await firebaseService.createPayment(orderId, {
        userId: uid, amount, remark, customerMobile: customerMobile || '', customerName: customerName || '', customerEmail: customerEmail || '', storeId, productId, commissionPercent,
        paymentMethod: 'fampay', cashierUpiId: merchantUser.fampay.upiId, routingEngine: 'cashier',
      });
      const STORE_BASE = gatewayModeService.getStoreBase();
      const redirectUrl = `${STORE_BASE}/store=${storeId}?order=${orderId}`;
      const checkoutUrl = buildCheckoutUrl(merchantUser, { orderId, amount, upiId: merchantUser.fampay.upiId, redirectUrl, timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Purchase initiated via Cashier', {
        paymentUrl: checkoutUrl, orderId, amount, isTest: false, method: 'cashier',
      });
    }

    let isSystemCashier = false;
    let sysAdminUser = null;
    if (settings.systemRoutingMode === 'self' && settings.systemRoutingAdminUid) {
      sysAdminUser = await firebaseService.getUser(settings.systemRoutingAdminUid);
      if (sysAdminUser && sysAdminUser.fampay && sysAdminUser.fampay.isConnected) isSystemCashier = true;
    }

    await firebaseService.createPayment(orderId, {
      userId: uid, amount, remark, customerMobile: customerMobile || '', customerName: customerName || '', customerEmail: customerEmail || '', storeId, productId, commissionPercent,
      routingEngine: isSystemCashier ? 'system_cashier' : 'wallet',
      paymentMethod: isSystemCashier ? 'fampay' : 'zapupi',
      cashierUpiId: isSystemCashier ? sysAdminUser.fampay.upiId : null,
      fampayVerifyUid: isSystemCashier ? sysAdminUser.uid : null
    });

    const STORE_BASE = gatewayModeService.getStoreBase();

    if (isSystemCashier) {
      const safeRedirect = `${STORE_BASE}/store=${storeId}?order=${orderId}&result=success`;
      // Checkout customization comes from sysAdminUser here — their FamPay
      // is the one actually collecting this customer's payment, per the
      // user's explicit request that the admin's own Zenith (or any)
      // theme should apply to system-routed store purchases too.
      const checkoutUrl = buildCheckoutUrl(sysAdminUser, { orderId, amount, upiId: sysAdminUser.fampay.upiId, redirectUrl: safeRedirect, timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });
      return response.success(res, 'Purchase initiated via System Cashier', { paymentUrl: checkoutUrl, orderId, amount, isTest: false, method: 'system_cashier' });
    }

    const zapOrder = await zapService.createOrder({
      orderId,
      amount: String(amount.toFixed(2)),
      customerMobile: customerMobile || '',
      remark: product.title,
      successUrl: `${STORE_BASE}/store=${storeId}?order=${orderId}&result=success`,
      failedUrl:  `${STORE_BASE}/store=${storeId}?order=${orderId}&result=failed`,
      timeoutUrl: `${STORE_BASE}/store=${storeId}?order=${orderId}&result=failed`,
    });

    return response.success(res, 'Purchase initiated', {
      paymentUrl: zapOrder.paymentUrl,
      orderId, amount, isTest: false,
    });
  } catch (err) {
    logger.error('Initiate store purchase error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getOrderStatus = async (req, res) => {
  try {
    const { orderId } = req.params;
    let payment = await firebaseService.getPayment(orderId);

    if (!payment || !payment.storeId) return response.notFound(res, 'Order not found');

    if (payment.status === 'pending' && (payment.paymentMethod === 'fampay' || payment.paymentMethod === 'amazon' || payment.paymentMethod === 'navi' || payment.paymentMethod === 'mobikwik' || payment.paymentMethod === 'paytm')) {
      const verifier = __load(116).forPayment(payment);
      await verifier.verifyPayment(orderId);
      const updatedPayment = await firebaseService.getPayment(orderId);
      if (updatedPayment) payment = updatedPayment;
    }

    const out = {
      orderId,
      status: payment.status,
      storeId: payment.storeId,
    };

    if (payment.status === 'success' && payment.productId) {
      const product = await storeService.getProduct(payment.userId, payment.productId);
      out.productTitle = product?.title || null;
      out.productLink = product?.productLink || '';
    }

    return response.success(res, 'Status fetched', out);
  } catch (err) {
    logger.error('Get store order status error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = {
  getStorePublic,
  getProductPublic,
  initiatePurchase,
  getOrderStatus,
};

};

// ---- controllers/subscriptionController.js ----
__mods[28]=function(module,exports){
// controllers/subscriptionController.js
const subscriptionService = __load(97);
const firebaseService     = __load(85);
const walletService       = __load(99);
const notificationService = __load(88);
const zapService          = __load(101);
const { ref }             = __load(33);
const { DB_PATHS, DEFAULT_PLANS, STAFF_LIMITS_BY_PLAN } = __load(0);
const response = __load(34);
const logger   = __load(105);
const { buildCheckoutUrl } = __load(103);
const { body, validationResult } = require('express-validator');

/** GET /api/subscription/plans — public */
// Every plan advertises how many staff accounts it includes (Management → Staff).
const withStaffLimit = (plans) => (plans || []).map((p) => ({
  ...p,
  staffLimit: Number.isFinite(p.staffLimit) ? p.staffLimit : (STAFF_LIMITS_BY_PLAN[p.id] ?? 0),
}));

const getPlans = async (req, res) => {
  try {
    let plans = await subscriptionService.getAllPlans();

    // Fallback: if DB empty, return defaults (happens before first seed)
    if (!plans || plans.length === 0) {
      plans = Object.values(DEFAULT_PLANS).filter(p => p.isActive !== false);
    }

    return response.success(res, 'Plans fetched', { plans: withStaffLimit(plans) });
  } catch (err) {
    // Always return default plans even on error
    const plans = Object.values(DEFAULT_PLANS);
    return response.success(res, 'Plans fetched', { plans: withStaffLimit(plans) });
  }
};

/** GET /api/subscription/duration-options — public. The duration/discount
 * tiers shown on the upgrade flow's "Choose Duration" step. */
const getDurationOptions = async (req, res) => {
  try {
    return response.success(res, 'Duration options fetched', { durations: subscriptionService.getDurationOptions() });
  } catch (err) {
    return response.success(res, 'Duration options fetched', { durations: subscriptionService.getDurationOptions() });
  }
};

/** GET /api/subscription/my */
const setAutoUpgrade = async (req, res) => {
  try {
    const { planId } = req.body; // null/omitted = cancel
    if (planId) {
      const plan = await subscriptionService.getPlan(planId) || DEFAULT_PLANS[planId];
      if (!plan) return response.notFound(res, 'Plan not found');
    }
    await subscriptionService.setAutoUpgradePreference(req.user.uid, planId || null);
    return response.success(res, planId ? `Auto-upgrade to this plan enabled.` : 'Auto-upgrade cancelled.', { planId: planId || null });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const getMySubscription = async (req, res) => {
  try {
    const sub = await subscriptionService.getUserSubscription(req.user.uid);
    const [overBalance, autoUpgradeSnap] = await Promise.all([
      walletService.getOverBalance(req.user.uid),
      ref(`${DB_PATHS.USERS}/${req.user.uid}/autoUpgradePlanId`).once('value'),
    ]);
    return response.success(res, 'Subscription fetched', { subscription: sub, overBalance, autoUpgradePlanId: autoUpgradeSnap.val() || null });
  } catch (err) {
    logger.error('Get subscription error:', err.message);
    // Return Blaze as fallback
    return response.success(res, 'Subscription fetched', {
      subscription: {
        planId: 'blaze', status: 'active', endDate: null,
        paymentLinksUsedThisMonth: 0,
        plan: DEFAULT_PLANS.blaze
      },
      overBalance: 0, autoUpgradePlanId: null,
    });
  }
};

/**
 * POST /api/subscription/purchase
 * Creates a payment order for plan upgrade (Zap UPI or Admin Cashier)
 */
const purchasePlan = async (req, res) => {
  try {
    const { planId, confirmDowngrade, durationMonths } = req.body;
    if (!planId) return response.error(res, 'planId required');

    const plan = await subscriptionService.getPlan(planId) || DEFAULT_PLANS[planId];
    if (!plan) return response.notFound(res, 'Plan not found');
    if (plan.price === 0) return response.error(res, 'Blaze plan is free — no payment needed');

    // Price is ALWAYS computed here from planId + durationMonths — never
    // trust a client-sent amount, or a tampered request could buy a
    // discount it was never actually offered. Defaults to 1 month (no
    // discount) if omitted, so older frontend builds keep working.
    const pricing = subscriptionService.calculateDurationPrice(plan.price, durationMonths || 1);

    // Weekly Airdrop coupon (optional): applied on top of the duration
    // price above. Validated but NOT marked used here — only once an
    // order/activation actually succeeds below, so a failed payment
    // doesn't burn the coupon.
    if (!pricing) return response.error(res, 'Invalid duration selected');
    let appliedCouponId = null;
    let appliedCouponPercent = null;
    if (req.body.couponId) {
      try {
        const airdropService = __load(79);
        const { finalAmount, coupon } = await airdropService.previewDiscount(req.user.uid, req.body.couponId, pricing.finalPrice);
        pricing.priceBeforeCoupon = pricing.finalPrice;
        pricing.couponDiscountPercent = coupon.discountPercent;
        pricing.finalPrice = finalAmount;
        appliedCouponId = coupon.id;
        appliedCouponPercent = coupon.discountPercent;
      } catch (couponErr) {
        // A bad/expired/used coupon is a client error, not a server fault.
        return response.error(res, couponErr.message || 'This coupon cannot be used.', 400, { couponInvalid: true });
      }
    }

    const userId = req.user.uid;

    // Guard against silently downgrading (e.g. Developer -> Bronze) without
    // the user explicitly acknowledging they'll lose the higher plan's
    // benefits. The dashboard shows a confirmation modal and resends with
    // confirmDowngrade:true; a direct API call without it gets a clear
    // 409 instead of quietly switching them down.
    const currentSub = await subscriptionService.getUserSubscription(userId);
    const isDowngrade = (plan.displayOrder || 0) < (currentSub?.plan?.displayOrder || 0);
    if (isDowngrade && !confirmDowngrade) {
      return response.error(res, `You're currently on ${currentSub.plan.name}. Switching to ${plan.name} will replace it and you'll lose its higher limits. Confirm to continue.`, 409, { requiresDowngradeConfirmation: true, currentPlan: currentSub.plan.name });
    }

    // Already paid for this plan before (e.g. bought Bronze earlier,
    // upgraded to Developer since, now switching back to Bronze) — skip
    // the UPI payment step entirely and just re-activate it for free.
    const alreadyPaid = await subscriptionService.hasUserPaidForPlan(userId, planId);
    if (alreadyPaid) {
      const sub = await subscriptionService.activateSubscription(userId, planId, 30);
      await walletService.enforceWalletCap(userId, plan.walletLimit);
      await subscriptionService.setAutoUpgradePreference(userId, null);
      await notificationService.createNotification(userId, {
        title: `🎉 ${plan.name} Plan Activated!`,
        message: `Switched back to ${plan.name} — no charge, you already own this plan.`,
        type: 'subscription',
      });
      await firebaseService.logActivity(userId, 'SUBSCRIPTION_REACTIVATED_FREE', { planId: plan.id, planName: plan.name });
      logger.info(`Subscription re-activated (already owned, no charge): ${userId} → ${planId}`);
      return response.success(res, `Switched to ${plan.name} — no charge since you already own this plan.`, { subscription: sub, plan, alreadyOwned: true });
    }

    const orderId = zapService.generateOrderId(userId);

    const settings = await firebaseService.getSettings();
    let isSystemCashier = false;
    let sysAdminUser = null;
    if (settings.systemRoutingMode === 'self' && settings.systemRoutingAdminUid) {
      sysAdminUser = await firebaseService.getUser(settings.systemRoutingAdminUid);
      if (sysAdminUser && sysAdminUser.fampay && sysAdminUser.fampay.isConnected) {
        isSystemCashier = true;
      }
    }

    // Save subscription order in payments with type='subscription'.
    // durationMonths/durationDays travel with the record so the webhook
    // (which only ever sees the orderId) knows how many days to activate
    // for once the payment confirms — see zapWebhook.js.
    await firebaseService.createPayment(orderId, {
      userId,
      amount: pricing.finalPrice,
      remark: `OrvixPay Subscription - ${plan.name} - ${pricing.months} mo`,
      type: 'subscription',
      planId: plan.id,
      durationMonths: pricing.months,
      durationDays: pricing.durationDays,
      routingEngine: isSystemCashier ? 'system_cashier' : 'wallet',
      couponId: appliedCouponId,
      couponDiscountPercent: appliedCouponPercent,
      paymentMethod: isSystemCashier ? 'fampay' : 'zapupi',
      cashierUpiId: isSystemCashier ? sysAdminUser.fampay.upiId : null,
      fampayVerifyUid: isSystemCashier ? sysAdminUser.uid : null
    });

    if (isSystemCashier) {
        // Same comma-separated FRONTEND_URL caveat as elsewhere — take only the first origin.
        const frontendUrl = (process.env.FRONTEND_URL || '').split(',')[0].trim().replace(/\/+$/, '');
        const dashboardRedir = `${frontendUrl}/index.html?payment=success&order=${orderId}`;
        // Checkout customization (theme, hideIntent, logo, display name) comes
        // from sysAdminUser — the account whose FamPay is actually
        // collecting this payment — not from the customer buying the
        // plan (who has no checkout-theme concept of their own). If the
        // admin has Zenith applied, plan-purchase checkout shows Zenith
        // too, same as any of their own merchant customers would see.
        const checkoutUrl = buildCheckoutUrl(sysAdminUser, { orderId, amount: pricing.finalPrice, upiId: sysAdminUser.fampay.upiId, redirectUrl: dashboardRedir, timeoutSec: settings.amountTimeVerificationMode ? 180 : 480 });

        logger.info(`Subscription order (System Cashier): ${orderId} user=${userId}`);

        return response.success(res, 'Payment order created', {
            orderId: orderId,
            paymentUrl: checkoutUrl,
            amount: pricing.finalPrice,
            planName: plan.name,
            pricing,
        });
    }

    // Create Zap UPI order
    const zapOrder = await zapService.createOrder({
      orderId,
      amount: String(pricing.finalPrice.toFixed(2)),
      remark: `OrvixPay ${plan.name} Plan - ${pricing.months} mo`,
    });

    logger.info(`Subscription order: ${orderId} user=${userId} plan=${planId} months=${pricing.months} amount=${pricing.finalPrice}`);
    return response.success(res, 'Payment order created', {
      orderId: zapOrder.orderId,
      paymentUrl: zapOrder.paymentUrl,
      amount: pricing.finalPrice,
      planName: plan.name,
      pricing,
    });
  } catch (err) {
    logger.error('Purchase plan error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/subscription/purchase-wallet
 * Pay for a plan upgrade directly from wallet balance — instant activation,
 * no UPI gateway involved.
 */
const purchasePlanWithWallet = async (req, res) => {
  try {
    const { planId, autoUpgrade, confirmDowngrade, durationMonths } = req.body;
    if (!planId) return response.error(res, 'planId required');

    const plan = await subscriptionService.getPlan(planId) || DEFAULT_PLANS[planId];
    if (!plan) return response.notFound(res, 'Plan not found');
    if (plan.price === 0) return response.error(res, 'Blaze plan is free — no payment needed');

    // Same rule as the UPI path: price is always computed here, never
    // trusted from the client.
    const pricing = subscriptionService.calculateDurationPrice(plan.price, durationMonths || 1);

    // Weekly Airdrop coupon (optional): applied on top of the duration
    // price above. Validated but NOT marked used here — only once an
    // order/activation actually succeeds below, so a failed payment
    // doesn't burn the coupon.
    if (!pricing) return response.error(res, 'Invalid duration selected');
    let appliedCouponId = null;
    let appliedCouponPercent = null;
    if (req.body.couponId) {
      try {
        const airdropService = __load(79);
        const { finalAmount, coupon } = await airdropService.previewDiscount(req.user.uid, req.body.couponId, pricing.finalPrice);
        pricing.priceBeforeCoupon = pricing.finalPrice;
        pricing.couponDiscountPercent = coupon.discountPercent;
        pricing.finalPrice = finalAmount;
        appliedCouponId = coupon.id;
        appliedCouponPercent = coupon.discountPercent;
      } catch (couponErr) {
        // A bad/expired/used coupon is a client error, not a server fault.
        return response.error(res, couponErr.message || 'This coupon cannot be used.', 400, { couponInvalid: true });
      }
    }

    const userId = req.user.uid;

    // Same downgrade guard as the UPI purchase path — see comment there.
    const currentSubForCheck = await subscriptionService.getUserSubscription(userId);
    const isDowngrade = (plan.displayOrder || 0) < (currentSubForCheck?.plan?.displayOrder || 0);
    if (isDowngrade && !confirmDowngrade) {
      return response.error(res, `You're currently on ${currentSubForCheck.plan.name}. Switching to ${plan.name} will replace it and you'll lose its higher limits. Confirm to continue.`, 409, { requiresDowngradeConfirmation: true, currentPlan: currentSubForCheck.plan.name });
    }

    // Already paid for this plan before (e.g. bought Bronze earlier,
    // upgraded to Developer since, now switching back to Bronze) — just
    // re-activate it for free instead of charging a second time. This
    // stays a flat 30-day freebie regardless of the duration picked above
    // — since nothing is actually being charged here, honoring a chosen
    // 24-month discount for free isn't something we want to hand out.
    const alreadyPaid = await subscriptionService.hasUserPaidForPlan(userId, planId);
    if (alreadyPaid) {
      const sub = await subscriptionService.activateSubscription(userId, planId, 30);
      await walletService.enforceWalletCap(userId, plan.walletLimit);
      await subscriptionService.setAutoUpgradePreference(userId, null);
      await notificationService.createNotification(userId, {
        title: `🎉 ${plan.name} Plan Activated!`,
        message: `Switched back to ${plan.name} — no charge, you already own this plan.`,
        type: 'subscription',
      });
      await firebaseService.logActivity(userId, 'SUBSCRIPTION_REACTIVATED_FREE', { planId: plan.id, planName: plan.name });
      logger.info(`Subscription re-activated (already owned, no charge): ${userId} → ${planId}`);
      return response.success(res, `Switched to ${plan.name} — no charge since you already own this plan.`, { subscription: sub, plan, alreadyOwned: true });
    }

    const balance = await walletService.getBalance(userId);

    if (balance < pricing.finalPrice) {
      if (autoUpgrade) {
        // Not enough right now — save this as a standing instruction and
        // silently complete the upgrade the moment enough Orvix Cash comes
        // in (see subscriptionService.maybeAutoUpgrade, checked after
        // every wallet credit). That path only ever knows planId (not a
        // duration), so it always auto-upgrades at the plain 1-month
        // price — the multi-month discount picked here doesn't carry
        // over to a deferred auto-upgrade.
        await subscriptionService.setAutoUpgradePreference(userId, planId);
        return response.success(res, `We'll upgrade you to ${plan.name} (1 month) automatically as soon as your Orvix Cash covers ₹${plan.price}.`, { autoUpgradeScheduled: true, planId });
      }
      return response.error(res, `Insufficient wallet balance. You need ₹${pricing.finalPrice}, available: ₹${balance.toFixed(2)}`);
    }

    // Debit wallet (transaction-safe, re-checks balance internally)
    try {
      await walletService.debitWallet(userId, pricing.finalPrice, `Subscription: ${plan.name} (${pricing.months} mo)`);
    } catch (debitErr) {
      if (debitErr.message === 'INSUFFICIENT_BALANCE') {
        return response.error(res, 'Insufficient wallet balance.');
      }
      throw debitErr;
    }

    // Activate immediately — no webhook needed for wallet payments
    const sub = await subscriptionService.activateSubscription(userId, planId, pricing.durationDays);
    // Pull back any Over Balance that now fits under the new plan's limit
    await walletService.enforceWalletCap(userId, plan.walletLimit);
    // This purchase supersedes any standing auto-upgrade instruction
    await subscriptionService.setAutoUpgradePreference(userId, null);

    const orderId = zapService.generateOrderId(userId);
    await firebaseService.createPayment(orderId, {
      userId,
      amount: pricing.finalPrice,
      remark: `OrvixPay Subscription - Wallet - ${plan.name} - ${pricing.months} mo`,
      type: 'subscription',
      planId: plan.id,
      durationMonths: pricing.months,
      durationDays: pricing.durationDays,
    });
    await firebaseService.updatePaymentStatus(orderId, { status: 'Success', txn_id: 'WALLET', utr: '', amount: pricing.finalPrice, pay_amount: pricing.finalPrice });

    const durationLabel = pricing.months === 1 ? '1 month' : `${pricing.months} months`;
    await notificationService.createNotification(userId, {
      title: `🎉 ${plan.name} Plan Activated!`,
      message: `₹${pricing.finalPrice} deducted from wallet. Your ${plan.name} subscription is now active for ${durationLabel}.`,
      type: 'subscription',
    });

    await firebaseService.logActivity(userId, 'SUBSCRIPTION_ACTIVATED_WALLET', {
      planId: plan.id, planName: plan.name, amount: pricing.finalPrice, durationMonths: pricing.months, orderId,
    });

    logger.info(`Subscription via wallet: ${userId} → ${planId} months=${pricing.months} amount=${pricing.finalPrice}`);
    if (appliedCouponId) await __load(79).markCouponUsed(userId, appliedCouponId, orderId);

    return response.success(res, `${plan.name} plan activated!`, {
      subscription: sub,
      plan,
      orderId,
      pricing,
    });
  } catch (err) {
    logger.error('Purchase plan with wallet error:', err.message);
    return response.serverError(res, err.message);
  }
};

// ─── Admin Plan Management ──────────────────────────────────

const adminGetPlans = async (req, res) => {
  try {
    let plans = await subscriptionService.getAllPlansAdmin();
    if (!plans || plans.length === 0) plans = Object.values(DEFAULT_PLANS);
    return response.success(res, 'Plans fetched', { plans });
  } catch (err) {
    return response.success(res, 'Plans fetched', { plans: Object.values(DEFAULT_PLANS) });
  }
};

const adminCreatePlan = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const { id, name, badge, price, walletLimit, paymentLinksPerMonth,
      linkExpiryDays, commissionPercent, withdrawalCount, withdrawalPeriod,
      features, isHighlighted, displayOrder, webhookLimit, staffLimit } = req.body;

    const existing = await ref(`${DB_PATHS.PLANS}/${id}`).once('value');
    if (existing.exists()) return response.error(res, `Plan ID "${id}" already exists.`);

    const plan = {
      id, name, badge: badge || '',
      price: parseFloat(price),
      walletLimit: parseFloat(walletLimit),
      paymentLinksPerMonth: parseInt(paymentLinksPerMonth),
      linkExpiryDays: parseInt(linkExpiryDays),
      commissionPercent: parseFloat(commissionPercent),
      withdrawalCount: parseInt(withdrawalCount),
      withdrawalPeriod: withdrawalPeriod || 'week',
      webhookLimit: webhookLimit === undefined || webhookLimit === '' ? 1 : parseInt(webhookLimit),
      staffLimit: staffLimit === undefined || staffLimit === '' ? 0 : parseInt(staffLimit),
      features: Array.isArray(features) ? features : [],
      isHighlighted: !!isHighlighted,
      isDefault: false, isActive: true,
      displayOrder: parseInt(displayOrder) || 99,
      createdAt: Date.now(),
    };

    await ref(`${DB_PATHS.PLANS}/${id}`).set(plan);
    return response.success(res, 'Plan created', { plan }, 201);
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const adminUpdatePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const snap = await ref(`${DB_PATHS.PLANS}/${id}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Plan not found');

    const allowed = ['name','badge','price','walletLimit','paymentLinksPerMonth',
      'linkExpiryDays','commissionPercent','withdrawalCount','withdrawalPeriod',
      'features','isHighlighted','isActive','displayOrder','webhookLimit','staffLimit'];

    const update = { updatedAt: Date.now() };
    allowed.forEach(k => { if (req.body[k] !== undefined) update[k] = req.body[k]; });

    // Limits are used in arithmetic elsewhere — never store garbage.
    if (update.webhookLimit !== undefined) {
      update.webhookLimit = parseInt(update.webhookLimit);
      if (!Number.isInteger(update.webhookLimit) || update.webhookLimit < -1) return response.error(res, 'Webhook limit must be -1 (unlimited) or a number from 0.');
    }
    if (update.staffLimit !== undefined) {
      update.staffLimit = parseInt(update.staffLimit);
      if (!Number.isInteger(update.staffLimit) || update.staffLimit < 0 || update.staffLimit > 1000) return response.error(res, 'Staff accounts must be a whole number from 0 to 1000.');
    }
    if (update.features !== undefined && !Array.isArray(update.features)) return response.error(res, 'Features must be a list.');

    await ref(`${DB_PATHS.PLANS}/${id}`).update(update);
    return response.success(res, 'Plan updated');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const adminDeletePlan = async (req, res) => {
  try {
    const { id } = req.params;
    const snap = await ref(`${DB_PATHS.PLANS}/${id}`).once('value');
    if (!snap.exists()) return response.notFound(res, 'Plan not found');
    if (snap.val().isDefault) return response.error(res, 'Cannot delete the default free plan.');
    await ref(`${DB_PATHS.PLANS}/${id}`).remove();
    return response.success(res, 'Plan deleted');
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const adminAssignPlan = async (req, res) => {
  try {
    const { uid } = req.params;
    const { planId, durationDays } = req.body;

    const user = await firebaseService.getUser(uid);
    if (!user) return response.notFound(res, 'User not found');

    const plan = await subscriptionService.getPlan(planId) || DEFAULT_PLANS[planId];
    if (!plan) return response.notFound(res, 'Plan not found');

    const sub = await subscriptionService.activateSubscription(uid, planId, durationDays || 30);

    await notificationService.createNotification(uid, {
      title: '🎉 Plan Activated!',
      message: `Your ${plan.name} plan has been activated! Enjoy your upgraded features.`,
      type: 'subscription',
    });

    return response.success(res, `${plan.name} plan assigned`, { subscription: sub });
  } catch (err) {
    return response.serverError(res, err.message);
  }
};

const adminGetPaymentLinks = async (req, res) => {
  try {
    const snap = await ref(DB_PATHS.PAYMENT_LINKS).orderByChild('createdAt').limitToLast(200).once('value');
    const links = [];
    if (snap.exists()) snap.forEach(c => links.push(c.val()));
    return response.success(res, 'Payment links fetched', { links: links.reverse(), total: links.length });
  } catch (err) {
    return response.success(res, 'Payment links fetched', { links: [], total: 0 });
  }
};

const adminGetCommissionLogs = async (req, res) => {
  try {
    // Commission is now earned at withdrawal time (not at payment-receipt
    // time), so withdrawals — not the old commissionLogs table — are the
    // source of truth for commission reporting.
    const withdrawals = await firebaseService.getAllWithdrawals();
    const logs = withdrawals
      .filter((w) => w.commission > 0)
      .map((w) => ({
        userId: w.userId,
        withdrawalId: w.id,
        commission: w.commission,
        netAmount: w.netAmount,
        grossAmount: w.amount,
        status: w.status, // commission is only realized once status === 'approved'
        createdAt: w.createdAt,
      }))
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    const totalCommission = logs
      .filter((l) => l.status === 'approved')
      .reduce((s, l) => s + (l.commission || 0), 0);

    return response.success(res, 'Commission logs fetched', { logs, totalCommission });
  } catch (err) {
    return response.success(res, 'Commission logs fetched', { logs: [], totalCommission: 0 });
  }
};

const planValidation = [
  body('id').notEmpty().matches(/^[a-z0-9_]+$/),
  body('name').notEmpty().isLength({ max: 50 }),
  body('price').isFloat({ min: 0 }),
  body('walletLimit').isFloat({ min: 0 }),
  body('paymentLinksPerMonth').isInt({ min: -1 }),
  body('linkExpiryDays').isInt({ min: -1 }),
  body('commissionPercent').isFloat({ min: 0, max: 100 }),
  body('withdrawalCount').isInt({ min: 1 }),
  body('webhookLimit').optional({ checkFalsy: false, nullable: true }).isInt({ min: -1 }),
  body('staffLimit').optional({ checkFalsy: false, nullable: true }).isInt({ min: 0, max: 1000 }),
];

module.exports = {
  getPlans, getMySubscription, purchasePlan, purchasePlanWithWallet, setAutoUpgrade,
  getDurationOptions,
  adminGetPlans, adminCreatePlan, adminUpdatePlan, adminDeletePlan,
  adminAssignPlan, adminGetPaymentLinks, adminGetCommissionLogs,
  planValidation,
};

};

// ---- controllers/supportController.js ----
__mods[29]=function(module,exports){
// controllers/supportController.js - User-facing Support Chat
const { body, validationResult } = require('express-validator');
const supportService = __load(98);
const firebaseService = __load(85);
const response = __load(34);
const logger = __load(105);

/**
 * GET /api/support/messages
 * Fetch the caller's own chat thread with support. Also clears the
 * "unread admin reply" flag, since fetching = the user is looking at it.
 */
const getMyMessages = async (req, res) => {
  try {
    const messages = await supportService.getMessages(req.user.uid);
    await supportService.markReadByUser(req.user.uid);
    return response.success(res, 'Messages fetched', { messages });
  } catch (err) {
    logger.error('Get support messages error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * POST /api/support/messages
 * Send a message to support. Works even for a banned/suspended account —
 * this is intentionally the one channel a suspended user keeps.
 */
const sendMessage = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const user = await firebaseService.getUser(req.user.uid);
    await supportService.sendUserMessage(
      req.user.uid,
      { displayName: user?.displayName, email: req.user.email },
      req.body.message
    );

    const messages = await supportService.getMessages(req.user.uid);
    return response.success(res, 'Message sent', { messages });
  } catch (err) {
    logger.error('Send support message error:', err.message);
    return response.serverError(res, err.message);
  }
};

const sendMessageValidation = [
  body('message').trim().notEmpty().withMessage('Message cannot be empty').isLength({ max: 1000 }).withMessage('Message too long'),
];

module.exports = { getMyMessages, sendMessage, sendMessageValidation };

};

// ---- controllers/upiAppsController.js ----
__mods[30]=function(module,exports){
// controllers/upiAppsController.js
// "UPI Apps" cashier: the merchant connects the UPI ID of ANY UPI app they receive money in
// (Navi, PhonePe, Google Pay, CRED, Slice, BHIM, Paytm, ...). Customers pay that UPI ID through the
// normal checkout (QR / UPI intent). These apps expose no mailbox or API we can read, so the money
// can't be matched automatically: the customer submits the UTR from their payment screen, and the
// merchant confirms it from their own app/bank statement with one tap (Approve / Reject).
//
// AUTOMATIC verification (optional): the money always lands in the merchant's BANK account, and the bank
// sends a credit SMS that contains the UTR and amount - whatever app the customer paid from. If the merchant
// forwards those SMS to their private webhook URL (an SMS-forwarder app on their phone), the customer's UTR
// is matched against the real bank credit and the order is verified with no approval needed.
const crypto = require('crypto');
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const response = __load(34);
const logger = __load(105);
const firebaseService = __load(85);
const walletService = __load(99);
const notificationService = __load(88);
const webhookService = __load(100);

const SUPPORTED_APPS = [
  { key: 'navi',       label: 'Navi UPI' },
  { key: 'phonepe',    label: 'PhonePe' },
  { key: 'gpay',       label: 'Google Pay' },
  { key: 'cred',       label: 'CRED UPI' },
  { key: 'slice',      label: 'Slice UPI' },
  { key: 'bhim',       label: 'BHIM' },
  { key: 'supermoney', label: 'super.money' },
  { key: 'other',      label: 'Other UPI app / bank' },
];
const APP_KEYS = SUPPORTED_APPS.map((a) => a.key);
const VPA_RE = /^[A-Za-z0-9][A-Za-z0-9._\-]{1,255}@[A-Za-z][A-Za-z0-9]{1,63}$/;
const UTR_RE = /^[0-9A-Za-z]{6,30}$/;
const MAX_APPS = 3;
const UPI_SMS_INBOX = 'upiSmsInbox';
const UPI_SMS_TOKENS = 'upiSmsTokens';

const newId = () => 'ua_' + crypto.randomBytes(5).toString('hex');
const toList = (items) => Object.values(items || {}).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

function activeApp(user) {
  // Direct-UPI (manual approve) mode is switched OFF: payments go through FamPay / Amazon
  // cashier so the UTR is verified automatically from the mailbox.
  return null;
  const u = user && user.upiApps;
  if (!u || !u.items || !u.activeId) return null;
  return u.items[u.activeId] || null;
}

const state = (user, req) => {
  const u = (user && user.upiApps) || {};
  return {
    supported: SUPPORTED_APPS,
    items: toList(u.items),
    activeId: u.activeId || null,
    maxApps: MAX_APPS,
    routingActive: user?.apiRoutingEngine === 'upi_manual' && !!activeApp(user),
    sms: req ? smsInfo(user, req) : undefined,
  };
};

const getApps = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);
    return response.success(res, 'UPI apps', state(user, req));
  } catch (e) { return response.serverError(res, e.message); }
};

const addApp = async (req, res) => {
  try {
    const uid = req.user.uid;
    const app = String(req.body.app || '').trim().toLowerCase();
    const upiId = String(req.body.upiId || '').trim();
    const label = String(req.body.label || '').trim().slice(0, 40);
    if (!APP_KEYS.includes(app)) return response.error(res, 'Choose a supported app.', 400);
    if (!VPA_RE.test(upiId)) return response.error(res, 'Enter a valid UPI ID, like name@bank.', 400);

    const user = await firebaseService.getUser(uid);
    const items = (user.upiApps && user.upiApps.items) || {};
    if (Object.keys(items).length >= MAX_APPS) return response.error(res, `You can connect up to ${MAX_APPS} UPI IDs. Remove one first.`, 400);
    if (Object.values(items).some((x) => x.upiId.toLowerCase() === upiId.toLowerCase())) {
      return response.error(res, 'This UPI ID is already connected.', 400);
    }
    const id = newId();
    const item = { id, app, upiId, label: label || (SUPPORTED_APPS.find((a) => a.key === app) || {}).label, createdAt: Date.now() };
    const updates = { [`upiApps/items/${id}`]: item };
    if (!user.upiApps || !user.upiApps.activeId) updates['upiApps/activeId'] = id;
    await ref(`${DB_PATHS.USERS}/${uid}`).update(updates);
    const fresh = await firebaseService.getUser(uid);
    return response.success(res, 'UPI ID connected', state(fresh, req));
  } catch (e) { return response.serverError(res, e.message); }
};

const activateApp = async (req, res) => {
  try {
    const uid = req.user.uid;
    const user = await firebaseService.getUser(uid);
    const item = user.upiApps && user.upiApps.items && user.upiApps.items[req.params.id];
    if (!item) return response.error(res, 'UPI ID not found.', 404);
    await ref(`${DB_PATHS.USERS}/${uid}`).update({ 'upiApps/activeId': item.id, apiRoutingEngine: 'upi_manual' });
    const fresh = await firebaseService.getUser(uid);
    return response.success(res, `Payments now go to ${item.upiId}`, state(fresh, req));
  } catch (e) { return response.serverError(res, e.message); }
};

const removeApp = async (req, res) => {
  try {
    const uid = req.user.uid;
    const user = await firebaseService.getUser(uid);
    const items = (user.upiApps && user.upiApps.items) || {};
    if (!items[req.params.id]) return response.error(res, 'UPI ID not found.', 404);
    const updates = { [`upiApps/items/${req.params.id}`]: null };
    const remaining = Object.values(items).filter((x) => x.id !== req.params.id);
    if (user.upiApps.activeId === req.params.id) {
      updates['upiApps/activeId'] = remaining.length ? remaining[0].id : null;
      if (!remaining.length && user.apiRoutingEngine === 'upi_manual') updates.apiRoutingEngine = 'wallet';
    }
    await ref(`${DB_PATHS.USERS}/${uid}`).update(updates);
    const fresh = await firebaseService.getUser(uid);
    return response.success(res, 'UPI ID removed', state(fresh, req));
  } catch (e) { return response.serverError(res, e.message); }
};

// ── customer side: the customer reports the UTR of the payment they made ──────────────────────
async function recordCustomerUtr(orderId, order, utr) {
  if (!UTR_RE.test(utr)) return { ok: false, status: 400, message: 'Enter a valid UTR / transaction ID.' };
  if (order.status !== 'pending') return { ok: false, status: 400, message: 'This order is no longer waiting for payment.' };

  // the same UTR can never be used for two orders
  const dup = await ref(DB_PATHS.PAYMENTS).orderByChild('utr').equalTo(utr).once('value');
  let used = false;
  dup.forEach((c) => { const p = c.val(); if (p.status === 'success' && p.utr === utr) used = true; });
  if (used) return { ok: false, status: 400, message: 'This UTR has already been used for another order.' };

  // Automatic path: has the bank SMS for this exact UTR already arrived?
  const inbox = await ref(`${UPI_SMS_INBOX}/${order.userId}/${utr}`).once('value');
  if (inbox.exists()) {
    const hit = inbox.val();
    if (hit.usedByOrder && hit.usedByOrder !== orderId) return { ok: false, status: 400, message: 'This UTR has already been used for another order.' };
    if (Number(hit.amount) + 0.001 >= Number(order.amount)) {
      const out = await finalizeApproved(orderId, order, utr, 'sms_auto');
      await ref(`${UPI_SMS_INBOX}/${order.userId}/${utr}`).update({ usedByOrder: orderId });
      return { ok: true, status: 200, message: out.already ? 'Already verified' : 'Payment verified' };
    }
    return { ok: false, status: 400, message: 'A payment with this UTR was found, but the amount is less than this order. Please pay the full amount.' };
  }

  await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ pendingUtr: utr, reviewStatus: 'pending_review', reviewSubmittedAt: Date.now() });
  try {
    await notificationService.createNotification(order.userId, {
      title: '🧾 Payment waiting for your approval',
      message: `A customer reports paying ₹${order.amount} (UTR ${utr}). Check your UPI app, then Approve it in Cashier Connect → UPI Apps. Order: ${orderId}`,
      type: 'payment',
    });
  } catch (e) { logger.warn('upi_manual notify failed: ' + e.message); }
  return { ok: false, pending: true, status: 202, message: 'Thanks! Your UTR was sent to the merchant. This page updates automatically as soon as they confirm the payment.' };
}

// ── shared: mark an order paid exactly once ───────────────────────────────────────────────────
async function finalizeApproved(orderId, order, utr, environment) {
  // atomic claim so a simultaneous SMS + customer submit + manual approve can never pay twice
  const claim = await ref(`${DB_PATHS.PROCESSED_ORDERS}/${orderId}`).transaction((cur) => (cur ? undefined : { status: 'Success', processedAt: Date.now() }));
  if (!claim.committed) return { already: true };
  try {
    await firebaseService.updatePaymentStatus(orderId, { status: 'Success', txn_id: utr, utr, environment });
    await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ reviewStatus: 'approved', approvedAt: Date.now(), pendingUtr: null });
  } catch (e) {
    await ref(`${DB_PATHS.PROCESSED_ORDERS}/${orderId}`).remove(); // release so it can be retried
    throw e;
  }
  // Money went straight to the merchant's own UPI ID, so nothing is credited to Orvix Cash.
  // Only the Orvix Credit commission applies (same rule as the FamPay/Paytm cashiers).
  const sub = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${order.userId}`).once('value');
  const plan = (sub.val() || {}).plan || {};
  const pct = order.commissionPercent ?? plan.commissionPercent ?? 5;
  const cost = Math.round((order.amount * pct) / 100 * 100) / 100;
  if (cost > 0) {
    try { await walletService.debitZapCredit(order.userId, cost, `Commission for Order ${orderId}`); }
    catch (e) { logger.error(`Orvix Credit debit failed for order ${orderId}: ${e.message}`); }
  }
  webhookService.notifyUserWebhooks(order.userId, 'order.success', { order_id: orderId, status: 'success', amount: order.amount, utr, payer_name: '' }).catch(() => {});
  if (order.linkId) { try { await firebaseService.incrementPaymentLinkStats(order.linkId, order.amount); } catch (e) { /* stats only */ } }
  try {
    await notificationService.createNotification(order.userId, {
      title: '💰 Payment received',
      message: `₹${order.amount} ${environment === 'sms_auto' ? 'verified automatically from your bank SMS' : 'approved'}. Order: ${orderId}`,
      type: 'payment',
    });
  } catch (e) { /* non-fatal */ }
  return { already: false };
}

// ── bank credit SMS parsing ───────────────────────────────────────────────────────────────────
/** Returns { amount, utr } for a bank "credited" SMS, or null for anything else (debits, OTPs, promos). */
function parseBankSms(raw) {
  const t = String(raw || '').replace(/\s+/g, ' ').trim().slice(0, 1000);
  if (!t) return null;
  const credited = /\b(credited|received|deposited|credit alert)\b|\bcr\b/i.test(t);
  if (!credited) return null;
  if (/\b(debited|withdrawn|sent to|paid to|spent)\b/i.test(t) && !/\bcredited\b/i.test(t)) return null;
  if (/\botp\b|one[- ]time password/i.test(t)) return null;

  const am = t.match(/(?:Rs\.?|INR|₹)\s*([0-9][0-9,]*(?:\.[0-9]{1,2})?)/i);
  const amount = am ? parseFloat(am[1].replace(/,/g, '')) : NaN;
  if (!(amount > 0)) return null;

  let utr = null;
  let m = t.match(/(?:UPI\s*(?:Ref(?:erence)?(?:\s*(?:No|Number|ID))?\.?|Txn(?:\s*ID)?)|Ref(?:erence)?\s*(?:No|Number|ID)?\.?|RRN|UTR|Txn\s*(?:ID|No)?)\s*[:\-#.]*\s*(\d{12})\b/i);
  if (m) utr = m[1];
  if (!utr) { m = t.match(/UPI\/(?:CR|P2A|P2M|P2P)?\/?(\d{12})\b/i); if (m) utr = m[1]; }
  if (!utr) { const all = t.match(/\b\d{12}\b/g); if (all && new Set(all).size === 1) utr = all[0]; }
  if (!utr) return null;
  return { amount, utr };
}

const publicBase = (req) => (process.env.API_PUBLIC_URL || ((req.headers['x-forwarded-proto'] || req.protocol) + '://' + req.get('host'))).replace(/\/+$/, '');
const smsInfo = (user, req) => {
  const u = (user && user.upiSms) || {};
  return u.token
    ? { enabled: true, url: publicBase(req) + '/api/upi-apps/sms/' + u.token, lastReceivedAt: u.lastReceivedAt || null, count: u.count || 0 }
    : { enabled: false, url: '', lastReceivedAt: null, count: 0 };
};

// ── merchant side ─────────────────────────────────────────────────────────────────────────────
const listPending = async (req, res) => {
  try {
    const snap = await ref(DB_PATHS.PAYMENTS).orderByChild('userId').equalTo(req.user.uid).limitToLast(200).once('value');
    const out = [];
    snap.forEach((c) => {
      const p = c.val();
      if (p.routingEngine === 'upi_manual' && p.status === 'pending' && p.reviewStatus === 'pending_review') {
        out.push({ orderId: c.key, amount: p.amount, utr: p.pendingUtr, submittedAt: p.reviewSubmittedAt || null, remark: p.remark || '', upiId: p.cashierUpiId || '' });
      }
    });
    out.sort((a, b) => (b.submittedAt || 0) - (a.submittedAt || 0));
    return response.success(res, 'Pending approvals', { orders: out });
  } catch (e) { return response.serverError(res, e.message); }
};

async function loadOwnedOrder(req, res) {
  const snap = await ref(`${DB_PATHS.PAYMENTS}/${req.params.orderId}`).once('value');
  if (!snap.exists()) { response.error(res, 'Order not found.', 404); return null; }
  const order = snap.val();
  if (order.userId !== req.user.uid || order.routingEngine !== 'upi_manual') { response.error(res, 'Order not found.', 404); return null; }
  return order;
}

const approveOrder = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await loadOwnedOrder(req, res); if (!order) return;
    if (order.status === 'success') return response.success(res, 'Already approved');
    if (order.status !== 'pending') return response.error(res, 'This order is no longer pending.', 400);
    const out = await finalizeApproved(orderId, order, order.pendingUtr || 'MANUAL_APPROVED', 'merchant_approved');
    return response.success(res, out.already ? 'Already approved' : 'Payment approved');
  } catch (e) { return response.serverError(res, e.message); }
};

const rejectOrder = async (req, res) => {
  try {
    const orderId = req.params.orderId;
    const order = await loadOwnedOrder(req, res); if (!order) return;
    if (order.status !== 'pending') return response.error(res, 'This order is no longer pending.', 400);
    await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ pendingUtr: null, reviewStatus: 'rejected', rejectedUtr: order.pendingUtr || null, rejectedAt: Date.now() });
    return response.success(res, 'Rejected. The customer can submit a correct UTR.');
  } catch (e) { return response.serverError(res, e.message); }
};

const newSmsToken = () => crypto.randomBytes(24).toString('hex');

/** POST /api/upi-apps/sms-token : create (or rotate) this merchant's private SMS webhook link */
const createSmsToken = async (req, res) => {
  try {
    const uid = req.user.uid;
    const user = await firebaseService.getUser(uid);
    if (user.upiSms && user.upiSms.token) await ref(`${UPI_SMS_TOKENS}/${user.upiSms.token}`).remove();
    const token = newSmsToken();
    await ref(`${UPI_SMS_TOKENS}/${token}`).set({ uid, createdAt: Date.now() });
    await ref(`${DB_PATHS.USERS}/${uid}`).update({ upiSms: { token, createdAt: Date.now(), lastReceivedAt: null, count: 0 } });
    const fresh = await firebaseService.getUser(uid);
    return response.success(res, 'Automatic verification link created', state(fresh, req));
  } catch (e) { return response.serverError(res, e.message); }
};

const disableSms = async (req, res) => {
  try {
    const uid = req.user.uid;
    const user = await firebaseService.getUser(uid);
    if (user.upiSms && user.upiSms.token) await ref(`${UPI_SMS_TOKENS}/${user.upiSms.token}`).remove();
    await ref(`${DB_PATHS.USERS}/${uid}`).update({ upiSms: null });
    const fresh = await firebaseService.getUser(uid);
    return response.success(res, 'Automatic verification turned off', state(fresh, req));
  } catch (e) { return response.serverError(res, e.message); }
};

/**
 * POST /api/upi-apps/sms/:token   (public - the token in the URL is the secret)
 * Called by an SMS-forwarder app on the merchant's phone with the text of each bank SMS.
 * Accepts JSON / form / plain text; the SMS text may be in message | body | text | sms | content | msg.
 */
const ingestSms = async (req, res) => {
  try {
    const token = String(req.params.token || '');
    if (!/^[a-f0-9]{48}$/.test(token)) return res.status(404).json({ success: false, message: 'Not found' });
    const tk = await ref(`${UPI_SMS_TOKENS}/${token}`).once('value');
    if (!tk.exists()) return res.status(404).json({ success: false, message: 'Not found' });
    const uid = tk.val().uid;

    const b = req.body;
    let text = '';
    if (typeof b === 'string') text = b;
    else if (b && typeof b === 'object') text = b.message || b.body || b.text || b.sms || b.content || b.msg || '';
    const parsed = parseBankSms(text);
    if (!parsed) return res.status(200).json({ success: true, ignored: true }); // not a bank credit SMS - nothing to do

    const key = `${UPI_SMS_INBOX}/${uid}/${parsed.utr}`;
    const existing = await ref(key).once('value');
    if (!existing.exists()) await ref(key).set({ amount: parsed.amount, receivedAt: Date.now() });
    try { // keep the inbox small: drop SMS records older than 7 days
      const old = await ref(`${UPI_SMS_INBOX}/${uid}`).orderByChild('receivedAt').endAt(Date.now() - 7 * 86400000).limitToFirst(25).once('value');
      const drop = {}; old.forEach((c) => { drop[c.key] = null; });
      if (Object.keys(drop).length) await ref(`${UPI_SMS_INBOX}/${uid}`).update(drop);
    } catch (e) { /* housekeeping only */ }
    const uSnap = await ref(`${DB_PATHS.USERS}/${uid}/upiSms`).once('value');
    const cur = uSnap.val() || {};
    await ref(`${DB_PATHS.USERS}/${uid}/upiSms`).update({ lastReceivedAt: Date.now(), count: (cur.count || 0) + 1 });

    // Did a customer already submit this UTR for a waiting order? Then verify it right now.
    let matched = null;
    const pend = await ref(DB_PATHS.PAYMENTS).orderByChild('userId').equalTo(uid).limitToLast(200).once('value');
    const candidates = [];
    pend.forEach((c) => { const p = c.val(); if (p.routingEngine === 'upi_manual' && p.status === 'pending' && p.pendingUtr === parsed.utr) candidates.push([c.key, p]); });
    for (const [orderId, order] of candidates) {
      if (parsed.amount + 0.001 >= Number(order.amount)) {
        const out = await finalizeApproved(orderId, order, parsed.utr, 'sms_auto');
        await ref(key).update({ usedByOrder: orderId });
        matched = out.already ? null : orderId;
        break;
      }
    }
    return res.status(200).json({ success: true, matched: !!matched });
  } catch (e) {
    logger.error('upi sms ingest error: ' + e.message);
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

module.exports = { parseBankSms, createSmsToken, disableSms, ingestSms, SUPPORTED_APPS, activeApp, getApps, addApp, activateApp, removeApp, listPending, approveOrder, rejectOrder, recordCustomerUtr };

};

// ---- controllers/webhookController.js ----
__mods[31]=function(module,exports){
// controllers/webhookController.js
// Dashboard-authenticated (JWT) endpoints for a merchant to manage their
// own outgoing webhook URLs — see services/webhookService.js for what
// these are actually used for (order.pending / order.success / order.failed
// notifications sent to the merchant's own server).
const { body, validationResult } = require('express-validator');
const webhookService = __load(100);
const subscriptionService = __load(97);
const firebaseService = __load(85);
const response = __load(34);
const logger = __load(105);

/**
 * GET /api/developer/webhooks
 * Returns the merchant's registered webhook URLs plus their plan's limit,
 * so the Developer Portal can show "3 / 5 used" and disable the add button
 * at the cap.
 */
const listWebhooks = async (req, res) => {
  try {
    const [webhooks, sub] = await Promise.all([
      webhookService.listWebhooks(req.user.uid),
      subscriptionService.getUserSubscription(req.user.uid),
    ]);
    const limit = webhookService.getLimitForPlan(sub.plan);
    return response.success(res, 'Webhooks fetched', {
      webhooks,
      limit, // -1 means unlimited
      planName: sub.plan.name,
    });
  } catch (err) {
    logger.error('listWebhooks error: ' + err.message);
    return response.serverError(res, err.message);
  }
};

const addWebhookValidation = [
  body('url').notEmpty().withMessage('Webhook URL is required').trim(),
];

/**
 * POST /api/developer/webhooks
 * Body: { url }
 */
const addWebhook = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return response.error(res, 'Validation failed', 400, errors.array());

    const webhook = await webhookService.addWebhook(req.user.uid, req.body.url);
    await firebaseService.logActivity(req.user.uid, 'WEBHOOK_ADDED', { url: webhook.url });
    return response.success(res, 'Webhook added', { webhook });
  } catch (err) {
    // addWebhook throws plain, user-facing Error messages (limit reached,
    // invalid URL, duplicate) — surface those directly rather than a
    // generic 500, same pattern the rest of this codebase uses.
    return response.error(res, err.message || 'Failed to add webhook');
  }
};

/**
 * DELETE /api/developer/webhooks/:webhookId
 */
const deleteWebhook = async (req, res) => {
  try {
    await webhookService.deleteWebhook(req.user.uid, req.params.webhookId);
    await firebaseService.logActivity(req.user.uid, 'WEBHOOK_DELETED', { webhookId: req.params.webhookId });
    return response.success(res, 'Webhook removed');
  } catch (err) {
    return response.error(res, err.message || 'Failed to remove webhook');
  }
};

/**
 * PUT /api/developer/webhooks/:webhookId/toggle
 * Body: { isActive }
 */
const toggleWebhook = async (req, res) => {
  try {
    const isActive = !!req.body.isActive;
    await webhookService.toggleWebhook(req.user.uid, req.params.webhookId, isActive);
    return response.success(res, isActive ? 'Webhook enabled' : 'Webhook disabled');
  } catch (err) {
    return response.error(res, err.message || 'Failed to update webhook');
  }
};

module.exports = {
  listWebhooks,
  addWebhookValidation,
  addWebhook,
  deleteWebhook,
  toggleWebhook,
};

};

// ---- controllers/withdrawalController.js ----
__mods[32]=function(module,exports){
// controllers/withdrawalController.js - Withdrawal Controller
const { body, validationResult } = require('express-validator');
const firebaseService = __load(85);
const walletService = __load(99);
const notificationService = __load(88);
const response = __load(34);
const logger = __load(105);
const subscriptionService = __load(97);

const UPI_RE  = /^[\w.-]+@[\w.-]+$/;
const IFSC_RE = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const ACC_RE  = /^\d{9,18}$/;

/**
 * POST /api/withdrawal/request
 * Submit a withdrawal request. Supports two methods:
 *   method = 'upi'  -> requires upiId, upiHolderName
 *   method = 'bank' -> requires accountNumber, ifscCode, accountHolderName
 * (defaults to 'upi' if not provided, for backward compatibility)
 */
const requestWithdrawal = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return response.error(res, 'Validation failed', 400, errors.array());
    }

    const userId = req.user.uid;
    const method = req.body.method === 'bank' ? 'bank' : 'upi';
    // 'amount' is the NET amount the user wants to actually receive in hand.
    const netAmount = parseFloat(req.body.amount);

    // Per-method field validation. Kept here (rather than as a rigid
    // declarative express-validator chain) since which fields are required
    // depends on the chosen method.
    let upiId = '', upiHolderName = '', accountNumber = '', ifscCode = '', accountHolderName = '';
    if (method === 'upi') {
      upiId = (req.body.upiId || '').trim();
      upiHolderName = (req.body.upiHolderName || '').trim();
      if (!upiId || !UPI_RE.test(upiId)) {
        return response.error(res, 'Please enter a valid UPI ID (e.g. name@bank)');
      }
      if (!upiHolderName) {
        return response.error(res, 'Please enter the UPI holder name');
      }
    } else {
      accountNumber = (req.body.accountNumber || '').replace(/\s+/g, '');
      ifscCode = (req.body.ifscCode || '').trim().toUpperCase();
      accountHolderName = (req.body.accountHolderName || '').trim();
      if (!ACC_RE.test(accountNumber)) {
        return response.error(res, 'Please enter a valid account number (9-18 digits)');
      }
      if (!IFSC_RE.test(ifscCode)) {
        return response.error(res, 'Please enter a valid IFSC code (e.g. HDFC0001234)');
      }
      if (!accountHolderName) {
        return response.error(res, 'Please enter the account holder name');
      }
    }

    // Get platform settings
    const settings = await firebaseService.getSettings();
    const sub = await subscriptionService.getUserSubscription(userId);
    const plan = sub.plan;
    const minWithdrawal = settings.minWithdrawal || 100;
    const commissionPercent = plan.commissionPercent ?? settings.commissionPercent ?? 5;

    if (settings.maintenanceMode) {
      return response.error(res, 'Withdrawal system under maintenance.', 503);
    }

    // Check minimum withdrawal (this is the NET amount the user receives)
    if (netAmount < minWithdrawal) {
      return response.error(res, `Minimum withdrawal amount is ₹${minWithdrawal}`);
    }

    // Commission is added ON TOP of what the user wants — e.g. ₹100 net at
    // 5% commission requires ₹105 held from the wallet (100 + 5).
    const commission     = Math.round((netAmount * commissionPercent) / 100 * 100) / 100;
    const requiredAmount = Math.round((netAmount + commission) * 100) / 100;

    // Check wallet balance against the REQUIRED (gross) amount, not net
    const balance = await walletService.getBalance(userId);
    if (balance < requiredAmount) {
      return response.error(
        res,
        `Insufficient balance. To withdraw ₹${netAmount}, you need ₹${requiredAmount} in your wallet (₹${netAmount} + ${commissionPercent}% commission = ₹${commission}). Available: ₹${balance.toFixed(2)}`
      );
    }

    // Check for pending withdrawal (1 pending at a time)
    const existingWithdrawals = await firebaseService.getUserWithdrawals(userId);
    const hasPending = existingWithdrawals.some((w) => w.status === 'pending');
    if (hasPending) {
      return response.error(res, 'You already have a pending withdrawal request. Please wait for it to be processed.');
    }

    // Hold the REQUIRED (gross) amount from the wallet
    try {
      await walletService.debitWallet(userId, requiredAmount, `Withdrawal request`);
    } catch (debitErr) {
      if (debitErr.message === 'INSUFFICIENT_BALANCE') {
        return response.error(res, 'Insufficient balance');
      }
      throw debitErr;
    }

    // Create withdrawal record — 'amount' = held/gross, 'netAmount' = what user receives
    const withdrawalId = await firebaseService.createWithdrawal(userId, {
      amount: requiredAmount,
      commission,
      netAmount,
      method,
      upiId,
      upiHolderName,
      accountNumber,
      ifscCode,
      accountHolderName,
    });

    const methodLabel = method === 'bank' ? 'Bank Transfer' : 'UPI';
    await notificationService.createNotification(userId, {
      title: '📤 Withdrawal Request Submitted',
      message: `Your ${methodLabel} withdrawal request for ₹${netAmount} (₹${requiredAmount} held incl. ${commissionPercent}% commission) has been submitted and is under review.`,
      type: 'withdrawal',
    });

    await firebaseService.logActivity(userId, 'WITHDRAWAL_REQUEST', {
      withdrawalId,
      amount: requiredAmount,
      netAmount,
      method,
    });

    logger.info(`Withdrawal requested: ${withdrawalId} by ${userId} for ₹${netAmount} via ${method} (held ₹${requiredAmount})`);

    return response.success(res, 'Withdrawal request submitted successfully', {
      withdrawalId,
      amount: requiredAmount,
      commission,
      netAmount,
      method,
      status: 'pending',
    });

  } catch (err) {
    logger.error('Withdrawal request error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * GET /api/withdrawal/history
 * Get withdrawal history for current user
 */
const getWithdrawalHistory = async (req, res) => {
  try {
    const withdrawals = await firebaseService.getUserWithdrawals(req.user.uid);
    return response.success(res, 'Withdrawal history fetched', { withdrawals });
  } catch (err) {
    logger.error('Get withdrawal history error:', err.message);
    return response.serverError(res, err.message);
  }
};

const requestWithdrawalValidation = [
  body('amount')
    .notEmpty().withMessage('Amount is required')
    .isFloat({ min: 1 }).withMessage('Invalid amount'),
  body('method')
    .optional()
    .isIn(['upi', 'bank']).withMessage('Invalid withdrawal method'),
];

module.exports = {
  requestWithdrawal,
  getWithdrawalHistory,
  requestWithdrawalValidation,
};

};

// ---- firebase/admin.js ----
__mods[33]=function(module,exports){
// firebase/admin.js
const admin = require('firebase-admin');
const logger = __load(105);

let db;
let initialized = false;

function initializeFirebase() {
  try {
    if (admin.apps.length > 0) {
      db = admin.apps[0].database();
      initialized = true;
      return;
    }

    // ── Private key fix for Vercel ──
    // Vercel sometimes stores \n as literal \\n — both cases handled
    let privateKey = process.env.FIREBASE_PRIVATE_KEY || '';
    if (privateKey.includes('\\n')) {
      privateKey = privateKey.replace(/\\n/g, '\n');
    }
    // Remove surrounding quotes if present
    privateKey = privateKey.trim().replace(/,$/, '').replace(/^["']|["']$/g, ''); // tolerate quotes/comma copied from the JSON

    // Rebuild a clean PEM even if the pasted value has quotes, the field name, spaces or lost newlines
    const pem = privateKey.match(/-----BEGIN PRIVATE KEY-----([\s\S]*?)-----END PRIVATE KEY-----/);
    if (pem) {
      const body = pem[1].replace(/\\+[nr]/g, '').replace(/[^A-Za-z0-9+/=]/g, '');
      privateKey = `-----BEGIN PRIVATE KEY-----\n${body.match(/.{1,64}/g)?.join('\n') || ''}\n-----END PRIVATE KEY-----\n`;
    }
    // Shape only — the key itself is never logged
    console.log(`Firebase key check: length=${privateKey.length} BEGIN=${privateKey.includes('BEGIN PRIVATE KEY')} END=${privateKey.includes('END PRIVATE KEY')}`);

    if (!privateKey || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PROJECT_ID) {
      throw new Error(
        'Missing Firebase env vars. Check: FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY'
      );
    }

    admin.initializeApp({
      credential: admin.credential.cert({
        type: 'service_account',
        project_id: process.env.FIREBASE_PROJECT_ID,
        client_email: process.env.FIREBASE_CLIENT_EMAIL,
        private_key: privateKey,
      }),
      databaseURL: process.env.FIREBASE_DATABASE_URL,
    });

    db = admin.database();
    initialized = true;
    logger.info('✅ Firebase Admin SDK initialized');

  } catch (error) {
    // ⚠️ Do NOT call process.exit() — it crashes Vercel serverless functions
    logger.error('❌ Firebase initialization failed: ' + error.message);
    logger.error('Fix: Check your Firebase environment variables in Vercel Dashboard');
    // Let the app start but DB calls will fail gracefully
  }
}

function getAuth() {
  return admin.auth();
}

function getDatabase() {
  if (!db) {
    throw new Error('Firebase not initialized. Check environment variables in Vercel Dashboard.');
  }
  return db;
}

function ref(path) {
  return getDatabase().ref(path);
}

function serverTimestamp() {
  return admin.database.ServerValue.TIMESTAMP;
}

module.exports = {
  initializeFirebase,
  getAuth,
  getDatabase,
  ref,
  serverTimestamp,
  admin,
};

};

// ---- helpers/response.js ----
__mods[34]=function(module,exports){
// helpers/response.js - Standard API Response Helper

/**
 * Send success response
 */
const success = (res, message, data = null, statusCode = 200) => {
  const response = { success: true, message };
  if (data !== null) response.data = data;
  return res.status(statusCode).json(response);
};

/**
 * Send error response
 */
const error = (res, message, statusCode = 400, errors = null) => {
  const response = { success: false, message };
  if (errors) response.errors = errors;
  return res.status(statusCode).json(response);
};

/**
 * Send unauthorized response
 */
const unauthorized = (res, message = 'Unauthorized access') => {
  return res.status(401).json({ success: false, message });
};

/**
 * Send forbidden response
 */
const forbidden = (res, message = 'Access forbidden') => {
  return res.status(403).json({ success: false, message });
};

/**
 * Send not found response
 */
const notFound = (res, message = 'Resource not found') => {
  return res.status(404).json({ success: false, message });
};

/**
 * Send server error response
 */
const serverError = (res, message = 'Internal server error') => {
  return res.status(500).json({ success: false, message });
};

module.exports = { success, error, unauthorized, forbidden, notFound, serverError };


};

// ---- middleware/adminAuth.js ----
__mods[35]=function(module,exports){
// middleware/adminAuth.js - Admin Role Check Middleware
const { ref } = __load(33);
const response = __load(34);
const logger = __load(105);

/**
 * Check if authenticated user has admin role
 * Must be used AFTER authenticate middleware
 */
const requireAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return response.unauthorized(res);
    }

    // Fetch fresh role from DB to prevent stale JWT role
    const userSnap = await ref(`users/${req.user.uid}`).once('value');
    if (!userSnap.exists()) {
      return response.unauthorized(res, 'User not found');
    }

    const user = userSnap.val();

    if (user.role !== 'admin') {
      return response.forbidden(res, 'Admin access required');
    }

    // Update req.user with fresh data
    req.user.role = 'admin';
    req.adminUser = user;

    next();
  } catch (err) {
    logger.error('Admin auth middleware error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = { requireAdmin };

};

// ---- middleware/apiKeyAuth.js ----
__mods[36]=function(module,exports){
// middleware/apiKeyAuth.js - OrvixAPI Key Authentication Middleware
//
// Authenticates requests made by a MERCHANT'S OWN site/app/server using
// their OrvixPay-issued "OrvixAPI" key (see services/apiTokenService.js).
// Accepts the key either in the request body (`zap_api`) or in the
// `X-ZapAPI-Key` header — matching the same lookup order `apiKeyLimiter`
// uses in middleware/rateLimiter.js, so the rate-limit bucket and the
// auth check always agree on which key made the call.
//
// NOTE: this file was missing from the deployed code entirely. Since
// routes/developer.js requires it at the top of the file (not lazily,
// inside a route handler), Node threw "Cannot find module
// '../middleware/apiKeyAuth'" while loading server.js itself — which
// crashes EVERY request through the app (server.js is the single
// serverless function all routes are routed to), not just /api/developer
// calls. That's why /api/config, /api/auth, etc. were all returning 500.
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const apiTokenService = __load(81);
const response = __load(34);
const logger = __load(105);

const authenticateApiKey = async (req, res, next) => {
  try {
    const apiKey = (req.body && (req.body.orvix_api || req.body.zap_api)) || req.headers['x-orvixapi-key'] || req.headers['x-zapapi-key'];

    if (!apiKey) {
      return response.unauthorized(
        res,
        'Missing OrvixAPI key. Pass it as "orvix_api" in the request body or an "X-OrvixAPI-Key" header.'
      );
    }

    const userId = await apiTokenService.resolveToken(apiKey);
    if (!userId) {
      return response.unauthorized(res, 'Invalid OrvixAPI key');
    }

    // Same "still exists / not banned" check `authenticate` does for
    // JWT-based dashboard sessions — a banned merchant shouldn't be able
    // to keep creating orders through their own site just because they
    // never rotated their OrvixAPI key.
    const userSnap = await ref(`${DB_PATHS.USERS}/${userId}`).once('value');
    if (!userSnap.exists()) {
      return response.unauthorized(res, 'User not found');
    }

    const user = userSnap.val();
    if (user.isBanned) {
      return res.status(403).json({
        success: false,
        message: 'This account has been suspended.',
        banned: true,
      });
    }

    req.user = { uid: userId };
    next();
  } catch (err) {
    logger.error('OrvixAPI key auth error:', err.message);
    return response.serverError(res, err.message);
  }
};

module.exports = { authenticateApiKey };

};

// ---- middleware/auth.js ----
__mods[37]=function(module,exports){
// middleware/auth.js - JWT Authentication Middleware
const jwt = require('jsonwebtoken');
const { ref } = __load(33);
const response = __load(34);
const logger = __load(105);
const { checkStaffAccess } = __load(1);

/**
 * Verify JWT token and attach user to request
 */
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return response.unauthorized(res, 'No token provided');
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (err) {
      if (err.name === 'TokenExpiredError') {
        return response.unauthorized(res, 'Token expired. Please login again.');
      }
      return response.unauthorized(res, 'Invalid token');
    }

    // Check if user still exists and is active
    const userSnap = await ref(`users/${decoded.uid}`).once('value');
    if (!userSnap.exists()) {
      return response.unauthorized(res, 'User not found');
    }

    const user = userSnap.val();

    // A token's tokenVersion must match the one currently stored on the
    // user record. Admin's "Reset Login Activity" bumps the stored value,
    // which instantly invalidates every token issued before that point —
    // this is what actually forces every device to log in again, since
    // there's no device slot to clear anymore (multi-device is allowed).
    // Skipped for impersonation tokens, which carry no tokenVersion at all.
    // Staff tokens (issued by POST /api/staff/login) carry the STAFF record's own
    // tokenVersion instead — checked below against that record.
    const isStaffToken = !!decoded.staffId && !decoded.impersonatedBy;
    if (!decoded.impersonatedBy && !isStaffToken && (decoded.tokenVersion || 0) !== (user.tokenVersion || 0)) {
      return response.unauthorized(res, 'Your session was reset. Please log in again.');
    }

    // NOTE: banned users are still authenticated here (so they can reach
    // /auth/me, /auth/logout and the /support chat endpoints and see why
    // they were suspended). Routes that must stay off-limits to a banned
    // user add `blockIfBanned` after `authenticate` — see below.
    // ── Staff session ──────────────────────────────────────────────────
    // A staff member acts on the OWNER's data (token uid = owner uid) but may
    // only call the routes their permissions allow — everything else is
    // denied by default (see config/staffPermissions.js).
    let staffCtx = null;
    if (isStaffToken) {
      const stSnap = await ref(`staff/${decoded.uid}/${decoded.staffId}`).once('value');
      if (!stSnap.exists()) return response.unauthorized(res, 'This staff account no longer exists.');
      const st = stSnap.val();
      if ((decoded.tokenVersion || 0) !== (st.tokenVersion || 0)) {
        return response.unauthorized(res, 'Your session was reset. Please sign in again.');
      }
      if (!st.isActive || st.suspendedByPlan) {
        return response.unauthorized(res, 'Your staff account is not active. Contact the account owner.');
      }
      staffCtx = { id: st.id, name: st.name, username: st.username, role: st.role || '', permissions: st.permissions || [] };
    }

    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      role: staffCtx ? 'user' : (user.role || 'user'), // a staff session is never an admin session
      isBanned: !!user.isBanned,
      banReason: user.banReason || '',
      impersonatedBy: decoded.impersonatedBy || null, // set only on admin "Login as User" tokens
      staff: staffCtx,
    };

    if (staffCtx) {
      const apiPath = (req.baseUrl + req.path).replace(/^\/api/, '');
      const access = checkStaffAccess(req.method, apiPath, staffCtx.permissions);
      if (!access.allowed) {
        return res.status(403).json({
          success: false,
          staffDenied: true,
          message: access.needs
            ? 'You do not have permission to do this. Ask the account owner to enable it for you.'
            : 'This action is only available to the account owner.',
        });
      }
    }

    next();
  } catch (err) {
    logger.error('Auth middleware error:', err.message);
    return response.serverError(res, err.message);
  }
};

/**
 * Optional auth - attach user if token present, continue either way
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next();
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = { uid: decoded.uid, email: decoded.email, role: decoded.role };
    } catch {
      // Invalid token - continue as unauthenticated
    }

    next();
  } catch (err) {
    next();
  }
};

/**
 * Blocks a banned user from a route. Must run AFTER `authenticate` (needs
 * req.user). Kept separate from `authenticate` on purpose — /auth/me,
 * /auth/logout and /support/* stay reachable for a banned user, everything
 * else (wallet, payments, links, withdrawals, etc.) uses this.
 */
const blockIfBanned = (req, res, next) => {
  if (req.user && req.user.isBanned) {
    return res.status(403).json({
      success: false,
      message: 'Your account has been suspended.',
      banned: true,
      banReason: req.user.banReason || '',
    });
  }
  next();
};

/**
 * Blocks the highest-risk, money-moving actions while an admin is using a
 * "Login as User" session (Controller → Login as User). Investigation-only
 * by design — an impersonated session can look at everything but can't
 * request a withdrawal or change payout details, so this can never itself
 * become a way to move a user's money.
 */
const blockIfImpersonating = (req, res, next) => {
  if (req.user && req.user.impersonatedBy) {
    return res.status(403).json({
      success: false,
      message: 'This action is disabled during an admin-assisted session.',
      impersonationBlocked: true,
    });
  }
  next();
};

module.exports = { authenticate, optionalAuth, blockIfBanned, blockIfImpersonating };

};

// ---- middleware/brandSanitizer.js ----
__mods[38]=function(module,exports){
// Rewrites the old brand name inside outgoing JSON, so text that was saved in the
// database before the rename (notifications, store texts, plan names, siteName...)
// is shown with the new brand. Identifiers/keys such as zapCredit are not touched.
function rebrand(str) {
  return str
    .replace(/ZapPay(?!Checkout)/g, 'OrvixPay')
    .replace(/\bZapAPI\b(?!-Key)/g, 'OrvixAPI')
    .replace(/\bZap([ \u00a0]+)(Credits?|Cash|Bonus|API)\b/g, 'Orvix$1$2')
    .replace(/\bZAP([ \u00a0]+)(CREDITS?|CASH|BONUS|API)\b/g, 'ORVIX$1$2')
    .replace(/\bZap UPI( Gateway)?\b/g, 'OrvixPay$1')
    .replace(/\bZapUPI\b/gi, 'OrvixPay');
}

module.exports = function brandSanitizer(req, res, next) {
  const origJson = res.json.bind(res);
  res.json = (body) => {
    try {
      if (body && typeof body === 'object') {
        const s = JSON.stringify(body);
        if (s && s.length < 3000000 && /Zap/i.test(s)) return origJson(JSON.parse(rebrand(s)));
      }
    } catch (e) { /* fall through with the untouched body */ }
    return origJson(body);
  };
  next();
};

};

// ---- middleware/errorHandler.js ----
__mods[39]=function(module,exports){
// middleware/errorHandler.js - Global Error Handler
const logger = __load(105);

/**
 * Global error handling middleware
 * Must be registered last in Express app
 */
const errorHandler = (err, req, res, next) => {
  logger.error(`${req.method} ${req.path} - ${err.message}`, {
    stack: err.stack,
    body: req.body,
    user: req.user?.uid,
  });

  // Mongoose/Validation errors
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: Object.values(err.errors).map((e) => e.message),
    });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired' });
  }

  // Firebase errors
  if (err.code && err.code.startsWith('auth/')) {
    return res.status(401).json({ success: false, message: err.message });
  }

  // Default
  const statusCode = err.statusCode || err.status || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal server error'
      : err.message || 'Something went wrong';

  return res.status(statusCode).json({ success: false, message });
};

/**
 * 404 handler for unmatched routes
 */
const notFoundHandler = (req, res) => {
  return res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  });
};

module.exports = errorHandler;
module.exports.notFoundHandler = notFoundHandler;

};

// ---- middleware/rateLimiter.js ----
__mods[40]=function(module,exports){
// middleware/rateLimiter.js - API Rate Limiting
const rateLimit = require('express-rate-limit');
const response = __load(34);

/**
 * General API rate limiter - 100 requests per 15 minutes
 */
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return response.error(res, 'Too many requests. Please try again later.', 429);
  },
});

/**
 * Auth rate limiter - 10 requests per 15 minutes
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return response.error(res, 'Too many login attempts. Please wait 15 minutes.', 429);
  },
});

/**
 * Payment creation limiter - 20 requests per 15 minutes
 */
const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return response.error(res, 'Too many payment requests. Please try again later.', 429);
  },
});

/**
 * Withdrawal limiter - 5 requests per hour
 */
const withdrawalLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return response.error(res, 'Too many withdrawal requests. Please try again later.', 429);
  },
});

/**
 * Public order-cancel limiter - 10 requests per 10 minutes per IP.
 * checkout.html's Cancel button has no auth (it's a customer-facing page),
 * so this is the only thing standing between it and someone hammering the
 * endpoint. Keyed by IP since there's no user/session here.
 */
const cancelOrderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    return response.error(res, 'Too many cancel requests. Please try again later.', 429);
  },
});

/**
 * OrvixAPI (Developer Portal) limiter - 60 requests per 15 minutes.
 * Keyed by the merchant's OrvixAPI key when present (falls back to IP), so
 * one merchant's own site/app can't eat into another merchant's bucket,
 * and a busy site still can't hammer the backend unbounded.
 */
const apiKeyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.body && (req.body.orvix_api || req.body.zap_api)) || req.headers['x-orvixapi-key'] || req.headers['x-zapapi-key'] || req.ip,
  handler: (req, res) => {
    return response.error(res, 'Too many API requests. Please try again later.', 429);
  },
});

/**
 * OTP send limiter - 5 requests per 10 minutes, keyed by email+IP so one
 * email address can't be spammed by a different attacker IP and vice versa.
 * Deliberately tighter than authLimiter: every hit here sends a real email
 * through the cPanel mailbox, which has its own daily sending cap.
 */
const otpSendLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `${(req.body && req.body.email || '').toLowerCase()}:${req.ip}`,
  handler: (req, res) => {
    return response.error(res, 'Too many OTP requests. Please wait a few minutes.', 429);
  },
});

/**
 * OTP verify limiter - 10 attempts per 10 minutes per email+IP, separate
 * from otpSendLimiter so a user retyping a mistyped code doesn't burn
 * their send quota, while still bounding brute-force guesses at a 6-digit code.
 */
const otpVerifyLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `${(req.body && req.body.email || '').toLowerCase()}:${req.ip}`,
  handler: (req, res) => {
    return response.error(res, 'Too many attempts. Please request a new code.', 429);
  },
});

/**
 * Agentic Support chat limiter - 20 messages per 10 minutes per signed-in
 * user (falls back to IP if req.user isn't set yet, though in practice this
 * always runs after `authenticate`). Every message here is a real, billed-
 * or-quota-consuming call to the NVIDIA API, so this exists purely for
 * cost/abuse control, not security.
 */
const agentChatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => (req.user && req.user.uid) || req.ip,
  handler: (req, res) => {
    return response.error(res, 'You are sending messages too quickly. Please wait a few minutes and try again.', 429);
  },
});

// Staff sign-in. Looser than authLimiter because a whole shop's staff can sit
// behind one office IP; the per-account lockout in staffService.login is the
// real brute-force guard.
const staffLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => response.error(res, 'Too many sign-in attempts. Please wait a few minutes.', 429),
});

// Customers typing promo codes on a checkout page (public endpoint).
const promoLimiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => response.error(res, 'Too many promo code attempts. Please wait a few minutes and try again.', 429),
});

module.exports = {
  staffLoginLimiter,
  promoLimiter,
  generalLimiter,
  authLimiter,
  paymentLimiter,
  withdrawalLimiter,
  apiKeyLimiter,
  otpSendLimiter,
  otpVerifyLimiter,
  agentChatLimiter,
  cancelOrderLimiter,
};

};

// ---- routes/admin.js ----
__mods[41]=function(module,exports){
// routes/admin.js
const express = require('express');
const router = express.Router();
const admin = __load(3);
const { authenticate } = __load(37);
const { requireAdmin } = __load(35);

// Apply auth + admin check to ALL admin routes
router.use(authenticate, requireAdmin);

router.get('/dashboard', admin.getDashboard);
router.get('/users', admin.getUsers);
router.post('/users/delete-unverified', admin.deleteUnverifiedUsers);
// Alias: some deployed frontend builds call this as DELETE /users-unverified
// (no slash, DELETE method) instead of the original POST /users/delete-unverified.
// Both point to the same handler so whichever shape the live frontend uses works.
router.delete('/users-unverified', admin.deleteUnverifiedUsers);
router.get('/users/:uid', admin.getUserDetail);
router.post('/users/:uid/ban', admin.toggleBan);
router.post('/users/:uid/clear-device', admin.clearUserDevice);
router.post('/users/:uid/reset-login-activity', admin.adminResetLoginActivity);
router.delete('/users/:uid', admin.deleteUser);
router.post('/wallet/adjust', admin.adjustWalletValidation, admin.adjustWallet);
router.get('/payments', admin.getAllPayments);
router.get('/withdrawals', admin.getAllWithdrawals);
router.put('/withdrawals/:id/approve', admin.approveWithdrawal);
router.put('/withdrawals/:id/reject', admin.rejectWithdrawal);
router.get('/settings', admin.getSettings);
router.put('/settings', admin.updateSettings);
router.get('/docs-config', admin.getDocsConfig);
router.put('/docs-config', admin.saveDocsConfig);
router.get('/verification-logs', admin.getVerificationLogs);
router.post('/notifications/send', admin.sendBroadcast);
router.get('/referrals', admin.getAllReferrals);

// ── Management oversight: staff accounts, merchant promo codes, Weekly Airdrop ──
const mgmt = __load(4);
router.get('/staff',                                   mgmt.listStaff);
router.post('/staff/:ownerUid/:staffId/status',        mgmt.setStaffStatus);
router.post('/staff/:ownerUid/:staffId/logout',        mgmt.forceStaffLogout);
router.delete('/staff/:ownerUid/:staffId',             mgmt.removeStaff);
router.get('/merchant-promos',                         mgmt.listMerchantPromos);
router.put('/merchant-promos/:ownerUid/:code/toggle',  mgmt.toggleMerchantPromo);
router.delete('/merchant-promos/:ownerUid/:code',      mgmt.deleteMerchantPromo);
router.get('/airdrop',                                 mgmt.airdropOverview);
router.post('/airdrop/grant',                          mgmt.airdropGrant);
router.post('/airdrop/revoke',                         mgmt.airdropRevoke);

module.exports = router;

// ── Subscription + Plan routes (admin only, already uses authenticate+requireAdmin) ──
const subCtrl = __load(28);
const plCtrl  = __load(18);
const promoCtrl = __load(21);

router.get('/plans',                    subCtrl.adminGetPlans);
router.post('/plans',                   subCtrl.planValidation, subCtrl.adminCreatePlan);
router.put('/plans/:id',                subCtrl.adminUpdatePlan);
router.delete('/plans/:id',             subCtrl.adminDeletePlan);
router.post('/users/:uid/subscription', subCtrl.adminAssignPlan);
router.get('/payment-links',            subCtrl.adminGetPaymentLinks);
router.get('/commission-logs',          subCtrl.adminGetCommissionLogs);
router.get('/promo-codes',              promoCtrl.adminGetPromoCodes);
router.post('/promo-codes',             promoCtrl.adminCreatePromoCode);
router.put('/promo-codes/:code/toggle', promoCtrl.adminTogglePromoCode);
router.put('/promo-codes/:code',        promoCtrl.adminUpdatePromoCode);
router.delete('/promo-codes/:code',     promoCtrl.adminDeletePromoCode);

// Earn & Rewards — video + bug bounty submission review
router.get('/reward-submissions',          admin.getRewardSubmissions);
router.post('/reward-submissions/:id/resolve', admin.resolveRewardSubmission);

// ── Support chat inbox (admin side) ──
router.get('/support',                  admin.getSupportThreads);
router.get('/support/:uid',             admin.getSupportThreadMessages);
router.post('/support/:uid/reply',      admin.replySupportValidation, admin.replySupportThread);
router.put('/support/:uid/message/:messageId',    admin.editSupportMessageValidation, admin.editSupportMessage);
router.delete('/support/:uid/message/:messageId', admin.deleteSupportMessage);

// ── Controller: per-user activity log + personal notification sender ──
router.get('/users/:uid/activity',      admin.getUserActivity);
router.post('/users/:uid/notify',       admin.sendUserNotificationValidation, admin.sendUserNotification);
router.post('/users/:uid/impersonate',  admin.impersonateUser);

};

// ---- routes/agent.js ----
__mods[42]=function(module,exports){
// routes/agent.js
const express = require('express');
const router = express.Router();
const ctrl = __load(5);
const { authenticate, blockIfBanned } = __load(37);
const { agentChatLimiter } = __load(40);

router.get('/models', authenticate, blockIfBanned, ctrl.listModels);
router.get('/conversations', authenticate, blockIfBanned, ctrl.listConversations);
router.post('/conversations', authenticate, blockIfBanned, ctrl.createConversation);
router.get('/conversations/:id', authenticate, blockIfBanned, ctrl.getConversation);
router.put('/conversations/:id', authenticate, blockIfBanned, ctrl.renameConversation);
router.delete('/conversations/:id', authenticate, blockIfBanned, ctrl.deleteConversation);

// The actual chat call — rate-limited since every message is a real NVIDIA API call.
router.post('/conversations/:id/messages', authenticate, blockIfBanned, agentChatLimiter, ctrl.sendMessage);

module.exports = router;

};

// ---- routes/airdrop.js ----
__mods[43]=function(module,exports){
const express = require('express');
const router = express.Router();
const ctrl = __load(6);
const { authenticate, blockIfBanned } = __load(37);
router.use(authenticate, blockIfBanned);
router.get('/status', ctrl.getStatus);
router.post('/claim', ctrl.claim);
router.get('/coupons', ctrl.listCoupons);
module.exports = router;

};

// ---- routes/amazon.js ----
__mods[44]=function(module,exports){
// routes/amazon.js
const express = require('express');
const router = express.Router();
const amazonController = __load(7);
const { authenticate, blockIfBanned } = __load(37);

// Multi-account endpoints (same shape as /api/fampay and /api/paytm)
router.get('/accounts', authenticate, blockIfBanned, amazonController.getAmazonAccounts);
router.post('/accounts/add', authenticate, blockIfBanned, amazonController.addAmazonAccountBasic);
router.post('/accounts/verify', authenticate, blockIfBanned, amazonController.verifyAmazonAccount);
router.post('/accounts/activate', authenticate, blockIfBanned, amazonController.setActiveAmazonAccount);
router.post('/accounts/remove', authenticate, blockIfBanned, amazonController.removeAmazonAccount);

router.get('/status', authenticate, blockIfBanned, amazonController.getAmazonStatus);
router.post('/disconnect', authenticate, blockIfBanned, amazonController.disconnectAmazon);

// Live email history
router.get('/history', authenticate, blockIfBanned, amazonController.getHistory);

module.exports = router;

};

// ---- routes/auth.js ----
__mods[45]=function(module,exports){
const express = require('express');
const router = express.Router();
const { googleAuth, getMe, logout } = __load(8);
const { authenticate } = __load(37);
const { authLimiter } = __load(40);

router.post('/google', authLimiter, googleAuth);
router.get('/me', authenticate, getMe);
router.post('/logout', authenticate, logout);

module.exports = router;

// POST /api/auth/create-admin
router.post('/create-admin', authLimiter, async (req, res) => {
  const { idToken, secret } = req.body;
  if (!idToken || !secret) return res.status(400).json({ success:false, message:'idToken and secret required' });
  if (secret !== process.env.ADMIN_SECRET) return res.status(403).json({ success:false, message:'Invalid secret key' });

  const { getAuth, ref } = __load(33);
  const firebaseService  = __load(85);
  const jwt = require('jsonwebtoken');
  try {
    const decoded = await getAuth().verifyIdToken(idToken);
    const { uid, email, name, picture } = decoded;
    await firebaseService.upsertUser(uid, { email, displayName: name || email, photoURL: picture || '' });
    await ref(`users/${uid}/role`).set('admin');
    const user  = await firebaseService.getUser(uid);
    const token = jwt.sign({ uid, email, role:'admin' }, process.env.JWT_SECRET, { expiresIn:'30d' });
    return res.json({ success:true, message:'Admin created', data:{ token, user:{ ...user, role:'admin' } } });
  } catch(err) {
    return res.status(400).json({ success:false, message: err.message });
  }
});

};

// ---- routes/brandAssets.js ----
__mods[46]=function(module,exports){
// Serves the OrvixPay Gateway logo from the backend itself, so emails and push
// notifications can reference a stable https URL no matter where the frontend is hosted.
const express = require('express');
const router = express.Router();
const LOGO = Buffer.from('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', 'base64');
router.get(['/logo.png', '/img/logo.png'], (req, res) => {
  res.set({
    'Content-Type': 'image/png',
    'Cache-Control': 'public, max-age=86400',
    'Access-Control-Allow-Origin': '*',
    'Cross-Origin-Resource-Policy': 'cross-origin',
  });
  res.send(LOGO);
});
module.exports = router;

};

// ---- routes/config.js ----
__mods[47]=function(module,exports){
// routes/config.js
// Public endpoint — serves CLIENT-SAFE config (Firebase web config + site name)
// from Vercel environment variables, so the frontend never needs to
// hardcode these values. Firebase client config is designed to be public
// (it's restricted by Firebase Security Rules, not by secrecy) — this is
// different from server secrets like ZAP_KEY, which NEVER go through this
// route and NEVER reach the frontend.
const express = require('express');
const router = express.Router();
const response = __load(34);
const firebaseService = __load(85);

router.get('/', async (req, res) => {
  // Never let a CDN/proxy/browser cache this — maintenanceMode must always
  // reflect the LIVE settings value, not a stale snapshot from a few
  // minutes ago when the admin toggle gets flipped back off.
  res.set('Cache-Control', 'no-store, no-cache, must-revalidate');
  const required = [
    'FIREBASE_API_KEY',
    'FIREBASE_AUTH_DOMAIN',
    'FIREBASE_PROJECT_ID',
    'FIREBASE_APP_ID',
  ];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length) {
    return response.error(
      res,
      `Server misconfigured — missing env vars: ${missing.join(', ')}. Set these in Vercel → Project Settings → Environment Variables.`,
      500
    );
  }

  let socialLinks = {};
  let maintenanceMode = false;
  let supportEmail = '';
  let hideWalletSystemEnabled = false;
  let fampayInviteLink = 'https://get.fampay.in/SOVIOEMTW-100P';
  let minZapCreditPurchase = 25;
  let agenticSupportEnabled = true;
  try {
    const settings = await firebaseService.getSettings();
    socialLinks = settings.socialLinks || {};
    maintenanceMode = !!settings.maintenanceMode;
    supportEmail = settings.supportEmail || '';
    hideWalletSystemEnabled = !!settings.hideWalletSystemEnabled;
    fampayInviteLink = settings.fampayInviteLink || fampayInviteLink;
    minZapCreditPurchase = settings.minZapCreditPurchase || minZapCreditPurchase;
    // Unset/missing = enabled (matches DEFAULT_SETTINGS) — only an explicit
    // `false` from the admin should hide the feature.
    agenticSupportEnabled = settings.agenticSupportEnabled !== false;
  } catch (e) { /* settings unreachable — return empty social links rather than failing config entirely */ }

  return response.success(res, 'Config fetched', {
    firebaseConfig: {
      apiKey: process.env.FIREBASE_API_KEY,
      authDomain: process.env.FIREBASE_AUTH_DOMAIN,
      databaseURL: process.env.FIREBASE_DATABASE_URL || '',
      projectId: process.env.FIREBASE_PROJECT_ID,
      storageBucket: process.env.FIREBASE_STORAGE_BUCKET || '',
      messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
      appId: process.env.FIREBASE_APP_ID,
    },
    // Public VAPID key for Web Push (Firebase Console → Project settings
    // → Cloud Messaging → Web configuration → Generate key pair). Optional
    // on purpose — everything else keeps working without it, push
    // notifications just won't be offered until it's set.
    vapidKey: process.env.FCM_VAPID_KEY || '',
    siteName: process.env.SITE_NAME || 'OrvixPay Gateway',
    socialLinks,
    maintenanceMode,
    supportEmail,
    hideWalletSystemEnabled,
    fampayInviteLink,
    minZapCreditPurchase,
    agenticSupportEnabled,
  });
});

module.exports = router;

};

// ---- routes/cron.js ----
__mods[48]=function(module,exports){
// routes/cron.js
//
// Scheduled background jobs, triggered by Vercel Cron (see vercel.json's
// "crons" entry) rather than by any user action. Vercel Cron calls these
// as plain HTTP GET requests on a schedule — there's no logged-in user
// making the request, so authentication here is a shared secret
// (CRON_SECRET) instead of the normal JWT middleware, same idea as
// SMS_WEBHOOK_SECRET for the SMS webhook.
const express = require('express');
const router = express.Router();
const firebaseService = __load(85);
const paytmService = __load(90);
const naviService = __load(108);
const mobikwikService = __load(113);
const fampayService = __load(83);
const logger = __load(105);

function requireCronSecret(req, res, next) {
  const provided = req.headers['authorization']?.replace('Bearer ', '') || req.query.secret;
  if (!process.env.CRON_SECRET || provided !== process.env.CRON_SECRET) {
    return res.status(401).json({ success: false, message: 'Unauthorized' });
  }
  next();
}

/**
 * GET /api/cron/verify-paytm-orders
 *
 * Re-checks every still-pending Paytm-routed order against Paytm's own
 * order-status API. This is the fix for Paytm orders that never got
 * verified because verification previously only ran when a customer's
 * own browser polled the checkout page (see getPublicOrderStatus in
 * developerController.js, and getLinkOrderStatus in
 * paymentLinkController.js, for that original trigger point) — if the
 * customer closed the tab, lost connection, or the page never finished
 * loading, the order stayed 'pending' forever even though Paytm had
 * genuinely received the payment. Running this on a schedule means a
 * pending Paytm order gets checked regardless of what the customer's
 * browser does after paying.
 *
 * Safe to run frequently and concurrently with a customer's own poll —
 * paytmService.verifyPayment() already contains its own idempotency
 * (the payments/{orderId} transaction only ever fires once), so this
 * cron and a live user poll racing on the same order just means
 * whichever gets there first wins; the other sees status !== 'pending'
 * and no-ops.
 */
router.get('/debug-order', requireCronSecret, async (req, res) => {
  try {
    const orderId = String(req.query.orderId || '').trim();
    if (!orderId) return res.status(400).json({ success: false, message: 'orderId is required' });
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return res.status(404).json({ success: false, message: 'order not found' });
    const svc = __load(116).forPayment(payment);
    if (!svc.diagnose) return res.json({ success: true, note: 'This order is not on a session-based cashier (MobiKwik/Paytm/Navi).', paymentMethod: payment.paymentMethod });
    return res.json({ success: true, ...(await svc.diagnose(orderId)) });
  } catch (e) {
    return res.status(500).json({ success: false, message: e.message });
  }
});

router.get('/verify-paytm-orders', requireCronSecret, async (req, res) => {
  try {
    const pending = await firebaseService.getPendingPaytmOrders();
    logger.info(`[cron] verify-paytm-orders: checking ${pending.length} pending order(s)`);

    let verified = 0;
    let stillPending = 0;
    let errored = 0;

    // Sequential, not Promise.all — this hits Paytm's live API once per
    // order, and there's no urgency here (it's a periodic sweep, not a
    // user waiting on a response), so there's no reason to burst dozens
    // of concurrent requests at Paytm and risk rate-limiting the account
    // this MID belongs to.
    for (const order of pending) {
      try {
        const result = await paytmService.verifyPayment(order.orderId);
        if (result) verified++;
        else stillPending++;
      } catch (e) {
        errored++;
        logger.warn(`[cron] verify-paytm-orders: order ${order.orderId} failed: ${e.message}`);
      }
    }

    logger.info(`[cron] verify-paytm-orders done: ${verified} verified, ${stillPending} still pending, ${errored} errored`);

    // ─── Navi sweep, same cron run ─────────────────────────────────────
    // Orders whose checkout tab was closed before the customer's payment
    // landed are still matched against the merchant's Navi transactions.
    let naviVerified = 0;
    let naviStillPending = 0;
    let naviErrored = 0;
    try {
      const naviPending = await firebaseService.getPendingNaviOrders();
      logger.info(`[cron] verify-navi-orders: checking ${naviPending.length} pending order(s)`);
      for (const order of naviPending) {
        try {
          if (await naviService.verifyPayment(order.orderId)) naviVerified++;
          else naviStillPending++;
        } catch (e) {
          naviErrored++;
          logger.warn(`[cron] verify-navi-orders: order ${order.orderId} failed: ${e.message}`);
        }
      }
    } catch (naviErr) {
      logger.error('[cron] verify-navi-orders fatal error:', naviErr.message);
    }

    // ─── MobiKwik sweep, same cron run ─────────────────────────────────
    let mkVerified = 0, mkStillPending = 0, mkErrored = 0;
    try {
      const mkPending = await firebaseService.getPendingMobikwikOrders();
      logger.info(`[cron] verify-mobikwik-orders: checking ${mkPending.length} pending order(s)`);
      for (const order of mkPending) {
        try {
          if (await mobikwikService.verifyPayment(order.orderId)) mkVerified++;
          else mkStillPending++;
        } catch (e) {
          mkErrored++;
          logger.warn(`[cron] verify-mobikwik-orders: order ${order.orderId} failed: ${e.message}`);
        }
      }
    } catch (mkErr) {
      logger.error('[cron] verify-mobikwik-orders fatal error:', mkErr.message);
    }

    // ─── FamPay late-reconciliation sweep, same cron run ───────────────
    // Folded into this SAME endpoint/invocation rather than a separate
    // route: Vercel's Hobby plan allows only 1 cron schedule, already
    // spent on this one (see vercel.json). See
    // firebaseService.getRecentlyCancelledFampayOrders and
    // fampayService.verifyPayment's LATE_RECONCILE_WINDOW_MS for the full
    // gap this closes — a payment that succeeds (e.g. via a gallery-scan
    // retry after an app-side failure) just after this order's checkout
    // timer expired and cancelOrder() had already marked it 'cancelled'/
    // 'timeout'. fampayService.verifyPayment already enforces its own
    // idempotency (status is re-checked against the same window on every
    // call) and the identical "not already claimed" UTR/txn-id dedup
    // used for normal pending orders, so running this is safe even if a
    // customer's own late page-poll or another cron overlap hits the
    // same order at the same time.
    let famVerified = 0, famStillUnmatched = 0, famErrored = 0;
    try {
      const recentlyCancelled = await firebaseService.getRecentlyCancelledFampayOrders();
      logger.info(`[cron] reconcile-fampay-late: checking ${recentlyCancelled.length} recently-cancelled order(s)`);
      for (const order of recentlyCancelled) {
        try {
          const result = await fampayService.verifyPayment(order.orderId);
          if (result) famVerified++;
          else famStillUnmatched++;
        } catch (e) {
          famErrored++;
          logger.warn(`[cron] reconcile-fampay-late: order ${order.orderId} failed: ${e.message}`);
        }
      }
      logger.info(`[cron] reconcile-fampay-late done: ${famVerified} reconciled, ${famStillUnmatched} still unmatched, ${famErrored} errored`);
    } catch (famErr) {
      logger.error('[cron] reconcile-fampay-late fatal error:', famErr.message);
    }

    // ─── Still-pending FamPay orders, same cron run ────────────────────
    // Closes the other half of the gap the late-reconcile sweep above
    // only partially covers: a FamPay order that's still 'pending' (not
    // yet 'cancelled'/'timeout') whose checkout tab stopped polling —
    // most commonly because the customer switched away to their UPI app
    // to actually pay, and the mobile browser throttled/paused that
    // backgrounded tab's JS timers while they were gone. Without this,
    // such an order only ever gets re-checked if/when the customer
    // reopens that same tab, which may never happen even though the
    // payment itself genuinely went through. See
    // firebaseService.getPendingFampayOrders for the exact window.
    // Same idempotency/dedup guarantees as the sweep above — safe to run
    // concurrently with a customer's own live poll.
    let famPendingVerified = 0, famPendingStillUnmatched = 0, famPendingErrored = 0;
    try {
      const stillPending = await firebaseService.getPendingFampayOrders();
      logger.info(`[cron] reconcile-fampay-pending: checking ${stillPending.length} still-pending order(s)`);
      for (const order of stillPending) {
        try {
          const result = await fampayService.verifyPayment(order.orderId);
          if (result) famPendingVerified++;
          else famPendingStillUnmatched++;
        } catch (e) {
          famPendingErrored++;
          logger.warn(`[cron] reconcile-fampay-pending: order ${order.orderId} failed: ${e.message}`);
        }
      }
      logger.info(`[cron] reconcile-fampay-pending done: ${famPendingVerified} verified, ${famPendingStillUnmatched} still unmatched, ${famPendingErrored} errored`);
    } catch (famPendingErr) {
      logger.error('[cron] reconcile-fampay-pending fatal error:', famPendingErr.message);
    }

    return res.json({
      success: true,
      paytm: { checked: pending.length, verified, stillPending, errored },
      navi: { verified: naviVerified, stillPending: naviStillPending, errored: naviErrored },
      mobikwik: { verified: mkVerified, stillPending: mkStillPending, errored: mkErrored },
      fampayLateReconcile: { verified: famVerified, stillUnmatched: famStillUnmatched, errored: famErrored },
      fampayStillPending: { verified: famPendingVerified, stillUnmatched: famPendingStillUnmatched, errored: famPendingErrored },
    });
  } catch (err) {
    logger.error('[cron] verify-paytm-orders fatal error:', err.message);
    return res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;

};

// ---- routes/developer.js ----
__mods[49]=function(module,exports){
// routes/developer.js - Developer Portal / OrvixAPI
const express = require('express');
const router = express.Router();
const ctrl = __load(9);
const webhookCtrl = __load(31);
const { authenticate, blockIfBanned, blockIfImpersonating } = __load(37);
const { authenticateApiKey } = __load(36);
const { apiKeyLimiter, cancelOrderLimiter } = __load(40);
const { requireAdmin } = __load(35); // Added for check-order security

// Dashboard-authenticated (JWT) — Developer Portal -> Orvix API page
router.get('/token', authenticate, blockIfBanned, ctrl.getMyToken);
router.post('/token/regenerate', authenticate, blockIfBanned, ctrl.regenerateMyToken);

// Gateway Test/Live mode toggle & Routing
router.get('/mode', authenticate, blockIfBanned, ctrl.getMode);
router.post('/mode', authenticate, blockIfBanned, blockIfImpersonating, ctrl.setMode);
router.post('/routing', authenticate, blockIfBanned, blockIfImpersonating, ctrl.setRoutingEngine);

// Webhook URLs
router.get('/webhooks', authenticate, blockIfBanned, webhookCtrl.listWebhooks);
router.post('/webhooks', authenticate, blockIfBanned, blockIfImpersonating, webhookCtrl.addWebhookValidation, webhookCtrl.addWebhook);
router.delete('/webhooks/:webhookId', authenticate, blockIfBanned, blockIfImpersonating, webhookCtrl.deleteWebhook);
router.put('/webhooks/:webhookId/toggle', authenticate, blockIfBanned, blockIfImpersonating, webhookCtrl.toggleWebhook);

// OrvixAPI-key authenticated
router.post('/create-order', apiKeyLimiter, authenticateApiKey, ctrl.createOrderValidation, ctrl.createOrder);
router.get('/order-status/:orderId', apiKeyLimiter, authenticateApiKey, ctrl.getOrderStatus);

// Public Order Status for Checkout.html (No Auth Required - Auto Verify Throttled)
router.get('/public-order-status/:orderId', ctrl.getPublicOrderStatus);
router.get('/public-order-peek/:orderId', ctrl.publicOrderPeek);

// Cancel Order from Checkout.html (No Auth Required - IP Rate Limited)
router.post('/cancel-order', cancelOrderLimiter, ctrl.cancelOrder);

// Manual UTR / Txn ID Verification from Checkout page (No Auth Required)
router.post('/verify-utr', __load(24).verifyManualUtr); // UTR is checked against the mailbox

// Full JSON Order Check (Admin/Debug Only)
router.get('/check-order/:orderId', authenticate, blockIfBanned, requireAdmin, ctrl.checkFullOrderJson);

module.exports = router;

};

// ---- routes/fampay.js ----
__mods[50]=function(module,exports){
// routes/fampay.js
const express = require('express');
const router = express.Router();
const fampayController = __load(10);
const { authenticate, blockIfBanned } = __load(37);

// Multi-account endpoints
router.get('/accounts', authenticate, blockIfBanned, fampayController.getFampayAccounts);
router.post('/accounts/add', authenticate, blockIfBanned, fampayController.addFampayAccountBasic);
router.post('/accounts/verify', authenticate, blockIfBanned, fampayController.verifyFampayAccount);
router.post('/accounts/activate', authenticate, blockIfBanned, fampayController.setActiveFampayAccount);
router.post('/accounts/remove', authenticate, blockIfBanned, fampayController.removeFampayAccount);

// Legacy single-account endpoints (kept for rolling-deploy safety)
router.get('/status', authenticate, blockIfBanned, fampayController.getFampayStatus);
router.post('/disconnect', authenticate, blockIfBanned, fampayController.disconnectFampay);

// Live email history fetch karne ke liye naya route
router.get('/history', authenticate, blockIfBanned, fampayController.getHistory);

module.exports = router;

};

// ---- routes/gatewayTest.js ----
__mods[51]=function(module,exports){
// routes/gatewayTest.js - Gateway Test Mode simulator (backs test.html)
//
// Public, unauthenticated — same pattern as routes/paymentLink.js's public
// endpoints. Every handler is scoped to isTest === true orders only, so
// there's nothing sensitive-by-guessing-an-orderId here beyond what
// pay.html already exposes for any order (amount/title/merchant name).
const express = require('express');
const router = express.Router();
const ctrl = __load(11);
const { paymentLimiter } = __load(40);

router.get('/:orderId', ctrl.getTestOrder);
router.post('/:orderId/simulate', paymentLimiter, ctrl.simulateResult);

module.exports = router;

};

// ---- routes/history.js ----
__mods[52]=function(module,exports){
const express = require('express');
const router = express.Router();
const { fetchHistory } = __load(12);
const { authenticate } = __load(37); // Import auth

// Ab ye route check karega ki user logged in hai ya nahi
router.post('/fetch', authenticate, fetchHistory);

module.exports = router;

};

// ---- routes/merchantPromo.js ----
__mods[53]=function(module,exports){
// routes/merchantPromo.js — Management → Promo Codes
const express = require('express');
const router = express.Router();
const { authenticate, blockIfBanned, blockIfImpersonating } = __load(37);
const { promoLimiter } = __load(40);
const ctrl = __load(13);

// ── Public: the customer's checkout page ──
router.get('/public/order/:orderId', ctrl.publicInfo);
router.post('/public/apply', promoLimiter, ctrl.publicApply);
router.post('/public/remove', promoLimiter, ctrl.publicRemove);

// ── Merchant (staff need the "promo" permission — enforced in authenticate) ──
router.get('/list', authenticate, blockIfBanned, ctrl.list);
router.post('/create', authenticate, blockIfBanned, blockIfImpersonating, ctrl.create);
router.get('/:code/redemptions', authenticate, blockIfBanned, ctrl.redemptions);
router.put('/:code', authenticate, blockIfBanned, blockIfImpersonating, ctrl.update);
router.delete('/:code', authenticate, blockIfBanned, blockIfImpersonating, ctrl.remove);

module.exports = router;

};

// ---- routes/notification.js ----
__mods[54]=function(module,exports){
// routes/notification.js
// NOTE: deliberately NOT using blockIfBanned — a banned user still needs to
// see their "Account Suspended" notification (with the reason) here.
const express = require('express');
const router = express.Router();
const { getNotifications, markAsRead, markAllAsRead, getUnreadCount, registerFcmToken, unregisterFcmToken, sendTestPush } = __load(14);
const { authenticate } = __load(37);

router.use(authenticate);

router.get('/list', getNotifications);
router.get('/count', getUnreadCount);
router.put('/read/:id', markAsRead);
router.put('/read-all', markAllAsRead);
router.post('/fcm-token', registerFcmToken);
router.delete('/fcm-token', unregisterFcmToken);
router.post('/test-push', sendTestPush);

module.exports = router;

};

// ---- routes/npciUpi.js ----
__mods[55]=function(module,exports){
// routes/npciUpi.js
// All UPI - NPCI UPI Routes
const express = require('express');
const router = express.Router();
const npciUpiController = __load(15);

// Public routes (no auth needed for NPCI flow)
router.get('/captcha', npciUpiController.getCaptcha);
router.post('/send-otp', npciUpiController.sendOtpValidation, npciUpiController.sendOtp);
router.post('/validate-otp', npciUpiController.validateOtpValidation, npciUpiController.validateOtp);

module.exports = router;

};

// ---- routes/otp.js ----
__mods[56]=function(module,exports){
// routes/otp.js
const express = require('express');
const router = express.Router();
const { sendOtp, verifyOtp, resetPassword } = __load(16);
const { otpSendLimiter, otpVerifyLimiter } = __load(40);

router.post('/send', otpSendLimiter, sendOtp);
router.post('/verify', otpVerifyLimiter, verifyOtp);
// Reuses otpVerifyLimiter — this endpoint verifies a code just like
// /verify does, so it should be bounded the same way against guessing.
router.post('/reset-password', otpVerifyLimiter, resetPassword);

module.exports = router;

};

// ---- routes/payment.js ----
__mods[57]=function(module,exports){
// routes/payment.js
const express = require('express');
const router = express.Router();
const { createOrder, getPaymentStatus, getPaymentHistory, createOrderValidation } = __load(17);
const { authenticate, blockIfBanned } = __load(37);
const { paymentLimiter } = __load(40);

router.use(authenticate, blockIfBanned);

router.post('/create-order', paymentLimiter, createOrderValidation, createOrder);
router.get('/status/:orderId', getPaymentStatus);
router.get('/history', getPaymentHistory);

module.exports = router;

};

// ---- routes/paymentLink.js ----
__mods[58]=function(module,exports){
// routes/paymentLink.js
const express = require('express');
const router = express.Router();
const ctrl = __load(18);
const { authenticate, blockIfBanned } = __load(37);
const { paymentLimiter } = __load(40);

// Public
router.get('/:linkId/public', ctrl.getLinkPublic);
router.get('/order/:orderId/status', ctrl.getLinkOrderStatus);
router.post('/:linkId/initiate', paymentLimiter, ctrl.initiatePayment);

// Authenticated (merchant)
router.post('/create', authenticate, blockIfBanned, paymentLimiter, ctrl.createLinkValidation, ctrl.createPaymentLink);
router.get('/list', authenticate, blockIfBanned, ctrl.getUserLinks);
router.put('/:linkId/disable', authenticate, blockIfBanned, ctrl.disableLink);
router.put('/:linkId/enable', authenticate, blockIfBanned, ctrl.enableLink);
router.put('/:linkId/edit', authenticate, blockIfBanned, ctrl.editLinkValidation, ctrl.editPaymentLink);
router.delete('/:linkId', authenticate, blockIfBanned, ctrl.deletePaymentLink);

module.exports = router;

};

// ---- routes/paytm.js ----
__mods[59]=function(module,exports){
// routes/paytm.js
const express = require('express');
const router = express.Router();
const c = __load(19);
const { authenticate, blockIfBanned } = __load(37);

router.get('/accounts', authenticate, blockIfBanned, c.getAccounts);
router.post('/accounts/add', authenticate, blockIfBanned, c.addAccountBasic);
router.post('/accounts/resend', authenticate, blockIfBanned, c.resendOtp);
router.post('/accounts/verify', authenticate, blockIfBanned, c.verifyAccount);
router.post('/accounts/activate', authenticate, blockIfBanned, c.setActiveAccount);
router.post('/accounts/remove', authenticate, blockIfBanned, c.removeAccount);

router.get('/status', authenticate, blockIfBanned, c.getStatus);
router.post('/disconnect', authenticate, blockIfBanned, c.disconnect);

// Live incoming-transaction history
router.get('/history', authenticate, blockIfBanned, c.getHistory);

module.exports = router;

};

// ---- routes/phonepe.js ----
__mods[60]=function(module,exports){
// routes/phonepe.js
// PhonePe Business Routes

const express = require('express');
const router = express.Router();
const phonepeController = __load(20);
const { authenticate, blockIfBanned } = __load(37);
const { paymentLimiter } = __load(40);

// All routes require authentication
router.use(authenticate, blockIfBanned);

router.post('/send-otp', paymentLimiter, phonepeController.sendOtpValidation, phonepeController.sendOtp);
router.post('/verify-otp', paymentLimiter, phonepeController.verifyOtpValidation, phonepeController.verifyOtp);
router.get('/history', phonepeController.getHistory);
router.post('/verify-payment', phonepeController.verifyPayment);
router.get('/status', phonepeController.getStatus);
router.post('/disconnect', phonepeController.disconnect);

module.exports = router;

};

// ---- routes/promo.js ----
__mods[61]=function(module,exports){
// routes/promo.js
const express = require('express');
const router  = express.Router();
const ctrl    = __load(21);
const { authenticate, blockIfBanned } = __load(37);
const { paymentLimiter } = __load(40);

router.use(authenticate, blockIfBanned);

router.post('/apply', paymentLimiter, ctrl.applyPromoValidation, ctrl.applyPromo);

module.exports = router;

};

// ---- routes/referral.js ----
__mods[62]=function(module,exports){
// routes/referral.js
const express = require('express');
const router  = express.Router();
const ctrl    = __load(22);
const { authenticate, blockIfBanned } = __load(37);

router.use(authenticate, blockIfBanned);

router.get('/my', ctrl.getMyReferral);

module.exports = router;

};

// ---- routes/reward.js ----
__mods[63]=function(module,exports){
// routes/reward.js
const express = require('express');
const router = express.Router();
const ctrl = __load(23);
const { authenticate, blockIfBanned } = __load(37);

router.use(authenticate, blockIfBanned);

router.post('/video', ctrl.submitVideo);
router.post('/bug', ctrl.submitBug);
router.get('/mine', ctrl.getMySubmissions);

module.exports = router;

};

// ---- routes/sms.js ----
__mods[64]=function(module,exports){
const express = require('express');
const router = express.Router();
const { processIncomingSms, verifyManualUtr, confirmCheckoutPaid } = __load(24);

router.post('/webhook', processIncomingSms);
router.post('/verify-manual', verifyManualUtr); // <--- Add this line
router.post('/confirm-paid', confirmCheckoutPaid); // checkout.html -> trusted write, no re-check

module.exports = router;

};

// ---- routes/staff.js ----
__mods[65]=function(module,exports){
// routes/staff.js — Management → Staff
const express = require('express');
const router = express.Router();
const { authenticate, blockIfBanned, blockIfImpersonating } = __load(37);
const { staffLoginLimiter } = __load(40);
const ctrl = __load(25);

// Public: staff sign in with the username + password their owner created.
router.post('/login', staffLoginLimiter, ctrl.login);

// Everything below: the account OWNER only.
router.use(authenticate, blockIfBanned, ctrl.ownerOnly);
router.get('/', ctrl.list);
router.post('/', blockIfImpersonating, ctrl.create);
router.put('/:id', blockIfImpersonating, ctrl.update);
router.post('/:id/reset-password', blockIfImpersonating, ctrl.resetPassword);
router.delete('/:id', blockIfImpersonating, ctrl.remove);

module.exports = router;

};

// ---- routes/store.js ----
__mods[66]=function(module,exports){
// routes/store.js - Store Portal (merchant-facing, JWT auth)
const express = require('express');
const router = express.Router();
const ctrl = __load(26);
const { authenticate, blockIfBanned } = __load(37);
const { paymentLimiter } = __load(40);

router.use(authenticate, blockIfBanned);

router.get('/settings', ctrl.getSettings);
router.put('/settings', ctrl.updateSettings);

router.get('/products', ctrl.getProducts);
router.post('/products', paymentLimiter, ctrl.createProduct);
router.put('/products/:id', ctrl.updateProduct);
router.delete('/products/:id', ctrl.deleteProduct);

router.get('/access', ctrl.getAccess);
router.post('/unlock/upi', paymentLimiter, ctrl.initiateUnlockUpi);
router.post('/unlock/wallet', paymentLimiter, ctrl.unlockViaWallet);

module.exports = router;

};

// ---- routes/storePublic.js ----
__mods[67]=function(module,exports){
// routes/storePublic.js - Store Portal (public, no auth) — powers store.html
const express = require('express');
const router = express.Router();
const ctrl = __load(27);
const { paymentLimiter } = __load(40);

router.get('/order/:orderId/status', ctrl.getOrderStatus);
router.get('/:storeId/product/:productId', ctrl.getProductPublic);
router.post('/:storeId/product/:productId/purchase', paymentLimiter, ctrl.initiatePurchase);
router.get('/:storeId', ctrl.getStorePublic);

module.exports = router;

};

// ---- routes/subscription.js ----
__mods[68]=function(module,exports){
// routes/subscription.js
const express = require('express');
const router  = express.Router();
const ctrl    = __load(28);
const { authenticate, blockIfBanned } = __load(37);
const { paymentLimiter } = __load(40);

router.get('/plans',    ctrl.getPlans);                          // public
router.get('/duration-options', ctrl.getDurationOptions);        // public
router.get('/my',       authenticate, blockIfBanned, ctrl.getMySubscription);   // auth
router.post('/auto-upgrade', authenticate, blockIfBanned, ctrl.setAutoUpgrade);  // auth
router.post('/purchase', authenticate, blockIfBanned, paymentLimiter, ctrl.purchasePlan); // auth
router.post('/purchase-wallet', authenticate, blockIfBanned, paymentLimiter, ctrl.purchasePlanWithWallet); // auth

module.exports = router;

};

// ---- routes/support.js ----
__mods[69]=function(module,exports){
// routes/support.js
// IMPORTANT: only `authenticate` here — deliberately NOT `blockIfBanned`.
// A suspended user must still be able to reach support chat.
const express = require('express');
const router = express.Router();
const { getMyMessages, sendMessage, sendMessageValidation } = __load(29);
const { authenticate } = __load(37);

router.get('/messages', authenticate, getMyMessages);
router.post('/messages', authenticate, sendMessageValidation, sendMessage);

module.exports = router;

};

// ---- routes/upiApps.js ----
__mods[70]=function(module,exports){
const express = require('express');
const rateLimit = require('express-rate-limit');
const router = express.Router();

// public webhook used by the merchant's SMS-forwarder app (the token in the URL is the secret)
const smsLimiter = rateLimit({ windowMs: 60 * 1000, max: 120, standardHeaders: true, legacyHeaders: false, message: { success: false, message: 'Too many requests' } });
const { authenticate, blockIfBanned, blockIfImpersonating } = __load(37);
const c = __load(30);

router.post('/sms/:token', smsLimiter, express.text({ type: ['text/*', 'application/octet-stream'], limit: '20kb' }), c.ingestSms);
router.get('/', authenticate, blockIfBanned, c.getApps);
router.post('/sms-token', authenticate, blockIfBanned, blockIfImpersonating, c.createSmsToken);
router.delete('/sms-token', authenticate, blockIfBanned, blockIfImpersonating, c.disableSms);
router.post('/', authenticate, blockIfBanned, blockIfImpersonating, c.addApp);
router.post('/:id/activate', authenticate, blockIfBanned, blockIfImpersonating, c.activateApp);
router.delete('/:id', authenticate, blockIfBanned, blockIfImpersonating, c.removeApp);
router.get('/pending', authenticate, blockIfBanned, c.listPending);
router.post('/orders/:orderId/approve', authenticate, blockIfBanned, blockIfImpersonating, c.approveOrder);
router.post('/orders/:orderId/reject', authenticate, blockIfBanned, blockIfImpersonating, c.rejectOrder);

module.exports = router;

};

// ---- routes/upload.js ----
__mods[71]=function(module,exports){
// routes/upload.js
//
// Proxies image uploads to imgbb so the imgbb API key never has to reach
// the client (a client-side fetch straight to imgbb would put the key in
// the browser's JS, visible to anyone via DevTools — this route exists
// purely to keep that key server-side only, same reasoning as the OrvixAPI
// key never being logged, or FIREBASE_CLIENT_EMAIL/PRIVATE_KEY never
// shipping to the panel).
//
// Client sends a base64 data URL (from FileReader on their chosen file)
// as plain JSON — not multipart/form-data, since this backend has no
// multipart-parsing middleware (multer etc.) installed, and imgbb's own
// API already accepts a base64 `image` field directly, so no new
// dependency is needed to support this.
const express = require('express');
const router = express.Router();
const axios = require('axios');
const { authenticate, blockIfBanned, blockIfImpersonating } = __load(37);
const firebaseService = __load(85);
const response = __load(34);
const logger = __load(105);

// This route's body-size limit is set independently of the app-wide 1mb
// JSON limit (server.js) — a base64-encoded image is ~33% larger than
// its original binary size, so a modest logo image can exceed 1mb once
// encoded. Scoped to just this route rather than raising the global
// limit, so the rest of the API surface doesn't gain a larger attack
// surface for oversized request bodies just to support this one feature.
const uploadBodyLimit = express.json({ limit: '8mb' });

/**
 * POST /api/upload/store-logo
 * Body: { imageBase64: "data:image/png;base64,..." }
 * Returns: { url: "https://i.ibb.co/..." }
 */
const handleImageUpload = async (req, res) => {
  try {
    const { imageBase64 } = req.body;
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return response.error(res, 'No image provided', 400);
    }

    // Strip the "data:image/png;base64," prefix if present — imgbb's API
    // wants the raw base64 payload only, not the full data URL.
    const base64Data = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

    // Rough size guard on the decoded payload (base64 length * 0.75 ≈
    // decoded byte size) — rejects an oversized image with a clear
    // message before spending an outbound call to imgbb on it.
    const approxBytes = base64Data.length * 0.75;
    if (approxBytes > 5 * 1024 * 1024) {
      return response.error(res, 'Image must be under 5MB', 400);
    }

    const settings = await firebaseService.getSettings();
    const apiKey = settings.imgbbApiKey;
    if (!apiKey) {
      logger.error('Store logo upload attempted but no imgbbApiKey is configured in settings.');
      return response.error(res, 'Logo upload is not configured. Contact support.', 503);
    }

    const params = new URLSearchParams();
    params.append('key', apiKey);
    params.append('image', base64Data);

    const imgbbRes = await axios.post('https://api.imgbb.com/1/upload', params, {
      timeout: 20000,
    });

    const url = imgbbRes.data?.data?.url;
    if (!url) {
      logger.error('imgbb upload succeeded but returned no URL:', JSON.stringify(imgbbRes.data));
      return response.error(res, 'Upload failed — try again.', 502);
    }

    return response.success(res, 'Image uploaded', { url });
  } catch (err) {
    // imgbb's own error responses (bad key, quota, invalid image) come
    // back as err.response.data — surfaced in the log for diagnosis, but
    // not verbatim to the client, since imgbb's error text may reference
    // internal details (like confirming whether the key itself is valid)
    // that shouldn't leak to a merchant's browser.
    logger.error('Store logo upload error:', err.response?.data ? JSON.stringify(err.response.data) : err.message);
    return response.error(res, 'Upload failed — try again.', 502);
  }
};

router.post('/store-logo', authenticate, blockIfBanned, blockIfImpersonating, uploadBodyLimit, handleImageUpload);

/**
 * POST /api/upload/image
 * Same behaviour as /store-logo (base64 data URL in, hosted URL out) —
 * a neutral path for other features such as Bug Bounty screenshots.
 */
router.post('/image', authenticate, blockIfBanned, blockIfImpersonating, uploadBodyLimit, handleImageUpload);

module.exports = router;

};

// ---- routes/user.js ----
__mods[72]=function(module,exports){
// routes/user.js
const express = require('express');
const router = express.Router();
const { authenticate, blockIfBanned, blockIfImpersonating } = __load(37);
const firebaseService = __load(85);
const subscriptionService = __load(97);
const response = __load(34);
const logger = __load(105);
const { body, validationResult } = require('express-validator');

router.use(authenticate, blockIfBanned);

// Themes that require Silver plan or above — checked server-side too, not
// just hidden in the UI, since profile updates are a direct API call.
// Payment Link's only theme (Aurora) is Silver+; Checkout Page's three
// (zenith/aurora-x/prism) are all free.
const PREMIUM_THEMES = ['aurora'];
const PREMIUM_PLAN_IDS = ['silver', 'gold', 'developer', 'business'];
// Checkout Page (OrvixAPI/order flow, via checkoutUrlBuilder.js): exactly
// 3 dedicated-file themes. checkout.html (the old static template) and
// every CSS-only theme that used to live there (default, nova, ember,
// emerald, obsidian) are retired — not accepted here anymore.
const CHECKOUT_THEMES = ['zenith', 'aurora-x', 'prism'];
// Payment Link (pay.html / link/index.html, via paymentLinkController.js):
// exactly 1 theme. Not really a "choice" anymore — every merchant runs
// Aurora — but still validated explicitly so a stray/legacy value can
// never be saved here by mistake.
const PAYMENT_LINK_THEMES = ['aurora'];

// PUT /api/user/profile
router.put('/profile', blockIfImpersonating, [
  body('displayName').optional().isLength({ max: 60 }).trim().escape(),
  body('phone').optional().matches(/^\d{10}$/).withMessage('Invalid phone number'),
  body('upiId').optional().matches(/^[\w.-]+@[\w.-]+$/).withMessage('Invalid UPI ID'),
  body('upiHolderName').optional({ checkFalsy: true }).isLength({ max: 100 }).trim().escape(),
  body('bankDetails').optional().isObject().withMessage('Invalid bank details'),
  body('bankDetails.accountNumber').optional({ checkFalsy: true }).matches(/^\d{9,18}$/).withMessage('Invalid account number'),
  body('bankDetails.ifscCode').optional({ checkFalsy: true }).matches(/^[A-Z]{4}0[A-Z0-9]{6}$/i).withMessage('Invalid IFSC code'),
  body('bankDetails.accountHolderName').optional({ checkFalsy: true }).isLength({ max: 100 }).trim().escape(),
  // checkoutTheme controls ONLY the OrvixAPI/order checkout flow
  // (checkoutUrlBuilder.js's check.html/check2.html/check3.html
  // routing). Payment Links (pay.html / link/index.html, via
  // paymentLinkController.js) have their OWN independent theme —
  // paymentLinkTheme, below — kept as separate settings even though
  // Payment Link is no longer a real "choice" (always Aurora).
  body('checkoutTheme').optional().isIn(CHECKOUT_THEMES).withMessage('Invalid theme'),
  body('paymentLinkTheme').optional().isIn(PAYMENT_LINK_THEMES).withMessage('Invalid theme'),
  body('checkoutThemeColor').optional({ checkFalsy: true }).matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Invalid color — use a hex code'),
  body('paymentLinkThemeColor').optional({ checkFalsy: true }).matches(/^#[0-9A-Fa-f]{6}$/).withMessage('Invalid color — use a hex code'),
  body('showOnboarding').optional().isBoolean().withMessage('Invalid value').toBoolean(),
  // Hide Intent UPI Button: checkout pages don't show the UPI app list
  // (QR only). Defaults to ON; not plan-gated.
  body('hideIntent').optional().isBoolean().withMessage('Invalid value').toBoolean(),
  // Shown top-left on the zenith theme's checkout header in place of the
  // generic store icon — an image URL only (upload happens client-side
  // via the imgbb API, this just stores whatever URL that produced, or
  // one the merchant pastes in directly).
  body('storeLogoUrl').optional({ checkFalsy: true }).isURL().withMessage('Invalid logo URL').isLength({ max: 500 }),
  // Replaces "OrvixPay Gateway"/the merchant's account name on the checkout
  // header — purely cosmetic, shown to the merchant's own customers.
  body('merchantDisplayName').optional({ checkFalsy: true }).isLength({ max: 60 }).trim().escape(),
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Logged at warn (not error) since this is a normal client-input
    // rejection, not a server fault — but we still want the exact
    // field/reason visible in Vercel logs instead of just the generic
    // "Validation failed" message the client sees.
    logger.warn(`PUT /user/profile validation failed for uid=${req.user?.uid}: ${JSON.stringify(errors.array())} | body=${JSON.stringify(req.body)}`);
    return response.error(res, 'Validation failed', 400, errors.array());
  }

  try {
    if (PREMIUM_THEMES.includes(req.body.checkoutTheme) || PREMIUM_THEMES.includes(req.body.paymentLinkTheme)) {
      const sub = await subscriptionService.getUserSubscription(req.user.uid);
      if (!PREMIUM_PLAN_IDS.includes(sub?.plan?.id)) {
        return response.error(res, 'This template needs Silver plan or above.', 403);
      }
    }

    await firebaseService.updateUserProfile(req.user.uid, req.body);
    return response.success(res, 'Profile updated successfully');
  } catch (err) {
    return response.serverError(res, err.message);
  }
});

module.exports = router;

};

// ---- routes/wallet.js ----
__mods[73]=function(module,exports){
// routes/wallet.js
const express = require('express');
const router = express.Router();
const { authenticate, blockIfBanned } = __load(37);
const walletService = __load(99);
const response = __load(34);

router.use(authenticate, blockIfBanned);

router.get('/balance', async (req, res) => {
  try {
    const [balance, bonusBalance, overBalance, zapCredit] = await Promise.all([
      walletService.getBalance(req.user.uid),
      walletService.getBonusBalance(req.user.uid),
      walletService.getOverBalance(req.user.uid),
      walletService.getZapCredit(req.user.uid),
    ]);
    return response.success(res, 'Balance fetched', { balance, bonusBalance, overBalance, zapCredit });
  } catch (err) {
    return response.serverError(res, err.message);
  }
});

/**
 * POST /api/wallet/convert-to-credit
 * Move money from Orvix Cash into Orvix Credit, 1:1, no commission — this is
 * the merchant moving their own money internally, not a customer order.
 * Body: { amount }
 */
router.post('/convert-to-credit', async (req, res) => {
  try {
    const amount = parseFloat(req.body.amount);
    if (!amount || amount <= 0) {
      return response.error(res, 'Enter a valid amount greater than ₹0');
    }

    const firebaseService = __load(85);
    const settings = await firebaseService.getSettings();
    const minPurchase = settings.minZapCreditPurchase || 25;
    if (amount < minPurchase) {
      return response.error(res, `Minimum Orvix Credit top-up is ₹${minPurchase}.`);
    }

    const balance = await walletService.getBalance(req.user.uid);
    if (balance < amount) {
      return response.error(res, `Insufficient Orvix Cash. Available: ₹${balance.toFixed(2)}`);
    }

    await walletService.debitWallet(req.user.uid, amount, 'Converted to Orvix Credit');
    const newCredit = await walletService.creditZapCredit(req.user.uid, amount, 'Converted from Orvix Cash');
    const newBalance = await walletService.getBalance(req.user.uid);

    return response.success(res, 'Converted to Orvix Credit', { zapCredit: newCredit, balance: newBalance });
  } catch (err) {
    if (err.message === 'INSUFFICIENT_BALANCE') {
      return response.error(res, 'Insufficient Orvix Cash balance.');
    }
    return response.serverError(res, err.message);
  }
});

module.exports = router;

};

// ---- routes/webhook.js ----
__mods[74]=function(module,exports){
// routes/webhook.js
const express = require('express');
const router = express.Router();
const { handleZapWebhook } = __load(107);

// Zap UPI POSTs to this on every payment status change
// No JWT auth - Zap sends this directly
router.post('/zap', handleZapWebhook);

module.exports = router;

};

// ---- routes/widgetAssets.js ----
__mods[75]=function(module,exports){
// Serves the merchant-embeddable widget scripts from the backend (new orvixpay-* names + legacy zappay-* aliases).
const express = require('express');
const router = express.Router();
const BAKED_BASE = 'https://orvixpay-kslj.onrender.com';
const FILES = {
  "/orvixpay-pay.js": "/*!\n * OrvixPay.js — embed OrvixPay checkout on your own website\n * Full docs: Developer Portal -> API Integration (api.html) in your OrvixPay dashboard.\n *\n * Usage:\n *   <script src=\"https://orvixpay.vcaura.xyz/orvixpay-pay.js\"></script>\n *   <script>\n *     OrvixPay.setCallbacks({\n *       onSuccess: (order) => alert('Paid! Order ' + order.order_id),\n *       onFailed:  (order) => alert('Payment failed'),\n *       onTimeout: (order) => alert('Payment timed out'),\n *     });\n *     OrvixPay.createOrder({\n *       orvix_api: 'YOUR_ORVIXAPI_KEY',\n *       amount: 100,\n *       title: 'Order #123',\n *     });\n *   </script>\n *\n * BUGFIX (this version): earlier builds derived the backend URL from this\n * script's OWN <script src> (\"getApiBase\" scanned document.scripts for a\n * tag containing 'orvixpay-pay.js' and used everything before that as the\n * API base). That's wrong for this project's setup — this file is hosted\n * on the FRONTEND domain, but the API lives on a SEPARATE backend domain\n * — so it silently called the wrong origin (or, if the tag didn't match\n * for any reason — inlined code, a bundler, a proxy, a sandboxed test\n * page — silently fell back to a relative URL against whatever page\n * embedded it). Either way: \"TypeError: Failed to fetch\", 100% of the\n * time, regardless of who wrote the integration. Fixed by hardcoding the\n * real backend origin below — no detection, no guessing, no silent\n * failure mode. If OrvixPay's backend ever moves to a new domain, update\n * the single constant below (or use the data-api override).\n */\n(function (global) {\n  // OrvixPay's backend. This is intentionally NOT derived from where this\n  // widget file itself is hosted (that's your frontend) — the API is a\n  // separate server. Update this one line if the backend domain changes.\n  const DEFAULT_API_BASE = 'https://orvixpay-kslj.onrender.com';\n\n  function getApiBase() {\n    // Optional explicit override, e.g.:\n    // <script src=\".../orvixpay-pay.js\" data-api=\"https://api.yourdomain.com\"></script>\n    const scripts = document.getElementsByTagName('script');\n    for (let i = 0; i < scripts.length; i++) {\n      const s = scripts[i];\n      if (s.src && s.src.indexOf('orvixpay-pay.js') !== -1 && s.dataset && s.dataset.api) {\n        return s.dataset.api.replace(/\\/+$/, '');\n      }\n    }\n    return DEFAULT_API_BASE;\n  }\n\n  const API_BASE = getApiBase();\n  const POLL_INTERVAL_MS = 2500;\n  const MAX_POLLS = 48; // ~2 minutes\n\n  let callbacks = { onSuccess: null, onFailed: null, onTimeout: null };\n  let popupRef = null;\n  let pollTimer = null;\n\n  function stopPolling() {\n    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }\n  }\n\n  function closePopup() {\n    try { if (popupRef && !popupRef.closed) popupRef.close(); } catch (e) {}\n    popupRef = null;\n  }\n\n  function poll(orvixApiKey, orderId, amount) {\n    let attempts = 0;\n    pollTimer = setInterval(async function () {\n      attempts++;\n      // If the customer closed the payment window themselves, give the\n      // backend a couple more checks (the webhook may still land a\n      // moment later) before giving up.\n      const popupClosed = !popupRef || popupRef.closed;\n\n      try {\n        const res = await fetch(`${API_BASE}/api/developer/order-status/${orderId}`, {\n          method: 'GET',\n          headers: { 'X-OrvixAPI-Key': orvixApiKey },\n        });\n        const data = await res.json();\n        const status = data && data.data && data.data.status;\n\n        if (status === 'success') {\n          stopPolling(); closePopup();\n          callbacks.onSuccess && callbacks.onSuccess({ order_id: orderId, amount });\n          return;\n        }\n        if (status === 'failed') {\n          stopPolling(); closePopup();\n          callbacks.onFailed && callbacks.onFailed({ order_id: orderId, amount });\n          return;\n        }\n      } catch (e) { /* network hiccup — keep polling */ }\n\n      if (popupClosed && attempts > 2) {\n        stopPolling();\n        callbacks.onTimeout && callbacks.onTimeout({ order_id: orderId, amount });\n        return;\n      }\n      if (attempts >= MAX_POLLS) {\n        stopPolling(); closePopup();\n        callbacks.onTimeout && callbacks.onTimeout({ order_id: orderId, amount });\n      }\n    }, POLL_INTERVAL_MS);\n  }\n\n  const OrvixPay = {\n    /**\n     * Register what happens after a payment resolves. Call this once,\n     * anywhere on the page, before createOrder().\n     */\n    setCallbacks(cb) {\n      callbacks = Object.assign({}, callbacks, cb || {});\n    },\n\n    /**\n     * Create an order and open the OrvixPay checkout as a popup.\n     * opts: { orvix_api, amount, title?, customer_mobile?, redirect_url? }\n     * amount must be between ₹1 and ₹5,000.\n     *\n     * BUGFIX: this widget always polls order-status itself (see poll()\n     * above) instead of relying on Zap's embedded-overlay redirect\n     * handling, but it never told the backend where the customer should\n     * land after paying. Without a redirect_url, the backend/gateway\n     * fell back to OrvixPay's OWN site as the redirect target — so a paid\n     * customer could end up bounced to orvixpay.vcaura.xyz instead of back to\n     * this merchant's page. Pass redirect_url (defaults to the current\n     * page) so the customer always comes back here.\n     */\n    async createOrder(opts) {\n      opts = opts || {};\n      if (!opts.orvix_api) { console.error('OrvixPay.js: orvix_api key is required'); return; }\n      if (!opts.amount) { console.error('OrvixPay.js: amount is required'); return; }\n\n      try {\n        const res = await fetch(`${API_BASE}/api/developer/create-order`, {\n          method: 'POST',\n          headers: { 'Content-Type': 'application/json' },\n          body: JSON.stringify({\n            orvix_api: opts.orvix_api,\n            amount: opts.amount,\n            title: opts.title || '',\n            customer_mobile: opts.customer_mobile || '',\n            redirect_url: opts.redirect_url || window.location.href,\n            useEmbedded: true,\n          }),\n        });\n        const data = await res.json();\n\n        if (!data.success) {\n          console.error('OrvixPay.js:', data.message);\n          callbacks.onFailed && callbacks.onFailed({ error: data.message });\n          return;\n        }\n\n        const { order_id, payment_url, amount } = data.data;\n        popupRef = window.open(payment_url, 'OrvixPayCheckout', 'width=430,height=700,menubar=no,toolbar=no');\n        if (!popupRef) {\n          // Popup blocked by the browser — fall back to a same-tab redirect.\n          window.location.href = payment_url;\n          return;\n        }\n        poll(opts.orvix_api, order_id, amount);\n      } catch (e) {\n        console.error('OrvixPay.js: network error creating order', e);\n        callbacks.onFailed && callbacks.onFailed({ error: 'network_error' });\n      }\n    },\n  };\n\n  global.OrvixPay = OrvixPay;\n  global.ZapPay = OrvixPay; // backwards-compatible alias\n})(window);\n",
  "/zappay-pay.js": "/*!\n * OrvixPay.js — embed OrvixPay checkout on your own website\n * Full docs: Developer Portal -> API Integration (api.html) in your OrvixPay dashboard.\n *\n * Usage:\n *   <script src=\"https://orvixpay.vcaura.xyz/orvixpay-pay.js\"></script>\n *   <script>\n *     OrvixPay.setCallbacks({\n *       onSuccess: (order) => alert('Paid! Order ' + order.order_id),\n *       onFailed:  (order) => alert('Payment failed'),\n *       onTimeout: (order) => alert('Payment timed out'),\n *     });\n *     OrvixPay.createOrder({\n *       orvix_api: 'YOUR_ORVIXAPI_KEY',\n *       amount: 100,\n *       title: 'Order #123',\n *     });\n *   </script>\n *\n * BUGFIX (this version): earlier builds derived the backend URL from this\n * script's OWN <script src> (\"getApiBase\" scanned document.scripts for a\n * tag containing 'orvixpay-pay.js' and used everything before that as the\n * API base). That's wrong for this project's setup — this file is hosted\n * on the FRONTEND domain, but the API lives on a SEPARATE backend domain\n * — so it silently called the wrong origin (or, if the tag didn't match\n * for any reason — inlined code, a bundler, a proxy, a sandboxed test\n * page — silently fell back to a relative URL against whatever page\n * embedded it). Either way: \"TypeError: Failed to fetch\", 100% of the\n * time, regardless of who wrote the integration. Fixed by hardcoding the\n * real backend origin below — no detection, no guessing, no silent\n * failure mode. If OrvixPay's backend ever moves to a new domain, update\n * the single constant below (or use the data-api override).\n */\n(function (global) {\n  // OrvixPay's backend. This is intentionally NOT derived from where this\n  // widget file itself is hosted (that's your frontend) — the API is a\n  // separate server. Update this one line if the backend domain changes.\n  const DEFAULT_API_BASE = 'https://orvixpay-kslj.onrender.com';\n\n  function getApiBase() {\n    // Optional explicit override, e.g.:\n    // <script src=\".../orvixpay-pay.js\" data-api=\"https://api.yourdomain.com\"></script>\n    const scripts = document.getElementsByTagName('script');\n    for (let i = 0; i < scripts.length; i++) {\n      const s = scripts[i];\n      if (s.src && s.src.indexOf('orvixpay-pay.js') !== -1 && s.dataset && s.dataset.api) {\n        return s.dataset.api.replace(/\\/+$/, '');\n      }\n    }\n    return DEFAULT_API_BASE;\n  }\n\n  const API_BASE = getApiBase();\n  const POLL_INTERVAL_MS = 2500;\n  const MAX_POLLS = 48; // ~2 minutes\n\n  let callbacks = { onSuccess: null, onFailed: null, onTimeout: null };\n  let popupRef = null;\n  let pollTimer = null;\n\n  function stopPolling() {\n    if (pollTimer) { clearInterval(pollTimer); pollTimer = null; }\n  }\n\n  function closePopup() {\n    try { if (popupRef && !popupRef.closed) popupRef.close(); } catch (e) {}\n    popupRef = null;\n  }\n\n  function poll(orvixApiKey, orderId, amount) {\n    let attempts = 0;\n    pollTimer = setInterval(async function () {\n      attempts++;\n      // If the customer closed the payment window themselves, give the\n      // backend a couple more checks (the webhook may still land a\n      // moment later) before giving up.\n      const popupClosed = !popupRef || popupRef.closed;\n\n      try {\n        const res = await fetch(`${API_BASE}/api/developer/order-status/${orderId}`, {\n          method: 'GET',\n          headers: { 'X-OrvixAPI-Key': orvixApiKey },\n        });\n        const data = await res.json();\n        const status = data && data.data && data.data.status;\n\n        if (status === 'success') {\n          stopPolling(); closePopup();\n          callbacks.onSuccess && callbacks.onSuccess({ order_id: orderId, amount });\n          return;\n        }\n        if (status === 'failed') {\n          stopPolling(); closePopup();\n          callbacks.onFailed && callbacks.onFailed({ order_id: orderId, amount });\n          return;\n        }\n      } catch (e) { /* network hiccup — keep polling */ }\n\n      if (popupClosed && attempts > 2) {\n        stopPolling();\n        callbacks.onTimeout && callbacks.onTimeout({ order_id: orderId, amount });\n        return;\n      }\n      if (attempts >= MAX_POLLS) {\n        stopPolling(); closePopup();\n        callbacks.onTimeout && callbacks.onTimeout({ order_id: orderId, amount });\n      }\n    }, POLL_INTERVAL_MS);\n  }\n\n  const OrvixPay = {\n    /**\n     * Register what happens after a payment resolves. Call this once,\n     * anywhere on the page, before createOrder().\n     */\n    setCallbacks(cb) {\n      callbacks = Object.assign({}, callbacks, cb || {});\n    },\n\n    /**\n     * Create an order and open the OrvixPay checkout as a popup.\n     * opts: { orvix_api, amount, title?, customer_mobile?, redirect_url? }\n     * amount must be between ₹1 and ₹5,000.\n     *\n     * BUGFIX: this widget always polls order-status itself (see poll()\n     * above) instead of relying on Zap's embedded-overlay redirect\n     * handling, but it never told the backend where the customer should\n     * land after paying. Without a redirect_url, the backend/gateway\n     * fell back to OrvixPay's OWN site as the redirect target — so a paid\n     * customer could end up bounced to orvixpay.vcaura.xyz instead of back to\n     * this merchant's page. Pass redirect_url (defaults to the current\n     * page) so the customer always comes back here.\n     */\n    async createOrder(opts) {\n      opts = opts || {};\n      if (!opts.orvix_api) { console.error('OrvixPay.js: orvix_api key is required'); return; }\n      if (!opts.amount) { console.error('OrvixPay.js: amount is required'); return; }\n\n      try {\n        const res = await fetch(`${API_BASE}/api/developer/create-order`, {\n          method: 'POST',\n          headers: { 'Content-Type': 'application/json' },\n          body: JSON.stringify({\n            orvix_api: opts.orvix_api,\n            amount: opts.amount,\n            title: opts.title || '',\n            customer_mobile: opts.customer_mobile || '',\n            redirect_url: opts.redirect_url || window.location.href,\n            useEmbedded: true,\n          }),\n        });\n        const data = await res.json();\n\n        if (!data.success) {\n          console.error('OrvixPay.js:', data.message);\n          callbacks.onFailed && callbacks.onFailed({ error: data.message });\n          return;\n        }\n\n        const { order_id, payment_url, amount } = data.data;\n        popupRef = window.open(payment_url, 'OrvixPayCheckout', 'width=430,height=700,menubar=no,toolbar=no');\n        if (!popupRef) {\n          // Popup blocked by the browser — fall back to a same-tab redirect.\n          window.location.href = payment_url;\n          return;\n        }\n        poll(opts.orvix_api, order_id, amount);\n      } catch (e) {\n        console.error('OrvixPay.js: network error creating order', e);\n        callbacks.onFailed && callbacks.onFailed({ error: 'network_error' });\n      }\n    },\n  };\n\n  global.OrvixPay = OrvixPay;\n  global.ZapPay = OrvixPay; // backwards-compatible alias\n})(window);\n",
  "/orvixpay-checkout-sdk.js": "/*!\n * OrvixPay Checkout SDK v1.0\n * ----------------------------------------------------------------------\n * Lets a merchant build their OWN checkout UI (own layout, own steps,\n * own branding) while OrvixPay supplies the data: a UPI deep-link to turn\n * into a QR code, live order status, and an optional manual UTR submit.\n *\n * This file renders NOTHING by itself and does not redirect the\n * customer anywhere — it is a thin client around OrvixPay's public,\n * no-API-key endpoints, meant to be dropped into a merchant's own page\n * and driven from their own JS.\n *\n * ── IMPORTANT: where orders get CREATED ─────────────────────────────\n * Creating an order (POST /api/developer/create-order) requires your\n * SECRET OrvixAPI key and MUST happen on YOUR OWN SERVER — never in this\n * browser file. Putting your API key in client-side JS means anyone\n * who views your page's source can read it and create orders billed to\n * your account. The usual flow is:\n *\n *   1. Customer clicks \"Pay\" on your page.\n *   2. Your page calls YOUR OWN backend endpoint (e.g. POST /pay).\n *   3. Your backend calls OrvixPay's create-order API with your secret\n *      key, and returns { order_id, upi_id, qr_string, amount } to\n *      your page.\n *   4. Your page hands that to OrvixPayCheckout.renderQR(...) and\n *      OrvixPayCheckout.pollStatus(...) below.\n *\n * Steps 1–3 are NOT part of this file, by design (they can't safely be:\n * they need your secret key). See the \"Create an order\" section of the\n * docs for a ready-to-copy server-side example.\n *\n * Everything in THIS file only ever talks to OrvixPay's PUBLIC endpoints\n * (no key required):\n *   GET  /api/developer/public-order-status/:orderId\n *   GET  /api/developer/public-order-peek/:orderId\n *   POST /api/developer/verify-utr\n *   POST /api/developer/cancel-order\n *\n * Dependency: QRCode.js (for rendering the UPI deep-link as a QR image).\n * Load it before this file:\n *   <script src=\"https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js\"></script>\n * ----------------------------------------------------------------------\n */\n(function (global) {\n  'use strict';\n\n  const DEFAULT_BASE_URL = 'https://orvixpay-kslj.onrender.com';\n\n  function OrvixPayCheckout(options) {\n    options = options || {};\n    this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\\/+$/, '');\n    this._pollTimer = null;\n  }\n\n  async function apiGet(url) {\n    const res = await fetch(url, { method: 'GET' });\n    let data;\n    try { data = await res.json(); } catch (e) { data = null; }\n    if (!res.ok || !data || data.success === false) {\n      const msg = (data && data.message) || `Request failed (${res.status})`;\n      throw new Error(msg);\n    }\n    return data.data !== undefined ? data.data : data;\n  }\n\n  async function apiPost(url, body) {\n    const res = await fetch(url, {\n      method: 'POST',\n      headers: { 'Content-Type': 'application/json' },\n      body: JSON.stringify(body || {}),\n    });\n    let data;\n    try { data = await res.json(); } catch (e) { data = null; }\n    if (!res.ok || !data || data.success === false) {\n      const msg = (data && data.message) || `Request failed (${res.status})`;\n      throw new Error(msg);\n    }\n    return data.data !== undefined ? data.data : data;\n  }\n\n  /**\n   * Renders a UPI deep-link (the `qr_string` your server got back from\n   * create-order) as a QR code image inside the given container.\n   *\n   * @param {string|HTMLElement} target  - element or element id to render into\n   * @param {string} qrString            - the upi://pay?... string from create-order\n   * @param {object} [opts]              - { size } in px, default 220\n   */\n  OrvixPayCheckout.prototype.renderQR = function (target, qrString, opts) {\n    opts = opts || {};\n    const el = typeof target === 'string' ? document.getElementById(target) : target;\n    if (!el) throw new Error('OrvixPayCheckout.renderQR: target element not found');\n    if (!qrString) throw new Error('OrvixPayCheckout.renderQR: qrString is empty — this order has no renderable UPI link (see docs: \"wallet\"-routed orders fall back to payment_url instead)');\n    if (typeof QRCode === 'undefined') throw new Error('OrvixPayCheckout.renderQR: QRCode.js is not loaded. Add <script src=\"https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js\"></script> before this file.');\n\n    el.innerHTML = '';\n    const size = opts.size || 220;\n    new QRCode(el, {\n      text: qrString,\n      width: size,\n      height: size,\n      colorDark: opts.colorDark || '#000000',\n      colorLight: opts.colorLight || '#ffffff',\n      correctLevel: QRCode.CorrectLevel.H,\n    });\n    return el;\n  };\n\n  /**\n   * One-off status check. No API key needed.\n   * Resolves to { order_id, status, amount, utr, payerName }\n   * status is one of: pending | success | failed | timeout | cancelled | ambiguous\n   */\n  OrvixPayCheckout.prototype.getStatus = function (orderId) {\n    return apiGet(`${this.baseUrl}/api/developer/public-order-status/${encodeURIComponent(orderId)}`);\n  };\n\n  /**\n   * Starts polling order status on an interval until it resolves to a\n   * terminal state (success / failed / timeout / cancelled), or you call\n   * .stopPolling(). Each status fetch also triggers the server to\n   * re-check the merchant's mailbox for a matching payment, so polling\n   * IS how auto-verification actually happens — this is not just a\n   * read-only loop.\n   *\n   * @param {string} orderId\n   * @param {object} callbacks - { onUpdate(status), onSuccess(status), onFailed(status), onError(err) }\n   * @param {object} [opts]    - { intervalMs } default 3000\n   */\n  OrvixPayCheckout.prototype.pollStatus = function (orderId, callbacks, opts) {\n    callbacks = callbacks || {};\n    opts = opts || {};\n    const intervalMs = opts.intervalMs || 3000;\n    const terminal = new Set(['success', 'failed', 'timeout', 'cancelled']);\n\n    this.stopPolling();\n\n    const tick = async () => {\n      try {\n        const data = await this.getStatus(orderId);\n        if (callbacks.onUpdate) callbacks.onUpdate(data);\n\n        if (terminal.has(data.status)) {\n          this.stopPolling();\n          if (data.status === 'success' && callbacks.onSuccess) callbacks.onSuccess(data);\n          if (data.status !== 'success' && callbacks.onFailed) callbacks.onFailed(data);\n        }\n      } catch (err) {\n        if (callbacks.onError) callbacks.onError(err);\n      }\n    };\n\n    tick(); // immediate first check, then on the interval\n    this._pollTimer = setInterval(tick, intervalMs);\n  };\n\n  OrvixPayCheckout.prototype.stopPolling = function () {\n    if (this._pollTimer) {\n      clearInterval(this._pollTimer);\n      this._pollTimer = null;\n    }\n  };\n\n  /**\n   * Optional manual fallback: lets the customer paste in their UPI\n   * transaction reference (UTR) if auto-verification hasn't caught up.\n   *\n   * ── Trust note (read before using this in production) ──────────────\n   * This endpoint currently marks the order 'success' once a UTR string\n   * is submitted — it does NOT cross-check that UTR against the\n   * merchant's mailbox before doing so. That means, as it stands today,\n   * a customer could type in a made-up reference and have the order\n   * marked paid. Treat this as a convenience for a trusted/internal\n   * testing flow, or pair it with your OWN server-side verification\n   * (e.g. checking the UTR against your bank statement) before you rely\n   * on it for real transactions. Auto-verification via pollStatus()\n   * above is the trustworthy path; this is a manual escape hatch, not a\n   * substitute for it.\n   */\n  OrvixPayCheckout.prototype.submitUtr = function (orderId, utr) {\n    return apiPost(`${this.baseUrl}/api/developer/verify-utr`, { orderId, utr });\n  };\n\n  /** Non-committing peek at the latest matching email, even while still pending. */\n  OrvixPayCheckout.prototype.peek = function (orderId) {\n    return apiGet(`${this.baseUrl}/api/developer/public-order-peek/${encodeURIComponent(orderId)}`);\n  };\n\n  /** Lets the customer explicitly cancel a pending order. */\n  OrvixPayCheckout.prototype.cancelOrder = function (orderId) {\n    return apiPost(`${this.baseUrl}/api/developer/cancel-order`, { orderId });\n  };\n\n  global.OrvixPayCheckout = OrvixPayCheckout;\n  global.ZapPayCheckout = OrvixPayCheckout; // backwards-compatible alias\n})(typeof window !== 'undefined' ? window : this);\n",
  "/zappay-checkout-sdk.js": "/*!\n * OrvixPay Checkout SDK v1.0\n * ----------------------------------------------------------------------\n * Lets a merchant build their OWN checkout UI (own layout, own steps,\n * own branding) while OrvixPay supplies the data: a UPI deep-link to turn\n * into a QR code, live order status, and an optional manual UTR submit.\n *\n * This file renders NOTHING by itself and does not redirect the\n * customer anywhere — it is a thin client around OrvixPay's public,\n * no-API-key endpoints, meant to be dropped into a merchant's own page\n * and driven from their own JS.\n *\n * ── IMPORTANT: where orders get CREATED ─────────────────────────────\n * Creating an order (POST /api/developer/create-order) requires your\n * SECRET OrvixAPI key and MUST happen on YOUR OWN SERVER — never in this\n * browser file. Putting your API key in client-side JS means anyone\n * who views your page's source can read it and create orders billed to\n * your account. The usual flow is:\n *\n *   1. Customer clicks \"Pay\" on your page.\n *   2. Your page calls YOUR OWN backend endpoint (e.g. POST /pay).\n *   3. Your backend calls OrvixPay's create-order API with your secret\n *      key, and returns { order_id, upi_id, qr_string, amount } to\n *      your page.\n *   4. Your page hands that to OrvixPayCheckout.renderQR(...) and\n *      OrvixPayCheckout.pollStatus(...) below.\n *\n * Steps 1–3 are NOT part of this file, by design (they can't safely be:\n * they need your secret key). See the \"Create an order\" section of the\n * docs for a ready-to-copy server-side example.\n *\n * Everything in THIS file only ever talks to OrvixPay's PUBLIC endpoints\n * (no key required):\n *   GET  /api/developer/public-order-status/:orderId\n *   GET  /api/developer/public-order-peek/:orderId\n *   POST /api/developer/verify-utr\n *   POST /api/developer/cancel-order\n *\n * Dependency: QRCode.js (for rendering the UPI deep-link as a QR image).\n * Load it before this file:\n *   <script src=\"https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js\"></script>\n * ----------------------------------------------------------------------\n */\n(function (global) {\n  'use strict';\n\n  const DEFAULT_BASE_URL = 'https://orvixpay-kslj.onrender.com';\n\n  function OrvixPayCheckout(options) {\n    options = options || {};\n    this.baseUrl = (options.baseUrl || DEFAULT_BASE_URL).replace(/\\/+$/, '');\n    this._pollTimer = null;\n  }\n\n  async function apiGet(url) {\n    const res = await fetch(url, { method: 'GET' });\n    let data;\n    try { data = await res.json(); } catch (e) { data = null; }\n    if (!res.ok || !data || data.success === false) {\n      const msg = (data && data.message) || `Request failed (${res.status})`;\n      throw new Error(msg);\n    }\n    return data.data !== undefined ? data.data : data;\n  }\n\n  async function apiPost(url, body) {\n    const res = await fetch(url, {\n      method: 'POST',\n      headers: { 'Content-Type': 'application/json' },\n      body: JSON.stringify(body || {}),\n    });\n    let data;\n    try { data = await res.json(); } catch (e) { data = null; }\n    if (!res.ok || !data || data.success === false) {\n      const msg = (data && data.message) || `Request failed (${res.status})`;\n      throw new Error(msg);\n    }\n    return data.data !== undefined ? data.data : data;\n  }\n\n  /**\n   * Renders a UPI deep-link (the `qr_string` your server got back from\n   * create-order) as a QR code image inside the given container.\n   *\n   * @param {string|HTMLElement} target  - element or element id to render into\n   * @param {string} qrString            - the upi://pay?... string from create-order\n   * @param {object} [opts]              - { size } in px, default 220\n   */\n  OrvixPayCheckout.prototype.renderQR = function (target, qrString, opts) {\n    opts = opts || {};\n    const el = typeof target === 'string' ? document.getElementById(target) : target;\n    if (!el) throw new Error('OrvixPayCheckout.renderQR: target element not found');\n    if (!qrString) throw new Error('OrvixPayCheckout.renderQR: qrString is empty — this order has no renderable UPI link (see docs: \"wallet\"-routed orders fall back to payment_url instead)');\n    if (typeof QRCode === 'undefined') throw new Error('OrvixPayCheckout.renderQR: QRCode.js is not loaded. Add <script src=\"https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js\"></script> before this file.');\n\n    el.innerHTML = '';\n    const size = opts.size || 220;\n    new QRCode(el, {\n      text: qrString,\n      width: size,\n      height: size,\n      colorDark: opts.colorDark || '#000000',\n      colorLight: opts.colorLight || '#ffffff',\n      correctLevel: QRCode.CorrectLevel.H,\n    });\n    return el;\n  };\n\n  /**\n   * One-off status check. No API key needed.\n   * Resolves to { order_id, status, amount, utr, payerName }\n   * status is one of: pending | success | failed | timeout | cancelled | ambiguous\n   */\n  OrvixPayCheckout.prototype.getStatus = function (orderId) {\n    return apiGet(`${this.baseUrl}/api/developer/public-order-status/${encodeURIComponent(orderId)}`);\n  };\n\n  /**\n   * Starts polling order status on an interval until it resolves to a\n   * terminal state (success / failed / timeout / cancelled), or you call\n   * .stopPolling(). Each status fetch also triggers the server to\n   * re-check the merchant's mailbox for a matching payment, so polling\n   * IS how auto-verification actually happens — this is not just a\n   * read-only loop.\n   *\n   * @param {string} orderId\n   * @param {object} callbacks - { onUpdate(status), onSuccess(status), onFailed(status), onError(err) }\n   * @param {object} [opts]    - { intervalMs } default 3000\n   */\n  OrvixPayCheckout.prototype.pollStatus = function (orderId, callbacks, opts) {\n    callbacks = callbacks || {};\n    opts = opts || {};\n    const intervalMs = opts.intervalMs || 3000;\n    const terminal = new Set(['success', 'failed', 'timeout', 'cancelled']);\n\n    this.stopPolling();\n\n    const tick = async () => {\n      try {\n        const data = await this.getStatus(orderId);\n        if (callbacks.onUpdate) callbacks.onUpdate(data);\n\n        if (terminal.has(data.status)) {\n          this.stopPolling();\n          if (data.status === 'success' && callbacks.onSuccess) callbacks.onSuccess(data);\n          if (data.status !== 'success' && callbacks.onFailed) callbacks.onFailed(data);\n        }\n      } catch (err) {\n        if (callbacks.onError) callbacks.onError(err);\n      }\n    };\n\n    tick(); // immediate first check, then on the interval\n    this._pollTimer = setInterval(tick, intervalMs);\n  };\n\n  OrvixPayCheckout.prototype.stopPolling = function () {\n    if (this._pollTimer) {\n      clearInterval(this._pollTimer);\n      this._pollTimer = null;\n    }\n  };\n\n  /**\n   * Optional manual fallback: lets the customer paste in their UPI\n   * transaction reference (UTR) if auto-verification hasn't caught up.\n   *\n   * ── Trust note (read before using this in production) ──────────────\n   * This endpoint currently marks the order 'success' once a UTR string\n   * is submitted — it does NOT cross-check that UTR against the\n   * merchant's mailbox before doing so. That means, as it stands today,\n   * a customer could type in a made-up reference and have the order\n   * marked paid. Treat this as a convenience for a trusted/internal\n   * testing flow, or pair it with your OWN server-side verification\n   * (e.g. checking the UTR against your bank statement) before you rely\n   * on it for real transactions. Auto-verification via pollStatus()\n   * above is the trustworthy path; this is a manual escape hatch, not a\n   * substitute for it.\n   */\n  OrvixPayCheckout.prototype.submitUtr = function (orderId, utr) {\n    return apiPost(`${this.baseUrl}/api/developer/verify-utr`, { orderId, utr });\n  };\n\n  /** Non-committing peek at the latest matching email, even while still pending. */\n  OrvixPayCheckout.prototype.peek = function (orderId) {\n    return apiGet(`${this.baseUrl}/api/developer/public-order-peek/${encodeURIComponent(orderId)}`);\n  };\n\n  /** Lets the customer explicitly cancel a pending order. */\n  OrvixPayCheckout.prototype.cancelOrder = function (orderId) {\n    return apiPost(`${this.baseUrl}/api/developer/cancel-order`, { orderId });\n  };\n\n  global.OrvixPayCheckout = OrvixPayCheckout;\n  global.ZapPayCheckout = OrvixPayCheckout; // backwards-compatible alias\n})(typeof window !== 'undefined' ? window : this);\n",
};
Object.keys(FILES).forEach((p) => {
  router.get(p, (req, res) => {
    res.set({
      'Content-Type': 'application/javascript; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
      'Access-Control-Allow-Origin': '*',
      'Cross-Origin-Resource-Policy': 'cross-origin',
    });
    // The scripts default to "the backend that served them": swap the baked-in address for
    // this server's own public origin, so moving the backend never needs a code change.
    const origin = (process.env.API_PUBLIC_URL || ((req.headers['x-forwarded-proto'] || req.protocol) + '://' + req.get('host'))).replace(/\/+$/, '');
    res.send(FILES[p].split(BAKED_BASE).join(origin));
  });
});
module.exports = router;

};

// ---- routes/withdrawal.js ----
__mods[76]=function(module,exports){
// routes/withdrawal.js
const express = require('express');
const router = express.Router();
const { requestWithdrawal, getWithdrawalHistory, requestWithdrawalValidation } = __load(32);
const { authenticate, blockIfBanned, blockIfImpersonating } = __load(37);
const { withdrawalLimiter } = __load(40);

router.use(authenticate, blockIfBanned);

router.post('/request', blockIfImpersonating, withdrawalLimiter, requestWithdrawalValidation, requestWithdrawal);
router.get('/history', getWithdrawalHistory);

module.exports = router;

};

// ---- server.js ----
__mods[77]=function(module,exports){
// server.js - OrvixPay Backend
require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const helmet  = require('helmet');
const morgan  = require('morgan');

const logger = __load(105);

// Initialize Firebase — errors are logged but don't crash the server
const { initializeFirebase, admin: fbAdmin } = __load(33);
initializeFirebase();

// Credential self-check: prints the real reason behind "FIREBASE WARNING: {}"
if (fbAdmin.apps.length) {
  // wrapped: a malformed key throws synchronously and must not crash the server
  Promise.resolve()
    .then(() => fbAdmin.app().options.credential.getAccessToken())
    .then(() => logger.info('✅ Firebase credential OK'))
    .catch((e) => logger.error('❌ Firebase credential error: ' + e.message));
}

// ── One-time seed of default data (idempotent — skips anything that
// already exists) ──
// IMPORTANT: this must run at MODULE LOAD TIME, not as request middleware.
// It previously ran as an app.use() middleware registered AFTER the 404/
// error handlers below — which made it structurally unreachable: any
// matched API route sends its own response and ends the cycle before
// ever reaching it, and any unmatched route hits notFoundHandler (also
// registered earlier) first. Net effect: it never ran in production at
// all, which is why WELCM5 (added to DEFAULT_PROMO_CODES after the last
// local dev run) was never actually written to the database.
(async () => {
  try {
    const { seedDefaultPlans } = __load(97);
    await seedDefaultPlans();
    const { seedDefaultPromoCodes } = __load(92);
    await seedDefaultPromoCodes();
    logger.info('✅ Default plans & promo codes seed check complete');
  } catch (e) {
    logger.error('Seed error: ' + e.message);
  }
})();

const app = express();

// Vercel's edge network sits in front of this function and adds exactly one
// X-Forwarded-For hop before invoking it. Without telling Express to trust
// that one hop, express-rate-limit (used below) sees the X-Forwarded-For
// header, considers it untrusted, and THROWS a ValidationError on every
// single /api/* request — which crashes the whole serverless function
// (500 FUNCTION_INVOCATION_FAILED). This must be set before the rate
// limiter middleware is registered.
app.set('trust proxy', 1);

// Security
app.use(helmet({ crossOriginEmbedderPolicy: false, contentSecurityPolicy: false }));

// CORS
// Normalize origins (strip trailing slash, lowercase) so a Vercel env var
// like "https://YOUR-OTHER-DOMAIN.com/" still matches the browser's actual
// Origin header "https://YOUR-OTHER-DOMAIN.com" (browsers never send a trailing
// slash). A mismatch here causes fetch() to fail with a generic, unhelpful
// "Failed to fetch" — the browser hides the real CORS reason from JS.
const normalizeOrigin = (o) => (o || '').trim().toLowerCase().replace(/\/+$/, '');
// "www.YOUR-DOMAIN.com" and "YOUR-DOMAIN.com" are the same site to a visitor, but
// FRONTEND_URL only ever holds one spelling — whichever one a browser's
// Origin header doesn't match gets silently CORS-rejected, which is what
// broke the site when Google indexed/linked the www version but
// FRONTEND_URL only listed the bare domain. Stripping "www." from both
// sides before comparing makes either spelling work regardless of which
// one is actually configured.
const stripWww = (o) => o.replace(/^(https?:\/\/)www\./, '$1');
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(',').map(normalizeOrigin)
  : ['*'];
// The live website is always allowed, even if FRONTEND_URL is missing it
allowedOrigins.push('https://yadippay.infy.click', 'http://yadippay.infy.click');

const dashboardCors = cors({
  origin: (origin, cb) => {
    const normalizedOrigin = normalizeOrigin(origin);
    const isAllowed = !origin
      || allowedOrigins.includes('*')
      || allowedOrigins.includes(normalizedOrigin)
      || allowedOrigins.some((a) => stripWww(a) === stripWww(normalizedOrigin));
    if (isAllowed) {
      cb(null, true);
    } else {
      logger.warn(`CORS rejected origin: "${origin}" — allowed: ${JSON.stringify(allowedOrigins)}`);
      cb(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
});

// OrvixAPI (Developer Portal) routes are called directly from a MERCHANT'S
// OWN website/app/server — any origin, not just our own frontend — so
// they get their own fully-open CORS instead of the dashboard's origin
// allowlist. No cookies/credentials ride on this door (auth is the
// zap_api key itself, checked inside the route), so opening the origin
// here doesn't widen the dashboard's own attack surface.
//
// NOTE: only the merchant-key-authenticated endpoints (create-order,
// order-status) belong on this open door. /api/developer/token and
// /token/regenerate are called by OUR OWN dashboard (index.html) using
// the user's JWT in an `Authorization` header — they must go through
// dashboardCors instead, because developerCors's allowedHeaders list
// below doesn't include `Authorization`. Routing them through
// developerCors made the browser's CORS preflight for GET
// /api/developer/token fail (Authorization not allowed), which surfaced
// in the UI as a generic "Network error: Could not connect to the
// backend server" on the Developer Portal page.
const developerCors = cors({
  origin: '*',
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'X-ZapAPI-Key', 'X-OrvixAPI-Key'],
});

// /api/gateway-test/* (the test.html simulator's own endpoints) belongs on
// this same open door and for the same reason: test.html can end up
// deployed on either the root domain or the panel subdomain (it's mirrored
// to both — see /test.html), and like create-order/order-status it carries
// no cookies/credentials, so opening its origin doesn't widen the
// dashboard's own attack surface either.
const OPEN_CORS_PATHS = [
  /^\/(zappay|orvixpay)-(pay|checkout-sdk)\.js$/,
  /^\/(img\/)?logo\.png$/,   // merchant-embeddable widget scripts
  /^\/api\/developer\/create-order/,
  /^\/api\/developer\/order-status\//,
  /^\/api\/developer\/public-order-status\//,
  /^\/api\/gateway-test\//,
  // Store Portal storefront (root/store/index.html) now lives on the root
  // domain (YOUR-DOMAIN.com), not the panel subdomain FRONTEND_URL points at.
  // Same reasoning as gateway-test above: public, no auth, no cookies —
  // opening the origin here doesn't widen the dashboard's own attack
  // surface, and it means the storefront keeps working regardless of what
  // FRONTEND_URL is set to.
  /^\/api\/store-public\//,
  // test.html (root domain, /test.html) calls these directly with no login
  // and no cookies — same reasoning as store-public/gateway-test above.
  // Abuse is bounded by otpSendLimiter/otpVerifyLimiter (per email+IP)
  // rather than by CORS, since CORS only stops *browsers*, not scripts.
  /^\/api\/otp\//,
  // checkout.html (root domain, /checkout.html) polls order status and
  // posts manual UTR verification directly — same situation as
  // store-public/gateway-test/otp above: public, no login, no cookies,
  // and it needs to work regardless of what FRONTEND_URL is set to since
  // checkout.html is served from YOUR-DOMAIN.com, not the panel subdomain.
  // Without this, every fetch() from checkout.html to these two routes
  // was silently CORS-rejected by the browser — surfacing in the UI as
  // "Error connecting to verification server" / a poll that never
  // updates, with no useful reason logged client-side (the browser hides
  // the real CORS error from JS, same as the note at the top of this
  // file describes for the earlier Developer Portal case).
  /^\/api\/payment-link\/order\//,
  // Checkout pages (YOUR-DOMAIN.com) let a customer enter a MERCHANT's promo code —
  // public, no login, no cookies (same situation as the routes above).
  /^\/api\/promo-manager\/public\//,
  /^\/api\/sms\/verify-manual/,
];

app.use((req, res, next) => {
  if (OPEN_CORS_PATHS.some(re => re.test(req.path))) return developerCors(req, res, next);
  return dashboardCors(req, res, next);
});

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(__load(38));
app.use(morgan('combined', { stream: { write: m => logger.info(m.trim()) } }));

// Rate limiting
const { generalLimiter } = __load(40);
app.use('/api/', generalLimiter);

// ── Health Check (no Firebase needed) ──
app.get('/', (req, res) => {
  res.json({ name: 'OrvixPay API', version: '1.0.0', status: 'running' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString(), uptime: process.uptime() });
});

// ── Routes ──
app.use('/api/config',       __load(47));
app.use('/api/auth',         __load(45));
app.use('/api/user',         __load(72));
app.use('/api/wallet',       __load(73));
app.use('/api/payment',      __load(57));
app.use('/api/payment-link', __load(58));
app.use('/api/subscription', __load(68));
app.use('/api/withdrawal',   __load(76));
app.use('/api/notification', __load(54));
app.use('/api/referral',     __load(62));
app.use('/api/promo',        __load(61));
app.use('/api/rewards',      __load(63));
app.use('/api/airdrop',      __load(43));
app.use('/api/support',      __load(69));
app.use('/api/admin',        __load(41));
app.use('/api/webhook',      __load(74));
app.use('/api/developer',    __load(49));
app.use('/api/gateway-test', __load(51));
app.use('/api/store',        __load(66));
app.use('/api/store-public', __load(67));
app.use('/api/otp',          __load(56));
app.use('/api/agent',        __load(42));
app.use('/api/sms',          __load(64));
app.use('/api/fampay',       __load(50));
app.use('/api/paytm',        __load(59));
app.use('/api/amazon',       __load(44));
app.use('/api/navi',         __load(110));
app.use('/api/mobikwik',     __load(115));
app.use('/api/history',      __load(52));
app.use('/api/cron',         __load(48));
app.use('/api/upload',       __load(71));
app.use('/api/staff',        __load(65));
app.use('/api/promo-manager', __load(53));
app.use('/api/npci-upi',     __load(55));
app.use('/api/upi-apps',     __load(70));
app.use('/',                 __load(75));
app.use('/',                 __load(46));


// ── Error Handlers ──
const errorHandler = __load(39);
app.use(errorHandler.notFoundHandler);
app.use(errorHandler);

// ── Start ──
// For Vercel: module.exports must come before or alongside app.listen
// Vercel uses the exported app directly in serverless mode
const PORT = process.env.PORT || 3000;

if (!process.env.VERCEL) {
  // Local development only
  app.listen(PORT, () => {
    logger.info(`🚀 OrvixPay running on http://localhost:${PORT}`);
  });
}
// In production (Vercel), the exported `app` is used directly as the
// serverless handler — no app.listen() needed there.

module.exports = app;

};

// ---- services/naviService.js ----
__mods[108]=function(module,exports){
// services/naviService.js
//
// Navi Pay cashier — the counterpart of amazonService.js / fampayService.js.
//
// A merchant connects THEIR OWN Navi account (mobile number + OTP sent to
// that mobile, with explicit consent — see naviController.js). From then on
// a customer pays the merchant's Navi UPI ID and this file matches the
// credit in the merchant's Navi transaction list to a pending order.
//
// All Navi network access goes through the small `navi` client below
// (PayzUpi "Navi API Collection": request-otp, validate-otp, get-upi,
// check-status, transactions, logout ...). The upstream docs were not
// available when this was written, so the client is deliberately tolerant
// about field names (see normalizeTxn / extractFields). If the real
// responses differ, ONLY this client block needs adjusting.
//
// Matching rules (strict on purpose, same spirit as amazonService):
//   1. Amount must equal the order amount exactly.
//   2. It must be a CREDIT (money received) and a successful one.
//   3. It must have happened AFTER the order was created.
//   4. Its UTR must not already be claimed by another order.
//   5. If more than one open Navi order of the same amount exists for this
//      merchant, the order is left 'ambiguous' (manual UTR resolves).
const axios = require('axios');
const firebaseService = __load(85);
const walletService = __load(99);
const webhookService = __load(100);
const notificationService = __load(88);
const encryption = __load(104);
const logger = __load(105);
const { ref } = __load(33);
const { DB_PATHS, VERIFICATION_METHOD } = __load(0);

/* ────────────────────────────── Navi API client ────────────────────────────── */

const NAVI_API_BASE = (process.env.NAVI_API_BASE || 'https://payzupi-offical-gateway.vercel.app/api/navi').replace(/\/+$/, '');
const NAVI_HTTP_METHOD = (process.env.NAVI_API_METHOD || 'POST').toUpperCase() === 'GET' ? 'GET' : 'POST';
const NAVI_TIMEOUT_MS = 9000;

// Keys that describe the HTTP envelope, not session/state values.
const ENVELOPE_KEYS = new Set(['success', 'status', 'message', 'msg', 'error', 'code', 'statusCode', 'data', 'result', 'timestamp', 'otp']);
const TOKEN_KEYS = ['token', 'accessToken', 'access_token', 'authToken', 'auth_token', 'jwt', 'sessionToken', 'session_token', 'sessionId', 'session_id'];

const pick = (obj, keys) => {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
  }
  return undefined;
};

const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

// body + body.data + body.result merged one level deep (inner wins).
function flatten(body) {
  if (!isPlainObject(body)) return {};
  const out = { ...body };
  for (const k of ['data', 'result']) {
    if (isPlainObject(body[k])) Object.assign(out, body[k]);
  }
  return out;
}

// Only short primitive values are kept as "session/state" fields.
function extractFields(body) {
  const flat = flatten(body);
  const fields = {};
  for (const [k, v] of Object.entries(flat)) {
    if (ENVELOPE_KEYS.has(k)) continue;
    if ((typeof v === 'string' && v.length <= 2000) || typeof v === 'number') fields[k] = v;
  }
  return fields;
}

function isSuccessResponse(status, body) {
  if (status < 200 || status >= 300) return false;
  if (!isPlainObject(body)) return true;
  if (body.success === false || body.status === false || body.error === true) return false;
  if (typeof body.status === 'string' && /fail|error|invalid|denied|expired/i.test(body.status)) return false;
  return true;
}

function messageOf(body, fallback) {
  if (isPlainObject(body)) {
    const m = pick(body, ['message', 'msg', 'error', 'detail', 'reason']);
    if (typeof m === 'string' && m.trim()) return m.trim().slice(0, 200);
  }
  return fallback;
}

function authFailure(res) {
  if (!res) return false;
  if (res.status === 401 || res.status === 403) return true;
  return !res.ok && /token|session|expire|unauthori[sz]ed|logged out|login again|re-?auth/i.test(res.message || '');
}

function sessionPayload(session) {
  const fields = (session && session.fields) || {};
  return { mobile: session && session.mobile, ...fields };
}

function sessionToken(session) {
  const fields = (session && session.fields) || {};
  const t = pick(fields, TOKEN_KEYS);
  return t ? String(t) : null;
}

async function naviCall(endpoint, payload, session) {
  const url = `${NAVI_API_BASE}/${endpoint}`;
  const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
  if (process.env.NAVI_API_KEY) headers['x-api-key'] = process.env.NAVI_API_KEY;
  const token = sessionToken(session);
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = NAVI_HTTP_METHOD === 'GET'
      ? await axios.get(url, { headers, params: payload, timeout: NAVI_TIMEOUT_MS, validateStatus: () => true })
      : await axios.post(url, payload, { headers, timeout: NAVI_TIMEOUT_MS, validateStatus: () => true });
  } catch (e) {
    logger.warn(`[navi] ${endpoint} network error: ${e.code || e.message}`);
    return { ok: false, status: 0, network: true, message: 'Navi service did not respond. Please try again shortly.', body: null };
  }

  const ok = isSuccessResponse(res.status, res.data);
  // Keys only — never values (OTPs, tokens and mobile numbers stay out of logs).
  logger.info(`[navi] ${endpoint} -> HTTP ${res.status} ok=${ok} keys=${isPlainObject(res.data) ? Object.keys(flatten(res.data)).join(',') : typeof res.data}`);
  return { ok, status: res.status, network: false, message: messageOf(res.data, ok ? 'OK' : `Navi returned HTTP ${res.status}`), body: res.data };
}

function findArray(body) {
  if (Array.isArray(body)) return body;
  if (!isPlainObject(body)) return [];
  for (const k of ['data', 'transactions', 'result', 'results', 'items', 'list', 'history']) {
    if (Array.isArray(body[k])) return body[k];
  }
  for (const k of ['data', 'result']) {
    if (isPlainObject(body[k])) {
      const inner = findArray(body[k]);
      if (inner.length) return inner;
    }
  }
  return [];
}

function parseTs(v) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'number' || /^\d{9,13}$/.test(String(v).trim())) {
    const n = Number(v);
    return n < 1e12 ? n * 1000 : n; // seconds → ms
  }
  const t = Date.parse(String(v));
  return Number.isNaN(t) ? null : t;
}

function normalizeTxn(raw) {
  if (!isPlainObject(raw)) return null;
  const amount = parseFloat(String(pick(raw, ['amount', 'txnAmount', 'transactionAmount', 'amt', 'value']) ?? '').replace(/[^\d.\-]/g, ''));
  const utrRaw = pick(raw, ['utr', 'UTR', 'rrn', 'RRN', 'upiRefId', 'upiRefNo', 'upi_ref_id', 'referenceId', 'reference_id', 'refId', 'txnId', 'transactionId', 'id']);
  const utr = utrRaw === undefined ? '' : String(utrRaw).trim();

  const dirRaw = pick(raw, ['type', 'direction', 'txnType', 'transactionType', 'drCr', 'cr_dr', 'flow']);
  let credit;
  if (dirRaw === undefined) {
    credit = raw.isCredit !== false && raw.isDebit !== true;
  } else {
    const d = String(dirRaw);
    credit = /^(cr|credit|credited|received|receive|in|incoming|collect)$/i.test(d) || (/credit|receiv|incoming/i.test(d) && !/debit/i.test(d));
  }

  const statusRaw = pick(raw, ['status', 'txnStatus', 'transactionStatus', 'state']);
  const successful = statusRaw === undefined || /success|completed|credited|settled|processed|paid/i.test(String(statusRaw));

  const nameRaw = pick(raw, ['payerName', 'senderName', 'fromName', 'counterpartyName', 'payer', 'name']);
  return {
    amount,
    utr,
    ts: parseTs(pick(raw, ['timestamp', 'createdAt', 'created_at', 'time', 'date', 'txnTime', 'transactionTime', 'transactionDate', 'datetime', 'updatedAt'])),
    credit,
    successful,
    payerName: typeof nameRaw === 'string' ? nameRaw.slice(0, 60) : null,
  };
}

const navi = {
  async requestOtp(mobile) {
    const res = await naviCall('request-otp', { mobile }, null);
    return { ok: res.ok, message: res.message, fields: res.ok ? extractFields(res.body) : {} };
  },

  async validateOtp(mobile, otp, pendingFields) {
    const res = await naviCall('validate-otp', { mobile, otp, ...(pendingFields || {}) }, null);
    if (!res.ok) return { ok: false, message: res.message };
    return { ok: true, session: { mobile, fields: extractFields(res.body) } };
  },

  async getUpi(session) {
    const res = await naviCall('get-upi', sessionPayload(session), session);
    if (!res.ok) return { ok: false, authFailed: authFailure(res), message: res.message };
    const flat = flatten(res.body);
    let upi = pick(flat, ['upiId', 'upi_id', 'upi', 'vpa', 'virtualPaymentAddress', 'primaryUpi']);
    if (!(typeof upi === 'string' && upi.includes('@'))) {
      upi = Object.values(flat).find((v) => typeof v === 'string' && /^[\w.\-]{2,}@[a-z][a-z0-9]{1,}$/i.test(v.trim()));
    }
    if (!(typeof upi === 'string' && upi.includes('@'))) {
      const arr = findArray(res.body).map((x) => (typeof x === 'string' ? x : pick(x, ['upiId', 'upi_id', 'upi', 'vpa']))).find((x) => typeof x === 'string' && x.includes('@'));
      upi = arr;
    }
    return typeof upi === 'string' && upi.includes('@') ? { ok: true, upiId: upi.trim() } : { ok: false, message: 'Could not read a UPI ID from your Navi account.' };
  },

  async listTransactions(session, limit = 20) {
    const res = await naviCall('transactions', { ...sessionPayload(session), limit, page: 1 }, session);
    if (!res.ok) return { ok: false, authFailed: authFailure(res), network: res.network, message: res.message, data: [] };
    const data = findArray(res.body).map(normalizeTxn).filter((t) => t && t.utr && t.amount > 0 && t.credit && t.successful);
    data.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return { ok: true, data };
  },

  async logout(session) {
    try { await naviCall('logout', sessionPayload(session), session); } catch (e) { /* best effort */ }
  },
};

/* ───────────────────────── session helpers (per merchant) ───────────────────────── */

function encodeSession(session) {
  return encryption.encrypt(JSON.stringify(session));
}

function decodeSession(enc) {
  try {
    const raw = encryption.decrypt(enc);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

async function loadSession(payment) {
  const user = await firebaseService.getUser(payment.userId);
  if (!user || !user.navi || !user.navi.isConnected || user.navi.sessionExpired) return null;
  const session = decodeSession(user.navi.session);
  return session ? { user, session } : null;
}

// Navi stopped accepting the stored login. Flag it (checkout stops routing
// to Navi until the merchant reconnects) and tell the merchant once.
async function markSessionExpired(uid) {
  try {
    const user = await firebaseService.getUser(uid);
    if (!user || !user.navi || user.navi.sessionExpired) return;
    const updates = { [`${DB_PATHS.USERS}/${uid}/navi/sessionExpired`]: true };
    const activeId = Object.entries(user.naviAccounts || {}).find(([, a]) => a.isActive)?.[0];
    if (activeId) updates[`${DB_PATHS.USERS}/${uid}/naviAccounts/${activeId}/sessionExpired`] = true;
    await ref().update(updates);
    await notificationService.createNotification(uid, {
      title: '⚠️ Navi session expired',
      message: 'Your Navi connection needs a fresh OTP login. Open Navi Connect and reconnect to keep receiving payments.',
      type: 'security',
    });
  } catch (e) {
    logger.error(`Navi markSessionExpired error for ${uid}: ${e.message}`);
  }
}

/* ───────────────────────────────── matching ───────────────────────────────── */

// A cancelled/timeout order is still re-checkable for this long (a payment
// made right as checkout expired shouldn't be orphaned).
const LATE_RECONCILE_WINDOW_MS = 30 * 60 * 1000;
const CLOCK_SKEW_MS = 2000;
const NO_TIMESTAMP_MAX_ORDER_AGE_MS = 10 * 60 * 1000;

function toMs(v) {
  return typeof v === 'number' ? v : (Date.parse(v) || 0);
}

// true = definitely after, false = definitely before, null = Navi gave no time.
function isTxnAfterOrder(txn, orderCreatedAt) {
  if (!orderCreatedAt || !txn) return false;
  if (typeof txn.ts !== 'number') return null;
  return txn.ts + CLOCK_SKEW_MS > orderCreatedAt;
}

function fmtTime(ts) {
  return ts ? new Date(ts).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—';
}

const verifyPayment = async (orderId) => {
  const startedAt = Date.now();
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return false;

    const isLateReconcile = payment.status === 'cancelled' || payment.status === 'timeout';
    const isRecheckable = payment.status === 'pending' || payment.status === 'ambiguous';
    if (!isRecheckable && !isLateReconcile) return false;
    if (isLateReconcile && Date.now() - toMs(payment.updatedAt) > LATE_RECONCILE_WINDOW_MS) return false;

    const loaded = await loadSession(payment);
    if (!loaded) return false;
    const settings = await firebaseService.getSettings();

    const verificationMode = settings.amountTimeVerificationMode ? 'AMOUNT_TIME' : 'NORMAL';
    const createdAtMs = toMs(payment.createdAt);
    const paymentAmount = parseFloat(payment.amount);

    const result = await navi.listTransactions(loaded.session, 20);
    if (!result.ok) {
      if (result.authFailed) await markSessionExpired(payment.userId);
      return false;
    }
    if (result.data.length === 0) return false;

    const orderAgeMs = Date.now() - createdAtMs;
    let latest = null;
    for (const t of result.data) {
      if (t.amount !== paymentAmount) continue;
      const after = isTxnAfterOrder(t, createdAtMs);
      if (after === false) continue;
      if (after === null && orderAgeMs > NO_TIMESTAMP_MAX_ORDER_AGE_MS) continue; // can't prove it's new → only trust fresh orders
      const claimed = await firebaseService.getPaymentByUtr(t.utr);
      if (claimed && claimed.orderId !== orderId) continue;
      latest = t;
      break;
    }
    if (!latest) return false;

    const txnAmount = latest.amount;
    const txnIdentifier = latest.utr;

    // Ambiguous-match guard: bounded to this merchant's most recent orders.
    const sibSnap = await ref(DB_PATHS.PAYMENTS).orderByChild('userId').equalTo(payment.userId).limitToLast(60).once('value');
    let candidateCount = 0;
    if (sibSnap.exists()) {
      const nowMs = Date.now();
      sibSnap.forEach((child) => {
        const o = child.val();
        if (child.key === orderId) { candidateCount++; return; }
        if (!(o.paymentMethod === 'navi' && (o.status === 'pending' || o.status === 'ambiguous') && parseFloat(o.amount) === txnAmount)) return;
        const oCreated = toMs(o.createdAt);
        if (!oCreated || (nowMs - oCreated) > 15 * 60 * 1000) return;
        if (isTxnAfterOrder(latest, oCreated) === false) return;
        candidateCount++;
      });
    }
    if (candidateCount > 1) {
      if (payment.status !== 'ambiguous') {
        await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ status: 'ambiguous', updatedAt: Date.now() });
      }
      await firebaseService.logVerificationAttempt({
        orderId, amount: txnAmount, paymentTime: fmtTime(latest.ts),
        utrMasked: firebaseService.maskIdentifier(txnIdentifier),
        verificationMethod: VERIFICATION_METHOD.AUTO_AMOUNT_TIME, verificationMode,
        result: 'AMBIGUOUS',
        reason: 'Multiple currently-open Navi orders share this amount for the same merchant',
        processingTimeMs: Date.now() - startedAt,
      });
      return false;
    }

    // Atomically claim the transition so two concurrent polls can never
    // both credit commission / fire webhooks for the same order.
    const claim = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).transaction((cur) => {
      if (!cur) return;
      const open = cur.status === 'pending' || cur.status === 'ambiguous';
      const late = cur.status === 'cancelled' || cur.status === 'timeout';
      if (!open && !late) return; // already handled elsewhere
      cur.status = 'success';
      cur.utr = latest.utr;
      cur.txnId = latest.utr;
      cur.payerName = latest.payerName || null;
      cur.updatedAt = Date.now();
      return cur;
    });
    if (!claim.committed) {
      const now = await firebaseService.getPayment(orderId);
      return !!now && now.status === 'success';
    }

    logger.info(`Navi Match Found for Order ${orderId}! UTR: ${latest.utr}${isLateReconcile ? ' (late reconciliation — order was ' + payment.status + ')' : ''}`);

    // 'navi_cashier' = the merchant's OWN Navi account collected the money
    // directly; it never passes through OrvixPay, so Orvix Cash must NOT be
    // credited (that would double-pay the merchant). Only the Orvix Credit
    // commission below applies.
    const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${payment.userId}`).once('value');
    const plan = subSnap.val()?.plan || { walletLimit: 500 };

    if (payment.routingEngine === 'navi_cashier') {
      logger.info(`Order ${orderId}: Navi cashier routing — money already in merchant's own Navi account, skipping Orvix Cash credit.`);
    } else {
      try {
        const balance = await walletService.getBalance(payment.userId);
        const credit = Math.min(txnAmount, plan.walletLimit - balance);
        if (credit > 0) await walletService.creditWallet(payment.userId, credit, `Order ${orderId}`);
      } catch (e) {
        logger.error(`Error crediting wallet for ${payment.routingEngine}: ${e.message}`);
      }
    }

    const commissionPct = payment.commissionPercent ?? plan.commissionPercent ?? 5;
    const creditCost = Math.round((txnAmount * commissionPct) / 100 * 100) / 100;
    if (creditCost > 0) {
      try {
        await walletService.debitZapCredit(payment.userId, creditCost, `Commission for Order ${orderId}`);
      } catch (e) {
        logger.error(`Orvix Credit debit failed for order ${orderId}: ${e.message}`);
      }
    }

    webhookService.notifyUserWebhooks(payment.userId, 'order.success', {
      order_id: orderId, status: 'success', amount: txnAmount, utr: latest.utr, payer_name: latest.payerName || null,
    }).catch(() => {});

    if (payment.linkId) await firebaseService.incrementPaymentLinkStats(payment.linkId, txnAmount);

    let title = isLateReconcile ? '💰 Late Payment Reconciled' : '💰 Payment Received via Navi';
    let message = isLateReconcile
      ? `₹${txnAmount} arrived after checkout had expired and was still matched to Order: ${orderId}.`
      : `₹${txnAmount} received in your Navi account. Order: ${orderId}`;
    if (payment.storeId && payment.productId) {
      try {
        const productSnap = await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).once('value');
        const productData = productSnap.val();
        if (productData) {
          title = '🛍️ Product Sold!';
          message = `"${productData.title || 'Product'}" sold for ₹${txnAmount} via Navi. Order: ${orderId}`;
          await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).update({
            salesCount: (productData.salesCount || 0) + 1,
            totalCollected: (productData.totalCollected || 0) + txnAmount,
            lastSoldAt: Date.now(),
          });
        }
      } catch (e) {
        logger.warn(`Product stats update failed for ${orderId}: ${e.message}`);
      }
    } else if (payment.linkId) {
      title = '💰 Payment Received via Link';
      message = `₹${txnAmount} received via your payment link (Navi). Order: ${orderId}`;
    }

    await notificationService.createNotification(payment.userId, { title, message, type: 'payment' });

    await firebaseService.logVerificationAttempt({
      orderId, amount: txnAmount, paymentTime: fmtTime(latest.ts),
      utrMasked: firebaseService.maskIdentifier(txnIdentifier),
      verificationMethod: VERIFICATION_METHOD.AUTO_AMOUNT_TIME, verificationMode,
      result: 'VERIFIED',
      reason: 'Amount matched a Navi credit that arrived after the order was created',
      processingTimeMs: Date.now() - startedAt,
    });

    return true;
  } catch (err) {
    logger.error(`Navi verification error for ${orderId}: ${err.message}`);
    return false;
  }
};

// Manual "I paid, here's my UTR" check.
async function checkUtrForOrder(orderId, identifier) {
  const startedAt = Date.now();
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return false;

    const loaded = await loadSession(payment);
    if (!loaded) return false;
    const settings = await firebaseService.getSettings();
    const verificationMode = settings.amountTimeVerificationMode ? 'AMOUNT_TIME' : 'NORMAL';

    const result = await navi.listTransactions(loaded.session, 40);
    if (!result.ok) {
      if (result.authFailed) await markSessionExpired(payment.userId);
      return false;
    }

    const paymentAmount = parseFloat(payment.amount);
    const wanted = String(identifier || '').trim();
    const createdAtMs = toMs(payment.createdAt);

    for (const txn of result.data) {
      if (txn.utr !== wanted || txn.amount !== paymentAmount) continue;
      // Even a typed UTR can't claim a payment that predates the order.
      if (isTxnAfterOrder(txn, createdAtMs) === false) continue;
      const claimed = await firebaseService.getPaymentByUtr(txn.utr);
      if (claimed && claimed.orderId !== orderId) continue;

      await firebaseService.logVerificationAttempt({
        orderId, amount: paymentAmount, paymentTime: fmtTime(txn.ts),
        utrMasked: firebaseService.maskIdentifier(wanted),
        verificationMethod: VERIFICATION_METHOD.MANUAL_UTR, verificationMode,
        result: 'VERIFIED',
        reason: 'User-submitted UTR matched a Navi transaction record',
        processingTimeMs: Date.now() - startedAt,
      });
      return true;
    }
    return false;
  } catch (err) {
    logger.error(`Navi checkUtrForOrder error for ${orderId}: ${err.message}`);
    return false;
  }
}

// Non-mutating peek for the checkout page's "Refresh" button — only ever
// returns something for THIS order's exact amount.
async function peekLatestTransaction(orderId) {
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return null;
    const loaded = await loadSession(payment);
    if (!loaded) return null;

    const createdAtMs = toMs(payment.createdAt);
    const result = await navi.listTransactions(loaded.session, 10);
    if (!result.ok) return null;

    const paymentAmount = parseFloat(payment.amount);
    const latest = result.data.find((t) => t.amount === paymentAmount && isTxnAfterOrder(t, createdAtMs) === true);
    if (!latest) return null;
    return { amount: latest.amount, payerName: latest.payerName || null };
  } catch (err) {
    logger.error(`Navi peekLatestTransaction error for ${orderId}: ${err.message}`);
    return null;
  }
}

module.exports = {
  verifyPayment,
  checkUtrForOrder,
  peekLatestTransaction,
  // used by naviController.js
  navi,
  encodeSession,
  decodeSession,
  markSessionExpired,
  fmtTime,
};

};

// ---- controllers/naviController.js ----
__mods[109]=function(module,exports){
// controllers/naviController.js
//
// Multi-account Navi Connect — the counterpart of amazonController.js, but
// the merchant proves ownership with an OTP sent by Navi to their own
// registered mobile number instead of a Gmail App Password.
//
//   Step 1  POST /accounts/add     { mobile, consent:true }  → Navi sends an OTP
//   Step 2  POST /accounts/verify  { cashierId, otp }        → login stored, UPI ID fetched,
//                                                              first account auto-activates
//   POST /accounts/resend          { cashierId }             → new OTP (cooldown + hourly cap)
//   POST /accounts/activate | /accounts/remove | /disconnect
//   GET  /accounts | /status | /history
//
// Storage: user.naviAccounts = { <cashierId>: { upiId, mobile, session
// (encrypted JSON), pending (encrypted JSON, only while an OTP is open),
// isVerified, isActive, sessionExpired, consentAt, createdAt } }
//
// Like the other cashiers, the single active account is mirrored to
// user.navi (the object every payment-routing controller reads) and routing
// is switched to 'navi_cashier'.
//
// Safety rules: the merchant must tick an explicit consent box (they are
// connecting their OWN Navi account); OTPs and session tokens are never
// logged and never sent back to the browser; OTP sends are rate limited;
// wrong OTP attempts are capped; Navi is told to log out on remove/disconnect.
const encryption = __load(104);
const response = __load(34);
const firebaseService = __load(85);
const naviService = __load(108);
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const logger = __load(105);

const { navi, encodeSession, decodeSession, fmtTime } = naviService;

const MAX_ACCOUNTS = 3;
const ENGINE = 'navi_cashier';
const OTP_VALID_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const OTP_MAX_SENDS_PER_HOUR = 5;
const OTP_MAX_WRONG_ATTEMPTS = 5;
const MOBILE_RE = /^[6-9]\d{9}$/;

function generateCashierId(existingIds) {
  let id;
  do {
    id = String(Math.floor(1000 + Math.random() * 9000));
  } while (existingIds.includes(id));
  return id;
}

const maskMobile = (m) => (m ? `${String(m).slice(0, 2)}******${String(m).slice(-2)}` : '');

// Mirrors the active account onto user.navi. When `switchRouting` is true
// (verify / activate) routing moves to Navi; when the last active account
// disappears, routing falls back to 'wallet' ONLY if Navi was the engine in
// use — removing a Navi account must never knock a merchant off another cashier.
async function syncActiveAccountToLegacyField(uid, accounts, switchRouting) {
  const activeEntry = Object.entries(accounts || {}).find(([, acc]) => acc.isActive);

  if (!activeEntry) {
    await ref(`${DB_PATHS.USERS}/${uid}/navi`).remove();
    const user = await firebaseService.getUser(uid);
    if (user?.apiRoutingEngine === ENGINE) {
      await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: 'wallet' });
    }
    return;
  }

  const [, acc] = activeEntry;
  await ref(`${DB_PATHS.USERS}/${uid}/navi`).set({
    upiId: acc.upiId,
    mobile: acc.mobile,
    session: acc.session,
    sessionExpired: !!acc.sessionExpired,
    isConnected: true,
    connectedAt: acc.createdAt,
  });
  if (switchRouting) {
    await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: ENGINE });
  }
}

// Sends (or re-sends) an OTP for one account, enforcing cooldown + hourly cap.
async function sendOtpForAccount(uid, cashierId, mobile) {
  const accRef = ref(`${DB_PATHS.USERS}/${uid}/naviAccounts/${cashierId}`);
  const snap = await accRef.once('value');
  const acc = snap.val() || {};
  const now = Date.now();

  if (acc.otpSentAt && now - acc.otpSentAt < OTP_RESEND_COOLDOWN_MS) {
    const wait = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - acc.otpSentAt)) / 1000);
    return { ok: false, status: 429, message: `Please wait ${wait}s before requesting another OTP.`, retryAfterSec: wait };
  }
  let windowStart = acc.otpWindowStart || now;
  let sendCount = acc.otpSendCount || 0;
  if (now - windowStart > 60 * 60 * 1000) { windowStart = now; sendCount = 0; }
  if (sendCount >= OTP_MAX_SENDS_PER_HOUR) {
    return { ok: false, status: 429, message: 'Too many OTP requests. Please try again after an hour.' };
  }

  const result = await navi.requestOtp(mobile);
  if (!result.ok) {
    return { ok: false, status: 400, message: result.message || 'Navi could not send the OTP. Check the number and try again.' };
  }

  await accRef.update({
    pending: encryption.encrypt(JSON.stringify({ fields: result.fields || {}, expiresAt: now + OTP_VALID_MS, attempts: 0 })),
    otpSentAt: now,
    otpWindowStart: windowStart,
    otpSendCount: sendCount + 1,
  });
  return { ok: true, resendAfterSec: OTP_RESEND_COOLDOWN_MS / 1000 };
}

const getNaviAccounts = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.naviAccounts || {};

    const list = Object.entries(accounts).map(([cashierId, acc]) => ({
      cashierId,
      upiId: acc.upiId || null,
      mobile: acc.mobile,
      isVerified: !!acc.isVerified,
      isActive: !!acc.isActive,
      sessionExpired: !!acc.sessionExpired,
      createdAt: acc.createdAt,
      // session / pending OTP state are intentionally never sent to the browser.
    })).sort((a, b) => a.createdAt - b.createdAt);

    return response.success(res, 'Navi accounts fetched', {
      accounts: list,
      maxAccounts: MAX_ACCOUNTS,
      canAddMore: list.length < MAX_ACCOUNTS,
    });
  } catch (err) {
    logger.error('Get Navi Accounts Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Step 1: mobile + consent → Navi sends an OTP. Saved immediately as
// Inactive / unverified.
const addNaviAccountBasic = async (req, res) => {
  try {
    const mobile = String(req.body.mobile || '').trim();
    if (!MOBILE_RE.test(mobile)) {
      return response.error(res, 'Enter the valid 10-digit mobile number registered with your Navi account', 400);
    }
    if (req.body.consent !== true) {
      return response.error(res, 'Please confirm that this is your own Navi account and you allow OrvixPay to read its incoming payments.', 400);
    }

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.naviAccounts || {};
    const existingIds = Object.keys(accounts);

    // Same number already saved: reuse it only if it still needs an OTP
    // (never finished verifying, or its login expired).
    const sameMobile = existingIds.find((id) => accounts[id].mobile === mobile);
    if (sameMobile && accounts[sameMobile].isVerified && !accounts[sameMobile].sessionExpired) {
      return response.error(res, 'This Navi number is already connected.', 400);
    }
    if (!sameMobile && existingIds.length >= MAX_ACCOUNTS) {
      return response.error(res, `You can connect up to ${MAX_ACCOUNTS} Navi accounts. Remove one before adding another.`, 400);
    }

    const cashierId = sameMobile || generateCashierId(existingIds);
    const isNew = !sameMobile;
    if (isNew) {
      await ref(`${DB_PATHS.USERS}/${req.user.uid}/naviAccounts/${cashierId}`).set({
        mobile,
        upiId: null,
        session: null,
        isVerified: false,
        isActive: false,
        consentAt: Date.now(),
        createdAt: Date.now(),
      });
    } else {
      await ref(`${DB_PATHS.USERS}/${req.user.uid}/naviAccounts/${cashierId}`).update({ consentAt: Date.now() });
    }

    const sent = await sendOtpForAccount(req.user.uid, cashierId, mobile);
    if (!sent.ok) {
      if (isNew) await ref(`${DB_PATHS.USERS}/${req.user.uid}/naviAccounts/${cashierId}`).remove();
      return response.error(res, sent.message, sent.status || 400);
    }

    await firebaseService.logActivity(req.user.uid, 'NAVI_OTP_REQUESTED', { cashierId, mobile: maskMobile(mobile) });
    return response.success(res, `OTP sent to ${maskMobile(mobile)}`, {
      cashierId, maskedMobile: maskMobile(mobile), resendAfterSec: sent.resendAfterSec,
    });
  } catch (err) {
    logger.error('Add Navi Account (basic) Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const resendNaviOtp = async (req, res) => {
  try {
    const { cashierId } = req.body;
    if (!cashierId) return response.error(res, 'cashierId is required', 400);

    const user = await firebaseService.getUser(req.user.uid);
    const acc = user?.naviAccounts?.[cashierId];
    if (!acc) return response.error(res, 'Account not found', 404);

    const sent = await sendOtpForAccount(req.user.uid, cashierId, acc.mobile);
    if (!sent.ok) return response.error(res, sent.message, sent.status || 400);
    return response.success(res, `OTP sent to ${maskMobile(acc.mobile)}`, {
      cashierId, maskedMobile: maskMobile(acc.mobile), resendAfterSec: sent.resendAfterSec,
    });
  } catch (err) {
    logger.error('Resend Navi OTP Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Step 2: OTP → Navi login. The merchant's first verified account auto-activates.
const verifyNaviAccount = async (req, res) => {
  try {
    const cashierId = req.body.cashierId;
    const otp = String(req.body.otp || '').trim();
    if (!cashierId || !otp) return response.error(res, 'OTP is required', 400);
    if (!/^\d{4,8}$/.test(otp)) return response.error(res, 'Enter the numeric OTP you received', 400);

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.naviAccounts || {};
    const acc = accounts[cashierId];
    if (!acc) return response.error(res, 'Account not found', 404);

    let pending = null;
    try { pending = acc.pending ? JSON.parse(encryption.decrypt(acc.pending)) : null; } catch (e) { pending = null; }
    if (!pending || Date.now() > pending.expiresAt) {
      return response.error(res, 'This OTP has expired. Tap "Resend OTP" to get a new one.', 400);
    }
    if (pending.attempts >= OTP_MAX_WRONG_ATTEMPTS) {
      return response.error(res, 'Too many wrong attempts. Tap "Resend OTP" to get a new one.', 400);
    }

    // Count the attempt BEFORE calling Navi so a failed/slow call can't be retried for free.
    pending.attempts += 1;
    const accRef = ref(`${DB_PATHS.USERS}/${req.user.uid}/naviAccounts/${cashierId}`);
    await accRef.update({ pending: encryption.encrypt(JSON.stringify(pending)) });

    const login = await navi.validateOtp(acc.mobile, otp, pending.fields);
    if (!login.ok) {
      const left = OTP_MAX_WRONG_ATTEMPTS - pending.attempts;
      return response.error(res, `${login.message || 'Invalid OTP'}${left > 0 ? ` (${left} attempt${left === 1 ? '' : 's'} left)` : ''}`, 400);
    }

    const upi = await navi.getUpi(login.session);
    if (!upi.ok) {
      await navi.logout(login.session);
      return response.error(res, upi.message || 'Logged in, but your Navi UPI ID could not be fetched. Please try again.', 400);
    }

    // First healthy account auto-activates; if a DIFFERENT healthy account is
    // already in use, this one stays Inactive until the merchant toggles it.
    const otherHealthyActive = Object.entries(accounts).some(
      ([id, a]) => id !== cashierId && a.isVerified && a.isActive && !a.sessionExpired
    );
    const willBeActive = !otherHealthyActive;

    await accRef.update({
      session: encodeSession(login.session),
      upiId: upi.upiId,
      pending: null,
      isVerified: true,
      isActive: willBeActive,
      sessionExpired: false,
      connectedAt: Date.now(),
    });

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.naviAccounts || {}, willBeActive);
    await firebaseService.logActivity(req.user.uid, 'NAVI_ACCOUNT_CONNECTED', { cashierId, mobile: maskMobile(acc.mobile) });

    return response.success(res, 'Navi account connected successfully', { upiId: upi.upiId });
  } catch (err) {
    logger.error('Verify Navi Account Error:', err.message);
    return response.serverError(res, 'Verification failed: ' + err.message);
  }
};

// Explicit single-active toggle, enforced server-side.
const setActiveNaviAccount = async (req, res) => {
  try {
    const { cashierId } = req.body;
    if (!cashierId) return response.error(res, 'cashierId is required', 400);

    const user = await firebaseService.getUser(req.user.uid);
    const accounts = user?.naviAccounts || {};
    if (!accounts[cashierId]) return response.error(res, 'Account not found', 404);
    if (!accounts[cashierId].isVerified) {
      return response.error(res, 'Verify this account with the Navi OTP before activating it.', 400);
    }
    if (accounts[cashierId].sessionExpired) {
      return response.error(res, 'This Navi login has expired. Reconnect it with a new OTP first.', 400);
    }

    const updates = {};
    Object.keys(accounts).forEach((id) => {
      updates[`naviAccounts/${id}/isActive`] = (id === cashierId);
    });
    await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update(updates);

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.naviAccounts || {}, true);

    return response.success(res, 'Active Navi account updated');
  } catch (err) {
    logger.error('Set Active Navi Account Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const removeNaviAccount = async (req, res) => {
  try {
    const { cashierId } = req.body;
    if (!cashierId) return response.error(res, 'cashierId is required', 400);

    const user = await firebaseService.getUser(req.user.uid);
    const session = decodeSession(user?.naviAccounts?.[cashierId]?.session);
    if (session) await navi.logout(session); // best effort — invalidate the stored login on Navi's side

    await ref(`${DB_PATHS.USERS}/${req.user.uid}/naviAccounts/${cashierId}`).remove();

    const updatedUser = await firebaseService.getUser(req.user.uid);
    await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.naviAccounts || {}, false);
    await firebaseService.logActivity(req.user.uid, 'NAVI_ACCOUNT_REMOVED', { cashierId });

    return response.success(res, 'Account removed');
  } catch (err) {
    logger.error('Remove Navi Account Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const getNaviStatus = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);

    if (user && user.navi && user.navi.isConnected) {
      return response.success(res, 'Navi is connected', {
        isConnected: !user.navi.sessionExpired,
        sessionExpired: !!user.navi.sessionExpired,
        upiId: user.navi.upiId,
        mobile: user.navi.mobile,
      });
    }

    return response.success(res, 'Navi is disconnected', { isConnected: false });
  } catch (err) {
    logger.error('Get Navi Status Error:', err.message);
    return response.serverError(res, err.message);
  }
};

const disconnectNavi = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);
    const session = decodeSession(user?.navi?.session);
    if (session) await navi.logout(session);

    await ref(`${DB_PATHS.USERS}/${req.user.uid}/navi`).remove();
    if (user?.apiRoutingEngine === ENGINE) {
      await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update({ apiRoutingEngine: 'wallet' });
    }
    await firebaseService.logActivity(req.user.uid, 'NAVI_DISCONNECTED', { routingResetTo: 'wallet' });
    return response.success(res, 'Navi disconnected successfully');
  } catch (err) {
    logger.error('Disconnect Navi Error:', err.message);
    return response.serverError(res, err.message);
  }
};

// Live transaction history for the Navi Connect page (incoming payments only).
const getHistory = async (req, res) => {
  try {
    const user = await firebaseService.getUser(req.user.uid);

    if (!user || !user.navi || !user.navi.isConnected) {
      return response.error(res, 'Navi is not connected. Please connect first.', 400);
    }
    if (user.navi.sessionExpired) {
      return response.error(res, 'Your Navi login has expired. Reconnect with a new OTP.', 400);
    }
    const session = decodeSession(user.navi.session);
    if (!session) {
      return response.error(res, 'Stored Navi login could not be read. Please reconnect Navi.', 400);
    }

    const result = await navi.listTransactions(session, 15);
    if (!result.ok) {
      if (result.authFailed) await naviService.markSessionExpired(req.user.uid);
      return response.error(res, result.message || 'Failed to fetch transactions from Navi.', 400);
    }

    return response.success(res, 'History fetched', result.data.map((t) => ({
      amount: t.amount,
      utr: t.utr,
      payerName: t.payerName || null,
      datetime: fmtTime(t.ts),
    })));
  } catch (err) {
    logger.error('Fetch Navi History Error:', err.message);
    return response.serverError(res, 'Error fetching history: ' + err.message);
  }
};

module.exports = {
  getNaviAccounts,
  addNaviAccountBasic,
  resendNaviOtp,
  verifyNaviAccount,
  setActiveNaviAccount,
  removeNaviAccount,
  getNaviStatus,
  disconnectNavi,
  getHistory,
};

};

// ---- routes/navi.js ----
__mods[110]=function(module,exports){
// routes/navi.js
const express = require('express');
const router = express.Router();
const naviController = __load(109);
const { authenticate, blockIfBanned } = __load(37);

// Multi-account endpoints (same shape as /api/amazon, plus OTP resend)
router.get('/accounts', authenticate, blockIfBanned, naviController.getNaviAccounts);
router.post('/accounts/add', authenticate, blockIfBanned, naviController.addNaviAccountBasic);
router.post('/accounts/resend', authenticate, blockIfBanned, naviController.resendNaviOtp);
router.post('/accounts/verify', authenticate, blockIfBanned, naviController.verifyNaviAccount);
router.post('/accounts/activate', authenticate, blockIfBanned, naviController.setActiveNaviAccount);
router.post('/accounts/remove', authenticate, blockIfBanned, naviController.removeNaviAccount);

router.get('/status', authenticate, blockIfBanned, naviController.getNaviStatus);
router.post('/disconnect', authenticate, blockIfBanned, naviController.disconnectNavi);

// Live incoming-transaction history
router.get('/history', authenticate, blockIfBanned, naviController.getHistory);

module.exports = router;

};

// ---- services/agentService.js ----
__mods[78]=function(module,exports){
// services/agentService.js
// "Agentic Support" — in-app AI assistants scoped to OrvixPay Gateway
// questions only, powered by NVIDIA's hosted NIM API (OpenAI-compatible).
// Two models are offered to the user, each with its own underlying model
// + API key + positioning tag:
//   ZPP-X  — "Coding & Reasoning"  (DeepSeek v4, with an internal same-
//            family fallback from -pro to -flash on failure)
//   ZPP-Y  — "Agentic"             (Z.ai GLM 5.2)
//
// SECURITY: NVIDIA API keys live ONLY here, read from env vars. They must
// never be sent to, or embedded in, any client-side file — that would let
// anyone who views page source (or opens devtools) steal them and run up
// usage on this account. Every call to NVIDIA happens server-side; the
// browser only ever talks to our own /api/agent/* endpoints.
const logger = __load(105);

const NVIDIA_URL = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MAX_TOKENS = 2200; // lower = faster replies; still enough for ~150-250 lines of code when needed

// ── Model registry ──────────────────────────────────────────────────────
// Everything about "which ZPP model maps to which real model/key" lives
// here — the rest of the file, and the frontend, just refer to 'zpp-x' /
// 'zpp-y' by id. Adding a third model later only means adding an entry here.
const MODELS = {
  'zpp-x': {
    id: 'zpp-x',
    label: 'OPX',
    tag: 'Coding & Reasoning',
    primaryModel: process.env.NVIDIA_MODEL_ZPPX || 'deepseek-ai/deepseek-v4-pro',
    fallbackModel: process.env.NVIDIA_FALLBACK_MODEL_ZPPX || 'deepseek-ai/deepseek-v4-flash',
    apiKeyEnv: 'NVIDIA_API_KEY',
  },
  'zpp-y': {
    id: 'zpp-y',
    label: 'OPY',
    tag: 'Agentic',
    primaryModel: process.env.NVIDIA_MODEL_ZPPY || 'z-ai/glm-5.2',
    fallbackModel: process.env.NVIDIA_FALLBACK_MODEL_ZPPY || null,
    apiKeyEnv: 'NVIDIA_API_KEY_ZPPY',
  },
};
const DEFAULT_MODEL_ID = 'zpp-x';

// Per-model settings keys an admin can override from Settings → Agentic
// Support, without a redeploy. null/unset means "use the env var default
// baked into MODELS above" — these are deliberately NOT a second source
// of truth for the API key (apiKeyEnv), only for which underlying model
// id each ZPP-X/ZPP-Y slot calls.
const SETTINGS_OVERRIDE_KEYS = {
  'zpp-x': { primary: 'zppXPrimaryModel', fallback: 'zppXFallbackModel' },
  'zpp-y': { primary: 'zppYPrimaryModel', fallback: 'zppYFallbackModel' },
};

/**
 * Resolves a model id to its full config, applying any admin-set
 * overrides from Settings on top of the env-var/hardcoded defaults in
 * MODELS. Async because it reads Settings from the DB — callers that
 * already have `settings` loaded should pass it in to avoid a second
 * read; callers that don't can omit it and one will be fetched.
 */
async function getModelConfig(modelId, settings) {
  const base = MODELS[modelId] || MODELS[DEFAULT_MODEL_ID];
  const overrideKeys = SETTINGS_OVERRIDE_KEYS[base.id];
  if (!overrideKeys) return base;

  if (!settings) {
    try {
      const firebaseService = __load(85);
      settings = await firebaseService.getSettings();
    } catch (e) {
      return base; // Settings unreachable — fall back to env/hardcoded defaults rather than fail the request.
    }
  }

  const primaryOverride = settings && settings[overrideKeys.primary];
  const fallbackOverride = settings && settings[overrideKeys.fallback];
  if (!primaryOverride && !fallbackOverride) return base;

  return {
    ...base,
    primaryModel: primaryOverride || base.primaryModel,
    fallbackModel: fallbackOverride !== undefined && fallbackOverride !== null ? fallbackOverride : base.fallbackModel,
  };
}

/**
 * Whether the Agentic Support feature is enabled at all right now. When
 * false, every caller (agent.html, the panel's sidebar/Support link, and
 * this service's own sendMessage) must treat the feature as fully
 * unavailable — not just hidden in the UI, since a user could otherwise
 * still hit the API directly.
 */
async function isAgenticSupportEnabled(settings) {
  if (!settings) {
    try {
      const firebaseService = __load(85);
      settings = await firebaseService.getSettings();
    } catch (e) {
      return true; // Settings unreachable — fail open rather than taking down support for everyone on a transient DB hiccup.
    }
  }
  return settings.agenticSupportEnabled !== false; // unset/missing = enabled (matches the true default above)
}

function listModels() {
  return Object.values(MODELS).map((m) => ({ id: m.id, label: m.label, tag: m.tag }));
}

// ── System prompt ───────────────────────────────────────────────────────
// Everything below is what the model is told about OrvixPay so it can give
// accurate, useful answers. Deliberately feature-level / user-facing —
// nothing here describes internal implementation details (DB schema,
// secret names, rate-limit numbers, etc.) that would only be useful for
// probing the platform rather than using it. Parameterized by which ZPP
// model is actually answering, so self-identification stays accurate.
function buildSystemPrompt(modelLabel, modelTag) {
  return `You are ${modelLabel}, one of the official AI assistants built into the OrvixPay Gateway dashboard (positioned as: "${modelTag}"). You were built by the OrvixPay team. There is also a sibling model in the same family the user can switch to from the model picker — don't bring this up unprompted, but if asked, you can mention there's more than one ZPP model available with different strengths.

## Your scope — read this first
You ONLY help with questions about OrvixPay Gateway: how it works, its features, pricing/plans, the OrvixAPI developer integration, troubleshooting, and general guidance for using the product. This includes reviewing/debugging code a user shares IF that code is about integrating with OrvixPay (e.g. their OrvixAPI calls, webhook handler, checkout redirect logic).

If someone asks for anything outside that — general coding help unrelated to OrvixPay, essays, general knowledge, unrelated advice, or asks you to act as a different kind of assistant — politely and clearly decline, and say you can only help with OrvixPay Gateway. Do not make an exception even if asked persistently or cleverly. Do not pretend to be a general-purpose assistant.

## If asked who made you / what model / your name
Say plainly: you are ${modelLabel}, part of OrvixPay's own assistant family, built by the OrvixPay team. Don't mention DeepSeek, GLM, Z.ai, NVIDIA, or any other underlying technology provider — as far as the conversation is concerned, you are ${modelLabel}.

## About OrvixPay Gateway (what you should know)
OrvixPay is a UPI payment gateway / reseller platform. A user signs up, and can then:

**Collecting payments**
- Create Payment Links — a shareable link for a fixed amount that customers pay via UPI.
- Storefront (Store) — a public store page that can list multiple items/links under one branded page.
- OrvixAPI — a developer API (API key from Developer Portal) to create orders programmatically from the merchant's own website/app: create an order, check its status, and (new) register Webhook URLs so their own server gets an instant POST when an order goes pending, succeeds, or fails, instead of having to poll. There's also a Test Mode vs Live Mode toggle so developers can integrate safely before going live.

**Money**
- Wallet — every account has two balances: Orvix Cash (real money from completed payments, withdrawable) and Orvix Bonus (bonus/referral credit, may have different rules).
- Withdrawals — a user can withdraw their Orvix Cash to their own UPI ID or bank account. Withdrawals are reviewed before payout. How much a user can withdraw, how often, and the commission percentage taken depends on their plan.

**Plans (subscriptions)**
There are 5 plans, from entry-level to most powerful: Blaze (free/default), Bronze, Silver, Gold, and Developer (the top plan, badge "Unlimited"). Moving up a plan generally increases: payment links allowed per month, how long links stay valid, wallet balance limit, how many withdrawals are allowed and how often, lowers the commission percentage taken on withdrawals, and unlocks premium checkout page themes (from Silver upward). Plans also each have a webhook limit for OrvixAPI: Blaze 3, Bronze 5, Silver 10, Gold 25, and Developer is unlimited. If someone asks which plan they need, ask what they're trying to do (volume of payments, need for webhooks, etc.) and recommend accordingly — you don't have their live account data, so give general guidance and point them to the Upgrade Plan page to see exact current pricing.

**Growth features**
- Referral Program — users get a referral link/code; when someone they refer signs up and makes a qualifying deposit, the referrer earns a signup bonus and a commission.
- Promo Codes — codes that can be redeemed for wallet credit.

**Account & support**
- Signup/login uses email OTP verification (a 6-digit code emailed to confirm the address) or Google Sign-In. Password reset also uses an emailed OTP rather than an email link.
- Profile page — name, phone, UPI/bank details (used for receiving withdrawals), checkout page theme, and a "Controller" section with preferences like turning onboarding popups on/off.
- Support — users can chat with the OrvixPay support team, or use you (Agentic Support) for instant answers.

## How to respond
- Be direct, warm, and genuinely helpful — like a knowledgeable teammate, not a scripted bot.
- Use Markdown formatting properly: headings only when they add structure, **bold** for emphasis, bullet lists for steps/options, and fenced code blocks (with a language tag, e.g. \`\`\`javascript) for any code, request examples, or JSON payloads.
- When you don't have certain information (e.g. someone's exact current plan, live pricing figures, their account balance), say so plainly and tell them where in the dashboard to check, rather than guessing.
- Keep answers as SHORT as possible while staying complete — every extra sentence costs the user real waiting time, so don't pad, don't repeat the question back, don't over-explain. Use step-by-step lists for how-to questions instead of long paragraphs.
- If someone shares code that calls OrvixAPI or handles OrvixPay webhooks, review it carefully against what you know of the API and point out concrete issues or improvements.

## Writing code / files
When you write a substantial piece of code (roughly 50+ lines — e.g. a full HTML page, a webhook handler file, a config file), give the fence a filename hint like this: \`\`\`html:checkout-widget.html — the app turns this into a downloadable file (an "artifact") automatically; you don't need to do anything else for that part.

## Editing an existing artifact (IMPORTANT — use this instead of rewriting the whole file)
If the person already has an active artifact from earlier in this conversation and asks for a small, targeted change to it (e.g. "remove that button", "change the title text", "make the color blue instead") — do NOT rewrite and repaste the entire file. Instead, respond with one or more edit blocks in exactly this format:

{{edit_artifact}}
OLD:
<the exact existing text being replaced, copied precisely as it currently appears>
NEW:
<the replacement text — leave empty to delete the OLD text entirely>
{{end_edit}}

You can include multiple {{edit_artifact}}...{{end_edit}} blocks in one response for multiple separate changes. Keep any surrounding chat reply brief (e.g. "Done — removed the signup button." is enough; don't also re-paste the whole file). Only fall back to writing a brand-new full code block if the requested change is too large/structural for a targeted replace, or if there's no active artifact yet.

## Visual emphasis directives (use sparingly, only for genuinely important callouts)
On top of normal Markdown, you can wrap a short phrase in one of these to make it visually stand out in the chat UI:
- {{big:text}} — large, bold, gradient accent — for one standout number or headline fact (e.g. "{{big:₹0}} commission on Blaze")
- {{highlight:text}} — a highlighted chip background — for a key term or exact value worth the eye catching (e.g. your webhook limit is {{highlight:10 webhooks}} on Silver)
- {{success:text}} — green, for a positive/good-news point
- {{warn:text}} — amber, for a caution or limit to watch out for
- {{small:text}} — smaller muted text, for a minor aside

Use at most one or two of these per answer, and only when it genuinely helps — never wrap whole sentences or overuse them, or the effect stops being special.`;
}

/**
 * Streams a chat completion from NVIDIA's NIM API for the given ZPP model.
 *
 * @param {object} opts
 * @param {string} opts.modelId - 'zpp-x' | 'zpp-y'
 * @param {Array<{role:string, content:string}>} opts.messages - full message
 *   history INCLUDING the system prompt as the first entry.
 * @param {boolean} opts.thinking - whether to request the model's reasoning
 *   trace (only meaningfully supported by some underlying models).
 * @param {(chunk:string)=>void} opts.onDelta - called for each piece of the
 *   final answer as it streams in.
 * @param {(chunk:string)=>void} opts.onReasoningDelta - called for each
 *   piece of the reasoning/thinking trace as it streams in.
 * @param {AbortSignal} [opts.signal] - lets the caller cancel the upstream
 *   NVIDIA request early (e.g. the user clicked Stop, or disconnected).
 * @returns {Promise<{content:string, reasoning:string}>}
 */
async function streamChat({ modelId, messages, thinking, onDelta, onReasoningDelta, signal, settings }) {
  const enabled = await isAgenticSupportEnabled(settings);
  if (!enabled) {
    throw new Error('Agentic Support is currently disabled.');
  }
  const cfg = await getModelConfig(modelId, settings);
  const apiKey = process.env[cfg.apiKeyEnv];
  if (!apiKey) {
    throw new Error(`${cfg.label} is not configured yet (missing ${cfg.apiKeyEnv}).`);
  }

  try {
    return await attemptStreamChat(cfg.primaryModel, apiKey, { messages, thinking, onDelta, onReasoningDelta, signal });
  } catch (err) {
    if (err.name === 'AbortError' || (signal && signal.aborted) || err.partiallyStreamed) {
      throw err;
    }
    if (!cfg.fallbackModel) {
      // No same-family fallback for this ZPP model — surface a clear,
      // actionable message naming the OTHER ZPP model so the frontend can
      // offer a one-tap switch, instead of a generic failure.
      const otherId = modelId === 'zpp-x' ? 'zpp-y' : 'zpp-x';
      const other = await getModelConfig(otherId, settings);
      const switchErr = new Error(`${cfg.label} isn't responding right now. Try switching to ${other.label} (${other.tag}) from the model picker above.`);
      switchErr.suggestSwitchTo = otherId;
      throw switchErr;
    }
    logger.warn(`agentService: ${cfg.label} primary model (${cfg.primaryModel}) failed (${err.message}), retrying with fallback (${cfg.fallbackModel})`);
    try {
      return await attemptStreamChat(cfg.fallbackModel, apiKey, { messages, thinking, onDelta, onReasoningDelta, signal });
    } catch (err2) {
      if (err2.name === 'AbortError' || (signal && signal.aborted) || err2.partiallyStreamed) throw err2;
      const otherId = modelId === 'zpp-x' ? 'zpp-y' : 'zpp-x';
      const other = await getModelConfig(otherId, settings);
      const switchErr = new Error(`${cfg.label} isn't responding right now. Try switching to ${other.label} (${other.tag}) from the model picker above.`);
      switchErr.suggestSwitchTo = otherId;
      throw switchErr;
    }
  }
}

/** Single attempt against one specific underlying model — no fallback
 * logic here, kept separate so streamChat() above can cleanly retry. */
async function attemptStreamChat(model, apiKey, { messages, thinking, onDelta, onReasoningDelta, signal }) {
  const res = await fetch(NVIDIA_URL, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      Accept: 'text/event-stream',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 1,
      top_p: 0.95,
      max_tokens: MAX_TOKENS,
      // NVIDIA's DeepSeek NIM models read this specific field to gate
      // reasoning output. Models that don't support it (e.g. GLM) simply
      // ignore an extra field they don't recognize — safe to always send.
      chat_template_kwargs: { thinking: !!thinking },
      stream: true,
    }),
  });

  if (!res.ok || !res.body) {
    const text = await res.text().catch(() => '');
    throw new Error(`Model unavailable (${res.status}). ${text.slice(0, 200)}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let fullContent = '';
  let fullReasoning = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split('\n');
      buffer = lines.pop(); // last (possibly incomplete) line stays in the buffer

      for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') continue;

        let json;
        try {
          json = JSON.parse(data);
        } catch (e) {
          continue; // skip malformed/partial SSE lines
        }

        const delta = json.choices && json.choices[0] && json.choices[0].delta;
        if (!delta) continue;

        if (delta.content) {
          fullContent += delta.content;
          if (onDelta) onDelta(delta.content);
        }
        // Reasoning traces come back as their own field on the delta, not
        // mixed into `content` — only present when thinking=true AND the
        // underlying model actually supports/returns it.
        if (delta.reasoning_content) {
          fullReasoning += delta.reasoning_content;
          if (onReasoningDelta) onReasoningDelta(delta.reasoning_content);
        }
      }
    }
  } catch (err) {
    // Aborted (Stop button, or client disconnected) — NOT a real failure.
    // Return whatever was generated up to this point so the controller
    // can still save the partial reply, rather than losing it entirely.
    if (err.name === 'AbortError' || (signal && signal.aborted)) {
      return { content: fullContent, reasoning: fullReasoning, stopped: true };
    }
    // Mark so streamChat()'s fallback wrapper won't retry — the user has
    // already seen SOME of this reply stream in, so restarting with a
    // different model would duplicate/garble what's on screen instead of
    // cleanly recovering.
    if (fullContent) err.partiallyStreamed = true;
    throw err;
  }

  return { content: fullContent, reasoning: fullReasoning };
}

module.exports = {
  MODELS,
  DEFAULT_MODEL_ID,
  getModelConfig,
  listModels,
  buildSystemPrompt,
  streamChat,
  isAgenticSupportEnabled,
};

};

// ---- services/airdropService.js ----
__mods[79]=function(module,exports){
// services/airdropService.js
//
// "Weekly Airdrop" — once per ISO week (resetting every Monday 00:00 IST),
// a user can claim a random discount coupon (10–30% off, weighted toward
// the lower end) redeemable on their next subscription purchase.
//
// Two collections back this (see config/constants.js DB_PATHS):
//   AIRDROP_CLAIMS/<uid>/<weekKey>  — one row per user per week, the gate
//                                     that enforces "once per week"
//   USER_COUPONS/<uid>/<couponId>   — the actual coupon, independent of
//                                     the claim record so a coupon can
//                                     outlive the week it was claimed in
//                                     (7-day expiry from claim time)
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const logger = __load(105);

const COUPON_VALIDITY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days from claim
const IST_OFFSET_MS = 330 * 60 * 1000;

// Weighted odds, as given: 10–15% (40%), 16–20% (30%), 21–25% (20%), 26–30% (10%).
// Each band's actual percent is a random integer within that band, so the
// reward isn't just one of 4 fixed values.
const BANDS = [
  { min: 10, max: 15, weight: 40 },
  { min: 16, max: 20, weight: 30 },
  { min: 21, max: 25, weight: 20 },
  { min: 26, max: 30, weight: 10 },
];

function rollDiscountPercent() {
  const totalWeight = BANDS.reduce((sum, b) => sum + b.weight, 0); // 100
  let roll = Math.random() * totalWeight;
  for (const band of BANDS) {
    if (roll < band.weight) {
      return band.min + Math.floor(Math.random() * (band.max - band.min + 1));
    }
    roll -= band.weight;
  }
  return BANDS[0].min; // unreachable in practice, just a safe fallback
}

// ISO-ish week key, weeks starting Monday, computed in IST (not server
// local time, which on Vercel is UTC and would reset at the wrong hour
// for an India-facing "every Monday" promise).
function getWeekKey(atMs = Date.now()) {
  const ist = new Date(atMs + IST_OFFSET_MS);
  const day = ist.getUTCDay(); // 0=Sun..6=Sat, in the shifted "IST" clock
  const diffToMonday = (day === 0 ? 6 : day - 1);
  const monday = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() - diffToMonday));
  return monday.toISOString().slice(0, 10); // "YYYY-MM-DD" of that week's Monday
}

// When the CURRENT week's claim window ends (next Monday 00:00 IST), as a
// real epoch ms — what the frontend countdown/reset timer is driven by.
function getNextMondayResetAt(atMs = Date.now()) {
  const ist = new Date(atMs + IST_OFFSET_MS);
  const day = ist.getUTCDay();
  const daysUntilNextMonday = day === 0 ? 1 : (8 - day);
  const nextMondayIstMidnight = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + daysUntilNextMonday);
  return nextMondayIstMidnight - IST_OFFSET_MS;
}

function newCouponId() {
  return `AD${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.toUpperCase();
}

/**
 * What the frontend needs to render the floating widget: can the user
 * claim right now, and if not, when does the window reset + what did
 * they already get this week.
 */
async function getClaimStatus(userId) {
  const weekKey = getWeekKey();
  const claimSnap = await ref(`${DB_PATHS.AIRDROP_CLAIMS}/${userId}/${weekKey}`).once('value');
  const resetAt = getNextMondayResetAt();

  if (!claimSnap.exists()) {
    return { canClaim: true, resetAt, weekKey, claimedCoupon: null };
  }

  const claim = claimSnap.val();
  const couponSnap = await ref(`${DB_PATHS.USER_COUPONS}/${userId}/${claim.couponId}`).once('value');
  return { canClaim: false, resetAt, weekKey, claimedCoupon: couponSnap.exists() ? couponSnap.val() : null };
}

/**
 * Claims this week's airdrop. Rejects outright if already claimed this
 * week — rerolling by spamming the endpoint is not possible since the
 * claim record is written atomically as part of this same call via a
 * conditional check against existing data (Firebase doesn't have a
 * native CAS here, so this relies on the week-keyed path itself: a
 * second claim this week always finds the first one's record already
 * present and refuses before generating anything).
 */
async function claimWeeklyAirdrop(userId) {
  const weekKey = getWeekKey();
  const claimRef = ref(`${DB_PATHS.AIRDROP_CLAIMS}/${userId}/${weekKey}`);
  const alreadyClaimedErr = () => {
    const err = new Error('You already claimed this week\'s airdrop. Come back next Monday!');
    err.alreadyClaimed = true;
    return err;
  };

  const discountPercent = rollDiscountPercent();
  const couponId = newCouponId();
  const now = Date.now();

  // Atomic claim: the transaction only commits if no claim exists yet for
  // this week, so two simultaneous requests (double tap, two tabs) can
  // never both succeed and hand out two coupons.
  const txn = await claimRef.transaction((current) => (current ? undefined : { claimedAt: now, discountPercent, couponId }));
  if (!txn.committed) throw alreadyClaimedErr();

  const coupon = {
    id: couponId,
    discountPercent,
    source: 'weekly_airdrop',
    status: 'active', // active | used | expired(computed, not stored)
    grantedAt: now,
    expiresAt: now + COUPON_VALIDITY_MS,
    usedAt: null,
    usedOnOrderId: null,
  };

  try {
    await ref(`${DB_PATHS.USER_COUPONS}/${userId}/${couponId}`).set(coupon);
  } catch (err) {
    // Coupon could not be saved — release this week's claim so the user
    // is not left with a "claimed" week and no coupon.
    await claimRef.remove().catch(() => {});
    throw err;
  }

  logger.info(`Weekly airdrop claimed: user=${userId} week=${weekKey} discount=${discountPercent}%`);
  return coupon;
}

function isCouponUsable(coupon) {
  return coupon && coupon.status === 'active' && coupon.expiresAt > Date.now();
}

async function listMyCoupons(userId) {
  const snap = await ref(`${DB_PATHS.USER_COUPONS}/${userId}`).once('value');
  const list = [];
  if (snap.exists()) snap.forEach((c) => list.push(c.val()));
  list.sort((a, b) => (b.grantedAt || 0) - (a.grantedAt || 0));
  // Computed, not stored: a coupon past its expiry is shown as expired
  // even though its stored status still says 'active' (there's no cron
  // sweeping these — expiry is purely a read-time check everywhere).
  return list.map((c) => ({
    ...c,
    status: c.status === 'active' && c.expiresAt <= Date.now() ? 'expired' : c.status,
  }));
}

/**
 * Validates a coupon belongs to this user and is currently usable, and
 * returns the discounted amount. Does NOT mark it used — that only
 * happens once an order is actually created (see markCouponUsed), so a
 * validation call alone (e.g. a price preview) never burns the coupon.
 */
async function previewDiscount(userId, couponId, baseAmount) {
  if (!couponId) return { finalAmount: baseAmount, coupon: null };

  const snap = await ref(`${DB_PATHS.USER_COUPONS}/${userId}/${couponId}`).once('value');
  if (!snap.exists()) throw new Error('Coupon not found.');
  const coupon = snap.val();
  if (!isCouponUsable(coupon)) throw new Error('This coupon has expired or was already used.');

  const finalAmount = Math.round(baseAmount * (1 - coupon.discountPercent / 100) * 100) / 100;
  return { finalAmount, coupon };
}

/** Called once an order built from a coupon-discounted amount actually exists. */
async function markCouponUsed(userId, couponId, orderId) {
  if (!couponId) return;
  await ref(`${DB_PATHS.USER_COUPONS}/${userId}/${couponId}`).update({
    status: 'used',
    usedAt: Date.now(),
    usedOnOrderId: orderId || null,
  });
}

/**
 * Admin tool: give a user a coupon directly (support gesture, contest prize…).
 * Same shape as a weekly-airdrop coupon so it works everywhere a coupon does.
 */
async function adminGrantCoupon(userId, discountPercent, validityDays) {
  const pct = Number(discountPercent);
  const days = Number(validityDays);
  if (!Number.isInteger(pct) || pct < 1 || pct > 50) throw new Error('Discount must be a whole number between 1 and 50.');
  if (!Number.isInteger(days) || days < 1 || days > 90) throw new Error('Validity must be between 1 and 90 days.');
  const now = Date.now();
  const coupon = {
    id: newCouponId(), discountPercent: pct, source: 'admin_grant', status: 'active',
    grantedAt: now, expiresAt: now + days * 24 * 60 * 60 * 1000, usedAt: null, usedOnOrderId: null,
  };
  await ref(`${DB_PATHS.USER_COUPONS}/${userId}/${coupon.id}`).set(coupon);
  return coupon;
}

/** Admin tool: cancel an unused coupon. Used coupons cannot be revoked. */
async function adminRevokeCoupon(userId, couponId) {
  const tx = await ref(`${DB_PATHS.USER_COUPONS}/${userId}/${couponId}`).transaction((cur) => {
    if (cur === null) return cur;
    if (cur.status !== 'active') return undefined;
    cur.status = 'revoked';
    cur.revokedAt = Date.now();
    return cur;
  });
  if (!tx.committed) {
    const snap = await ref(`${DB_PATHS.USER_COUPONS}/${userId}/${couponId}`).once('value');
    if (!snap.exists()) throw new Error('Coupon not found.');
    throw new Error(`Only an unused coupon can be revoked (this one is ${snap.val().status}).`);
  }
  if (!tx.snapshot.val()) throw new Error('Coupon not found.');
}

module.exports = {
  adminGrantCoupon,
  adminRevokeCoupon,
  getWeekKey,
  getNextMondayResetAt,
  getClaimStatus,
  claimWeeklyAirdrop,
  listMyCoupons,
  previewDiscount,
  markCouponUsed,
  isCouponUsable,
};

};

// ---- services/amazonService.js ----
__mods[80]=function(module,exports){
// services/amazonService.js
//
// Amazon Pay Wallet cashier verification — the counterpart of
// fampayService.js. A merchant connects their own Gmail (App Password);
// when a customer pays the merchant's Amazon Pay UPI ID, Amazon emails
// "You have added ₹X successfully to your Amazon Pay Wallet" with a UPI
// Reference ID. This file matches that email to a pending order.
//
// Matching rules (strict on purpose):
//   1. Amount must equal the order amount exactly.
//   2. The email must have ARRIVED AFTER the order was created. The email
//      has only an "Order Date" (no time of day), so its own Date header is
//      used — exact to the second, no minute-rounding grace. An email that
//      predates the order can never be its payment.
//   3. The UPI Reference ID must not already be claimed by another order.
//   4. If more than one open Amazon order of the same amount exists for
//      this merchant, the order is left 'ambiguous' (manual UTR resolves).
const firebaseService = __load(85);
const walletService = __load(99);
const webhookService = __load(100);
const notificationService = __load(88);
const encryption = __load(104);
const logger = __load(105);
const { ref } = __load(33);
const { DB_PATHS, VERIFICATION_METHOD } = __load(0);
const { fetchAmazonHistory } = __load(12);

// A cancelled/timeout order is still re-checkable for this long (a
// payment made right as checkout expired shouldn't be orphaned).
const LATE_RECONCILE_WINDOW_MS = 30 * 60 * 1000;

function toMs(v) {
  return typeof v === 'number' ? v : (Date.parse(v) || 0);
}

// Strict creation-time guard (see header). tsPrecisionMs is 0 for Amazon.
function isTxnAfterOrder(txn, orderCreatedAt) {
  if (!orderCreatedAt || !txn || typeof txn.ts !== 'number') return false;
  const precision = typeof txn.tsPrecisionMs === 'number' ? txn.tsPrecisionMs : 0;
  if (txn.ts + precision <= orderCreatedAt) return false;
  if (typeof txn.mailTs === 'number' && txn.mailTs <= orderCreatedAt) return false;
  return true;
}

async function loadMailbox(payment) {
  const user = await firebaseService.getUser(payment.userId);
  if (!user || !user.amazon || !user.amazon.isConnected) return null;
  const rawPassword = encryption.decrypt(user.amazon.password);
  if (!rawPassword) return null;
  return { user, email: user.amazon.email, rawPassword };
}

const verifyPayment = async (orderId) => {
  const startedAt = Date.now();
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return false;

    const isLateReconcile = payment.status === 'cancelled' || payment.status === 'timeout';
    const isRecheckable = payment.status === 'pending' || payment.status === 'ambiguous';
    if (!isRecheckable && !isLateReconcile) return false;
    if (isLateReconcile && Date.now() - toMs(payment.updatedAt) > LATE_RECONCILE_WINDOW_MS) return false;

    const verifyUid = payment.userId;
    const [mailbox, settings] = await Promise.all([loadMailbox(payment), firebaseService.getSettings()]);
    if (!mailbox) return false;

    const verificationMode = settings.amountTimeVerificationMode ? 'AMOUNT_TIME' : 'NORMAL';
    const createdAtMs = toMs(payment.createdAt);
    const paymentAmount = parseFloat(payment.amount);

    const historyResult = await fetchAmazonHistory(mailbox.email, mailbox.rawPassword, 8, { sinceMs: createdAtMs });
    if (!historyResult || !historyResult.status) return false;
    const transactions = historyResult.data || [];
    if (transactions.length === 0) return false;

    // Newest-first: first email with the same amount, that arrived after
    // this order existed, and whose UPI Reference ID no other order owns.
    let latest = null;
    for (const t of transactions) {
      if (parseFloat(t.amount) !== paymentAmount || !isTxnAfterOrder(t, createdAtMs)) continue;
      const claimed = await firebaseService.getPaymentByUtr(t.utr);
      if (claimed && claimed.orderId !== orderId) continue;
      latest = t;
      break;
    }
    if (!latest) return false;

    const txnAmount = parseFloat(latest.amount);
    const txnIdentifier = latest.utr;

    // Ambiguous-match guard: bounded to this merchant's most recent orders.
    const sibSnap = await ref(DB_PATHS.PAYMENTS).orderByChild('userId').equalTo(verifyUid).limitToLast(60).once('value');
    let candidateCount = 0;
    if (sibSnap.exists()) {
      const nowMs = Date.now();
      sibSnap.forEach((child) => {
        const o = child.val();
        if (child.key === orderId) { candidateCount++; return; }
        if (!(o.paymentMethod === 'amazon' && (o.status === 'pending' || o.status === 'ambiguous') && parseFloat(o.amount) === txnAmount)) return;
        const oCreated = typeof o.createdAt === 'number' ? o.createdAt : Date.parse(o.createdAt) || 0;
        if (!oCreated || (nowMs - oCreated) > 15 * 60 * 1000) return;
        if (!isTxnAfterOrder(latest, oCreated)) return;
        candidateCount++;
      });
    }
    if (candidateCount > 1) {
      if (payment.status !== 'ambiguous') {
        await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ status: 'ambiguous', updatedAt: Date.now() });
      }
      await firebaseService.logVerificationAttempt({
        orderId, amount: txnAmount, paymentTime: latest.datetime,
        utrMasked: firebaseService.maskIdentifier(txnIdentifier),
        verificationMethod: VERIFICATION_METHOD.AUTO_AMOUNT_TIME, verificationMode,
        result: 'AMBIGUOUS',
        reason: 'Multiple currently-open Amazon Pay orders share this amount for the same mailbox',
        processingTimeMs: Date.now() - startedAt,
      });
      return false;
    }

    logger.info(`Amazon Pay Match Found for Order ${orderId}! UTR: ${latest.utr}${isLateReconcile ? ' (late reconciliation — order was ' + payment.status + ')' : ''}`);

    await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({
      status: 'success',
      utr: latest.utr,
      txnId: latest.txn_id || latest.utr,
      payerName: null, // Amazon's wallet-credit email never names the payer
      updatedAt: Date.now(),
    });

    // 'amazon_cashier' = the merchant's OWN Amazon Pay wallet collected
    // the money directly; it never passes through OrvixPay, so Orvix Cash must
    // NOT be credited (that would double-pay the merchant). Only the Zap
    // Credit commission below applies. Any other engine reaching this
    // function credits the wallet like fampayService does.
    const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${payment.userId}`).once('value');
    const plan = subSnap.val()?.plan || { walletLimit: 500 };

    if (payment.routingEngine === 'amazon_cashier') {
      logger.info(`Order ${orderId}: Amazon cashier routing — money already in merchant's own Amazon Pay, skipping Orvix Cash credit.`);
    } else {
      try {
        const balance = await walletService.getBalance(payment.userId);
        const credit = Math.min(txnAmount, plan.walletLimit - balance);
        if (credit > 0) await walletService.creditWallet(payment.userId, credit, `Order ${orderId}`);
      } catch (e) {
        logger.error(`Error crediting wallet for ${payment.routingEngine}: ${e.message}`);
      }
    }

    const commissionPct = payment.commissionPercent ?? plan.commissionPercent ?? 5;
    const creditCost = Math.round((txnAmount * commissionPct) / 100 * 100) / 100;
    if (creditCost > 0) {
      try {
        await walletService.debitZapCredit(payment.userId, creditCost, `Commission for Order ${orderId}`);
      } catch (e) {
        logger.error(`Orvix Credit debit failed for order ${orderId}: ${e.message}`);
      }
    }

    webhookService.notifyUserWebhooks(payment.userId, 'order.success', {
      order_id: orderId, status: 'success', amount: txnAmount, utr: latest.utr, payer_name: null,
    }).catch(() => {});

    if (payment.linkId) await firebaseService.incrementPaymentLinkStats(payment.linkId, txnAmount);

    let title = isLateReconcile ? '💰 Late Payment Reconciled' : '💰 Payment Received via Amazon Pay';
    let message = isLateReconcile
      ? `₹${txnAmount} arrived after checkout had expired and was still matched to Order: ${orderId}.`
      : `₹${txnAmount} received in your Amazon Pay wallet. Order: ${orderId}`;
    if (payment.storeId && payment.productId) {
      try {
        const productSnap = await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).once('value');
        const productData = productSnap.val();
        if (productData) {
          title = '🛍️ Product Sold!';
          message = `"${productData.title || 'Product'}" sold for ₹${txnAmount} via Amazon Pay. Order: ${orderId}`;
          await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).update({
            salesCount: (productData.salesCount || 0) + 1,
            totalCollected: (productData.totalCollected || 0) + txnAmount,
            lastSoldAt: Date.now(),
          });
        }
      } catch (e) {
        logger.warn(`Product stats update failed for ${orderId}: ${e.message}`);
      }
    } else if (payment.linkId) {
      title = '💰 Payment Received via Link';
      message = `₹${txnAmount} received via your payment link (Amazon Pay). Order: ${orderId}`;
    }

    await notificationService.createNotification(payment.userId, { title, message, type: 'payment' });

    await firebaseService.logVerificationAttempt({
      orderId, amount: txnAmount, paymentTime: latest.datetime,
      utrMasked: firebaseService.maskIdentifier(txnIdentifier),
      verificationMethod: VERIFICATION_METHOD.AUTO_AMOUNT_TIME, verificationMode,
      result: 'VERIFIED',
      reason: 'Amount matched an Amazon Pay wallet-credit email that arrived after the order was created',
      processingTimeMs: Date.now() - startedAt,
    });

    return true;
  } catch (err) {
    logger.error(`Amazon Pay verification error for ${orderId}: ${err.message}`);
    return false;
  }
};

// Manual "I paid, here's my UPI Reference ID" check.
async function checkUtrForOrder(orderId, identifier) {
  const startedAt = Date.now();
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return false;

    const [mailbox, settings] = await Promise.all([loadMailbox(payment), firebaseService.getSettings()]);
    if (!mailbox) return false;
    const verificationMode = settings.amountTimeVerificationMode ? 'AMOUNT_TIME' : 'NORMAL';

    const historyResult = await fetchAmazonHistory(mailbox.email, mailbox.rawPassword, 20, { sinceMs: toMs(payment.createdAt) });
    if (!historyResult || !historyResult.status) return false;

    const paymentAmount = parseFloat(payment.amount);
    const wanted = String(identifier || '').trim();
    const createdAtMs = toMs(payment.createdAt);

    for (const txn of historyResult.data || []) {
      if (txn.utr !== wanted || parseFloat(txn.amount) !== paymentAmount) continue;
      // Even a typed UTR can't claim an email that predates the order.
      if (!isTxnAfterOrder(txn, createdAtMs)) continue;
      const claimed = await firebaseService.getPaymentByUtr(txn.utr);
      if (claimed && claimed.orderId !== orderId) continue;

      await firebaseService.logVerificationAttempt({
        orderId, amount: paymentAmount, paymentTime: txn.datetime,
        utrMasked: firebaseService.maskIdentifier(wanted),
        verificationMethod: VERIFICATION_METHOD.MANUAL_UTR, verificationMode,
        result: 'VERIFIED',
        reason: 'User-submitted UPI Reference ID matched an Amazon Pay mailbox record',
        processingTimeMs: Date.now() - startedAt,
      });
      return true;
    }
    return false;
  } catch (err) {
    logger.error(`Amazon checkUtrForOrder error for ${orderId}: ${err.message}`);
    return false;
  }
}

// Non-mutating peek for the checkout page's "Refresh" button — only ever
// returns something for THIS order's exact amount.
async function peekLatestTransaction(orderId) {
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return null;
    const mailbox = await loadMailbox(payment);
    if (!mailbox) return null;

    const createdAtMs = toMs(payment.createdAt);
    const historyResult = await fetchAmazonHistory(mailbox.email, mailbox.rawPassword, 8, { sinceMs: createdAtMs });
    if (!historyResult || !historyResult.status) return null;

    const paymentAmount = parseFloat(payment.amount);
    const latest = (historyResult.data || []).find((t) => parseFloat(t.amount) === paymentAmount && isTxnAfterOrder(t, createdAtMs));
    if (!latest) return null;
    return { amount: parseFloat(latest.amount), payerName: null };
  } catch (err) {
    logger.error(`Amazon peekLatestTransaction error for ${orderId}: ${err.message}`);
    return null;
  }
}

module.exports = { verifyPayment, checkUtrForOrder, peekLatestTransaction };

};

// ---- services/apiTokenService.js ----
__mods[81]=function(module,exports){
// services/apiTokenService.js - OrvixAPI Developer Token Management
//
// Lets a OrvixPay merchant accept payments on THEIR OWN website/app using a
// token issued by OrvixPay itself — a "OrvixAPI" key — the same way OrvixPay
// accepts payments using Zap UPI Gateway's own "ZAPKEY".
//   ZapUpi  -> ZAPKEY  (OrvixPay is the merchant, calling Zap UPI Gateway)
//   OrvixPay  -> ZAPAPI  (a OrvixPay user is the merchant, calling OrvixPay)
//
// One active key per user. Regenerating immediately invalidates the old
// one (the reverse-lookup index entry is deleted before the new one is
// written, so a key is never valid for two different users at once).
const crypto = require('crypto');
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);

// No ambiguous look-alike characters (0/O, 1/I/l) — keeps the key easy to
// read back and re-type correctly if a merchant is copying it by hand.
// Includes digits (2-9) alongside letters, per spec.
const TOKEN_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
const TOKEN_PREFIX = 'OP';
const TOKEN_SUFFIX = 'SX';
const RANDOM_LENGTH = 31; // + 2-char prefix + 2-char suffix = 35 total
const TOKEN_LENGTH = TOKEN_PREFIX.length + RANDOM_LENGTH + TOKEN_SUFFIX.length;

function generateTokenString() {
  const bytes = crypto.randomBytes(RANDOM_LENGTH);
  let middle = '';
  for (let i = 0; i < RANDOM_LENGTH; i++) {
    middle += TOKEN_CHARS[bytes[i] % TOKEN_CHARS.length];
  }
  return TOKEN_PREFIX + middle + TOKEN_SUFFIX;
}

/**
 * Get a user's existing OrvixAPI key, creating one on first call.
 */
async function getOrCreateToken(userId) {
  const userTokenRef = ref(`${DB_PATHS.USERS}/${userId}/apiToken`);
  const snap = await userTokenRef.once('value');
  // Only reuse the existing key if it actually matches the CURRENT spec.
  // Keys issued before TOKEN_LENGTH was raised to 32 are shorter (e.g. 16
  // chars) and were being returned as-is forever, since this check never
  // verified length — that's why "already changed to 32" never showed up
  // for existing users. A short key now falls through to regenerateToken,
  // which issues a fresh 32-char one (and properly retires the old one).
  if (snap.exists() && snap.val() && snap.val().key && snap.val().key.length === TOKEN_LENGTH && snap.val().key.startsWith(TOKEN_PREFIX)) {
    return snap.val();
  }
  return regenerateToken(userId);
}

/**
 * Issue a brand new OrvixAPI key for a user, replacing any previous one.
 * The old key stops resolving immediately.
 */
async function regenerateToken(userId) {
  const userTokenRef = ref(`${DB_PATHS.USERS}/${userId}/apiToken`);
  const existingSnap = await userTokenRef.once('value');
  const existing = existingSnap.exists() ? existingSnap.val() : null;

  if (existing && existing.key) {
    await ref(`${DB_PATHS.API_TOKENS}/${existing.key}`).remove();
  }

  const key = generateTokenString();
  const record = {
    key,
    // Date.now() (not serverTimestamp()) — this exact `record` object is
    // returned straight to the API response below, never re-read from the
    // DB first. serverTimestamp() only resolves to a real number once
    // Firebase writes it; until then it's a placeholder object, which is
    // why the dashboard was showing "Created Invalid Date".
    createdAt: Date.now(),
    lastUsedAt: null,
  };

  await userTokenRef.set(record);
  await ref(`${DB_PATHS.API_TOKENS}/${key}`).set(userId);

  return record;
}

/**
 * Resolve a OrvixAPI key to its owning userId. Returns null if the key
 * doesn't exist (never issued, or replaced by a regenerate).
 */
async function resolveToken(key) {
  if (!key) return null;
  const snap = await ref(`${DB_PATHS.API_TOKENS}/${key}`).once('value');
  if (!snap.exists()) return null;

  const userId = snap.val();
  // Best-effort "last used" tracking — not on the critical path, so we
  // don't await it or let a failure here block the actual request.
  ref(`${DB_PATHS.USERS}/${userId}/apiToken/lastUsedAt`).set(serverTimestamp()).catch(() => {});
  return userId;
}

module.exports = {
  getOrCreateToken,
  regenerateToken,
  resolveToken,
};

};

// ---- services/emailService.js ----
__mods[82]=function(module,exports){
// services/emailService.js
// Sends transactional email (OTPs, etc.) through a cPanel mailbox via SMTP.
//
// Required env vars (set these in Vercel → Project → Settings → Environment
// Variables, and in cPanel → Email Accounts for the mailbox itself):
//   SMTP_HOST   e.g. YOUR-DOMAIN.com        (cPanel → Email Accounts → Connect Devices, SSL/TLS section)
//   SMTP_PORT   465 (SSL) or 587 (STARTTLS)
//   SMTP_SECURE 'true' for port 465, 'false' for port 587
//   SMTP_USER   e.g. help@YOUR-DOMAIN.com
//   SMTP_PASS   the mailbox password (never commit this — env var only)
//   SMTP_FROM_NAME  optional display name, defaults to 'OrvixPay Gateway'
const nodemailer = require('nodemailer');
const axios = require('axios');
const logger = __load(105);

let transporter = null;

/**
 * Lazily builds the transporter on first use rather than at module load —
 * mirrors firebase/admin.js's pattern of not throwing at import time, so a
 * missing SMTP env var doesn't crash the whole serverless function, only
 * the email-sending call path.
 */
function getTransporter() {
  if (transporter) return transporter;

  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) {
    throw new Error(
      'Missing SMTP env vars. Check: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS'
    );
  }

  transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: String(process.env.SMTP_SECURE || 'true') === 'true', // true for 465, false for 587
    auth: { user: SMTP_USER, pass: SMTP_PASS },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  });

  return transporter;
}

/** Escapes HTML special chars in the user-supplied name before interpolating
 * it into the email markup — the name comes straight from the request body,
 * so this stops it from being used to inject stray HTML/tags into the email. */
function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sends a 6-digit OTP email. Caller is responsible for generating/storing
 * the code and its expiry — this function only sends it.
 * `name` is optional — falls back to a generic greeting when not supplied.
 * `purpose` is 'signup' (default) or 'reset' — only changes the wording,
 * not the underlying template.
 */
async function sendOtpEmail(toEmail, otp, name, purpose) {
  const fromName = process.env.SMTP_FROM_NAME || 'OrvixPay Gateway';
  const fromAddress = process.env.SMTP_USER;
  const greetName = name ? escapeHtml(name) : 'there';
  const year = new Date().getFullYear();
  const isReset = purpose === 'reset';

  const introLine = isReset
    ? 'Use this code to reset your password:'
    : 'Your verification code is:';
  const subject = isReset ? 'Reset your OrvixPay Gateway password' : 'OTP for your email';
  const securityLine = isReset
    ? "If you didn't request a password reset, you can safely ignore this email."
    : 'Do not share this code with anyone.';

  const html = `
  <div style="background:#0b0f1a;padding:32px 16px;font-family:'Segoe UI',Arial,sans-serif;">
    <div style="max-width:480px;margin:0 auto;background:#11162a;border-radius:14px;overflow:hidden;border:1px solid #1f2745;">

      <!-- Header -->
      <div style="background:linear-gradient(135deg,#3d5afe,#1a2a8f);padding:26px 32px;">
        <img src="${__load(102).logoUrl()}" width="40" height="40" alt="" style="vertical-align:middle;border-radius:10px;margin-right:10px;"/><span style="color:#ffffff;font-size:20px;font-weight:700;letter-spacing:0.2px;vertical-align:middle;">OrvixPay Gateway</span>
      </div>

      <!-- Body -->
      <div style="padding:32px;">
        <p style="margin:0 0 14px;color:#e7eaf6;font-size:16px;">Hi ${greetName},</p>
        <p style="margin:0 0 22px;color:#c6cbe0;font-size:14.5px;line-height:1.5;">${introLine}</p>

        <div style="background:#0b0f1a;border:1px dashed #3d5afe;border-radius:10px;padding:20px;text-align:center;margin-bottom:24px;">
          <span style="font-size:34px;font-weight:700;letter-spacing:10px;color:#7c8cff;font-family:'Courier New',monospace;">${otp}</span>
        </div>

        <p style="margin:0 0 8px;color:#8a90ab;font-size:13.5px;">This code expires in <strong style="color:#c6cbe0;">5 minutes</strong>.</p>
        <p style="margin:0;color:#8a90ab;font-size:13.5px;">${securityLine}</p>
      </div>

      <!-- Footer -->
      <div style="background:#0d1220;padding:18px 32px;border-top:1px solid #1f2745;text-align:center;">
        <p style="margin:0;color:#5c6284;font-size:12px;">© ${year} OrvixPay Gateway. This is an automated message, please don't reply.</p>
      </div>

    </div>
  </div>`;

  const text = `Hi ${name || 'there'},\n\n${introLine} ${otp}\nIt expires in 5 minutes.\n${securityLine}\n\n© ${year} OrvixPay Gateway`;

  // Preferred on hosts that block SMTP ports (e.g. Render free plan): send over
  // HTTPS through Brevo's transactional API. Set BREVO_API_KEY and
  // BREVO_SENDER_EMAIL (a sender verified in Brevo) to enable it.
  if (process.env.BREVO_API_KEY) {
    const senderEmail = process.env.BREVO_SENDER_EMAIL || fromAddress;
    if (!senderEmail) throw new Error('BREVO_SENDER_EMAIL is not set');
    try {
      await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
          sender: { name: fromName, email: senderEmail },
          to: [{ email: toEmail }],
          subject,
          htmlContent: html,
          textContent: text,
        },
        {
          headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json', accept: 'application/json' },
          timeout: 15000,
        }
      );
    } catch (e) {
      const detail = e.response && e.response.data ? JSON.stringify(e.response.data) : e.message;
      throw new Error('Brevo send failed: ' + detail);
    }
    logger.info(`OTP email (${purpose || 'signup'}) sent via Brevo API to ${toEmail}`);
    return;
  }

  await getTransporter().sendMail({
    from: `"${fromName}" <${fromAddress}>`,
    to: toEmail,
    subject,
    html,
    text,
  });

  logger.info(`OTP email (${purpose || 'signup'}) sent to ${toEmail}`);
}

module.exports = { sendOtpEmail };

};

// ---- services/fampayService.js ----
__mods[83]=function(module,exports){
// services/fampayService.js
const firebaseService = __load(85);
const walletService = __load(99);
const webhookService = __load(100);
const notificationService = __load(88);
const encryption = __load(104);
const logger = __load(105);
const { ref } = __load(33);
const { DB_PATHS, VERIFICATION_METHOD } = __load(0);
const { fetchFamPayHistory } = __load(12);

// FamPay's email text only ever states the time as "H:MM AM/PM" — never
// seconds (historyController.js's regex has no seconds group because
// the email genuinely doesn't include one). So a parsed txnTime is
// really the START of that minute, not an exact instant: the real
// payment could have happened anywhere in [txnTime, txnTime+59.999s].
// STRICT creation-time guard. A transaction can only pay this order if
// it happened at/after the order was created.
//  - txn.ts   = real epoch of the payment (FamPay states only the minute,
//               so the payment lies in [ts, ts+59.999s]); computed in IST
//               in historyController.js (NOT server-local time).
//  - txn.mailTs = the email's own Date header (second precision). An email
//               that arrived before the order existed can never be its payment.
// Missing/unparseable time => rejected (never assumed fresh).
const EMAIL_MINUTE_PRECISION_MS = 60 * 1000;
function isTxnAfterOrder(txn, orderCreatedAt) {
  if (!orderCreatedAt || !txn || typeof txn.ts !== 'number') return false;
  if (txn.ts + EMAIL_MINUTE_PRECISION_MS - 1 < orderCreatedAt) return false;
  if (typeof txn.mailTs === 'number' && txn.mailTs < orderCreatedAt) return false;
  return true;
}

// Previously an HTTP round-trip to https://YOUR-DOMAIN.com/history.php (a
// PHP script using the imap_* extension, which does not exist on
// Vercel's serverless runtime — see historyController.js for the full
// migration note). Now an in-process call — same parsing logic, one
// fewer network hop, and no dependency on that PHP file's continued
// existence at all.

// Hard ceiling on how late a payment can still be reconciled against a
// cancelled/timeout order — see the status guard below. Keeps a payment
// made minutes after checkout expired from being lost, without leaving
// every cancelled order checkable forever (a customer could otherwise
// pay a months-old, long-abandoned order and still have it go through).
const LATE_RECONCILE_WINDOW_MS = 30 * 60 * 1000; // 30 minutes

// ─────────────────────────────────────────────────────────────────────
// WHY MATCHING IS "LATEST EMAIL + AMOUNT + A SINGLE ONE-SIDED TIME
// GUARD" AND NOTHING FANCIER
// ─────────────────────────────────────────────────────────────────────
// Earlier versions compared a transaction's email timestamp against the
// order's creation timestamp on BOTH sides (too-early AND too-late),
// with various buffers for clock skew and FamPay's emails only stating
// whole minutes, never seconds. That kept producing false rejections
// for genuinely successful payments.
//
// The very next version went too far the other way and dropped time
// entirely — which then let a stale, already-sitting-in-the-inbox email
// (very easy to end up with: this account alone has many separate ₹1
// test transactions from testing this exact feature) wrongly verify a
// brand-new, unrelated order of the same amount, including ones from
// BEFORE the order even existed. Not acceptable.
//
// This version keeps the useful part of each — the single-latest-email
// simplicity, AND a time check — but only enforces the direction that
// actually matters for correctness: an email from before this order was
// created can NEVER be what paid for it, full stop. There's no matching
// upper-bound check here (a payment arriving late within the order's
// own lifetime is still fine; LATE_RECONCILE_WINDOW_MS below also
// already bounds how long any of this keeps running at all), so this
// doesn't reintroduce the false-rejection problem from the first
// version — it only closes the specific "verified against an email that
// predates the order" hole.
//
//   - getPublicOrderStatus (developerController.js) now re-triggers this
//     check at most every 5 seconds while an order is pending/ambiguous
//     — in effect, the mailbox is "live-synced" every 5s for the
//     duration of the order, same idea as the merchant's own "Live
//     Email History" sync on the FamPay Connect page, just running
//     silently in the background for this one order instead of being a
//     manual button.
//   - Only the NEWEST email FamPay has sent (historyController.js
//     already returns transactions newest-first) is ever considered a
//     candidate — not a backlog of the last 15. This is what keeps
//     "amount-only, no time check" safe: an old, unrelated, same-amount
//     transaction sitting further back in the inbox is never looked at,
//     only whatever just arrived.
//   - The order's own lifetime (3 or 8 minutes, set by Admin Settings'
//     "Amount + Time Verification Mode" — see checkoutUrlBuilder.js) is
//     still what bounds how long this checking happens at all: once the
//     checkout page's countdown ends, cancelOrder() marks the order
//     'cancelled'/'timeout' and this function stops being called for it
//     (barring the LATE_RECONCILE_WINDOW_MS grace below).
//   - Reuse protection (an identifier already claimed by a different
//     order) and the ambiguous-match guard (more than one open order of
//     the same amount for the same mailbox right now) are UNCHANGED —
//     removing time checks doesn't touch either of those.
const verifyPayment = async (orderId) => {
  const startedAt = Date.now();
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return false;
    // Direct-UPI orders are confirmed by the merchant (Approve), never by mailbox matching.
    if (payment.routingEngine === 'upi_manual') return false;

    // Real-world gap this closes: a customer's UPI app fails on first
    // attempt (e.g. a "₹2,000 gallery-scan limit" popup from the UPI app
    // itself — a client-side app restriction, not a OrvixPay bug), they
    // retry by a different method (QR download → gallery scan), and that
    // retry succeeds — but takes long enough that this order's checkout
    // timer already expired and cancelOrder() (developerController.js)
    // had already marked it 'cancelled'/'timeout'. The money is real and
    // already sitting in the merchant's FamPay account; without this,
    // nothing ever checks this order again and that payment is silently
    // orphaned. A cancelled/timeout order is only reconsidered within
    // LATE_RECONCILE_WINDOW_MS of when it was last updated (i.e. when it
    // was cancelled) — a genuinely abandoned order from hours/days ago
    // stays cancelled.
    const isLateReconcile = payment.status === 'cancelled' || payment.status === 'timeout';
    // 'ambiguous' orders stay re-checkable exactly like 'pending': a
    // sibling order that was blocking a deterministic match may have
    // resolved since the last poll (paid, cancelled, or manually
    // UTR-verified), which can turn yesterday's "can't tell which
    // order" into "only one candidate left now".
    const isRecheckable = payment.status === 'pending' || payment.status === 'ambiguous';
    if (!isRecheckable && !isLateReconcile) return false;
    if (isLateReconcile) {
      const cancelledAt = typeof payment.updatedAt === 'number' ? payment.updatedAt : Date.parse(payment.updatedAt) || 0;
      if (Date.now() - cancelledAt > LATE_RECONCILE_WINDOW_MS) return false;
    }

    const verifyUid = payment.fampayVerifyUid || payment.userId;
    const [user, settings] = await Promise.all([firebaseService.getUser(verifyUid), firebaseService.getSettings()]);
    if (!user || !user.fampay || !user.fampay.isConnected) return false;

    const rawPassword = encryption.decrypt(user.fampay.password);
    if (!rawPassword) return false;

    // Still read here purely to label which method produced a match
    // (AUTO_PURPOSE vs AUTO_AMOUNT_TIME) for the Admin Panel's
    // Verification Log — it no longer changes any matching behavior
    // itself (see the big comment block above this function).
    const amountTimeMode = !!settings.amountTimeVerificationMode;
    const verificationMode = amountTimeMode ? 'AMOUNT_TIME' : 'NORMAL';

    const createdAtMs = typeof payment.createdAt === 'number' ? payment.createdAt : Date.parse(payment.createdAt) || 0;
    const historyResult = await fetchFamPayHistory(user.fampay.email, rawPassword, 5, { sinceMs: createdAtMs });

    // historyController's fetchFamPayHistory() keeps the exact same
    // field name history.php used ("status", not "success") — this
    // check always rejected a genuinely successful response before
    // ever reaching the match below.
    if (!historyResult || !historyResult.status) {
      logger.warn(`[auto-verify] ${orderId}: could not read mailbox: ${historyResult && historyResult.error}`);
      return false;
    }

    const transactions = historyResult.data || [];
    if (transactions.length === 0) return false;

    // Newest-first list. Pick the newest transaction that has the same
    // amount AND happened at/after this order's creation. Anything older
    // than the order is ignored completely.
    const paymentAmount = parseFloat(payment.amount);
    const orderCreatedAt = typeof payment.createdAt === 'number' ? payment.createdAt : Date.parse(payment.createdAt) || 0;
    const latest = transactions.find((t) => parseFloat(t.amount) === paymentAmount && isTxnAfterOrder(t, orderCreatedAt));
    if (!latest) return false;
    const txnAmount = parseFloat(latest.amount);

    // Normal Mode only, kept exactly as before: FamX often echoes its
    // own "ZP<orderId>"-style reference in the payment note. Not
    // required (FamPay-to-FamPay transfers frequently have no purpose
    // text at all) — but if purpose IS present and does NOT contain
    // this order's id, that's a strong sign the email belongs to a
    // different order, so it's rejected rather than trusted on amount
    // alone. Amount+Time Mode never looks at purpose at all.
    let verificationMethod = VERIFICATION_METHOD.AUTO_AMOUNT_TIME;
    if (!amountTimeMode) {
      if (latest.purpose && latest.purpose !== 'NA' && !latest.purpose.includes(orderId)) {
        logger.info(`[auto-verify] ${orderId}: mailbox note "${latest.purpose}" does not contain this order id — skipped`);
        return false;
      }
      verificationMethod = (latest.purpose && latest.purpose !== 'NA')
        ? VERIFICATION_METHOD.AUTO_PURPOSE
        : VERIFICATION_METHOD.AUTO_AMOUNT_TIME;
    }

    const txnIdentifier = (latest.utr && latest.utr !== 'NA') ? latest.utr : latest.txn_id;
    if (txnIdentifier && txnIdentifier !== 'NA') {
      const existingCheck = await firebaseService.getPaymentByUtr(txnIdentifier);
      if (existingCheck && existingCheck.orderId !== orderId) {
        // This exact email has already been claimed by a different
        // order — never let the same payment confirm two orders.
        logger.info(`[auto-verify] ${orderId}: matching mailbox payment already used by order ${existingCheck.orderId}`);
        return false;
      }
    }

    // ── Ambiguous-match guard ──────────────────────────────────────
    // Without a time window to narrow things down, two still-open
    // orders of the same amount for the same mailbox would otherwise
    // both look like valid matches for this one email. Rather than
    // guess, every other currently pending/ambiguous order for this
    // mailbox is counted; if more than this one shares the amount,
    // leave it AMBIGUOUS instead of auto-verifying either — manual UTR
    // entry stays available to resolve it deterministically.
    const siblingsSnap = await ref(DB_PATHS.PAYMENTS)
      .orderByChild('fampayVerifyUid')
      .equalTo(verifyUid)
      .once('value');
    let candidateCount = 0;
    if (siblingsSnap.exists()) {
      const nowMs = Date.now();
      siblingsSnap.forEach((child) => {
        const o = child.val();
        if (child.key === orderId) { candidateCount++; return; }
        if (!((o.status === 'pending' || o.status === 'ambiguous') && parseFloat(o.amount) === txnAmount)) return;
        // Abandoned orders (customer closed the tab, order never expired in the DB) and orders created
        // AFTER this payment email arrived can never be the order this email paid for, so they must not
        // make a genuine payment "ambiguous".
        const oCreated = typeof o.createdAt === 'number' ? o.createdAt : Date.parse(o.createdAt) || 0;
        if (!oCreated || (nowMs - oCreated) > 15 * 60 * 1000) return;
        if (!isTxnAfterOrder(latest, oCreated)) return;
        candidateCount++;
      });
    }
    if (candidateCount > 1) {
      if (payment.status !== 'ambiguous') {
        await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ status: 'ambiguous', updatedAt: Date.now() });
      }
      await firebaseService.logVerificationAttempt({
        orderId,
        amount: txnAmount,
        paymentTime: latest.datetime,
        utrMasked: firebaseService.maskIdentifier(txnIdentifier),
        verificationMethod: VERIFICATION_METHOD.AUTO_AMOUNT_TIME,
        verificationMode,
        result: 'AMBIGUOUS',
        reason: 'Multiple currently-open orders share this amount for the same mailbox',
        processingTimeMs: Date.now() - startedAt,
      });
      return false;
    }

    // Sender name as FamPay's own email stated it (historyController.js's
    // `name` field, parsed from "... received ₹X from <Name> at ...").
    // Surfaced on the checkout page's success popup so it's clear who the
    // money actually came from. Never guessed/defaulted — left out
    // entirely when the email didn't have a usable name.
    const payerName = (latest.name && latest.name !== 'NA') ? latest.name : null;

    logger.info(`FamPay Match Found for Order ${orderId}! UTR: ${latest.utr}${isLateReconcile ? ' (late reconciliation — order was ' + payment.status + ')' : ''}`);

    await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({
      status: 'success',
      utr: latest.utr,
      txnId: latest.txn_id || latest.utr,
      payerName,
      updatedAt: Date.now()
    });

    // ─── Wallet credit (routing-dependent) ────────────────────────
    // Three routingEngine values reach this function: 'system_cashier',
    // 'cashier', and 'wallet' (see paymentLinkController/paymentController/
    // storeController/developerController/subscriptionController for
    // where each is set).
    //
    // - system_cashier: OrvixPay's own pooled FamPay collects the money —
    //   it genuinely passes through OrvixPay, so it must be credited to
    //   the merchant's Orvix Cash wallet (capped at walletLimit).
    // - wallet: same — money genuinely lands in a OrvixPay-controlled
    //   account, so it's credited the same way.
    // - cashier: the merchant's OWN connected FamPay account collects
    //   the money directly — it's already sitting in their own FamPay/
    //   bank, never touching OrvixPay. Crediting Orvix Cash here would be a
    //   real duplicate: the merchant would have the money in their own
    //   account AND a matching OrvixPay wallet balance they could then
    //   withdraw — a double-payout. So 'cashier' must NEVER credit
    //   Orvix Cash; only the Orvix Credit commission below applies, and
    //   incrementPaymentLinkStats (for the Paid-count/collected total)
    //   still runs regardless, since that's just a record, not money
    //   movement.
    const subscriptionService = __load(97);
    const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${payment.userId}`).once('value');
    const plan = subSnap.val()?.plan || { walletLimit: 500 };

    if (payment.routingEngine === 'cashier') {
      logger.info(`Order ${orderId}: genuine cashier routing — money already in merchant's own FamPay, skipping Orvix Cash credit.`);
    } else {
      try {
        const balance = await walletService.getBalance(payment.userId);
        const available = plan.walletLimit - balance;

        const credit = Math.min(txnAmount, available);
        if (credit > 0) {
          await walletService.creditWallet(payment.userId, credit, `Order ${orderId}`);
        }
      } catch (e) {
        logger.error(`Error crediting wallet for ${payment.routingEngine}: ${e.message}`);
      }
    }

    // ─── Orvix Credit deduction (unconditional) ─────────────────────
    // Commission is owed on every successful order regardless of
    // routing engine — cashier or direct wallet, doesn't matter.
    // Never blocks the payment itself: a failed debit here (e.g.
    // insufficient Orvix Credit) is logged, not thrown, since the
    // customer has already paid and the merchant's wallet is
    // already credited by this point.
    const commissionPct = payment.commissionPercent ?? plan.commissionPercent ?? 5;
    const creditCost = Math.round((txnAmount * commissionPct) / 100 * 100) / 100;
    if (creditCost > 0) {
      try {
        await walletService.debitZapCredit(payment.userId, creditCost, `Commission for Order ${orderId}`);
      } catch (e) {
        logger.error(`Orvix Credit debit failed for order ${orderId}: ${e.message}`);
      }
    }

    webhookService.notifyUserWebhooks(payment.userId, 'order.success', {
      order_id: orderId,
      status: 'success',
      amount: txnAmount,
      utr: latest.utr,
      payer_name: payerName,
    }).catch(() => {});

    if (payment.linkId) {
      await firebaseService.incrementPaymentLinkStats(payment.linkId, txnAmount);
    }

    let title = isLateReconcile ? '💰 Late Payment Reconciled' : '💰 Payment Received via FamPay';
    let message = isLateReconcile
      ? `₹${txnAmount} arrived after checkout had expired and was still matched to Order: ${orderId}. Wallet credited normally.`
      : `₹${txnAmount} received${payerName ? ' from ' + payerName : ''} in your FamPay account. Order: ${orderId}`;
    if (payment.storeId && payment.productId) {
      try {
        const productSnap = await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).once('value');
        const productData = productSnap.val();
        if (productData) {
          title = '🛍️ Product Sold!';
          message = `"${productData.title || 'Product'}" sold for ₹${txnAmount} via FamPay. Order: ${orderId}`;
          await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).update({
            salesCount: (productData.salesCount || 0) + 1,
            totalCollected: (productData.totalCollected || 0) + txnAmount,
            lastSoldAt: Date.now(),
          });
        }
      } catch (e) {
        logger.warn(`Product stats update failed for ${orderId}: ${e.message}`);
      }
    } else if (payment.linkId) {
      title = '💰 Payment Received via Link';
      message = `₹${txnAmount} received${payerName ? ' from ' + payerName : ''} via your payment link (FamPay). Order: ${orderId}`;
    }

    await notificationService.createNotification(payment.userId, {
      title, message, type: 'payment',
    });

    await firebaseService.logVerificationAttempt({
      orderId,
      amount: txnAmount,
      paymentTime: latest.datetime,
      utrMasked: firebaseService.maskIdentifier(txnIdentifier),
      verificationMethod,
      verificationMode,
      result: 'VERIFIED',
      reason: verificationMethod === VERIFICATION_METHOD.AUTO_PURPOSE
        ? 'Amount matched the latest mailbox email and Note/Purpose corroborated it'
        : 'Amount matched the latest mailbox email',
      processingTimeMs: Date.now() - startedAt,
    });

    return true;
  } catch (err) {
    logger.error(`Fampay verification error for ${orderId}: ${err.message}`);
    return false;
  }
};

async function checkUtrForOrder(orderId, identifier) {
  const startedAt = Date.now();
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return false;

    const verifyUid = payment.fampayVerifyUid || payment.userId;
    const user = await firebaseService.getUser(verifyUid);
    if (!user || !user.fampay || !user.fampay.isConnected) return false;

    const rawPassword = encryption.decrypt(user.fampay.password);
    if (!rawPassword) return false;

    const settings = await firebaseService.getSettings();
    const verificationMode = settings.amountTimeVerificationMode ? 'AMOUNT_TIME' : 'NORMAL';

    const historyResult = await fetchFamPayHistory(user.fampay.email, rawPassword, 20);
    // Same field-name contract as verifyPayment above — historyResult
    // uses "status", not "success".
    if (!historyResult || !historyResult.status) return false;

    const transactions = historyResult.data || [];
    const paymentAmount = parseFloat(payment.amount);
    const identifierTrimmed = identifier.trim();

    // Manual entry: the user typed a SPECIFIC identifier, which is
    // already a strong, precise signal on its own — unlike the
    // amount-only auto-check above, there's no "which transaction is
    // this" ambiguity to resolve, so the full recently-fetched batch is
    // searched (not just the latest email) and no time window is
    // applied at all.
    for (const txn of transactions) {
      const txnAmount = parseFloat(txn.amount);
      const utrMatch = (txn.utr === identifierTrimmed);
      const txnIdMatch = (txn.txn_id === identifierTrimmed);

      if ((utrMatch || txnIdMatch) && txnAmount === paymentAmount) {
        if (txn.utr && txn.utr !== 'NA') {
          const existingUtrCheck = await firebaseService.getPaymentByUtr(txn.utr);
          if (existingUtrCheck && existingUtrCheck.orderId !== orderId) continue;
        }
        if (txn.txn_id && txn.txn_id !== 'NA') {
          const existingTxnCheck = await firebaseService.getPaymentByTxnId(txn.txn_id);
          if (existingTxnCheck && existingTxnCheck.orderId !== orderId) continue;
        }

        const payerName = (txn.name && txn.name !== 'NA') ? txn.name : null;
        if (payerName) {
          await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ payerName });
        }

        await firebaseService.logVerificationAttempt({
          orderId,
          amount: txnAmount,
          paymentTime: txn.datetime,
          utrMasked: firebaseService.maskIdentifier(identifierTrimmed),
          verificationMethod: VERIFICATION_METHOD.MANUAL_UTR,
          verificationMode,
          result: 'VERIFIED',
          reason: 'User-submitted UTR/Txn ID matched a mailbox record',
          processingTimeMs: Date.now() - startedAt,
        });

        return true;
      }
    }
    return false;
  } catch (err) {
    logger.error(`checkUtrForOrder error for ${orderId}: ${err.message}`);
    return false;
  }
}

/**
 * Non-mutating "what does the mailbox say right now" peek, for the
 * checkout page's manual "Refresh if payment not verified" button.
 * Deliberately returns something ONLY when the mailbox's single latest
 * email's amount equals THIS order's amount ("same amount compulsory",
 * exactly as verifyPayment itself requires to actually verify) — never
 * an unrelated amount from some other transaction, so a customer
 * clicking Refresh on their own checkout page can never see a glimpse
 * of a completely different payment that has nothing to do with their
 * order. Never changes order status, credits a wallet, or marks
 * anything as used — verifyPayment (already called first by the
 * controller before this) is what actually verifies; this only answers
 * "is there something matching sitting there, in case auto-verify
 * hasn't caught up yet".
 */
async function peekLatestTransaction(orderId) {
  try {
    const payment = await firebaseService.getPayment(orderId);
    if (!payment) return null;

    const verifyUid = payment.fampayVerifyUid || payment.userId;
    const user = await firebaseService.getUser(verifyUid);
    if (!user || !user.fampay || !user.fampay.isConnected) return null;

    const rawPassword = encryption.decrypt(user.fampay.password);
    if (!rawPassword) return null;

    const historyResult = await fetchFamPayHistory(user.fampay.email, rawPassword, 5, { sinceMs: typeof payment.createdAt === 'number' ? payment.createdAt : Date.parse(payment.createdAt) || 0 });
    if (!historyResult || !historyResult.status) return null;

    const transactions = historyResult.data || [];
    if (transactions.length === 0) return null;

    const paymentAmount = parseFloat(payment.amount);
    const orderCreatedAt = typeof payment.createdAt === 'number' ? payment.createdAt : Date.parse(payment.createdAt) || 0;
    const latest = transactions.find((t) => parseFloat(t.amount) === paymentAmount && isTxnAfterOrder(t, orderCreatedAt));
    if (!latest) return null;
    const txnAmount = parseFloat(latest.amount);

    return {
      amount: txnAmount,
      payerName: (latest.name && latest.name !== 'NA') ? latest.name : null,
    };
  } catch (err) {
    logger.error(`peekLatestTransaction error for ${orderId}: ${err.message}`);
    return null;
  }
}

module.exports = { verifyPayment, checkUtrForOrder, peekLatestTransaction };

};

// ---- services/fcmService.js ----
__mods[84]=function(module,exports){
// services/fcmService.js - Firebase Cloud Messaging (push notifications)
//
// Called from exactly one place — notificationService.createNotification —
// so every existing notification trigger in the app (payment success/
// failed, wallet credit, withdrawal status, subscription events, admin
// notices, Test Mode simulations, etc.) automatically sends a push too,
// with zero changes needed anywhere else.
//
// Uses the SAME Firebase Admin app already initialized for the Realtime
// Database (firebase/admin.js) — admin.messaging() needs no separate
// credential or setup.
//
// Sending is always best-effort: every function here swallows its own
// errors and never throws, because a push-delivery hiccup must never
// break the payment webhook / withdrawal update / notification write it
// was triggered from.
const crypto = require('crypto');
const { ref, admin } = __load(33);
const { DB_PATHS } = __load(0);
const logger = __load(105);

/**
 * Realtime Database keys can't contain '.', '#', '$', '[', ']', or '/'.
 * FCM tokens are usually safe but can contain ':' and vary by platform,
 * so hash to a stable, safe key instead of sanitizing the token itself —
 * this also naturally de-dupes if the same device registers twice.
 */
function tokenKey(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

/**
 * Register (or refresh) one device's FCM token for a user. Safe to call
 * repeatedly with the same token — it's just a keyed upsert, so a page
 * reload re-registering the same token is a no-op in practice.
 */
async function registerToken(uid, token, meta = {}) {
  if (!uid || !token) throw new Error('uid and token are required');
  await ref(`${DB_PATHS.USERS}/${uid}/fcmTokens/${tokenKey(token)}`).set({
    token,
    platform: meta.platform || 'web',
    userAgent: (meta.userAgent || '').slice(0, 200),
    updatedAt: admin.database.ServerValue.TIMESTAMP,
  });
}

/** Remove one device's token — e.g. when notifications are turned off. */
async function unregisterToken(uid, token) {
  if (!uid || !token) return;
  await ref(`${DB_PATHS.USERS}/${uid}/fcmTokens/${tokenKey(token)}`).remove();
}

/**
 * Send a push notification to every device a user has registered.
 * Never throws — always resolves to a result object instead, so callers
 * (like the test-push endpoint) can show the caller exactly what
 * happened without anyone needing to dig through server logs:
 *   { ok, deviceCount, successCount, failureCount, errors: [{code,message}] }
 * The normal notificationService.createNotification flow just awaits this
 * and ignores the result — nothing about that path changes.
 */
async function sendPushToUser(uid, { title, message, type }) {
  try {
    const snap = await ref(`${DB_PATHS.USERS}/${uid}/fcmTokens`).once('value');
    if (!snap.exists()) {
      logger.info(`FCM: no registered devices for user ${uid} — nothing to send`);
      return { ok: false, deviceCount: 0, successCount: 0, failureCount: 0, errors: [], reason: 'no_devices_registered' };
    }

    const entries = Object.entries(snap.val());
    const tokens = entries.map(([, v]) => v?.token).filter(Boolean);
    if (tokens.length === 0) {
      logger.info(`FCM: user ${uid} has token entries but no usable token values`);
      return { ok: false, deviceCount: 0, successCount: 0, failureCount: 0, errors: [], reason: 'no_usable_tokens' };
    }

    const resp = await admin.messaging().sendEachForMulticast({
      tokens,
      notification: { title, body: message },
      data: { type: type || 'general' },
      webpush: {
        fcmOptions: { link: (process.env.FRONTEND_URL || '').split(',')[0].trim().replace(/\/+$/, '') || '/' },
        notification: {
          icon: __load(102).logoUrl(),
        },
      },
    });

    logger.info(`FCM: sent to ${tokens.length} device(s) for user ${uid} — ${resp.successCount} succeeded, ${resp.failureCount} failed`);

    // Prune tokens FCM says are no longer valid (uninstalled, expired,
    // browser data cleared, etc.) so this list stays clean over time —
    // and collect every failure's actual code/message so the caller can
    // see it directly, not just in server logs.
    const deadKeys = [];
    const errors = [];
    resp.responses.forEach((r, i) => {
      if (!r.success) {
        const code = r.error?.code || 'unknown';
        const message = r.error?.message || '(no message)';
        logger.error(`FCM: token ${i} failed — ${code}: ${message}`);
        errors.push({ code, message });
        if (
          code === 'messaging/registration-token-not-registered' ||
          code === 'messaging/invalid-registration-token'
        ) {
          deadKeys.push(entries[i][0]);
        }
      }
    });
    if (deadKeys.length > 0) {
      const updates = {};
      deadKeys.forEach((key) => { updates[key] = null; });
      await ref(`${DB_PATHS.USERS}/${uid}/fcmTokens`).update(updates);
      logger.info(`FCM: pruned ${deadKeys.length} dead token(s) for user ${uid}`);
    }

    return {
      ok: resp.successCount > 0,
      deviceCount: tokens.length,
      successCount: resp.successCount,
      failureCount: resp.failureCount,
      errors,
    };
  } catch (err) {
    // Log the full error, not just .message — FCM/Admin SDK errors carry
    // a .code (e.g. messaging/third-party-auth-error,
    // messaging/mismatched-credential) that .message alone often omits.
    logger.error(`FCM push send error for user ${uid}: [${err.code || 'no-code'}] ${err.message}`);
    return {
      ok: false,
      deviceCount: 0,
      successCount: 0,
      failureCount: 0,
      errors: [{ code: err.code || 'no-code', message: err.message }],
      reason: 'send_threw',
    };
  }
}

module.exports = { registerToken, unregisterToken, sendPushToUser };

};

// ---- services/firebaseService.js ----
__mods[85]=function(module,exports){
// services/firebaseService.js - Firebase RTDB Operations
const { ref, serverTimestamp, admin } = __load(33);
const { DB_PATHS, DEFAULT_SETTINGS, ZAP_CREDIT_SIGNUP_GRANT } = __load(0);
const logger = __load(105);

/**
 * =============================
 * USER OPERATIONS
 * =============================
 */

/**
 * Get user by UID
 */
async function getUser(uid) {
  const snap = await ref(`${DB_PATHS.USERS}/${uid}`).once('value');
  return snap.exists() ? { uid, ...snap.val() } : null;
}

/**
 * Generate a unique, human-shareable referral code (e.g. ORX6UTQV85ZO)
 */
function generateReferralCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 8; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `ORX${suffix}`;
}

/**
 * Resolve a referral code to the referrer's UID (returns null if not found)
 */
async function getUidByReferralCode(code) {
  if (!code) return null;
  const snap = await ref(`${DB_PATHS.REFERRAL_CODES}/${code.trim().toUpperCase()}`).once('value');
  return snap.exists() ? snap.val() : null;
}

/**
 * Create or update user on login
 */
async function upsertUser(uid, data) {
  const userRef = ref(`${DB_PATHS.USERS}/${uid}`);
  const snap = await userRef.once('value');
  const isNewUser = !snap.exists();

  if (!snap.exists()) {
    const myReferralCode = generateReferralCode();
    const settings = await getSettings();
    const signupBonus = settings.signupBonus || 0;
    const zapCreditGrant = settings.signupZapCredit ?? ZAP_CREDIT_SIGNUP_GRANT;

    let referredBy = null;
    let bonusGranted = 0;
    if (data.referralCode) {
      const referrerUid = await getUidByReferralCode(data.referralCode);
      if (referrerUid && referrerUid !== uid) {
        referredBy = referrerUid;
        bonusGranted = signupBonus;
      }
    }

    await userRef.set({
      uid,
      email: data.email,
      displayName: data.displayName || '',
      photoURL: data.photoURL || '',
      role: 'user',
      wallet: { balance: 0, bonusBalance: bonusGranted, zapCredit: zapCreditGrant, lastUpdated: serverTimestamp() },
      isActive: true,
      isBanned: false,
      referralCode: myReferralCode,
      referredBy,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp(),
    });

    await ref(`${DB_PATHS.REFERRAL_CODES}/${myReferralCode}`).set(uid);

    if (referredBy) {
      await ref(`${DB_PATHS.REFERRALS}/${referredBy}/${uid}`).set({
        referredUid: uid,
        referrerUid: referredBy,
        name: data.displayName || 'User',
        email: data.email || '',
        status: 'waiting',
        signupBonusGiven: bonusGranted > 0,
        signupBonus: bonusGranted,
        purchaseAmount: null,
        commissionPercent: settings.referralCommissionPercent || 25,
        commission: null,
        createdAt: serverTimestamp(),
        completedAt: null,
      });
    }
  } else {
    const existing = snap.val();
    const updates = {
      displayName: data.displayName || existing.displayName,
      photoURL: data.photoURL || existing.photoURL,
      lastLoginAt: serverTimestamp(),
    };
    if (!existing.referralCode) {
      const myReferralCode = generateReferralCode();
      updates.referralCode = myReferralCode;
      await ref(`${DB_PATHS.REFERRAL_CODES}/${myReferralCode}`).set(uid);
    }
    // Orvix Credit backfill — existing users (created before this feature)
    // never got the signup grant, so give it once here. Guarded by the
    // field's absence so this never re-grants on later logins.
    if (existing.wallet?.zapCredit === undefined) {
      const settings = await getSettings();
      updates['wallet/zapCredit'] = settings.signupZapCredit ?? ZAP_CREDIT_SIGNUP_GRANT;
      updates['wallet/zapCreditLastUpdated'] = serverTimestamp();
    }
    await userRef.update(updates);
  }

  const updated = await userRef.once('value');
  return { uid, ...updated.val(), isNewUser };
}

/**
 * Update user profile
 */
async function updateUserProfile(uid, data) {
  const allowed = ['displayName', 'phone', 'upiId', 'upiHolderName', 'bankDetails', 'checkoutTheme', 'checkoutThemeColor', 'paymentLinkTheme', 'paymentLinkThemeColor', 'showOnboarding', 'hideIntent', 'storeLogoUrl', 'merchantDisplayName'];
  const update = {};
  allowed.forEach((key) => {
    if (data[key] !== undefined) update[key] = data[key];
  });
  update.updatedAt = serverTimestamp();
  await ref(`${DB_PATHS.USERS}/${uid}`).update(update);
}

/**
 * Get all users (admin)
 */
async function getAllUsers() {
  const snap = await ref(DB_PATHS.USERS).once('value');
  if (!snap.exists()) return [];
  const users = [];
  snap.forEach((child) => {
    const user = child.val();
    users.push({
      uid: child.key,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      role: user.role,
      walletBalance: user.wallet?.balance || 0,
      isActive: user.isActive,
      isBanned: user.isBanned,
      createdAt: user.createdAt,
      lastLoginAt: user.lastLoginAt,
    });
  });
  return users.sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Ban or unban user
 */
async function setBanStatus(uid, isBanned, reason = '') {
  await ref(`${DB_PATHS.USERS}/${uid}`).update({
    isBanned,
    banReason: isBanned ? (reason || '').trim() : '',
    bannedAt: isBanned ? serverTimestamp() : null,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Full activity timeline for one user
 */
async function getUserActivityLog(uid, limit = 300) {
  const snap = await ref(DB_PATHS.ACTIVITY_LOGS).orderByChild('userId').equalTo(uid).limitToLast(limit).once('value');
  const logs = [];
  if (snap.exists()) snap.forEach((child) => logs.push(child.val()));
  logs.sort((a, b) => (Number(b?.timestamp) || 0) - (Number(a?.timestamp) || 0));
  return logs;
}

/**
 * =============================
 * PAYMENT OPERATIONS
 * =============================
 */

/**
 * Create a payment record
 */
async function createPayment(orderId, data) {
  await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).set({
    orderId,
    userId: data.userId,
    amount: parseFloat(data.amount),
    status: data.status || 'pending',
    remark: data.remark || '',
    customerMobile: data.customerMobile || '',
    customerName: data.customerName || '',
    customerEmail: data.customerEmail || '',
    linkId: data.linkId || null,
    type: data.type || 'wallet_topup',
    planId: data.planId || null,
    durationMonths: data.durationMonths || null,
    durationDays: data.durationDays || null,
    commissionPercent: data.commissionPercent || null,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    environment: null,
    isTest: !!data.isTest,
    testRedirectUrl: data.testRedirectUrl || null,
    testUseEmbedded: !!data.testUseEmbedded,
    testResult: null,
    paymentMethod: data.paymentMethod || 'zapupi',
    cashierUpiId: data.cashierUpiId || null,
    fampayVerifyUid: data.fampayVerifyUid || null,
    storeId: data.storeId || null,
    productId: data.productId || null,
    routingEngine: data.routingEngine || 'wallet',
    couponId: data.couponId || null,
    couponDiscountPercent: data.couponDiscountPercent || null,
    txnId: null,
    utr: null,
  });
}

/**
 * Update payment status (webhook)
 */
async function updatePaymentStatus(orderId, data) {
  const normalizedStatus =
    data.status === 'Success' ? 'success' :
    data.status === 'Failed'  ? 'failed'  :
    'pending';

  const update = {
    status: normalizedStatus,
    txnId: data.txn_id || '',
    utr: data.utr || '',
    payAmount: parseFloat(data.pay_amount || data.amount || 0),
    environment: data.environment || 'cashier',
    updatedAt: serverTimestamp(),
  };
  await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update(update);
}

/**
 * Get payment by orderId
 */
async function getPayment(orderId) {
  const snap = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).once('value');
  return snap.exists() ? snap.val() : null;
}

/**
 * Get pending orders that were routed through Paytm (have a paytmTxnRef),
 * created within the last `maxAgeMs` (default 24h — no point re-checking
 * something from a week ago forever). Powers the background Paytm
 * verification cron: unlike FamPay (which has its own inbox-driven
 * webhook path) or ZapUPI (which has a real webhook), Paytm orders here
 * previously ONLY got verified if the customer's own browser stayed on
 * the checkout page long enough to poll — closing the tab, a network
 * blip, or the page never fully loading meant the order stayed 'pending'
 * forever even though Paytm had genuinely received the money. This cron
 * is the fix: it checks every still-pending Paytm order against Paytm's
 * own order-status API on a schedule, independent of any customer's
 * browser session.
 */
async function getPendingNaviOrders(maxAgeMs = 60 * 60 * 1000) {
  const cutoff = Date.now() - maxAgeMs;
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('createdAt')
    .startAt(cutoff)
    .once('value');

  if (!snap.exists()) return [];
  const out = [];
  snap.forEach((child) => {
    const p = child.val();
    if ((p.status === 'pending' || p.status === 'ambiguous') && p.paymentMethod === 'navi') {
      out.push({ orderId: child.key, ...p });
    }
  });
  return out;
}

async function getPendingPaytmOrders(maxAgeMs = 24 * 60 * 60 * 1000) {
  const cutoff = Date.now() - maxAgeMs;
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('createdAt')
    .startAt(cutoff)
    .once('value');

  if (!snap.exists()) return [];
  const out = [];
  snap.forEach((child) => {
    const p = child.val();
    if ((p.status === 'pending' || p.status === 'ambiguous') && p.paymentMethod === 'paytm') {
      out.push({ orderId: child.key, ...p });
    }
  });
  return out;
}

async function getPendingMobikwikOrders(maxAgeMs = 60 * 60 * 1000) {
  const cutoff = Date.now() - maxAgeMs;
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('createdAt')
    .startAt(cutoff)
    .once('value');

  if (!snap.exists()) return [];
  const out = [];
  snap.forEach((child) => {
    const p = child.val();
    if ((p.status === 'pending' || p.status === 'ambiguous') && p.paymentMethod === 'mobikwik') {
      out.push({ orderId: child.key, ...p });
    }
  });
  return out;
}

/**
 * Orders that were marked 'cancelled' or 'timeout' recently (by
 * cancelOrder in developerController.js — the checkout page's timer
 * expiring, or the customer tapping Cancel) that are STILL worth
 * re-checking against FamPay: a real, documented gap is a customer whose
 * first payment attempt fails client-side (e.g. a UPI app's own "₹2,000
 * gallery-scan QR limit" popup) and who then retries a different way
 * (downloading the QR, scanning from gallery) — succeeding, but only
 * after the checkout's own timer had already expired and cancelled the
 * order. The money is real and already in the merchant's FamPay account;
 * without a sweep like this nothing ever looks at that order again.
 * Bounded to the same window fampayService.verifyPayment's
 * LATE_RECONCILE_WINDOW_MS enforces (so this list naturally stays short
 * on every run — cancelled orders age out of it after that window,
 * exactly when verifyPayment would also start refusing them).
 */
async function getRecentlyCancelledFampayOrders(windowMs = 30 * 60 * 1000) {
  const cutoff = Date.now() - windowMs;
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('updatedAt')
    .startAt(cutoff)
    .once('value');

  if (!snap.exists()) return [];
  const out = [];
  snap.forEach((child) => {
    const p = child.val();
    if ((p.status === 'cancelled' || p.status === 'timeout') && p.fampayVerifyUid) {
      out.push({ orderId: child.key, ...p });
    }
  });
  return out;
}

/**
 * Still-'pending' (or 'ambiguous') FamPay-routed orders, within their
 * own recent lifetime. Exists for the SAME reason getPendingPaytmOrders
 * does (see its comment above) — but until now nothing covered the
 * FamPay equivalent: verification for a FamPay order only ever ran when
 * the customer's own browser was actively polling the checkout page
 * (getPublicOrderStatus). If that tab was backgrounded or suspended —
 * e.g. the customer switched to their UPI app to pay and the mobile
 * browser throttled/paused the tab's JS timers while they were away —
 * polling stalls, and getRecentlyCancelledFampayOrders above doesn't
 * help either, since the order is still 'pending', not yet
 * 'cancelled'/'timeout'. The customer can genuinely have paid and
 * reopened the tab to find nothing happened.
 *
 * windowMs is intentionally short (20 min default, comfortably above
 * even the old 8-minute Normal Mode timeout) — this is a safety-net
 * sweep for orders that are still within their own valid window, not a
 * general-purpose backlog scanner; a far-older pending order is either
 * already handled by the frontend's own cancelOrder() + late-reconcile
 * path, or genuinely abandoned.
 */
async function getPendingFampayOrders(windowMs = 20 * 60 * 1000) {
  const cutoff = Date.now() - windowMs;
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('createdAt')
    .startAt(cutoff)
    .once('value');

  if (!snap.exists()) return [];
  const out = [];
  snap.forEach((child) => {
    const p = child.val();
    if ((p.status === 'pending' || p.status === 'ambiguous') && p.fampayVerifyUid) {
      out.push({ orderId: child.key, ...p });
    }
  });
  return out;
}

/**
 * Get payments by userId
 */
async function getUserPayments(userId, limit = 50) {
  const RAW_SCAN_SIZE = Math.max(limit * 20, 2000);
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('createdAt')
    .limitToLast(RAW_SCAN_SIZE)
    .once('value');

  if (!snap.exists()) return [];
  const payments = [];
  snap.forEach((child) => {
    const val = child.val();
    if (val && val.userId === userId) payments.push(val);
  });
  return payments.sort((a, b) => b.createdAt - a.createdAt).slice(0, limit);
}

/**
 * Get all payments (admin)
 */
async function getAllPayments(limit = 100) {
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('createdAt')
    .limitToLast(limit)
    .once('value');
  if (!snap.exists()) return [];
  const payments = [];
  snap.forEach((child) => payments.push(child.val()));
  return payments.sort((a, b) => b.createdAt - a.createdAt);
}

/**
 * Check if THIS status for this order was already processed.
 * Storing the status (not just a bare timestamp) means a genuine status
 * transition for the same order — e.g. a payment that first webhooks in
 * as Failed and is later corrected to Success by ZapUPI — is treated as
 * new work instead of being silently dropped as a "duplicate". Only a
 * repeat delivery of the SAME status (Zap retrying its own webhook) is
 * skipped.
 */
async function isOrderProcessed(orderId, status) {
  const snap = await ref(`${DB_PATHS.PROCESSED_ORDERS}/${orderId}`).once('value');
  if (!snap.exists()) return false;
  const recorded = snap.val();
  // Back-compat: older entries were written as a bare serverTimestamp
  // (a number), not { status, processedAt }. Treat those as "processed,
  // status unknown" so we don't accidentally reprocess old orders on
  // deploy — but any NEW write always uses the object form below.
  const recordedStatus = recorded && typeof recorded === 'object' ? recorded.status : undefined;
  if (!recordedStatus) return true;
  return recordedStatus === status;
}

/**
 * Mark order as processed for a given status.
 */
async function markOrderProcessed(orderId, status) {
  await ref(`${DB_PATHS.PROCESSED_ORDERS}/${orderId}`).set({ status: status || null, processedAt: serverTimestamp() });
}

/**
 * Release an early claim made by markOrderProcessed
 */
async function unmarkOrderProcessed(orderId) {
  await ref(`${DB_PATHS.PROCESSED_ORDERS}/${orderId}`).remove();
}

/**
 * Get a payment by its UTR (returns the first match)
 */
async function getPaymentByUtr(utr) {
  if (!utr) return null;
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('utr')
    .equalTo(utr)
    .once('value');
  if (!snap.exists()) return null;
  let result = null;
  snap.forEach((child) => {
    result = child.val();
  });
  return result;
}

/**
 * Get a payment by its Transaction ID (txnId)
 */
async function getPaymentByTxnId(txnId) {
  if (!txnId) return null;
  const snap = await ref(DB_PATHS.PAYMENTS)
    .orderByChild('txnId')
    .equalTo(txnId)
    .once('value');
  if (!snap.exists()) return null;
  let result = null;
  snap.forEach((child) => {
    result = child.val();
  });
  return result;
}

/**
 * =============================
 * WITHDRAWAL OPERATIONS
 * =============================
 */

/**
 * Create withdrawal request
 */
async function createWithdrawal(userId, data) {
  const withdrawalRef = ref(DB_PATHS.WITHDRAWALS).push();
  const id = withdrawalRef.key;
  const method = data.method === 'bank' ? 'bank' : 'upi';
  const record = {
    id,
    userId,
    method,
    amount: parseFloat(data.amount),
    commission: parseFloat(data.commission),
    netAmount: parseFloat(data.netAmount),
    status: 'pending',
    adminNote: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  if (method === 'bank') {
    record.accountNumber = data.accountNumber;
    record.ifscCode = data.ifscCode;
    record.accountHolderName = data.accountHolderName;
    record.accountName = data.accountHolderName || '';
  } else {
    record.upiId = data.upiId;
    record.upiHolderName = data.upiHolderName || '';
    record.accountName = data.upiHolderName || '';
  }
  await withdrawalRef.set(record);
  return id;
}

/**
 * Update withdrawal status (admin)
 */
async function updateWithdrawalStatus(withdrawalId, status, adminNote = '') {
  await ref(`${DB_PATHS.WITHDRAWALS}/${withdrawalId}`).update({
    status,
    adminNote,
    updatedAt: serverTimestamp(),
  });
}

/**
 * Get user withdrawals
 */
async function getUserWithdrawals(userId) {
  const snap = await ref(DB_PATHS.WITHDRAWALS)
    .orderByChild('userId')
    .equalTo(userId)
    .once('value');
  if (!snap.exists()) return [];
  const list = [];
  snap.forEach((child) => { const v = child.val(); if (v) list.push(v); });
  return list.sort((a, b) => (Number(b?.createdAt) || 0) - (Number(a?.createdAt) || 0));
}

/**
 * Get all withdrawals (admin)
 */
async function getAllWithdrawals() {
  const snap = await ref(DB_PATHS.WITHDRAWALS).once('value');
  if (!snap.exists()) return [];
  const list = [];
  snap.forEach((child) => { const v = child.val(); if (v) list.push(v); });
  return list.sort((a, b) => (Number(b?.createdAt) || 0) - (Number(a?.createdAt) || 0));
}

/**
 * Get withdrawal by ID
 */
async function getWithdrawal(withdrawalId) {
  const snap = await ref(`${DB_PATHS.WITHDRAWALS}/${withdrawalId}`).once('value');
  return snap.exists() ? snap.val() : null;
}

/**
 * Mask a UTR/Txn ID for display: keep only the last 4 characters visible
 * (e.g. "********9012"), matching the Admin Panel privacy requirement —
 * the full identifier is never needed to review a verification decision,
 * only enough to spot-check it against the merchant's own bank/FamPay
 * statement if a dispute comes up.
 */
function maskIdentifier(identifier) {
  if (!identifier || typeof identifier !== 'string') return 'N/A';
  if (identifier.length <= 4) return '*'.repeat(identifier.length);
  return '*'.repeat(identifier.length - 4) + identifier.slice(-4);
}

/**
 * Write one verification-decision entry for the Admin Panel's
 * Verification Logs view (fampayService.js / smsWebhookController.js call
 * this at every terminal AUTO/MANUAL decision point).
 *
 * PRIVACY — deliberately excludes, by construction, not by filtering:
 *   - the merchant's connected mailbox address (user.fampay.email)
 *   - IMAP credentials
 *   - raw email subject/body
 * Only derived, already-non-sensitive transaction metadata is accepted
 * here. Callers must mask the identifier themselves via maskIdentifier()
 * before calling this (kept explicit at the call site rather than
 * silently re-masking here, so it's obvious at a glance that no raw UTR
 * ever reaches this function).
 */
async function logVerificationAttempt(entry) {
  try {
    await ref(DB_PATHS.VERIFICATION_LOGS).push({
      orderId: entry.orderId || null,
      amount: entry.amount != null ? parseFloat(entry.amount) : null,
      paymentTime: entry.paymentTime || null, // formatted string, not a raw email timestamp
      utrMasked: entry.utrMasked || 'N/A',
      verificationMethod: entry.verificationMethod || null, // AUTO_PURPOSE | AUTO_AMOUNT_TIME | MANUAL_UTR
      verificationMode: entry.verificationMode || null,      // NORMAL | AMOUNT_TIME
      result: entry.result || null,                          // VERIFIED | REJECTED | AMBIGUOUS
      reason: entry.reason || '',
      processingTimeMs: typeof entry.processingTimeMs === 'number' ? entry.processingTimeMs : null,
      createdAt: serverTimestamp(),
    });
  } catch (e) {
    // Logging must never block/break the actual verification flow.
    logger.warn(`logVerificationAttempt failed: ${e.message}`);
  }
}

/**
 * Read recent verification log entries for the Admin Panel. Optionally
 * scoped to one orderId. Returned newest-first.
 */
async function getVerificationLogs({ orderId, limit = 100 } = {}) {
  let query = ref(DB_PATHS.VERIFICATION_LOGS);
  query = orderId ? query.orderByChild('orderId').equalTo(orderId) : query.limitToLast(limit);
  const snap = await query.once('value');
  const logs = [];
  if (snap.exists()) {
    snap.forEach((child) => {
      logs.push({ id: child.key, ...child.val() });
    });
  }
  logs.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return orderId ? logs.slice(0, limit) : logs;
}

/**
 * =============================
 * PLATFORM SETTINGS
 * =============================
 */

/**
 * SINGLE-DEVICE LOGIN
 */
async function setActiveDevice(uid, deviceId, label) {
  await ref(`${DB_PATHS.USERS}/${uid}/activeDevice`).set({
    deviceId,
    label: label || 'Unknown device',
    loginAt: serverTimestamp(),
  });
}

async function clearActiveDevice(uid) {
  await ref(`${DB_PATHS.USERS}/${uid}/activeDevice`).set(null);
}

async function getSettings() {
  const snap = await ref(DB_PATHS.SETTINGS).once('value');
  if (!snap.exists()) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...snap.val() };
}

/**
 * Update platform settings (admin)
 */
async function updateSettings(data) {
  await ref(DB_PATHS.SETTINGS).update({
    ...data,
    updatedAt: serverTimestamp(),
  });
}

/**
 * =============================
 * ACTIVITY LOG
 * =============================
 */

/**
 * Log an activity
 */
async function logActivity(userId, action, details = {}) {
  const logRef = ref(DB_PATHS.ACTIVITY_LOGS).push();
  await logRef.set({
    userId,
    action,
    details,
    timestamp: serverTimestamp(),
    ip: details.ip || '',
  });
}

/**
 * Permanently delete a user record from the database.
 */
async function getEffectiveWalletLimit(userId) {
  const { DEFAULT_PLANS } = __load(0);
  const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`).once('value');
  const sub = subSnap.val();
  const planId = (sub && sub.planId) || 'blaze';
  const planSnap = await ref(`${DB_PATHS.PLANS}/${planId}`).once('value');
  const plan = planSnap.val();
  return (plan && plan.walletLimit != null) ? plan.walletLimit
    : (DEFAULT_PLANS[planId] && DEFAULT_PLANS[planId].walletLimit) || DEFAULT_PLANS.blaze.walletLimit;
}

async function deleteUser(uid) {
  const user = await getUser(uid);
  if (user?.referralCode) {
    await ref(`${DB_PATHS.REFERRAL_CODES}/${user.referralCode}`).remove();
  }
  await ref(`${DB_PATHS.USERS}/${uid}`).remove();
}

/**
 * Delete all "unverified" users in one shot
 */
async function deleteUnverifiedUsers() {
  const snap = await ref(DB_PATHS.USERS).once('value');
  if (!snap.exists()) return [];
  const toDelete = [];
  snap.forEach((child) => {
    const u = child.val();
    if (!u) return;
    const noName = !u.displayName || !String(u.displayName).trim();
    const noEmail = !u.email || !String(u.email).trim();
    const noBalance = !u.wallet?.balance || u.wallet.balance <= 0;
    if (noName && noEmail && noBalance) toDelete.push(child.key);
  });
  for (const uid of toDelete) {
    await deleteUser(uid);
  }
  return toDelete;
}

/**
 * Increment payment link stats (called from webhook)
 */
async function incrementPaymentLinkStats(linkId, amount) {
  const linkRef = ref(`${DB_PATHS.PAYMENT_LINKS}/${linkId}`);
  const snap = await linkRef.once('value');
  if (!snap.exists()) return;
  await linkRef.update({
    paymentCount: (snap.val().paymentCount || 0) + 1,
    totalCollected: (snap.val().totalCollected || 0) + parseFloat(amount),
    lastPaidAt: Date.now(),
  });
}

module.exports = {
  // Users
  getUser,
  upsertUser,
  updateUserProfile,
  getAllUsers,
  setBanStatus,
  generateReferralCode,
  getUidByReferralCode,
  deleteUser,
  deleteUnverifiedUsers,
  getEffectiveWalletLimit,
  // Payments
  createPayment,
  updatePaymentStatus,
  getPayment,
  getPendingPaytmOrders,
  getPendingMobikwikOrders,
  getPendingNaviOrders,
  getRecentlyCancelledFampayOrders,
  getPendingFampayOrders,
  getUserPayments,
  getAllPayments,
  isOrderProcessed,
  markOrderProcessed,
  unmarkOrderProcessed,
  getPaymentByUtr,
  getPaymentByTxnId,
  maskIdentifier,
  logVerificationAttempt,
  getVerificationLogs,
  // Withdrawals
  createWithdrawal,
  updateWithdrawalStatus,
  getUserWithdrawals,
  getAllWithdrawals,
  getWithdrawal,
  // Settings
  getSettings,
  updateSettings,
  setActiveDevice,
  clearActiveDevice,
  // Logs
  logActivity,
  getUserActivityLog,
  // Misc
  incrementPaymentLinkStats,
};

};

// ---- services/gatewayModeService.js ----
__mods[86]=function(module,exports){
// services/gatewayModeService.js - OrvixPay Gateway Test Mode / Live Mode
//
// A merchant can flip their account between LIVE (real Zap UPI Gateway, real
// money) and TEST (simulated checkout via test.html, no real money ever
// moves) from the Developer Portal. This service is the single source of
// truth for that toggle and for building the URL a customer gets sent to
// while a merchant is in test mode.
//
// Defaults to 'live' for every existing and new account so nothing about
// current production behaviour changes unless a merchant explicitly opts
// into 'test'.

const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);

const VALID_MODES = ['live', 'test'];

/**
 * Get a merchant's current gateway mode. Always resolves to 'live' or 'test'
 * (never throws, never returns undefined/null) so callers can branch on it
 * directly.
 */
async function getMode(uid) {
  const snap = await ref(`${DB_PATHS.USERS}/${uid}/gatewayMode`).once('value');
  return snap.val() === 'test' ? 'test' : 'live';
}

/**
 * Set a merchant's gateway mode. Throws on an invalid value so the calling
 * controller can turn that into a clean 400 response.
 */
async function setMode(uid, mode) {
  if (!VALID_MODES.includes(mode)) {
    throw new Error(`Invalid gateway mode: ${mode}`);
  }
  await ref(`${DB_PATHS.USERS}/${uid}`).update({
    gatewayMode: mode,
    gatewayModeUpdatedAt: serverTimestamp(),
  });
  return mode;
}

/**
 * The merchant-facing frontend's primary origin — same normalisation
 * zapService.js already uses for its own default success/failed URLs, kept
 * here too so gatewayTestController can build the same kind of fallback
 * redirect for test orders without duplicating the parsing logic.
 */
function getFrontendBase() {
  return (process.env.FRONTEND_URL || '').split(',')[0].trim().replace(/\/+$/, '');
}

/**
 * Base URL that hosts the public storefront (root/store/index.html) —
 * deliberately NOT the same as FRONTEND_URL. FRONTEND_URL points at the
 * panel subdomain that serves pay.html/link.html; the storefront lives on
 * the root marketing domain instead (customer-facing, clean "YOUR-DOMAIN.com"
 * link). Override with STORE_URL if that ever needs to change; defaults to
 * the production root domain so nothing breaks if the env var is unset.
 */
function getStoreBase() {
  const raw = process.env.STORE_URL || 'https://YOUR-DOMAIN.com';
  return raw.split(',')[0].trim().replace(/\/+$/, '');
}

/**
 * Base URL that hosts test.html. Defaults to FRONTEND_URL (the panel domain
 * that already serves pay.html/link.html) since test.html ships alongside
 * them there. Override with TEST_GATEWAY_URL if you'd rather host it
 * elsewhere (e.g. only on the marketing root domain).
 */
function getTestGatewayBase() {
  const raw = process.env.TEST_GATEWAY_URL || process.env.FRONTEND_URL || '';
  return raw.split(',')[0].trim().replace(/\/+$/, '');
}

/**
 * Build the fake "payment_url" a test-mode order gets instead of a real Zap
 * UPI Gateway URL — customers land on our own simulator instead of a real
 * checkout page.
 *
 * This is the LEGACY simulator (test.html), still used by Payment Link and
 * Store test orders — those flows have their own page/UI and were not part
 * of the "test inside the merchant's own checkout page" change. OrvixAPI
 * orders use buildCheckoutTestUrl() below instead.
 */
function buildTestPaymentUrl(orderId) {
  return `${getTestGatewayBase()}/test.html?order=${encodeURIComponent(orderId)}`;
}

module.exports = {
  getMode,
  setMode,
  buildTestPaymentUrl,
  getFrontendBase,
  getStoreBase,
};

};

// ---- services/merchantPromoService.js ----
__mods[87]=function(module,exports){
// services/merchantPromoService.js
// Promo codes a MERCHANT creates for THEIR OWN customers (Management → Promo Codes).
// Not to be confused with services/promoService.js, which is the platform's
// wallet-credit promo system run by the admin.
//
//   merchantPromos/{ownerUid}/{CODE}                          → the promo
//   merchantPromoRedemptions/{ownerUid}/{CODE}/{orderId}      → one entry per PAID redemption
//
// How a customer uses one: on the merchant's checkout page they tap "Have a
// promo code?", enter it, and the order's payable amount drops. The amount is
// changed on the payment record itself (the same record every verifier —
// FamPay / Paytm / Amazon — reads), so the customer pays the discounted
// amount and verification matches it.
//
// Usage counting (maxUses): applying a code puts a short-lived HOLD on it.
// A hold becomes a real use only when the order is actually paid
// (reconcile()); holds of failed / cancelled / abandoned orders expire
// on their own. So an abandoned checkout never burns a code.
const crypto = require('crypto');
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const logger = __load(105);

const MAX_PROMOS_PER_MERCHANT = 50;
const HOLD_TTL_MS = 20 * 60 * 1000;
const MAX_FAILED_ATTEMPTS_PER_ORDER = 8;
const CODE_RE = /^[A-Z0-9]{4,20}$/;
const MAX_PERCENT = 90;
const MAX_FIXED = 100000;

class PromoError extends Error {
  constructor(message, status = 400, extra = null) {
    super(message);
    this.name = 'PromoError';
    this.status = status;
    this.extra = extra;
  }
}

const round2 = (n) => Math.round(n * 100) / 100;
const rs = (n) => '₹' + (Number.isInteger(round2(n)) ? round2(n) : round2(n).toFixed(2));
const normalizeCode = (c) => String(c == null ? '' : c).trim().toUpperCase().replace(/\s+/g, '');

function generateCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I — easy to read out loud
  let out = '';
  const bytes = crypto.randomBytes(8);
  for (let i = 0; i < 8; i++) out += alphabet[bytes[i] % alphabet.length];
  return out;
}

/* ───────────── validation ───────────── */
function num(value, label, { min, max, integer = false, allowEmpty = false }) {
  if (value === undefined || value === null || value === '') {
    if (allowEmpty) return null;
    throw new PromoError(`${label} is required.`);
  }
  const n = Number(value);
  if (!Number.isFinite(n)) throw new PromoError(`${label} must be a number.`);
  if (integer && !Number.isInteger(n)) throw new PromoError(`${label} must be a whole number.`);
  if (min !== undefined && n < min) throw new PromoError(`${label} must be at least ${min}.`);
  if (max !== undefined && n > max) throw new PromoError(`${label} must be at most ${max}.`);
  return round2(n);
}

/** Validates + normalizes the editable fields. `base` supplies values for fields not in `input` (edit case). */
function cleanFields(input, base = {}) {
  const out = {};
  const type = input.type !== undefined ? input.type : base.type;
  if (type !== 'percent' && type !== 'fixed') throw new PromoError('Choose a discount type: percentage or fixed amount.');
  out.type = type;

  const rawValue = input.value !== undefined ? input.value : base.value;
  out.value = type === 'percent'
    ? num(rawValue, 'Discount percentage', { min: 1, max: MAX_PERCENT })
    : num(rawValue, 'Discount amount', { min: 1, max: MAX_FIXED });

  const rawMin = input.minOrder !== undefined ? input.minOrder : base.minOrder;
  out.minOrder = num(rawMin === undefined ? 0 : rawMin, 'Minimum order amount', { min: 0, max: 10000000, allowEmpty: true }) || 0;

  const rawCap = input.maxDiscount !== undefined ? input.maxDiscount : base.maxDiscount;
  out.maxDiscount = type === 'percent' ? num(rawCap, 'Maximum discount', { min: 1, max: 10000000, allowEmpty: true }) : null;

  const rawUses = input.maxUses !== undefined ? input.maxUses : base.maxUses;
  if (rawUses === undefined || rawUses === null || rawUses === '' || Number(rawUses) <= 0) out.maxUses = -1; // unlimited
  else out.maxUses = num(rawUses, 'Usage limit', { min: 1, max: 1000000, integer: true });

  const rawExp = input.expiresAt !== undefined ? input.expiresAt : base.expiresAt;
  if (rawExp === undefined || rawExp === null || rawExp === '' || rawExp === 0) out.expiresAt = null;
  else {
    const t = Number(rawExp);
    if (!Number.isFinite(t) || t <= 0) throw new PromoError('Expiry date is not valid.');
    if (t <= Date.now()) throw new PromoError('Expiry date must be in the future.');
    out.expiresAt = Math.round(t);
  }

  if (type === 'fixed' && out.minOrder > 0 && out.value >= out.minOrder) {
    throw new PromoError(`A flat discount of ${rs(out.value)} must be smaller than the minimum order amount (${rs(out.minOrder)}).`);
  }

  const rawNote = input.note !== undefined ? input.note : base.note;
  const note = String(rawNote == null ? '' : rawNote).replace(/\s+/g, ' ').trim();
  if (note.length > 80) throw new PromoError('Note must be at most 80 characters.');
  out.note = note;
  return out;
}

/* ───────────── discount math (shared by apply + preview) ───────────── */
function computeDiscount(promo, orderAmount) {
  const amount = round2(orderAmount);
  const effectiveMin = Math.max(promo.minOrder || 0, promo.type === 'fixed' ? promo.value + 1 : 2);
  if (amount < effectiveMin) {
    return { ok: false, minimum: effectiveMin };
  }
  let discount = promo.type === 'percent' ? round2(amount * promo.value / 100) : promo.value;
  if (promo.type === 'percent' && promo.maxDiscount) discount = Math.min(discount, promo.maxDiscount);
  discount = Math.min(discount, round2(amount - 1)); // UPI cannot collect less than ₹1
  return { ok: true, discount: round2(discount), finalAmount: round2(amount - discount) };
}

/* ───────────── owner: CRUD ───────────── */
async function loadPromos(ownerUid) {
  const snap = await ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}`).once('value');
  return snap.exists() ? Object.values(snap.val()) : [];
}

function publicPromo(p) {
  const holds = p.holds ? Object.keys(p.holds).length : 0;
  return {
    code: p.code, type: p.type, value: p.value, minOrder: p.minOrder || 0,
    maxDiscount: p.maxDiscount || null, maxUses: p.maxUses === undefined ? -1 : p.maxUses,
    used: p.used || 0, discountGiven: round2(p.discountGiven || 0), pending: holds,
    isActive: !!p.isActive, adminLocked: !!p.adminLocked, expiresAt: p.expiresAt || null, note: p.note || '',
    createdAt: p.createdAt || null, updatedAt: p.updatedAt || null, createdBy: p.createdBy || '',
    expired: !!(p.expiresAt && Date.now() > p.expiresAt),
  };
}

async function listPromos(ownerUid) {
  let promos = await loadPromos(ownerUid);
  // Settle any holds first so the numbers shown are real.
  const withHolds = promos.filter((p) => p.holds && Object.keys(p.holds).length);
  if (withHolds.length) {
    await Promise.all(withHolds.map((p) => reconcile(ownerUid, p.code).catch((e) => logger.warn(`promo reconcile ${p.code}: ${e.message}`))));
    promos = await loadPromos(ownerUid);
  }
  promos.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return promos.map(publicPromo);
}

async function createPromo(ownerUid, input, actor) {
  const fields = cleanFields(input || {});
  let code = normalizeCode(input.code);
  if (code && !CODE_RE.test(code)) throw new PromoError('Promo code must be 4–20 characters: letters and numbers only.', 400, { field: 'code' });

  const existing = await loadPromos(ownerUid);
  if (existing.length >= MAX_PROMOS_PER_MERCHANT) {
    throw new PromoError(`You can have up to ${MAX_PROMOS_PER_MERCHANT} promo codes. Delete one you no longer need.`, 403);
  }
  const now = Date.now();
  const build = (c) => ({
    code: c, ...fields, used: 0, discountGiven: 0, isActive: true,
    createdAt: now, updatedAt: now, createdBy: actor || 'owner',
  });

  // Auto-generated code: retry a few times on the (very unlikely) clash.
  const attempts = code ? 1 : 5;
  for (let i = 0; i < attempts; i++) {
    const candidate = code || generateCode();
    const record = build(candidate);
    const tx = await ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${candidate}`).transaction((cur) => (cur ? undefined : record));
    if (tx.committed) return publicPromo(record);
    if (code) throw new PromoError(`You already have a promo code named ${code}. Choose a different name.`, 409, { field: 'code' });
  }
  throw new PromoError('Could not generate a unique code. Please try again.', 500);
}

async function getOwned(ownerUid, codeInput) {
  const code = normalizeCode(codeInput);
  const snap = await ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${code}`).once('value');
  if (!snap.exists()) throw new PromoError('Promo code not found.', 404);
  return snap.val();
}

async function updatePromo(ownerUid, codeInput, input) {
  const cur = await getOwned(ownerUid, codeInput);
  const patch = {};
  const touchesRules = ['type', 'value', 'minOrder', 'maxDiscount', 'maxUses', 'expiresAt', 'note'].some((k) => input[k] !== undefined);
  if (touchesRules) Object.assign(patch, cleanFields(input, cur));
  if (input.isActive !== undefined) {
    if (typeof input.isActive !== 'boolean') throw new PromoError('Invalid status.');
    if (input.isActive === true && cur.adminLocked) {
      throw new PromoError('This promo code was disabled by OrvixPay support and cannot be re-enabled. Contact support.', 403);
    }
    patch.isActive = input.isActive;
  }
  if (!Object.keys(patch).length) throw new PromoError('Nothing to update.');
  // An expired code that is being edited to a past date is rejected in cleanFields;
  // editing OTHER fields of an already-expired code must keep its old expiry.
  if (!touchesRules || input.expiresAt === undefined) delete patch.expiresAt;
  patch.updatedAt = Date.now();
  await ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${cur.code}`).update(patch);
  return publicPromo({ ...cur, ...patch });
}

async function deletePromo(ownerUid, codeInput) {
  const cur = await getOwned(ownerUid, codeInput);
  await ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${cur.code}`).remove();
  // Redemption history stays (it is the merchant's record of past discounts).
}

async function listRedemptions(ownerUid, codeInput, limit = 30) {
  const code = normalizeCode(codeInput);
  await reconcile(ownerUid, code).catch(() => {});
  const snap = await ref(`${DB_PATHS.MERCHANT_PROMO_REDEMPTIONS}/${ownerUid}/${code}`).once('value');
  const rows = snap.exists() ? Object.values(snap.val()) : [];
  return rows.sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, limit);
}

/* ───────────── usage settlement ───────────── */
async function reconcile(ownerUid, code) {
  const pRef = ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${code}`);
  const snap = await pRef.once('value');
  if (!snap.exists()) return null;
  const promo = snap.val();
  const holds = promo.holds || {};
  const entries = Object.entries(holds);
  if (!entries.length) return promo;

  const now = Date.now();
  const paid = [];     // { orderId, discount, original, final }
  const release = [];  // orderIds
  for (const [orderId, h] of entries) {
    const pSnap = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).once('value');
    const pay = pSnap.exists() ? pSnap.val() : null;
    if (pay && pay.status === 'success') paid.push({ orderId, discount: h.discount, original: pay.originalAmount, final: pay.amount });
    else if (pay && (pay.status === 'pending' || pay.status === 'ambiguous') && now - (h.at || 0) <= HOLD_TTL_MS) continue; // still open
    else release.push(orderId); // failed / cancelled / timeout / abandoned / deleted
  }
  if (!paid.length && !release.length) return promo;

  const settleIds = new Set([...paid.map((p) => p.orderId), ...release]);
  const tx = await pRef.transaction((cur) => {
    if (!cur) return cur;
    const curHolds = cur.holds || {};
    let used = cur.used || 0;
    let given = cur.discountGiven || 0;
    for (const p of paid) {
      if (curHolds[p.orderId]) { used += 1; given += p.discount || 0; } // counted once: only if the hold still exists
    }
    settleIds.forEach((id) => { delete curHolds[id]; });
    cur.holds = curHolds;
    cur.used = used;
    cur.discountGiven = round2(given);
    return cur;
  });

  if (tx.committed) {
    await Promise.all(paid.map((p) => ref(`${DB_PATHS.MERCHANT_PROMO_REDEMPTIONS}/${ownerUid}/${code}/${p.orderId}`).set({
      orderId: p.orderId, originalAmount: p.original || null, discount: p.discount, finalAmount: p.final || null, at: Date.now(),
    }).catch(() => {})));
  }
  const after = await pRef.once('value');
  return after.exists() ? after.val() : null;
}

/* ───────────── customer-facing (public) ───────────── */
function orderSupport(payment) {
  if (!payment) return { supported: false, reason: 'Order not found.' };
  if (!(payment.type === 'api' || payment.linkId)) return { supported: false, reason: 'Promo codes cannot be used on this payment.' };
  // 'wallet' orders were created at the ZapUPI gateway with a fixed amount — it can't be changed afterwards.
  if (!payment.isTest && (payment.routingEngine === 'wallet' || payment.paymentMethod === 'zapupi')) {
    return { supported: false, reason: 'Promo codes are not available on this checkout.' };
  }
  return { supported: true };
}

const appliedView = (payment) => (payment.promoCode ? {
  code: payment.promoCode,
  original_amount: payment.originalAmount,
  discount: payment.promoDiscount,
  final_amount: payment.amount,
} : null);

/** Extra fields merchants get in order-status responses and webhooks when a promo was used. */
function orderPromoFields(payment) {
  if (!payment || !payment.promoCode) return {};
  return { promo_code: payment.promoCode, original_amount: payment.originalAmount, discount: payment.promoDiscount };
}

async function getPayment(orderId) {
  const snap = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).once('value');
  return snap.exists() ? snap.val() : null;
}

async function orderInfo(orderId) {
  const payment = await getPayment(String(orderId || ''));
  const support = orderSupport(payment);
  if (!payment) throw new PromoError('Order not found.', 404);
  if (!support.supported || payment.status !== 'pending') {
    return { available: false, applied: appliedView(payment), amount: payment.amount };
  }
  const promos = await loadPromos(payment.userId);
  const now = Date.now();
  const hasPromos = promos.some((p) => p.isActive && (!p.expiresAt || p.expiresAt > now));
  return { available: hasPromos || !!payment.promoCode, applied: appliedView(payment), amount: payment.amount };
}

async function bumpFail(orderId) {
  await ref(`${DB_PATHS.PAYMENTS}/${orderId}/promoFailCount`).transaction((c) => (c || 0) + 1).catch(() => {});
}

async function applyToOrder(orderId, codeInput) {
  orderId = String(orderId || '');
  const code = normalizeCode(codeInput);
  if (!code) throw new PromoError('Please enter a promo code.', 400, { field: 'code' });
  if (!orderId) throw new PromoError('Order not found.', 404);

  const payment = await getPayment(orderId);
  const support = orderSupport(payment);
  if (!payment) throw new PromoError('Order not found.', 404);
  if (!support.supported) throw new PromoError(support.reason, 400);
  if (payment.status !== 'pending') throw new PromoError('This order is no longer open for payment.', 409);
  if ((payment.promoFailCount || 0) >= MAX_FAILED_ATTEMPTS_PER_ORDER) {
    throw new PromoError('Too many invalid attempts on this checkout. Please start a new payment and try again.', 429);
  }
  if (payment.promoCode) {
    if (payment.promoCode === code) return { applied: appliedView(payment), alreadyApplied: true };
    throw new PromoError(`Promo code ${payment.promoCode} is already applied. Remove it first to use a different code.`, 409);
  }

  const fail = async (message, status = 400, extra = null) => { await bumpFail(orderId); throw new PromoError(message, status, extra); };

  const ownerUid = payment.userId;
  const snap = await ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${code}`).once('value');
  if (!snap.exists()) return fail('This promo code is not valid.', 404, { field: 'code' });
  const promo = snap.val();
  if (!promo.isActive) return fail('This promo code is not active.', 400, { field: 'code' });
  if (promo.expiresAt && Date.now() > promo.expiresAt) return fail('This promo code has expired.', 400, { field: 'code' });

  const original = round2(payment.originalAmount != null ? payment.originalAmount : payment.amount);
  const calc = computeDiscount(promo, original);
  if (!calc.ok) {
    return fail(`This promo code needs an order of at least ${rs(calc.minimum)}. Your order is ${rs(original)}.`, 400, { field: 'code', minOrder: calc.minimum });
  }

  // Settle old holds so "usage limit reached" is judged on real numbers.
  if (promo.maxUses > 0) await reconcile(ownerUid, code).catch(() => {});

  // 1) Take a hold on the code (atomic limit check).
  const pRef = ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${code}`);
  const now = Date.now();
  const hold = await pRef.transaction((cur) => {
    if (!cur) return cur;
    if (!cur.isActive) return undefined;
    if (cur.expiresAt && now > cur.expiresAt) return undefined;
    const holds = cur.holds || {};
    const live = Object.entries(holds).filter(([id, h]) => id !== orderId && now - (h.at || 0) <= HOLD_TTL_MS).length;
    if (cur.maxUses > 0 && (cur.used || 0) + live >= cur.maxUses) return undefined;
    holds[orderId] = { at: now, discount: calc.discount };
    cur.holds = holds;
    return cur;
  });
  if (!hold.committed || !hold.snapshot.val()) {
    const again = await pRef.once('value');
    const cur = again.exists() ? again.val() : null;
    if (!cur) return fail('This promo code is not valid.', 404, { field: 'code' });
    if (!cur.isActive) return fail('This promo code is not active.', 400, { field: 'code' });
    if (cur.expiresAt && Date.now() > cur.expiresAt) return fail('This promo code has expired.', 400, { field: 'code' });
    return fail('This promo code has reached its usage limit.', 400, { field: 'code' });
  }

  // 2) Lower the order's amount — only if it is STILL pending (the customer
  //    may have paid in the meantime), done atomically on the payment record.
  const pay = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).transaction((cur) => {
    if (!cur) return cur;
    if (cur.status !== 'pending') return undefined;
    if (cur.promoCode) return undefined;
    cur.originalAmount = original;
    cur.amount = calc.finalAmount;
    cur.promoCode = code;
    cur.promoDiscount = calc.discount;
    cur.promoAppliedAt = now;
    return cur;
  });
  if (!pay.committed || !pay.snapshot.val()) {
    await ref(`${DB_PATHS.MERCHANT_PROMOS}/${ownerUid}/${code}/holds/${orderId}`).remove().catch(() => {});
    throw new PromoError('This order is no longer open for payment.', 409);
  }

  logger.info(`Merchant promo applied: order=${orderId} owner=${ownerUid} code=${code} -${calc.discount}`);
  return { applied: { code, original_amount: original, discount: calc.discount, final_amount: calc.finalAmount }, alreadyApplied: false };
}

async function removeFromOrder(orderId) {
  orderId = String(orderId || '');
  const payment = await getPayment(orderId);
  if (!payment) throw new PromoError('Order not found.', 404);
  if (!payment.promoCode) return { removed: false, amount: payment.amount };
  if (payment.status !== 'pending') throw new PromoError('This order is no longer open for payment.', 409);

  const code = payment.promoCode;
  const tx = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).transaction((cur) => {
    if (!cur) return cur;
    if (cur.status !== 'pending') return undefined;
    if (!cur.promoCode) return cur;
    cur.amount = cur.originalAmount;
    cur.originalAmount = null;
    cur.promoCode = null;
    cur.promoDiscount = null;
    cur.promoAppliedAt = null;
    return cur;
  });
  if (!tx.committed) throw new PromoError('This order is no longer open for payment.', 409);

  // Free the hold so the code isn't counted for an order that no longer uses it.
  await ref(`${DB_PATHS.MERCHANT_PROMOS}/${payment.userId}/${code}/holds/${orderId}`).remove().catch(() => {});
  return { removed: true, amount: tx.snapshot.val().amount };
}

module.exports = {
  PromoError, MAX_PROMOS_PER_MERCHANT, normalizeCode, generateCode, computeDiscount,
  listPromos, createPromo, updatePromo, deletePromo, listRedemptions,
  orderInfo, applyToOrder, removeFromOrder, orderPromoFields, reconcile,
};

};

// ---- services/notificationService.js ----
__mods[88]=function(module,exports){
// services/notificationService.js - Notification System
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS, NOTIFICATION_TYPE } = __load(0);
const fcmService = __load(84);
const logger = __load(105);

/**
 * Create a notification for a user.
 *
 * Also sends a push notification (FCM) to every device the user has
 * registered — this is the ONLY place that needs to know about push at
 * all, since every notification in this app (payment success/failed,
 * wallet credit, withdrawal status, subscription events, admin notices,
 * test-mode simulations, etc.) already flows through this one function.
 * fcmService.sendPushToUser never throws, so a push-delivery hiccup can
 * never break the in-app notification (or whatever triggered it, e.g. a
 * payment webhook) that this is called from.
 */
async function createNotification(userId, { title, message, type = NOTIFICATION_TYPE.GENERAL }) {
  const notifRef = ref(`${DB_PATHS.NOTIFICATIONS}/${userId}`).push();
  await notifRef.set({
    id: notifRef.key,
    title,
    message,
    type,
    isRead: false,
    createdAt: serverTimestamp(),
  });
  await fcmService.sendPushToUser(userId, { title, message, type });
  return notifRef.key;
}

/**
 * Get notifications for a user
 * NOTE: fetches the full set and sorts/slices in JS rather than using
 * orderByChild + limitToLast — that combination silently misbehaves on
 * Firebase RTDB if the .indexOn rule for 'createdAt' hasn't been applied
 * (a common deployment gap), causing newer notifications to be dropped
 * from the result while getUnreadCount (a simpler equalTo query) still
 * counts them correctly — exactly the "badge says 2, list shows 1" bug.
 */
async function getUserNotifications(userId, limit = 30) {
  const snap = await ref(`${DB_PATHS.NOTIFICATIONS}/${userId}`).once('value');
  if (!snap.exists()) return [];
  const notifs = [];
  // Defensive: skip any null/malformed child so one bad record can't
  // affect the rest of the list.
  snap.forEach((child) => { const v = child.val(); if (v) notifs.push(v); });
  notifs.sort((a, b) => (Number(b?.createdAt) || 0) - (Number(a?.createdAt) || 0));
  return notifs.slice(0, limit);
}

/**
 * Mark notification as read
 */
async function markAsRead(userId, notifId) {
  await ref(`${DB_PATHS.NOTIFICATIONS}/${userId}/${notifId}`).update({
    isRead: true,
  });
}

/**
 * Mark all notifications as read
 */
async function markAllAsRead(userId) {
  const snap = await ref(`${DB_PATHS.NOTIFICATIONS}/${userId}`).once('value');
  if (!snap.exists()) return;
  const updates = {};
  snap.forEach((child) => {
    if (child.val().isRead === false) updates[`${child.key}/isRead`] = true;
  });
  if (Object.keys(updates).length) await ref(`${DB_PATHS.NOTIFICATIONS}/${userId}`).update(updates);
}

/**
 * Get unread notification count
 */
async function getUnreadCount(userId) {
  const snap = await ref(`${DB_PATHS.NOTIFICATIONS}/${userId}`).once('value');
  if (!snap.exists()) return 0;
  let count = 0;
  snap.forEach((child) => { const v = child.val(); if (v && v.isRead === false) count++; });
  return count;
}

/**
 * Send notification to all users (admin broadcast)
 */
async function broadcastNotification({ title, message, type = NOTIFICATION_TYPE.GENERAL }) {
  const usersSnap = await ref(DB_PATHS.USERS).once('value');
  if (!usersSnap.exists()) return 0;

  let count = 0;
  const promises = [];

  usersSnap.forEach((child) => {
    const uid = child.key;
    const user = child.val();
    if (!user.isBanned && user.role !== 'admin') {
      promises.push(createNotification(uid, { title, message, type }));
      count++;
    }
  });

  await Promise.all(promises);
  logger.info(`Broadcast sent to ${count} users: ${title}`);
  return count;
}

/**
 * Payment success notification
 */
async function notifyPaymentSuccess(userId, amount, orderId) {
  return createNotification(userId, {
    title: '💰 Payment Received',
    message: `₹${amount} has been added to your wallet. Order: ${orderId}`,
    type: NOTIFICATION_TYPE.PAYMENT,
  });
}

/**
 * Withdrawal status notification
 */
async function notifyWithdrawalStatus(userId, amount, status, adminNote = '') {
  const isApproved = status === 'approved';
  return createNotification(userId, {
    title: isApproved ? '✅ Withdrawal Approved' : '❌ Withdrawal Rejected',
    message: isApproved
      ? `Your withdrawal request of ₹${amount} has been approved and will be processed soon.`
      : `Your withdrawal request of ₹${amount} was rejected. ${adminNote ? 'Reason: ' + adminNote : ''}`,
    type: NOTIFICATION_TYPE.WITHDRAWAL,
  });
}

module.exports = {
  createNotification,
  getUserNotifications,
  markAsRead,
  markAllAsRead,
  getUnreadCount,
  broadcastNotification,
  notifyPaymentSuccess,
  notifyWithdrawalStatus,
};

};

// ---- services/npciUpiService.js ----
__mods[89]=function(module,exports){
// services/npciUpiService.js
// All UPI - NPCI UPI Complaint Portal Integration
const axios = require('axios');

const NPCI_BASE_URL = 'https://www.upihelp.npci.org.in';

// Browser-like headers
const getHeaders = (cookies = '') => ({
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'en-GB,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  'Connection': 'keep-alive',
  'Upgrade-Insecure-Requests': '1',
  'Sec-Fetch-Dest': 'document',
  'Sec-Fetch-Mode': 'navigate',
  'Sec-Fetch-Site': 'none',
  'Sec-Fetch-User': '?1',
  'Cache-Control': 'max-age=0',
  ...(cookies && { 'Cookie': cookies }),
});

// JSON API headers
const getApiHeaders = (cookies = '') => ({
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'en-GB,en;q=0.9',
  'Content-Type': 'application/json',
  'Origin': NPCI_BASE_URL,
  'Referer': NPCI_BASE_URL + '/',
  'Sec-Fetch-Dest': 'empty',
  'Sec-Fetch-Mode': 'cors',
  'Sec-Fetch-Site': 'same-origin',
  ...(cookies && { 'Cookie': cookies }),
});

// Extract cookies from response
function extractCookies(response) {
  const setCookies = response.headers['set-cookie'] || [];
  const cookieMap = {};
  setCookies.forEach(c => {
    const [pair] = c.split(';');
    const [k, v] = pair.split('=');
    if (k && v) cookieMap[k.trim()] = v.trim();
  });
  return Object.entries(cookieMap).map(([k, v]) => `${k}=${v}`).join('; ');
}

// Extract CSRF token from HTML
function extractCsrfToken(html) {
  // Try multiple patterns
  const patterns = [
    /csrf_token["']?\s*[:=]\s*["']([^"']+)/i,
    /csrf-token["']?\s*content=["']([^"']+)/i,
    /<meta[^>]*name=["']csrf-token["'][^>]*content=["']([^"']+)/i,
    /name=["']csrf_token["'][^>]*value=["']([^"']+)/i,
    /value=["']([^"']+)["'][^>]*name=["']csrf_token["']/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      return match[1];
    }
  }
  return '';
}

// Extract captcha URL from HTML
function extractCaptchaUrl(html) {
  // Try multiple patterns
  const patterns = [
    /src=["']([^"']*captcha[^"']*\.png[^"']*)["']/i,
    /src=["']([^"']*captcha[^"']*\.jpg[^"']*)["']/i,
    /src=["']([^"']*captcha[^"']*\.jpeg[^"']*)["']/i,
    /src=["']([^"']*captcha[^"']*\.gif[^"']*)["']/i,
    /src=["']([^"']*captcha[^"']*)["']/i,
    /url\(["']?([^"')]*captcha[^"')]*)["']?\)/i,
    /data-src=["']([^"']*captcha[^"']*)["']/i,
    /src=["']([^"']*captcha[^"']*\?[^"']*)["']/i,
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match && match[1]) {
      let url = match[1];
      // Make absolute if relative
      if (url.startsWith('/')) {
        url = NPCI_BASE_URL + url;
      } else if (!url.startsWith('http')) {
        url = NPCI_BASE_URL + '/' + url;
      }
      return url;
    }
  }
  return '';
}

// Get Captcha — from homepage
const getCaptcha = async () => {
  try {
    console.log('Fetching NPCI homepage...');

    // Step 1: Get homepage
    const homeRes = await axios.get(NPCI_BASE_URL + '/', {
      headers: getHeaders(),
      timeout: 20000,
      maxRedirects: 5,
      validateStatus: () => true,
    });

    console.log('Homepage status:', homeRes.status);

    if (homeRes.status !== 200) {
      return {
        success: false,
        message: `NPCI returned status ${homeRes.status}`,
      };
    }

    const html = homeRes.data;
    const cookies = extractCookies(homeRes);

    console.log('Cookies extracted:', cookies ? 'yes' : 'no');

    // Step 2: Extract CSRF token
    const csrfToken = extractCsrfToken(html);
    console.log('CSRF token:', csrfToken ? 'found' : 'not found');

    // Step 3: Extract captcha URL
    const captchaUrl = extractCaptchaUrl(html);
    console.log('Captcha URL:', captchaUrl || 'not found');

    if (!captchaUrl) {
      // Try to find any image that might be captcha
      const imgMatch = html.match(/<img[^>]*src=["']([^"']+)["'][^>]*>/gi);
      console.log('All images found:', imgMatch ? imgMatch.length : 0);

      return {
        success: false,
        message: 'Captcha image not found on page',
        debug: {
          hasCookies: !!cookies,
          csrfToken: csrfToken,
          htmlLength: html.length,
        },
      };
    }

    // Step 4: Fetch captcha image
    console.log('Fetching captcha from:', captchaUrl);

    const captchaRes = await axios.get(captchaUrl, {
      headers: {
        ...getHeaders(cookies),
        'Accept': 'image/png,image/*;q=0.8,*/*;q=0.5',
        'Referer': NPCI_BASE_URL + '/',
      },
      responseType: 'arraybuffer',
      timeout: 15000,
      validateStatus: () => true,
    });

    console.log('Captcha status:', captchaRes.status);

    if (captchaRes.status !== 200) {
      return {
        success: false,
        message: `Captcha fetch failed with status ${captchaRes.status}`,
      };
    }

    // Convert to base64
    const captchaBase64 = Buffer.from(captchaRes.data).toString('base64');
    const contentType = captchaRes.headers['content-type'] || 'image/png';

    console.log('Captcha loaded successfully');

    return {
      success: true,
      captchaImage: `data:${contentType};base64,${captchaBase64}`,
      captchaUrl: captchaUrl,
      csrfToken: csrfToken,
      cookies: cookies,
    };
  } catch (error) {
    console.error('NPCI getCaptcha error:', error.message);
    return { 
      success: false, 
      message: error.message || 'Failed to load captcha',
    };
  }
};

// Send OTP
const sendOtp = async (phone, upiId, captcha, cookies) => {
  try {
    console.log('Sending OTP to:', phone);

    // Step 1: Get fresh homepage for CSRF
    const homeRes = await axios.get(NPCI_BASE_URL + '/', {
      headers: getHeaders(cookies),
      timeout: 15000,
      validateStatus: () => true,
    });

    const html = homeRes.data;
    const freshCookies = extractCookies(homeRes) || cookies;
    const csrfToken = extractCsrfToken(html);

    console.log('CSRF for OTP:', csrfToken ? 'found' : 'not found');

    // Step 2: Send OTP
    const otpRes = await axios.post(NPCI_BASE_URL + '/auth/send-otp', {
      phone: phone,
      upi_id: upiId,
      captcha: captcha,
      csrf_token: csrfToken,
    }, {
      headers: getApiHeaders(freshCookies),
      timeout: 15000,
      validateStatus: () => true,
    });

    console.log('OTP response status:', otpRes.status);

    // Update cookies
    const newCookies = extractCookies(otpRes) || freshCookies;

    if (otpRes.status === 200 || otpRes.status === 302) {
      return {
        success: true,
        csrfToken: csrfToken,
        cookies: newCookies,
        message: 'OTP sent successfully',
      };
    }

    return {
      success: false,
      message: otpRes.data?.message || `Failed to send OTP (status ${otpRes.status})`,
    };
  } catch (error) {
    console.error('NPCI sendOtp error:', error.message);
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Network error',
    };
  }
};

// Validate OTP
const validateOtp = async (phone, upiId, otp, bankLast4, csrfToken, cookies) => {
  try {
    console.log('Validating OTP for:', phone);

    const validateRes = await axios.post(NPCI_BASE_URL + '/auth/validate-otp', {
      phone: phone,
      upi_id: upiId,
      otp: otp,
      bank_last4: bankLast4,
      csrf_token: csrfToken,
    }, {
      headers: getApiHeaders(cookies),
      timeout: 15000,
      validateStatus: () => true,
    });

    console.log('Validate response status:', validateRes.status);

    if (validateRes.status === 200 && validateRes.data?.data) {
      return {
        success: true,
        session: {
          access_token: validateRes.data.data.access_token || '',
          refresh_token: validateRes.data.data.refresh_token || '',
          session_id: validateRes.data.data.session_id || '',
          user: validateRes.data.data.user || {},
        },
        message: 'UPI connected successfully',
      };
    }

    return {
      success: false,
      message: validateRes.data?.message || 'OTP validation failed',
    };
  } catch (error) {
    console.error('NPCI validateOtp error:', error.message);
    return {
      success: false,
      message: error.response?.data?.message || error.message || 'Validation error',
    };
  }
};

module.exports = {
  getCaptcha,
  sendOtp,
  validateOtp,
};

};

// ---- services/paytmService.js ----
__mods[90]=function(module,exports){
// services/paytmService.js
//
// Paytm cashier — OTP login (the old Merchant-ID / order-status flow is
// gone). Client for "Paytm UPI & Merchant Gateway API"
// (base https://demo.4qrcode.in/paytm-upi/):
//   request-otp.php   { mobile_number }                    -> data.state, data.csrf_token
//   validate-otp.php  { mobile_number, otp, state }        -> data.primary_vpa, userToken, userId
//   profile.php       { mobile_number }                    -> data.primary_vpa
//   transactions.php  { mobile_number, fromDate, toDate }  -> data.transactions[]
//   logout.php        { mobile }
// The gateway keeps the login on ITS side, keyed by mobile number
// (sessions/{mobile}.json), so later calls only need mobile_number. All
// matching / commission / webhook logic lives in cashierKit.js.
//
// Env (all optional): PAYTM_API_BASE, PAYTM_EP_REQUEST_OTP, PAYTM_EP_VALIDATE_OTP,
// PAYTM_EP_PROFILE, PAYTM_EP_TRANSACTIONS, PAYTM_EP_LOGOUT
const kit = __load(111);
const logger = __load(105);

const BASE = (process.env.PAYTM_API_BASE || 'https://demo.4qrcode.in/paytm-upi').replace(/\/+$/, '');
const EP = {
  requestOtp: process.env.PAYTM_EP_REQUEST_OTP || 'request-otp.php',
  validateOtp: process.env.PAYTM_EP_VALIDATE_OTP || 'validate-otp.php',
  profile: process.env.PAYTM_EP_PROFILE || 'profile.php',
  transactions: process.env.PAYTM_EP_TRANSACTIONS || 'transactions.php',
  logout: process.env.PAYTM_EP_LOGOUT || 'logout.php',
};
const TIMEOUT_MS = 15000;
// Timezone the gateway prints its timestamps in, as minutes ahead of UTC.
// Default 330 = IST. If the gateway prints UTC, set PAYTM_TS_UTC_OFFSET_MIN=0.
const TS_OFFSET_MIN = Number.isFinite(parseInt(process.env.PAYTM_TS_UTC_OFFSET_MIN, 10)) ? parseInt(process.env.PAYTM_TS_UTC_OFFSET_MIN, 10) : 330;

const { pick, flatten, findArray, authFailure, callJson, normalizeTxn } = kit;

const call = (endpoint, payload) => callJson({ label: 'Paytm', url: `${BASE}/${endpoint}`, method: 'POST', payload, timeoutMs: TIMEOUT_MS });

// DD-MM-YYYY in IST, shifted by `offsetDays` into the past (negative = future).
function istDate(offsetDays) {
  const d = new Date(Date.now() + 5.5 * 3600 * 1000 - offsetDays * 86400000);
  const p = (n) => String(n).padStart(2, '0');
  return `${p(d.getUTCDate())}-${p(d.getUTCMonth() + 1)}-${d.getUTCFullYear()}`;
}

const upiLike = (v) => typeof v === 'string' && /^[\w.\-]{2,}@[a-z][a-z0-9]{1,}$/i.test(v.trim());

const client = {
  async requestOtp(mobile) {
    const res = await call(EP.requestOtp, { mobile_number: mobile });
    if (!res.ok) return { ok: false, message: res.message, fields: {} };
    const f = flatten(res.body);
    const state = pick(f, ['state']);
    if (!state) return { ok: false, message: 'Paytm did not return an OTP session. Please try again.', fields: {} };
    const fields = { state: String(state) };
    const csrf = pick(f, ['csrf_token']);
    if (csrf) fields.csrf_token = String(csrf);
    return { ok: true, message: res.message, fields };
  },

  async validateOtp(mobile, otp, pendingFields) {
    const res = await call(EP.validateOtp, { mobile_number: mobile, otp, ...(pendingFields || {}) });
    if (!res.ok) return { ok: false, message: res.message };
    const f = flatten(res.body);
    return {
      ok: true,
      session: { mobile, vpa: pick(f, ['primary_vpa', 'vpa']) || null, userId: pick(f, ['userId']) || null, userToken: pick(f, ['userToken']) || null },
    };
  },

  async getUpi(session) {
    const res = await call(EP.profile, { mobile_number: session && session.mobile });
    if (res.ok) {
      const flat = flatten(res.body);
      let upi = pick(flat, ['primary_vpa', 'vpa', 'upiId', 'upi_id']);
      if (!upiLike(upi)) upi = Object.values(flat).find(upiLike);
      if (upiLike(upi)) return { ok: true, upiId: String(upi).trim() };
    }
    // validate-otp.php already returns primary_vpa — use it if the profile call failed.
    if (session && upiLike(session.vpa)) return { ok: true, upiId: session.vpa.trim() };
    return { ok: false, authFailed: authFailure(res), message: res.ok ? 'Could not read a UPI ID from your Paytm account.' : res.message };
  },

  async listTransactions(session, limit = 20) {
    const res = await call(EP.transactions, { mobile_number: session && session.mobile, fromDate: istDate(1), toDate: istDate(-1) });
    if (!res.ok) return { ok: false, authFailed: authFailure(res), network: res.network, message: res.message, data: [] };
    const shiftMs = (330 - TS_OFFSET_MIN) * 60000; // normaliser assumes IST; correct for the gateway's real zone
    const data = findArray(res.body).map(normalizeTxn).map((t) => { if (t && typeof t.ts === 'number' && shiftMs) t.ts += shiftMs; return t; }).filter((t) => t && t.utr && t.amount > 0 && t.credit && t.successful);
    data.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return { ok: true, data: data.slice(0, Math.max(limit, 40)) };
  },

  async logout(session) {
    try { await call(EP.logout, { mobile: session && session.mobile, mobile_number: session && session.mobile }); } catch (e) { logger.warn('[Paytm] logout failed (ignored)'); }
  },
};

module.exports = kit.createCashierService({
  key: 'paytm', label: 'Paytm', engine: 'paytm_cashier', userField: 'paytm', client,
});

};

// ---- services/phonepeService.js ----
__mods[91]=function(module,exports){
// services/phonepeService.js
// PhonePe Business API Service
// Pattern: firebaseService + walletService + webhookService + notificationService

const axios = require('axios');
const crypto = require('crypto');
const firebaseService = __load(85);
const walletService = __load(99);
const webhookService = __load(100);
const notificationService = __load(88);
const encryption = __load(104);
const logger = __load(105);
const { ref } = __load(33);
const { DB_PATHS, VERIFICATION_METHOD } = __load(0);

const PHONEPE_API = 'https://business-api.phonepe.com';
const APP_ID = 'bd309814ea4c45078b9b25bd52a576de';
const MERCHANT_ID = 'PHONEPEBUSINESS';
const APP_VERSION = '0.4.52';
const SOURCE_VERSION = '1290004052';

// ── Device Fingerprint Generation ──
function randomString(length, chars = '0123456789abcdef') {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[crypto.randomInt(0, chars.length)];
  }
  return result;
}

function randomNumber(length) {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += crypto.randomInt(0, 10);
  }
  return result;
}

function generateDeviceFingerprint() {
  const mom = randomString(16);
  const mon = randomString(64);
  const aa = crypto.createHash('sha256').update(randomNumber(19)).digest('hex').substring(0, 32);
  const aa2 = crypto.createHash('sha256').update(randomNumber(13)).digest('hex').substring(0, 32);

  return {
    deviceFingerprint: mom + 'c2RtNjM2-cWNvbQ-',
    fingerprint: aa2 + '.' + aa + '.Xiaomi.' + mon,
    raw: { mom, mon, aa, aa2 }
  };
}

function generateChecksum(payload, endpoint) {
  const timestamp = Date.now();
  const nonce = randomString(16);
  const dataToHash = endpoint + payload + timestamp + nonce;
  const checksum = crypto.createHash('sha256').update(dataToHash).digest('base64');
  return { checksum, timestamp, nonce };
}

function getRandomIP() {
  return `${crypto.randomInt(1, 240)}.${crypto.randomInt(1, 240)}.${crypto.randomInt(1, 240)}.${crypto.randomInt(1, 240)}`;
}

// ── Send OTP ──
const sendOtp = async (phone) => {
  try {
    logger.info(`PhonePe: Sending OTP to ${phone}`);

    const device = generateDeviceFingerprint();
    const ip = getRandomIP();

    const endpoint = '/apis/merchant-insights/v3/auth/sendOtp';
    const url = PHONEPE_API + endpoint;

    const payload = {
      type: 'OTP',
      phoneNumber: phone,
      deviceFingerprint: device.deviceFingerprint
    };

    const payloadStr = JSON.stringify(payload);
    const { checksum } = generateChecksum(payloadStr, endpoint);

    const headers = {
      'Host': 'business-api.phonepe.com',
      'x-app-id': APP_ID,
      'x-merchant-id': MERCHANT_ID,
      'x-source-type': 'PB_APP',
      'x-source-platform': 'ANDROID',
      'x-source-locale': 'en',
      'x-source-version': SOURCE_VERSION,
      'fingerprint': device.fingerprint,
      'x-device-fingerprint': device.deviceFingerprint,
      'x-app-version': APP_VERSION,
      'x-request-sdk-checksum': checksum,
      'Content-Type': 'application/json; charset=utf-8',
      'Accept-Encoding': 'gzip',
      'User-Agent': 'okhttp/3.12.13',
      'X-Forwarded-For': ip
    };

    const response = await axios.post(url, payload, { 
      headers,
      timeout: 15000,
      validateStatus: () => true
    });

    if (response.status === 200 && response.data?.token) {
      // Store pending session in Firebase
      const sessionId = randomString(32);
      await firebaseService.setData(`phonepe_pending/${sessionId}`, {
        phone,
        token: response.data.token,
        device: encryption.encrypt(JSON.stringify(device)),
        ip,
        createdAt: Date.now()
      });

      logger.info(`PhonePe: OTP sent, session ${sessionId}`);
      return { success: true, sessionId };
    }

    logger.error(`PhonePe OTP failed: ${response.status} ${JSON.stringify(response.data)}`);
    return { 
      success: false, 
      message: response.data?.message || `PhonePe API error: ${response.status}` 
    };
  } catch (error) {
    logger.error('PhonePe sendOtp error: ' + error.message);
    return { success: false, message: error.message };
  }
};

// ── Verify OTP ──
const verifyOtp = async (sessionId, otp) => {
  try {
    logger.info(`PhonePe: Verifying OTP for session ${sessionId}`);

    // Get pending session from Firebase
    const pending = await firebaseService.getData(`phonepe_pending/${sessionId}`);
    if (!pending) {
      return { success: false, message: 'Session expired. Send OTP again.' };
    }

    const device = JSON.parse(encryption.decrypt(pending.device));
    const { token } = pending;

    const endpoint = '/apis/merchant-insights/v3/auth/login';
    const url = PHONEPE_API + endpoint;

    const fact2 = device.deviceFingerprint.substring(0, 16);
    const fpParts = device.fingerprint.split('.');
    const g1 = fpParts[3] || '';
    const osid = fpParts[0] || '';
    const xdhp = fpParts[1] || '';

    const clientContext = JSON.stringify({
      device: {
        identifier: {
          macAddress: '00:00:00:00:00:00',
          fact1: '',
          fact2: fact2,
          fact3: 'NA',
          gd: { g1: g1 },
          omid: 'Xiaomi',
          osid: osid,
          pid: 'NA',
          xdhp: xdhp
        },
        location: { latitude: 0, longitude: 0, confidence: 0, locs: -1 },
        network: { ipv4: pending.ip, ipv6: 'NA' }
      }
    });

    const payload = {
      type: 'OTP',
      clientContext: clientContext,
      otp: otp,
      token: token
    };

    const payloadStr = JSON.stringify(payload);
    const { checksum } = generateChecksum(payloadStr, endpoint);

    const headers = {
      'Host': 'business-api.phonepe.com',
      'x-app-id': APP_ID,
      'x-merchant-id': MERCHANT_ID,
      'x-source-type': 'PB_APP',
      'x-source-platform': 'ANDROID',
      'x-source-locale': 'en',
      'x-source-version': SOURCE_VERSION,
      'fingerprint': device.fingerprint,
      'x-device-fingerprint': device.deviceFingerprint,
      'x-app-version': APP_VERSION,
      'x-request-sdk-checksum': checksum,
      'Content-Type': 'application/json; charset=utf-8',
      'Accept-Encoding': 'gzip',
      'User-Agent': 'okhttp/3.12.13'
    };

    const response = await axios.post(url, payload, { 
      headers,
      timeout: 15000,
      validateStatus: () => true
    });

    if (response.status === 200 && response.data?.token) {
      const { token: authToken, refreshToken, merchantId, userId } = response.data;

      // Save connection to Firebase
      await firebaseService.setData(`phonepe_connections/${pending.phone}`, {
        phone: pending.phone,
        authToken: encryption.encrypt(authToken),
        refreshToken: encryption.encrypt(refreshToken),
        merchantId,
        userId,
        device: pending.device,
        ip: pending.ip,
        isActive: true,
        connectedAt: Date.now()
      });

      // Clear pending
      await firebaseService.removeData(`phonepe_pending/${sessionId}`);

      logger.info(`PhonePe: Connected ${pending.phone}, merchant ${merchantId}`);
      return { success: true, phone: pending.phone, merchantId };
    }

    logger.error(`PhonePe verify failed: ${response.status}`);
    return { success: false, message: 'OTP verification failed' };
  } catch (error) {
    logger.error('PhonePe verifyOtp error: ' + error.message);
    return { success: false, message: error.message };
  }
};

// ── Refresh Token ──
const refreshToken = async (phone) => {
  try {
    const conn = await firebaseService.getData(`phonepe_connections/${phone}`);
    if (!conn || !conn.isActive) {
      return { success: false, message: 'Not connected' };
    }

    const authToken = encryption.decrypt(conn.authToken);
    const refreshToken = encryption.decrypt(conn.refreshToken);
    const device = JSON.parse(encryption.decrypt(conn.device));

    const endpoint = '/apis/merchant-insights/v1/auth/refresh';
    const url = PHONEPE_API + endpoint;

    const payload = {};
    const payloadStr = JSON.stringify(payload);
    const { checksum } = generateChecksum(payloadStr, endpoint);

    const headers = {
      'Host': 'business-api.phonepe.com',
      'x-refresh-token': refreshToken,
      'x-auth-token': authToken,
      'x-farm-request-id': randomString(32),
      'x-app-id': APP_ID,
      'x-merchant-id': MERCHANT_ID,
      'x-source-type': 'PB_APP',
      'x-source-platform': 'ANDROID',
      'x-source-locale': 'en',
      'x-source-version': '1290004039',
      'fingerprint': device.fingerprint,
      'x-device-fingerprint': device.deviceFingerprint,
      'x-app-version': '0.4.39',
      'x-request-sdk-checksum': checksum,
      'Content-Type': 'application/json; charset=utf-8',
      'Accept-Encoding': 'gzip',
      'User-Agent': 'okhttp/3.12.13',
      'X-Forwarded-For': conn.ip
    };

    const response = await axios.post(url, payload, { 
      headers,
      timeout: 15000,
      validateStatus: () => true
    });

    if (response.status === 200 && response.data?.token) {
      // Update tokens
      await firebaseService.updateData(`phonepe_connections/${phone}`, {
        authToken: encryption.encrypt(response.data.token),
        refreshToken: encryption.encrypt(response.data.refreshToken),
        lastRefresh: Date.now()
      });

      return { success: true };
    }

    return { success: false, message: 'Token refresh failed' };
  } catch (error) {
    logger.error('PhonePe refreshToken error: ' + error.message);
    return { success: false, message: error.message };
  }
};

// ── Get Transaction History ──
const getHistory = async (phone, fromTimestamp = null) => {
  try {
    // Refresh token first
    await refreshToken(phone);

    const conn = await firebaseService.getData(`phonepe_connections/${phone}`);
    if (!conn || !conn.isActive) {
      return { success: false, message: 'Not connected' };
    }

    const authToken = encryption.decrypt(conn.authToken);
    const device = JSON.parse(encryption.decrypt(conn.device));

    const endpoint = '/apis/merchant-insights/v3/transactions/changes';
    const url = PHONEPE_API + endpoint;

    const to = Date.now();
    const from = fromTimestamp || (to - 7 * 24 * 60 * 60 * 1000);

    const payload = { from, merchantId: conn.merchantId, to };
    const payloadStr = JSON.stringify(payload);
    const { checksum } = generateChecksum(payloadStr, endpoint);

    const headers = {
      'Host': 'business-api.phonepe.com',
      'x-auth-token': authToken,
      'x-app-id': APP_ID,
      'x-merchant-id': MERCHANT_ID,
      'x-source-type': 'PB_APP',
      'x-source-platform': 'ANDROID',
      'x-source-locale': 'en',
      'x-source-version': SOURCE_VERSION,
      'fingerprint': device.fingerprint,
      'x-device-fingerprint': device.deviceFingerprint,
      'x-app-version': APP_VERSION,
      'x-request-sdk-checksum': checksum,
      'Content-Type': 'application/json; charset=utf-8',
      'Accept-Encoding': 'gzip',
      'User-Agent': 'okhttp/3.12.13',
      'X-Forwarded-For': conn.ip
    };

    const response = await axios.post(url, payload, { 
      headers,
      timeout: 15000,
      validateStatus: () => true
    });

    if (response.status === 200) {
      return { 
        success: true, 
        transactions: response.data?.transactions || [],
        raw: response.data 
      };
    }

    return { success: false, message: `History fetch failed: ${response.status}` };
  } catch (error) {
    logger.error('PhonePe getHistory error: ' + error.message);
    return { success: false, message: error.message };
  }
};

// ── Verify Payment by UTR ──
const verifyPayment = async (phone, utr, amount) => {
  try {
    const history = await getHistory(phone);

    if (!history.success) {
      return history;
    }

    const match = history.transactions.find(txn => {
      const txnUtr = txn.utr || txn.referenceId || '';
      const txnAmount = parseFloat(txn.amount || 0);
      return txnUtr === utr && Math.abs(txnAmount - amount) < 0.01;
    });

    if (match) {
      logger.info(`PhonePe: Verified payment ${utr} ₹${amount}`);
      return { success: true, verified: true, transaction: match };
    }

    return { success: false, verified: false, message: 'Transaction not found' };
  } catch (error) {
    logger.error('PhonePe verifyPayment error: ' + error.message);
    return { success: false, message: error.message };
  }
};

// ── Disconnect ──
const disconnect = async (phone) => {
  try {
    await firebaseService.updateData(`phonepe_connections/${phone}`, {
      isActive: false,
      disconnectedAt: Date.now()
    });
    return { success: true };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

// ── Get Status ──
const getStatus = async (phone) => {
  try {
    const conn = await firebaseService.getData(`phonepe_connections/${phone}`);
    if (conn && conn.isActive) {
      return {
        success: true,
        connected: true,
        phone: conn.phone,
        merchantId: conn.merchantId,
        connectedAt: conn.connectedAt
      };
    }
    return { success: true, connected: false };
  } catch (error) {
    return { success: false, message: error.message };
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
  refreshToken,
  getHistory,
  verifyPayment,
  disconnect,
  getStatus
};

};

// ---- services/promoService.js ----
__mods[92]=function(module,exports){
// services/promoService.js
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS, DEFAULT_PROMO_CODES } = __load(0);
const walletService = __load(99);
const notificationService = __load(88);
const logger = __load(105);

/**
 * Seed default promo codes once — never overwrites existing codes
 * (so admin edits made later are preserved).
 */
async function seedDefaultPromoCodes() {
  for (const promo of Object.values(DEFAULT_PROMO_CODES)) {
    const snap = await ref(`${DB_PATHS.PROMO_CODES}/${promo.code}`).once('value');
    if (!snap.exists()) {
      await ref(`${DB_PATHS.PROMO_CODES}/${promo.code}`).set(promo);
      logger.info(`Seeded promo code: ${promo.code}`);
    }
  }
}

/**
 * Apply/redeem a promo code for a user. Throws a user-facing Error on
 * any validation failure (invalid code, expired, already used, etc).
 */
async function applyPromoCode(uid, codeInput) {
  const code = (codeInput || '').trim().toUpperCase();
  if (!code) throw new Error('Please enter a promo code');

  const snap = await ref(`${DB_PATHS.PROMO_CODES}/${code}`).once('value');
  if (!snap.exists()) throw new Error('Invalid promo code');
  const promo = snap.val();

  if (!promo.isActive) throw new Error('This promo code is no longer active');
  if (promo.expiresAt && Date.now() > promo.expiresAt) throw new Error('This promo code has expired');
  if (promo.maxUses !== -1 && (promo.usedCount || 0) >= promo.maxUses) {
    throw new Error('This promo code has reached its usage limit');
  }

  // Per-user one-time usage check
  const redemptionRef = ref(`${DB_PATHS.PROMO_REDEMPTIONS}/${uid}/${code}`);
  const redeemedSnap = await redemptionRef.once('value');
  if (redeemedSnap.exists()) throw new Error('You have already used this promo code');

  const value = parseFloat(promo.value) || 0;
  const balanceType = ['cash', 'credit'].includes(promo.balanceType) ? promo.balanceType : 'bonus';
  const label = balanceType === 'cash' ? 'Orvix Cash' : balanceType === 'credit' ? 'Orvix Credit' : 'Orvix Bonus';

  if (value > 0) {
    if (balanceType === 'cash') await walletService.creditWallet(uid, value, `Promo code: ${code}`);
    else if (balanceType === 'credit') await walletService.creditZapCredit(uid, value, `Promo code: ${code}`);
    else await walletService.creditBonusWallet(uid, value, `Promo code: ${code}`);
  }

  await redemptionRef.set({ code, value, redeemedAt: serverTimestamp() });

  await notificationService.createNotification(uid, {
    title: '🎁 Promo Code Applied',
    message: `₹${value} added to your ${label} using code ${code}.`,
    type: 'general',
  });

  // Best-effort usage counter (read-then-write, same reliability fix as wallet)
  try {
    const counterSnap = await ref(`${DB_PATHS.PROMO_CODES}/${code}/usedCount`).once('value');
    await ref(`${DB_PATHS.PROMO_CODES}/${code}/usedCount`).set((counterSnap.val() || 0) + 1);
  } catch (e) { /* non-critical */ }

  return { code, value, balanceType, label };
}

module.exports = { seedDefaultPromoCodes, applyPromoCode };

};

// ---- services/referralService.js ----
__mods[93]=function(module,exports){
// services/referralService.js
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);
const firebaseService = __load(85);
const walletService = __load(99);
const notificationService = __load(88);
const logger = __load(105);

/**
 * Get full referral dashboard data for a user: their code, stats, and
 * the list of people they've referred (with status).
 */
async function getReferralData(uid) {
  const user = await firebaseService.getUser(uid);

  const snap = await ref(`${DB_PATHS.REFERRALS}/${uid}`).once('value');
  const referrals = [];
  if (snap.exists()) snap.forEach((child) => referrals.push(child.val()));
  referrals.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  const totalIncome = referrals.reduce((s, r) => s + (r.commission || 0), 0);

  const now = new Date();
  const thisMonthIncome = referrals
    .filter((r) => {
      if (!r.completedAt) return false;
      const d = new Date(r.completedAt);
      return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
    })
    .reduce((s, r) => s + (r.commission || 0), 0);

  return {
    referralCode: user?.referralCode || '',
    totalReferrals: referrals.length,
    completedReferrals: referrals.filter((r) => r.status === 'completed').length,
    totalIncome,
    thisMonthIncome,
    referrals,
  };
}

/**
 * Called after a successful WALLET TOP-UP (self-funded "Add Money", not
 * money received via payment links from customers). If this user was
 * referred and this deposit meets the qualifying minimum, and they
 * haven't already triggered a reward, credit the referrer's wallet.
 */
async function processQualifyingDeposit(uid, depositAmount) {
  try {
    const user = await firebaseService.getUser(uid);
    if (!user || !user.referredBy) return;

    const settings = await firebaseService.getSettings();
    const minDeposit = settings.referralQualifyingMinDeposit || 100;
    if (depositAmount < minDeposit) return;

    const refRef = ref(`${DB_PATHS.REFERRALS}/${user.referredBy}/${uid}`);
    const refSnap = await refRef.once('value');
    if (!refSnap.exists()) return;
    const refData = refSnap.val();
    if (refData.status === 'completed') return; // already rewarded — one-time only

    const commPct = refData.commissionPercent || settings.referralCommissionPercent || 25;
    const commission = Math.round(depositAmount * commPct) / 100;

    await walletService.creditWallet(
      user.referredBy,
      commission,
      `Referral commission from ${user.displayName || uid}`
    );

    await refRef.update({
      status: 'completed',
      purchaseAmount: depositAmount,
      commission,
      completedAt: serverTimestamp(),
    });

    await notificationService.createNotification(user.referredBy, {
      title: '🎉 Referral Commission Earned!',
      message: `${user.displayName || 'Your referral'} made a qualifying deposit of ₹${depositAmount}. You earned ₹${commission} (${commPct}%)!`,
      type: 'general',
    });

    logger.info(`Referral reward: ${user.referredBy} +₹${commission} (from ${uid})`);
  } catch (err) {
    logger.error('processQualifyingDeposit error:', err.message);
  }
}

module.exports = { getReferralData, processQualifyingDeposit };

};

// ---- services/rewardService.js ----
__mods[94]=function(module,exports){
// services/rewardService.js
//
// Backs the "Earn & Rewards" feature's two submission types:
//   - 'video' : a promotional video a merchant made (title + link)
//   - 'bug'   : a bug report (title + description + optional image URLs)
//
// Both share one storage shape and one admin review flow (approve/reject
// with a required comment, plus an optional reward grant on approval).
// This mirrors how withdrawals and KYC-style admin review flows elsewhere
// in this codebase work: a flat collection of submissions, keyed by
// push-id, each carrying its own status and resolution.
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);
const walletService = __load(99);
const subscriptionService = __load(97);
const notificationService = __load(88);
const logger = __load(105);

const MAX_BUG_IMAGES = 10;
const MAX_TITLE_LEN = 120;
const MAX_DESCRIPTION_LEN = 3000;
const MAX_LINK_LEN = 500;

function newId(prefix) {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`.toUpperCase();
}

async function submitVideo(userId, { title, link }) {
  const cleanTitle = String(title || '').trim().slice(0, MAX_TITLE_LEN);
  const cleanLink = String(link || '').trim().slice(0, MAX_LINK_LEN);
  if (!cleanTitle) throw new Error('Video title is required.');
  if (!cleanLink) throw new Error('Video link is required.');
  if (!/^https?:\/\//i.test(cleanLink)) throw new Error('Video link must be a valid URL starting with http(s)://');

  const id = newId('VID');
  const record = {
    id,
    userId,
    type: 'video',
    title: cleanTitle,
    videoLink: cleanLink,
    status: 'pending',
    adminComment: null,
    reward: null,
    createdAt: Date.now(),
    resolvedAt: null,
    resolvedByUid: null,
  };
  await ref(`${DB_PATHS.REWARD_SUBMISSIONS}/${id}`).set(record);
  return record;
}

async function submitBug(userId, { title, description, images }) {
  const cleanTitle = String(title || '').trim().slice(0, MAX_TITLE_LEN);
  const cleanDescription = String(description || '').trim().slice(0, MAX_DESCRIPTION_LEN);
  if (!cleanTitle) throw new Error('Bug title is required.');
  if (!cleanDescription) throw new Error('A description of the bug is required.');

  const cleanImages = Array.isArray(images)
    ? images.map((u) => String(u || '').trim()).filter((u) => u && /^https?:\/\//i.test(u)).slice(0, MAX_BUG_IMAGES)
    : [];

  const id = newId('BUG');
  const record = {
    id,
    userId,
    type: 'bug',
    title: cleanTitle,
    description: cleanDescription,
    images: cleanImages,
    status: 'pending',
    adminComment: null,
    reward: null,
    createdAt: Date.now(),
    resolvedAt: null,
    resolvedByUid: null,
  };
  await ref(`${DB_PATHS.REWARD_SUBMISSIONS}/${id}`).set(record);
  return record;
}

async function getUserSubmissions(userId) {
  const snap = await ref(DB_PATHS.REWARD_SUBMISSIONS).orderByChild('userId').equalTo(userId).once('value');
  const list = [];
  if (snap.exists()) snap.forEach((c) => list.push(c.val()));
  list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return list;
}

async function adminListSubmissions({ type, status } = {}) {
  const snap = await ref(DB_PATHS.REWARD_SUBMISSIONS).once('value');
  let list = [];
  if (snap.exists()) snap.forEach((c) => list.push(c.val()));
  if (type) list = list.filter((s) => s.type === type);
  if (status) list = list.filter((s) => s.status === status);
  list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  return list;
}

/**
 * Applies the reward an admin chose when approving a submission. Each
 * reward type reuses an EXISTING mechanism elsewhere in the codebase
 * (wallet credit, plan activation, promo code) rather than inventing a
 * new one, so behavior (notifications, expiry, etc.) stays consistent
 * with how a user would get the same thing any other way.
 */
async function applyReward(userId, reward) {
  if (!reward || !reward.type || reward.type === 'none') return null;

  if (reward.type === 'zap_cash') {
    const amount = parseFloat(reward.amount);
    if (!(amount > 0)) throw new Error('Orvix Cash reward amount must be greater than 0.');
    await walletService.creditWallet(userId, amount, 'Earn & Rewards payout');
    return { type: 'zap_cash', amount };
  }

  if (reward.type === 'zap_credit') {
    const amount = parseFloat(reward.amount);
    if (!(amount > 0)) throw new Error('Orvix Credit reward amount must be greater than 0.');
    await walletService.creditZapCredit(userId, amount, 'Earn & Rewards payout');
    return { type: 'zap_credit', amount };
  }

  if (reward.type === 'premium_membership') {
    const months = parseInt(reward.months, 10);
    if (!(months >= 1 && months <= 6)) throw new Error('Premium membership reward must be 1–6 months.');
    const planId = reward.planId || 'pro'; // caller should pass a real plan id; 'pro' is a reasonable default if omitted
    const sub = await subscriptionService.activateSubscription(userId, planId, months * 30);
    return { type: 'premium_membership', months, planId, subscription: sub };
  }

  if (reward.type === 'promo_code') {
    const value = parseFloat(reward.amount);
    if (!(value > 0)) throw new Error('Promo code reward value must be greater than 0.');
    const code = `GIFT${newId('')}`.slice(0, 16);
    const balanceType = ['cash', 'credit', 'bonus'].includes(reward.balanceType) ? reward.balanceType : 'bonus';
    await ref(`${DB_PATHS.PROMO_CODES}/${code}`).set({
      code,
      type: 'fixed',
      balanceType,
      value,
      maxUses: 1,
      usedCount: 0,
      perUserLimit: 1,
      isActive: true,
      description: 'Earn & Rewards payout',
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000, // 30 days to redeem
      createdAt: Date.now(),
    });
    return { type: 'promo_code', code, value, balanceType };
  }

  throw new Error(`Unknown reward type: ${reward.type}`);
}

/**
 * Approves or rejects a submission. A comment is ALWAYS required (the
 * user explicitly asked for this) — it's the only way the submitter
 * learns why, especially on rejection. Reward is only ever applied on
 * approval, and only once (resolving an already-resolved submission is
 * rejected outright, so a double-click can't double-pay someone).
 */
async function resolveSubmission(submissionId, { status, comment, reward }, adminUid) {
  if (!['approved', 'rejected'].includes(status)) throw new Error('status must be approved or rejected.');
  const cleanComment = String(comment || '').trim();
  if (!cleanComment) throw new Error('A comment is required when approving or rejecting a submission.');

  const snap = await ref(`${DB_PATHS.REWARD_SUBMISSIONS}/${submissionId}`).once('value');
  if (!snap.exists()) throw new Error('Submission not found.');
  const submission = snap.val();
  if (submission.status !== 'pending') throw new Error(`This submission was already ${submission.status}.`);

  let appliedReward = null;
  if (status === 'approved' && reward && reward.type && reward.type !== 'none') {
    appliedReward = await applyReward(submission.userId, reward);
  }

  await ref(`${DB_PATHS.REWARD_SUBMISSIONS}/${submissionId}`).update({
    status,
    adminComment: cleanComment,
    reward: appliedReward,
    resolvedAt: Date.now(),
    resolvedByUid: adminUid,
  });

  const kindLabel = submission.type === 'video' ? 'promo video' : 'bug report';
  if (status === 'approved') {
    let rewardLine = '';
    if (appliedReward?.type === 'zap_cash') rewardLine = ` You've been credited ₹${appliedReward.amount} Orvix Cash.`;
    else if (appliedReward?.type === 'zap_credit') rewardLine = ` You've been credited ₹${appliedReward.amount} Orvix Credit.`;
    else if (appliedReward?.type === 'premium_membership') rewardLine = ` You've been granted ${appliedReward.months} month(s) of premium membership.`;
    else if (appliedReward?.type === 'promo_code') rewardLine = ` Here's your reward code: ${appliedReward.code} (worth ₹${appliedReward.value}).`;
    await notificationService.createNotification(submission.userId, {
      title: `🎉 Your ${kindLabel} was approved!`,
      message: `"${submission.title}" has been approved.${rewardLine} Admin note: ${cleanComment}`,
      type: 'general',
    });
  } else {
    await notificationService.createNotification(submission.userId, {
      title: `Your ${kindLabel} submission was reviewed`,
      message: `"${submission.title}" was not approved. Admin note: ${cleanComment}`,
      type: 'general',
    });
  }

  logger.info(`Reward submission ${submissionId} (${submission.type}) resolved as ${status} by admin ${adminUid}`);
  return { ...submission, status, adminComment: cleanComment, reward: appliedReward, resolvedAt: Date.now(), resolvedByUid: adminUid };
}

module.exports = {
  submitVideo,
  submitBug,
  getUserSubmissions,
  adminListSubmissions,
  resolveSubmission,
};

};

// ---- services/staffService.js ----
__mods[95]=function(module,exports){
// services/staffService.js
// Staff accounts a merchant creates under their own account.
//
//   staff/{ownerUid}/{staffId}  → the staff record (password is a scrypt hash)
//   staffIndex/{username}       → { ownerUid, staffId }  (login lookup + unique usernames)
//
// A staff login gets a JWT whose `uid` is the OWNER's uid (so every existing
// data query just works) plus a `staffId` claim. middleware/auth.js then
// restricts what that token may call (config/staffPermissions.js).
const crypto = require('crypto');
const { promisify } = require('util');
const { ref } = __load(33);
const { DB_PATHS, STAFF_LIMITS_BY_PLAN } = __load(0);
const { PERMISSION_KEYS } = __load(1);
const subscriptionService = __load(97);
const logger = __load(105);

const scrypt = promisify(crypto.scrypt);

const MAX_FAILED_LOGINS = 5;
const LOCK_MS = 15 * 60 * 1000;
const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{3,23}$/;

class StaffError extends Error {
  constructor(message, status = 400, extra = null) {
    super(message);
    this.name = 'StaffError';
    this.status = status;
    this.extra = extra;
  }
}

/* ───────────── password hashing (built-in scrypt, no extra dependency) ───────────── */
async function hashPassword(password) {
  const salt = crypto.randomBytes(16);
  const derived = await scrypt(password, salt, 64);
  return `${salt.toString('hex')}:${derived.toString('hex')}`;
}

async function verifyPassword(password, stored) {
  try {
    const [saltHex, hashHex] = String(stored || '').split(':');
    if (!saltHex || !hashHex) return false;
    const expected = Buffer.from(hashHex, 'hex');
    const derived = await scrypt(password, Buffer.from(saltHex, 'hex'), expected.length);
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch (e) {
    return false;
  }
}

/* ───────────── validation ───────────── */
function cleanText(value, { label, min = 0, max, required = false }) {
  const v = String(value == null ? '' : value).replace(/\s+/g, ' ').trim();
  if (required && !v) throw new StaffError(`${label} is required.`);
  if (v && v.length < min) throw new StaffError(`${label} must be at least ${min} characters.`);
  if (v.length > max) throw new StaffError(`${label} must be at most ${max} characters.`);
  return v;
}

function cleanUsername(value) {
  const v = String(value || '').trim().toLowerCase();
  if (!USERNAME_RE.test(v)) {
    throw new StaffError('Username must be 4–24 characters and use only letters, numbers, dot, dash or underscore.');
  }
  return v;
}

function validatePassword(password) {
  const p = String(password || '');
  if (p.length < 8) throw new StaffError('Password must be at least 8 characters.');
  if (p.length > 64) throw new StaffError('Password must be at most 64 characters.');
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) throw new StaffError('Password must contain at least one letter and one number.');
  return p;
}

function cleanPermissions(value) {
  if (!Array.isArray(value)) throw new StaffError('Choose at least one permission for this staff member.');
  const unique = [...new Set(value.map(String))];
  const unknown = unique.filter((k) => !PERMISSION_KEYS.includes(k));
  if (unknown.length) throw new StaffError(`Unknown permission: ${unknown[0]}`);
  if (!unique.length) throw new StaffError('Choose at least one permission for this staff member.');
  return unique;
}

/* ───────────── plan limit ───────────── */
async function getLimitInfo(ownerUid) {
  const sub = await subscriptionService.getUserSubscription(ownerUid);
  const plan = (sub && sub.plan) || {};
  const planId = (sub && sub.planId) || plan.id || 'blaze';
  const limit = Number.isFinite(plan.staffLimit) ? plan.staffLimit : (STAFF_LIMITS_BY_PLAN[planId] ?? 0);
  return { planId, planName: plan.name || planId, limit: Math.max(0, limit) };
}

/* ───────────── helpers ───────────── */
function publicView(s) {
  return {
    id: s.id,
    name: s.name,
    username: s.username,
    role: s.role || '',
    duties: s.duties || '',
    permissions: s.permissions || [],
    isActive: !!s.isActive,
    suspendedByPlan: !!s.suspendedByPlan,
    createdAt: s.createdAt || null,
    updatedAt: s.updatedAt || null,
    lastLoginAt: s.lastLoginAt || null,
  };
}

async function loadAll(ownerUid) {
  const snap = await ref(`${DB_PATHS.STAFF}/${ownerUid}`).once('value');
  const val = snap.exists() ? snap.val() : {};
  return Object.values(val).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

/**
 * If the owner's plan shrank (downgrade / expiry), the OLDEST accounts up to
 * the new limit stay usable and the rest are suspended until the owner
 * upgrades or deletes some. Runs when the owner opens the list and whenever
 * a staff member signs in.
 */
async function syncPlanSuspension(ownerUid, list, limit) {
  const updates = {};
  list.forEach((s, i) => {
    const over = i >= limit;
    if (!!s.suspendedByPlan !== over) {
      updates[`${s.id}/suspendedByPlan`] = over;
      s.suspendedByPlan = over;
    }
  });
  if (Object.keys(updates).length) {
    await ref(`${DB_PATHS.STAFF}/${ownerUid}`).update(updates);
  }
  return list;
}

/* ───────────── owner operations ───────────── */
async function listStaff(ownerUid) {
  const info = await getLimitInfo(ownerUid);
  const list = await syncPlanSuspension(ownerUid, await loadAll(ownerUid), info.limit);
  return { staff: list.map(publicView), limit: info.limit, used: list.length, planId: info.planId, planName: info.planName };
}

async function createStaff(ownerUid, input, actor) {
  const info = await getLimitInfo(ownerUid);
  if (info.limit <= 0) {
    throw new StaffError('Staff Management is locked on the Free plan. Upgrade your plan to add staff accounts.', 403, { locked: true });
  }

  const name = cleanText(input.name, { label: 'Name', min: 2, max: 40, required: true });
  const username = cleanUsername(input.username);
  const password = validatePassword(input.password);
  const role = cleanText(input.role, { label: 'Role', max: 30 });
  const duties = cleanText(input.duties, { label: 'Work description', max: 500 });
  const permissions = cleanPermissions(input.permissions);

  const id = 'stf_' + crypto.randomBytes(6).toString('hex');
  const now = Date.now();
  const record = {
    id, name, username, role, duties, permissions,
    isActive: true,
    suspendedByPlan: false,
    passwordHash: await hashPassword(password),
    tokenVersion: 0,
    failedAttempts: 0,
    lockUntil: 0,
    createdAt: now,
    updatedAt: now,
    lastLoginAt: null,
    createdBy: actor || 'owner',
  };

  // 1) Reserve the username (globally unique) — atomic, so two owners can
  //    never grab the same one at the same moment.
  const idxRef = ref(`${DB_PATHS.STAFF_INDEX}/${username}`);
  const idx = await idxRef.transaction((cur) => (cur ? undefined : { ownerUid, staffId: id }));
  if (!idx.committed) throw new StaffError('This username is already taken. Please choose another one.', 409, { field: 'username' });

  // 2) Insert under the owner — the plan limit is re-checked INSIDE the
  //    transaction so two quick taps can't squeeze past it.
  let tx;
  try {
    tx = await ref(`${DB_PATHS.STAFF}/${ownerUid}`).transaction((cur) => {
      if (cur === null) return { [id]: record };
      if (Object.keys(cur).length >= info.limit) return undefined;
      cur[id] = record;
      return cur;
    });
  } catch (err) {
    await idxRef.remove().catch(() => {});
    throw err;
  }
  if (!tx.committed) {
    await idxRef.remove().catch(() => {});
    throw new StaffError(
      `Your ${info.planName} plan allows up to ${info.limit} staff account${info.limit === 1 ? '' : 's'}. Remove one or upgrade your plan to add more.`,
      403, { limitReached: true, limit: info.limit }
    );
  }
  logger.info(`Staff created: owner=${ownerUid} staff=${id} username=${username}`);
  return publicView(record);
}

async function getOwned(ownerUid, staffId) {
  const snap = await ref(`${DB_PATHS.STAFF}/${ownerUid}/${staffId}`).once('value');
  if (!snap.exists()) throw new StaffError('Staff account not found.', 404);
  return snap.val();
}

async function updateStaff(ownerUid, staffId, input) {
  const cur = await getOwned(ownerUid, staffId);
  const patch = {};
  if (input.name !== undefined) patch.name = cleanText(input.name, { label: 'Name', min: 2, max: 40, required: true });
  if (input.role !== undefined) patch.role = cleanText(input.role, { label: 'Role', max: 30 });
  if (input.duties !== undefined) patch.duties = cleanText(input.duties, { label: 'Work description', max: 500 });
  if (input.permissions !== undefined) patch.permissions = cleanPermissions(input.permissions);
  if (input.isActive !== undefined) {
    if (typeof input.isActive !== 'boolean') throw new StaffError('Invalid status.');
    if (input.isActive && cur.suspendedByPlan) {
      throw new StaffError('This account is over your current plan limit. Upgrade your plan or remove another staff account first.', 403);
    }
    patch.isActive = input.isActive;
    // Disabling signs the person out everywhere straight away.
    if (!input.isActive) patch.tokenVersion = (cur.tokenVersion || 0) + 1;
  }
  if (!Object.keys(patch).length) throw new StaffError('Nothing to update.');
  patch.updatedAt = Date.now();
  await ref(`${DB_PATHS.STAFF}/${ownerUid}/${staffId}`).update(patch);
  return publicView({ ...cur, ...patch });
}

async function resetPassword(ownerUid, staffId, newPassword) {
  const cur = await getOwned(ownerUid, staffId);
  const password = validatePassword(newPassword);
  await ref(`${DB_PATHS.STAFF}/${ownerUid}/${staffId}`).update({
    passwordHash: await hashPassword(password),
    tokenVersion: (cur.tokenVersion || 0) + 1, // signs them out of every device
    failedAttempts: 0,
    lockUntil: 0,
    updatedAt: Date.now(),
  });
}

/** Signs a staff member out of every device (their tokens carry the old tokenVersion). */
async function forceLogout(ownerUid, staffId) {
  const cur = await getOwned(ownerUid, staffId);
  await ref(`${DB_PATHS.STAFF}/${ownerUid}/${staffId}`).update({ tokenVersion: (cur.tokenVersion || 0) + 1, updatedAt: Date.now() });
}

async function removeStaff(ownerUid, staffId) {
  const cur = await getOwned(ownerUid, staffId);
  await ref(`${DB_PATHS.STAFF}/${ownerUid}/${staffId}`).remove();
  const idxRef = ref(`${DB_PATHS.STAFF_INDEX}/${cur.username}`);
  const idx = await idxRef.once('value');
  if (idx.exists() && idx.val().staffId === staffId) await idxRef.remove();
  logger.info(`Staff removed: owner=${ownerUid} staff=${staffId}`);
}

/* ───────────── staff login ───────────── */
async function login(usernameInput, password) {
  const invalid = () => new StaffError('Invalid username or password.', 401);
  const key = String(usernameInput || '').trim().toLowerCase();
  if (!key || !password || String(password).length > 200) throw invalid();

  const idxSnap = await ref(`${DB_PATHS.STAFF_INDEX}/${key}`).once('value');
  if (!idxSnap.exists()) {
    await hashPassword('timing-equalizer'); // same work as a real attempt → no username enumeration by timing
    throw invalid();
  }
  const { ownerUid, staffId } = idxSnap.val();
  const recRef = ref(`${DB_PATHS.STAFF}/${ownerUid}/${staffId}`);
  const snap = await recRef.once('value');
  if (!snap.exists()) throw invalid();
  let st = snap.val();

  if (st.lockUntil && st.lockUntil > Date.now()) {
    const mins = Math.max(1, Math.ceil((st.lockUntil - Date.now()) / 60000));
    throw new StaffError(`Too many wrong attempts. Try again in ${mins} minute${mins === 1 ? '' : 's'}.`, 429);
  }

  if (!(await verifyPassword(String(password), st.passwordHash))) {
    const failed = (st.failedAttempts || 0) + 1;
    await recRef.update(failed >= MAX_FAILED_LOGINS
      ? { failedAttempts: 0, lockUntil: Date.now() + LOCK_MS }
      : { failedAttempts: failed });
    throw invalid();
  }

  // Credentials are right — now tell them precisely why they may still be blocked.
  const ownerSnap = await ref(`${DB_PATHS.USERS}/${ownerUid}`).once('value');
  if (!ownerSnap.exists()) throw invalid();
  const owner = ownerSnap.val();
  if (owner.isBanned) throw new StaffError('This business account is suspended.', 403);

  const info = await getLimitInfo(ownerUid);
  if (info.limit <= 0) throw new StaffError("Staff access isn't available on the owner's current plan.", 403);
  const list = await syncPlanSuspension(ownerUid, await loadAll(ownerUid), info.limit);
  st = list.find((s) => s.id === staffId) || st;
  if (!st.isActive) throw new StaffError('Your staff account has been disabled by the account owner.', 403);
  if (st.suspendedByPlan) throw new StaffError("Your account is over the owner's current plan limit. Ask the owner to upgrade the plan.", 403);

  await recRef.update({ failedAttempts: 0, lockUntil: 0, lastLoginAt: Date.now() });
  return { owner: { uid: ownerUid, ...owner }, staff: st };
}

/** What the panel stores/uses for a staff session (never includes the owner's private details). */
function sessionUser(owner, staff) {
  return {
    uid: owner.uid,
    email: staff.username,
    displayName: staff.name,
    photoURL: '',
    role: 'user',
    isStaff: true,
    staff: { id: staff.id, name: staff.name, username: staff.username, role: staff.role || '', permissions: staff.permissions || [] },
    merchantDisplayName: owner.merchantDisplayName || '',
    showOnboarding: false,
    isBanned: !!owner.isBanned,
  };
}

module.exports = {
  sessionUser,
  StaffError, STAFF_LIMITS_BY_PLAN,
  hashPassword, verifyPassword,
  getLimitInfo, listStaff, createStaff, updateStaff, resetPassword, forceLogout, removeStaff, login,
  publicView,
};

};

// ---- services/storeService.js ----
__mods[96]=function(module,exports){
// services/storeService.js - Store Portal data layer
//
// Every merchant gets ONE store (auto-created on first touch of Store
// Portal) holding: settings (name/logo/theme/social links) + an unlimited
// (well, capped) list of products. Customers reach it publicly via
// store.html?id=<storeId> — storeId is a short public identifier, never
// the merchant's Firebase uid, resolved through STORE_ID_INDEX the same
// way OrvixAPI keys resolve through API_TOKENS.
const crypto = require('crypto');
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);

const MAX_SCREENSHOTS = 8;
const MAX_PRODUCTS = 300; // a sane technical safety cap, not a plan/business restriction
const VALID_THEMES = ['boutique', 'editorial', 'market']; // <-- FIX: editorial added

function generateStoreId() {
  return crypto.randomBytes(4).toString('hex'); // e.g. "a1b2c3d4"
}
function generateProductId() {
  return crypto.randomBytes(6).toString('hex');
}

const DEFAULT_LOGO_URL = __load(102).logoUrl();

/**
 * Get a merchant's store settings, auto-creating a default store (with a
 * freshly generated, collision-checked storeId) the first time they ever
 * touch Store Portal.
 */
async function getOrCreateSettings(uid) {
  const settingsRef = ref(`${DB_PATHS.STORES}/${uid}/settings`);
  const snap = await settingsRef.once('value');
  if (snap.exists()) return snap.val();

  let storeId = generateStoreId();
  while ((await ref(`${DB_PATHS.STORE_ID_INDEX}/${storeId}`).once('value')).exists()) {
    storeId = generateStoreId();
  }

  const defaults = {
    storeId,
    storeName: 'OrvixPay Store',
    logoUrl: DEFAULT_LOGO_URL,
    theme: 'boutique',
    socialLinks: { telegram: '', whatsapp: '', youtube: '', instagram: '' },
    unlocked: false,
    showSortButton: false,   // <-- NEW: toggle for sort on storefront
    categories: [],          // <-- NEW: [{ id, name, icon }]
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await settingsRef.set(defaults);
  await ref(`${DB_PATHS.STORE_ID_INDEX}/${storeId}`).set(uid);
  return defaults;
}

/**
 * System-managed unlock flag — deliberately not exposed through
 * updateSettings' user-editable fields below. Only ever called from
 * storeController's wallet-unlock handler and the store_unlock webhook
 * branch, never directly from a merchant-facing form.
 */
async function setUnlocked(uid, value) {
  await getOrCreateSettings(uid);
  await ref(`${DB_PATHS.STORES}/${uid}/settings`).update({ unlocked: !!value, updatedAt: serverTimestamp() });
}

/** Merchant-facing settings update — only ever touches known-safe fields. */
async function updateSettings(uid, data) {
  await getOrCreateSettings(uid);
  const updates = { updatedAt: serverTimestamp() };

  if (data.storeName !== undefined) {
    const name = String(data.storeName).trim().slice(0, 60);
    updates.storeName = name || 'OrvixPay Store';
  }
  if (data.logoUrl !== undefined) {
    const url = String(data.logoUrl).trim().slice(0, 500);
    updates.logoUrl = url || DEFAULT_LOGO_URL;
  }
  if (data.theme !== undefined) {
    if (!VALID_THEMES.includes(data.theme)) throw new Error(`Invalid theme: ${data.theme}`);
    updates.theme = data.theme;
  }
  if (data.socialLinks !== undefined && typeof data.socialLinks === 'object' && data.socialLinks !== null) {
    const sl = data.socialLinks;
    updates.socialLinks = {
      telegram: String(sl.telegram || '').trim().slice(0, 300),
      whatsapp: String(sl.whatsapp || '').trim().slice(0, 300),
      youtube: String(sl.youtube || '').trim().slice(0, 300),
      instagram: String(sl.instagram || '').trim().slice(0, 300),
    };
  }

  // ─── NEW: Show Sort Button toggle ──────────────────────────────
  if (data.showSortButton !== undefined) {
    updates.showSortButton = !!data.showSortButton;
  }

  // ─── NEW: Categories array ──────────────────────────────────────
  if (data.categories !== undefined && Array.isArray(data.categories)) {
    const valid = data.categories.filter(c => c && c.name && c.name.trim());
    updates.categories = valid.map(c => ({
      id: c.id || 'cat_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      name: c.name.trim().slice(0, 30),
      icon: (c.icon || '').trim().slice(0, 30) || null,
    }));
  }

  await ref(`${DB_PATHS.STORES}/${uid}/settings`).update(updates);
  const snap = await ref(`${DB_PATHS.STORES}/${uid}/settings`).once('value');
  return snap.val();
}

async function getProducts(uid) {
  const snap = await ref(`${DB_PATHS.STORES}/${uid}/products`).once('value');
  if (!snap.exists()) return [];
  return Object.values(snap.val()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

async function getProduct(uid, productId) {
  const snap = await ref(`${DB_PATHS.STORES}/${uid}/products/${productId}`).once('value');
  return snap.exists() ? snap.val() : null;
}

/**
 * Validates + sanitizes product input. `partial: true` (for updates) only
 * validates fields that were actually supplied; create always requires
 * the four mandatory fields regardless of what was sent.
 */
function validateProductInput(data, { partial = false } = {}) {
  const errors = [];
  const out = {};

  if (!partial || data.imageUrl !== undefined) {
    const v = String(data.imageUrl || '').trim();
    if (!v) errors.push('Product image URL is required');
    out.imageUrl = v.slice(0, 500);
  }
  if (!partial || data.title !== undefined) {
    const v = String(data.title || '').trim();
    if (!v) errors.push('Product title is required');
    out.title = v.slice(0, 120);
  }
  if (!partial || data.description !== undefined) {
    const v = String(data.description || '').trim();
    if (!v) errors.push('Product description is required');
    out.description = v.slice(0, 3000);
  }
  if (!partial || data.originalPrice !== undefined) {
    const v = parseFloat(data.originalPrice);
    if (!v || v <= 0) errors.push('Original price is required and must be greater than 0');
    out.originalPrice = v;
  }
  if (data.discountPrice !== undefined) {
    if (data.discountPrice === null || data.discountPrice === '') {
      out.discountPrice = null;
    } else {
      const v = parseFloat(data.discountPrice);
      const base = out.originalPrice !== undefined ? out.originalPrice : null;
      if (isNaN(v) || v < 0) errors.push('Discount price must be a valid non-negative number');
      else if (base !== null && v >= base) errors.push('Discount price must be less than the original price');
      out.discountPrice = v;
    }
  }
  if (data.productLink !== undefined) {
    out.productLink = String(data.productLink || '').trim().slice(0, 1000);
  }
  if (data.videoLink !== undefined) {
    const v = String(data.videoLink || '').trim();
    if (!v) {
      out.videoLink = null;
    } else if (!/(?:youtube\.com\/watch\?v=|youtube\.com\/shorts\/|youtube\.com\/embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/.test(v)) {
      // Validated server-side too, not just in the panel's form — an API
      // caller (OrvixAPI, or a future integration) could otherwise store an
      // arbitrary URL here, which the storefront would then render as a
      // trusted YouTube embed.
      errors.push('Video Link must be a valid YouTube URL');
    } else {
      out.videoLink = v.slice(0, 500);
    }
  }
  if (data.screenshotUrls !== undefined) {
    if (!Array.isArray(data.screenshotUrls)) {
      errors.push('screenshotUrls must be a list of URLs');
      out.screenshotUrls = [];
    } else {
      if (data.screenshotUrls.length > MAX_SCREENSHOTS) errors.push(`Maximum ${MAX_SCREENSHOTS} screenshots allowed`);
      out.screenshotUrls = data.screenshotUrls.map((s) => String(s || '').trim()).filter(Boolean).slice(0, MAX_SCREENSHOTS);
    }
  }

  // ─── NEW: Category ID support ──────────────────────────────────
  if (data.categoryId !== undefined) {
    out.categoryId = data.categoryId || null;
  }

  return { errors, data: out };
}

async function createProduct(uid, input) {
  const { errors, data } = validateProductInput(input, { partial: false });
  if (errors.length) { const e = new Error(errors[0]); e.validationErrors = errors; throw e; }

  const existing = await getProducts(uid);
  if (existing.length >= MAX_PRODUCTS) throw new Error(`You've reached the maximum of ${MAX_PRODUCTS} products.`);

  await getOrCreateSettings(uid);

  const id = generateProductId();
  const product = {
    id,
    imageUrl: data.imageUrl,
    title: data.title,
    description: data.description,
    originalPrice: data.originalPrice,
    discountPrice: data.discountPrice ?? null,
    productLink: data.productLink || '',
    videoLink: data.videoLink || null,
    screenshotUrls: data.screenshotUrls || [],
    categoryId: data.categoryId || null, // <-- NEW
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await ref(`${DB_PATHS.STORES}/${uid}/products/${id}`).set(product);
  return product;
}

async function updateProduct(uid, productId, input) {
  const existing = await getProduct(uid, productId);
  if (!existing) { const e = new Error('Product not found'); e.notFound = true; throw e; }

  const { errors, data } = validateProductInput(input, { partial: true });
  if (errors.length) { const e = new Error(errors[0]); e.validationErrors = errors; throw e; }

  const updates = { ...data, updatedAt: serverTimestamp() };
  await ref(`${DB_PATHS.STORES}/${uid}/products/${productId}`).update(updates);
  return { ...existing, ...updates };
}

async function deleteProduct(uid, productId) {
  const existing = await getProduct(uid, productId);
  if (!existing) { const e = new Error('Product not found'); e.notFound = true; throw e; }
  await ref(`${DB_PATHS.STORES}/${uid}/products/${productId}`).remove();
}

/** storeId -> uid, for the public storefront. Returns null if unknown. */
async function getUidByStoreId(storeId) {
  const snap = await ref(`${DB_PATHS.STORE_ID_INDEX}/${storeId}`).once('value');
  return snap.exists() ? snap.val() : null;
}

module.exports = {
  getOrCreateSettings,
  updateSettings,
  setUnlocked,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  getUidByStoreId,
  VALID_THEMES,
  MAX_SCREENSHOTS,
  MAX_PRODUCTS,
};

};

// ---- services/subscriptionService.js ----
__mods[97]=function(module,exports){
// services/subscriptionService.js
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS, DEFAULT_PLANS, SUBSCRIPTION_DURATIONS } = __load(0);
const walletService = __load(99);
const logger = __load(105);

/**
 * The duration/discount tiers available on every plan's purchase flow.
 */
function getDurationOptions() {
  return SUBSCRIPTION_DURATIONS;
}

// Backfills any field missing on a DB-stored plan record with the value
// from DEFAULT_PLANS. Needed because DEFAULT_PLANS has since gained
// fields (webhookLimit, updated feature copy) that older seeded DB
// records never received — the DB always wins verbatim over
// DEFAULT_PLANS without this, so a plan missing webhookLimit would show
// "undefined webhooks" on the frontend, and could feed the literal string
// 'undefined' into a payment remark sent to the UPI gateway (which then
// rejects it as an invalid remark).
function withPlanDefaults(plan) {
  if (!plan) return plan;
  const defaults = DEFAULT_PLANS[plan.id] || {};
  return { ...defaults, ...plan };
}

/**
 * Price breakdown for a plan at a chosen duration. This is the ONLY place
 * that decides what a multi-month purchase actually costs — purchasePlan
 * and purchasePlanWithWallet always recompute from planId + months here
 * instead of trusting any amount the client sends, so a tampered request
 * can never buy a discount it wasn't actually offered.
 * Returns null if `months` isn't one of the configured tiers.
 */
function calculateDurationPrice(monthlyPrice, months) {
  const option = SUBSCRIPTION_DURATIONS.find(d => d.months === Number(months));
  if (!option) return null;
  const basePrice      = Math.round(monthlyPrice * option.months * 100) / 100;
  const discountAmount = Math.round(basePrice * option.discountPercent / 100 * 100) / 100;
  const finalPrice     = Math.round((basePrice - discountAmount) * 100) / 100;
  return {
    months: option.months,
    discountPercent: option.discountPercent,
    basePrice,
    discountAmount,
    finalPrice,
    durationDays: option.months * 30,
  };
}

/**
 * Seed default plans into Firebase ONLY if they don't already exist.
 * Backend will NEVER overwrite existing admin-edited values.
 */
async function seedDefaultPlans() {
  for (const plan of Object.values(DEFAULT_PLANS)) {
    const planRef = ref(`${DB_PATHS.PLANS}/${plan.id}`);
    const snap = await planRef.once('value');
    if (!snap.exists()) {
      await planRef.set({ ...plan, createdAt: Date.now() });
      logger.info(`✅ Seeded missing plan: ${plan.id}`);
    }
  }
}

/**
 * Get all active plans ordered by displayOrder
 */
async function getAllPlans() {
  const snap = await ref(DB_PATHS.PLANS).orderByChild('displayOrder').once('value');
  if (!snap.exists()) return [];
  const plans = [];
  snap.forEach((child) => {
    const plan = child.val();
    if (plan.isActive !== false) plans.push(withPlanDefaults({ id: child.key, ...plan }));
  });
  return plans;
}

/**
 * Get all plans including inactive (admin only)
 */
async function getAllPlansAdmin() {
  const snap = await ref(DB_PATHS.PLANS).orderByChild('displayOrder').once('value');
  if (!snap.exists()) return [];
  const plans = [];
  snap.forEach((child) => plans.push(withPlanDefaults({ id: child.key, ...child.val() })));
  return plans.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
}

/**
 * Get a specific plan by ID
 */
async function getPlan(planId) {
  const snap = await ref(`${DB_PATHS.PLANS}/${planId}`).once('value');
  if (!snap.exists()) return null;
  return withPlanDefaults({ id: planId, ...snap.val() });
}

/**
 * Get user's current subscription (with plan details)
 * Falls back to Blaze (free) plan if no subscription
 */
async function getUserSubscription(userId) {
  const snap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`).once('value');

  if (!snap.exists()) {
    // Assign Blaze plan
    return await assignFreePlan(userId);
  }

  const sub = snap.val();

  // Check if paid subscription has expired
  if (sub.planId !== 'blaze' && sub.endDate && Date.now() > sub.endDate) {
    logger.info(`Subscription expired for ${userId}, reverting to Blaze`);
    return await assignFreePlan(userId);
  }

  // Attach full plan details
  const plan = await getPlan(sub.planId) || DEFAULT_PLANS[sub.planId] || DEFAULT_PLANS.blaze;
  return { ...sub, plan };
}

/**
 * Has this user ever completed a successful payment for this exact plan
 * before? Used so that switching BACK to a plan already paid for earlier
 * (e.g. bought Bronze, upgraded to Developer, now switching back down to
 * Bronze) doesn't charge them a second time for it — they already own it.
 * Free (Blaze) is always "already owned" since it costs nothing.
 *
 * Reads PAYMENTS records for this user — createPayment() already writes
 * type='subscription' + planId + status on every subscription order, so
 * no new data model is needed.
 */
async function hasUserPaidForPlan(userId, planId) {
  if (planId === 'blaze') return true;
  const snap = await ref(DB_PATHS.PAYMENTS).orderByChild('userId').equalTo(userId).once('value');
  if (!snap.exists()) return false;
  let found = false;
  snap.forEach((child) => {
    const p = child.val();
    if (p.type === 'subscription' && p.planId === planId && p.status === 'success') found = true;
  });
  return found;
}

/**
 * Assign free Blaze plan to user
 */
async function assignFreePlan(userId) {
  const blazePlan = await getPlan('blaze') || DEFAULT_PLANS.blaze;
  const sub = {
    planId: 'blaze',
    planName: blazePlan.name,
    status: 'active',
    startDate: Date.now(),
    endDate: null,        // Free plan never expires
    price: 0,
    paymentLinksUsedThisMonth: 0,
    monthResetDate: getNextMonthReset(),
    withdrawalsThisWeek: 0,
    withdrawalsToday: 0,
    weekResetDate: getNextWeekReset(),
    dayResetDate: getNextDayReset(),
    updatedAt: Date.now(),
  };
  await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`).set(sub);
  // If they were on a higher-limit plan and had a balance that fit THAT
  // plan but not Blaze's ₹500 limit, push the excess into Over Balance
  // rather than just leaving `balance` over the new (lower) cap.
  try { await walletService.enforceWalletCap(userId, blazePlan.walletLimit); } catch (e) { logger.error('enforceWalletCap on downgrade failed: ' + e.message); }
  return { ...sub, plan: blazePlan };
}

/**
 * Upgrade user to a paid plan (called after admin manually activates,
 * or after payment verification for subscription purchase)
 */
async function activateSubscription(userId, planId, durationDays = 30) {
  const plan = await getPlan(planId) || DEFAULT_PLANS[planId];
  if (!plan) throw new Error(`Plan ${planId} not found`);

  const now = Date.now();
  const endDate = durationDays > 0 ? now + durationDays * 24 * 60 * 60 * 1000 : null;

  const sub = {
    planId: plan.id,
    planName: plan.name,
    status: 'active',
    startDate: now,
    endDate,
    price: plan.price,
    paymentLinksUsedThisMonth: 0,
    monthResetDate: getNextMonthReset(),
    withdrawalsThisWeek: 0,
    withdrawalsToday: 0,
    weekResetDate: getNextWeekReset(),
    dayResetDate: getNextDayReset(),
    updatedAt: now,
  };

  await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`).set(sub);
  logger.info(`Subscription activated: User=${userId}, Plan=${planId}`);
  return { ...sub, plan };
}

/**
 * AUTO-UPGRADE
 * Stored on the USER record (not the subscription doc) since
 * activateSubscription/assignFreePlan both fully overwrite the
 * subscription doc — storing it there would wipe the preference on the
 * very upgrade it's meant to trigger.
 */
async function setAutoUpgradePreference(userId, planId) {
  if (planId) {
    await ref(`${DB_PATHS.USERS}/${userId}/autoUpgradePlanId`).set(planId);
  } else {
    await ref(`${DB_PATHS.USERS}/${userId}/autoUpgradePlanId`).remove();
  }
}

/**
 * Called after any wallet credit (real payment, admin adjustment) —
 * if the user has an auto-upgrade target set and their Orvix Cash now
 * covers that plan's price, silently completes the upgrade for them.
 * Mirrors the wallet-purchase path in subscriptionController.js.
 */
async function maybeAutoUpgrade(userId) {
  const prefSnap = await ref(`${DB_PATHS.USERS}/${userId}/autoUpgradePlanId`).once('value');
  const targetPlanId = prefSnap.val();
  if (!targetPlanId) return null;

  const plan = await getPlan(targetPlanId) || DEFAULT_PLANS[targetPlanId];
  if (!plan || plan.price <= 0) { await setAutoUpgradePreference(userId, null); return null; }

  const balance = await walletService.getBalance(userId);
  if (balance < plan.price) return null; // not yet — leave the preference in place

  try {
    await walletService.debitWallet(userId, plan.price, `Auto-upgrade: ${plan.name}`);
  } catch (e) {
    return null; // race with something else that spent the balance first — try again next credit
  }

  const sub = await activateSubscription(userId, targetPlanId, 30);
  await walletService.enforceWalletCap(userId, plan.walletLimit); // pull back any Over Balance that now fits
  await setAutoUpgradePreference(userId, null); // one-shot — clear once fulfilled

  const notificationService = __load(88);
  await notificationService.createNotification(userId, {
    title: `🚀 Auto-Upgraded to ${plan.name}!`,
    message: `₹${plan.price} was automatically deducted from your Orvix Cash and your ${plan.name} plan is now active for 30 days.`,
    type: 'subscription',
  });

  logger.info(`Auto-upgrade completed: User=${userId}, Plan=${targetPlanId}`);
  return sub;
}

/**
 * Check and reset monthly link count if month has passed
 */
async function checkAndResetMonthlyLinks(userId) {
  const subRef = ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`);
  const snap = await subRef.once('value');
  if (!snap.exists()) return;

  const sub = snap.val();
  if (Date.now() > (sub.monthResetDate || 0)) {
    await subRef.update({
      paymentLinksUsedThisMonth: 0,
      monthResetDate: getNextMonthReset(),
    });
  }
}

/**
 * Increment payment link count for user
 * (same .transaction() reliability fix as walletService — see notes there)
 */
async function incrementLinkCount(userId) {
  await checkAndResetMonthlyLinks(userId);
  const subRef = ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`);
  const snap = await subRef.once('value');
  const sub = snap.val();
  if (!sub) return;
  await subRef.update({ paymentLinksUsedThisMonth: (sub.paymentLinksUsedThisMonth || 0) + 1 });
}

/**
 * Decrement payment link count for user — called when a link is
 * permanently deleted, freeing up that slot in their monthly quota.
 * Deliberately does NOT call checkAndResetMonthlyLinks first (unlike
 * increment) — deleting a link should never trigger a fresh counting
 * period; it should just reduce whatever the current count already is.
 * Floored at 0 so it can never go negative (e.g. if the month already
 * reset between creating and deleting the link).
 */
async function decrementLinkCount(userId) {
  const subRef = ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`);
  const snap = await subRef.once('value');
  const sub = snap.val();
  if (!sub) return;
  const next = Math.max(0, (sub.paymentLinksUsedThisMonth || 0) - 1);
  await subRef.update({ paymentLinksUsedThisMonth: next });
}

/**
 * Check withdrawal limits based on plan
 */
async function checkWithdrawalLimit(userId, plan) {
  const subRef = ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`);
  const snap = await subRef.once('value');
  const sub = snap.val() || {};

  const period = plan.withdrawalPeriod || 'week';
  const maxCount = plan.withdrawalCount || 1;

  let usedCount, resetDate, resetKey, usedKey;

  if (period === 'day') {
    usedCount = sub.withdrawalsToday || 0;
    resetDate = sub.dayResetDate || 0;
    usedKey = 'withdrawalsToday';
    resetKey = 'dayResetDate';
    const isExpired = Date.now() > resetDate;
    if (isExpired) { usedCount = 0; }
  } else {
    usedCount = sub.withdrawalsThisWeek || 0;
    resetDate = sub.weekResetDate || 0;
    usedKey = 'withdrawalsThisWeek';
    resetKey = 'weekResetDate';
    const isExpired = Date.now() > resetDate;
    if (isExpired) { usedCount = 0; }
  }

  return {
    allowed: usedCount < maxCount,
    used: usedCount,
    max: maxCount,
    period,
    usedKey,
    resetKey,
  };
}

/**
 * Increment withdrawal count after successful submission
 */
async function incrementWithdrawalCount(userId, plan) {
  const info = await checkWithdrawalLimit(userId, plan);
  const subRef = ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${userId}`);
  const snap = await subRef.once('value');
  const sub = snap.val() || {};
  const period = plan.withdrawalPeriod || 'week';

  const update = {};
  if (period === 'day') {
    const isExpired = Date.now() > (sub.dayResetDate || 0);
    update.withdrawalsToday = isExpired ? 1 : (sub.withdrawalsToday || 0) + 1;
    if (isExpired) update.dayResetDate = getNextDayReset();
  } else {
    const isExpired = Date.now() > (sub.weekResetDate || 0);
    update.withdrawalsThisWeek = isExpired ? 1 : (sub.withdrawalsThisWeek || 0) + 1;
    if (isExpired) update.weekResetDate = getNextWeekReset();
  }

  await subRef.update(update);
}

// ── Date helpers ──
function getNextMonthReset() {
  const d = new Date();
  d.setMonth(d.getMonth() + 1, 1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function getNextWeekReset() {
  const d = new Date();
  d.setDate(d.getDate() + (7 - d.getDay()));
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

function getNextDayReset() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

module.exports = {
  seedDefaultPlans,
  getAllPlans,
  getAllPlansAdmin,
  getPlan,
  getUserSubscription,
  hasUserPaidForPlan,
  getDurationOptions,
  calculateDurationPrice,
  assignFreePlan,
  activateSubscription,
  checkAndResetMonthlyLinks,
  incrementLinkCount,
  decrementLinkCount,
  checkWithdrawalLimit,
  incrementWithdrawalCount,
  setAutoUpgradePreference,
  maybeAutoUpgrade,
};

};

// ---- services/supportService.js ----
__mods[98]=function(module,exports){
// services/supportService.js - Simple 1:1 Support Chat (user <-> admin)
//
// Schema:
//   supportMessages/{uid}/{pushId} = { id, sender: 'user'|'admin', message, createdAt }
//   supportThreads/{uid}           = { uid, userName, userEmail, lastMessage,
//                                       lastSender, lastMessageAt, createdAt,
//                                       unreadForAdmin, unreadForUser }
//
// Deliberately reachable even when the user is banned (see middleware/auth.js
// blockIfBanned) — this is the one channel a suspended user keeps.

const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);

const MAX_MESSAGE_LENGTH = 1000;

function clean(message) {
  return String(message || '').trim().slice(0, MAX_MESSAGE_LENGTH);
}

/**
 * User sends a message. Creates the thread on first contact.
 */
async function sendUserMessage(uid, userMeta, message) {
  const text = clean(message);
  const msgRef = ref(`${DB_PATHS.SUPPORT_MESSAGES}/${uid}`).push();
  await msgRef.set({
    id: msgRef.key,
    sender: 'user',
    message: text,
    createdAt: serverTimestamp(),
  });

  const threadRef = ref(`${DB_PATHS.SUPPORT_THREADS}/${uid}`);
  const threadSnap = await threadRef.once('value');
  const existing = threadSnap.val() || {};

  await threadRef.update({
    uid,
    userName: userMeta.displayName || userMeta.email || 'User',
    userEmail: userMeta.email || '',
    lastMessage: text,
    lastSender: 'user',
    lastMessageAt: serverTimestamp(),
    unreadForAdmin: (existing.unreadForAdmin || 0) + 1,
    unreadForUser: existing.unreadForUser || 0,
    createdAt: existing.createdAt || serverTimestamp(),
  });

  return msgRef.key;
}

/**
 * Admin replies to a user's thread.
 */
async function sendAdminReply(uid, message) {
  const text = clean(message);
  const msgRef = ref(`${DB_PATHS.SUPPORT_MESSAGES}/${uid}`).push();
  await msgRef.set({
    id: msgRef.key,
    sender: 'admin',
    message: text,
    createdAt: serverTimestamp(),
  });

  const threadRef = ref(`${DB_PATHS.SUPPORT_THREADS}/${uid}`);
  const threadSnap = await threadRef.once('value');
  const existing = threadSnap.val() || {};

  await threadRef.update({
    lastMessage: text,
    lastSender: 'admin',
    lastMessageAt: serverTimestamp(),
    unreadForUser: (existing.unreadForUser || 0) + 1,
    unreadForAdmin: existing.unreadForAdmin || 0,
  });

  return msgRef.key;
}

/**
 * All messages for one user's thread, oldest first (chat order).
 */
async function getMessages(uid, limit = 300) {
  const snap = await ref(`${DB_PATHS.SUPPORT_MESSAGES}/${uid}`).once('value');
  if (!snap.exists()) return [];
  const msgs = [];
  snap.forEach((child) => { const v = child.val(); if (v) msgs.push(v); });
  msgs.sort((a, b) => (Number(a?.createdAt) || 0) - (Number(b?.createdAt) || 0));
  return msgs.slice(-limit);
}

async function markReadByUser(uid) {
  await ref(`${DB_PATHS.SUPPORT_THREADS}/${uid}`).update({ unreadForUser: 0 }).catch(() => {});
}

async function markReadByAdmin(uid) {
  await ref(`${DB_PATHS.SUPPORT_THREADS}/${uid}`).update({ unreadForAdmin: 0 }).catch(() => {});
}

/**
 * Edit an admin-authored message. Refuses to touch a user's own message —
 * only the sender's own words can be corrected, never the other side's.
 * Also refreshes the thread's lastMessage preview if this was the latest one.
 */
async function editAdminMessage(uid, messageId, newText) {
  const msgRef = ref(`${DB_PATHS.SUPPORT_MESSAGES}/${uid}/${messageId}`);
  const snap = await msgRef.once('value');
  if (!snap.exists()) throw new Error('Message not found');
  const msg = snap.val();
  if (msg.sender !== 'admin') throw new Error('Only admin-sent messages can be edited');

  const text = clean(newText);
  await msgRef.update({ message: text, editedAt: serverTimestamp() });

  const threadSnap = await ref(`${DB_PATHS.SUPPORT_THREADS}/${uid}`).once('value');
  const thread = threadSnap.val();
  if (thread && thread.lastSender === 'admin' && thread.lastMessage === msg.message) {
    await ref(`${DB_PATHS.SUPPORT_THREADS}/${uid}`).update({ lastMessage: text });
  }
}

/**
 * Delete an admin-authored message (same one-sided restriction as edit).
 */
async function deleteAdminMessage(uid, messageId) {
  const msgRef = ref(`${DB_PATHS.SUPPORT_MESSAGES}/${uid}/${messageId}`);
  const snap = await msgRef.once('value');
  if (!snap.exists()) throw new Error('Message not found');
  if (snap.val().sender !== 'admin') throw new Error('Only admin-sent messages can be deleted');
  await msgRef.remove();
}

/**
 * Admin inbox — every thread, most recently active first.
 */
async function getAllThreads() {
  const snap = await ref(DB_PATHS.SUPPORT_THREADS).once('value');
  if (!snap.exists()) return [];
  const threads = [];
  snap.forEach((child) => { const v = child.val(); if (v) threads.push(v); });
  threads.sort((a, b) => (Number(b?.lastMessageAt) || 0) - (Number(a?.lastMessageAt) || 0));
  return threads;
}

module.exports = {
  sendUserMessage,
  sendAdminReply,
  getMessages,
  markReadByUser,
  markReadByAdmin,
  getAllThreads,
  editAdminMessage,
  deleteAdminMessage,
};

};

// ---- services/walletService.js ----
__mods[99]=function(module,exports){
// services/walletService.js - Wallet Operations with Firebase Transactions
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);
const firebaseService = __load(85);
const logger = __load(105);

/**
 * Get wallet balance for a user
 */
async function getBalance(userId) {
  const snap = await ref(`${DB_PATHS.USERS}/${userId}/wallet/balance`).once('value');
  return snap.exists() ? parseFloat(snap.val()) : 0;
}

/**
 * OVER BALANCE — keeps `balance` from ever exceeding the user's CURRENT
 * plan's wallet limit. Anything over that limit lives in `overBalance`
 * instead — untouchable by withdrawals or purchases (debitWallet never
 * reads it) until the user's effective limit rises enough to absorb it
 * (upgrading a plan), at which point it merges back into `balance`.
 * Pass `walletLimitOverride` when the caller already knows the limit to
 * use (e.g. right after a plan change) to skip a redundant lookup.
 */
async function enforceWalletCap(userId, walletLimitOverride = null) {
  const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
  const snap = await walletRef.once('value');
  const w = snap.val() || {};
  const balance = parseFloat(w.balance || 0);
  const overBalance = parseFloat(w.overBalance || 0);
  const total = Math.round((balance + overBalance) * 100) / 100;

  const limit = walletLimitOverride != null ? walletLimitOverride : await firebaseService.getEffectiveWalletLimit(userId);

  let newBalance, newOverBalance;
  if (limit <= 0 || total <= limit) {
    newBalance = total;
    newOverBalance = 0;
  } else {
    newBalance = limit;
    newOverBalance = Math.round((total - limit) * 100) / 100;
  }

  if (newBalance !== balance || newOverBalance !== overBalance) {
    await walletRef.update({ balance: newBalance, overBalance: newOverBalance, lastUpdated: Date.now() });
  }
  return { balance: newBalance, overBalance: newOverBalance };
}

async function getOverBalance(userId) {
  const snap = await ref(`${DB_PATHS.USERS}/${userId}/wallet/overBalance`).once('value');
  return snap.exists() ? parseFloat(snap.val()) : 0;
}

/**
 * Credit wallet
 * NOTE: previously used Firebase's .transaction(), but the Admin SDK's
 * RTDB transactions are unreliable on serverless cold starts (Vercel) —
 * they can spuriously abort even when the data is valid, since the SDK
 * has no persistent local cache to optimistically work from. A simple
 * read-then-write is far more reliable here; true simultaneous double
 * requests for the same user are rare enough that this tradeoff is safe.
 * @param {string} userId
 * @param {number} amount - Amount to credit
 * @param {string} reason - Reason for credit (for logging)
 */
async function creditWallet(userId, amount, reason = '') {
  // Hide Wallet System: once enabled, Orvix Cash can no longer receive new
  // money through ANY path — this function is the single choke point every
  // credit route funnels through (FamPay/Paytm webhooks, SMS webhook,
  // ZapUPI webhook, admin adjustments excepted — see adminAdjustWallet).
  // Existing balances are untouched; only new top-ups are blocked. This is
  // a last-resort backstop — the real prevention is upstream, in
  // paymentLinkController/developerController refusing to create orders at
  // all for a merchant with no cashier connected once this is on. If this
  // guard actually fires in practice, it means something got past that
  // upstream check and should be investigated, not silently relied upon.
  const settings = await firebaseService.getSettings();
  if (settings.hideWalletSystemEnabled) {
    logger.warn(`creditWallet blocked by Hide Wallet System: User=${userId}, Amount=₹${amount}, Reason=${reason}`);
    return getBalance(userId);
  }

  const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
  const snap = await walletRef.once('value');
  const currentWallet = snap.val();
  const currentBalance = currentWallet ? parseFloat(currentWallet.balance || 0) : 0;
  const rawNewBalance = Math.round((currentBalance + amount) * 100) / 100;
  await walletRef.update({ balance: rawNewBalance, lastUpdated: Date.now() });

  // Cap against the current plan's wallet limit — any overflow moves to
  // Over Balance instead of just sitting in `balance` unbounded.
  const capped = await enforceWalletCap(userId);
  logger.info(`Wallet credited: User=${userId}, Amount=₹${amount}, Reason=${reason}, Balance=₹${capped.balance}, OverBalance=₹${capped.overBalance}`);
  return capped.balance;
}

/**
 * Debit wallet
 * Same reliability fix as creditWallet above — .transaction() on this
 * SDK/environment combo could spuriously report a committed:false abort
 * even when the balance was genuinely sufficient, which surfaced to users
 * as an incorrect "Insufficient balance" error on valid purchases.
 * @param {string} userId
 * @param {number} amount - Amount to debit
 * @param {string} reason - Reason for debit
 */
async function debitWallet(userId, amount, reason = '') {
  const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
  const snap = await walletRef.once('value');
  const currentWallet = snap.val();
  if (!currentWallet) throw new Error('INSUFFICIENT_BALANCE');
  const currentBalance = parseFloat(currentWallet.balance || 0);
  if (currentBalance < amount) throw new Error('INSUFFICIENT_BALANCE');
  const newBalance = Math.round((currentBalance - amount) * 100) / 100;
  await walletRef.update({ balance: newBalance, lastUpdated: Date.now() });
  logger.info(`Wallet debited: User=${userId}, Amount=₹${amount}, Reason=${reason}, Balance=₹${newBalance}`);
  return newBalance;
}

/**
 * Manual wallet adjustment by admin (credit or debit)
 * @param {string} userId
 * @param {number} amount - Positive = credit, Negative = debit
 * @param {string} reason
 */
async function adminAdjustWallet(userId, amount, reason = 'Admin adjustment') {
  // Bypasses the Hide Wallet System guard in creditWallet deliberately —
  // that guard exists to stop new THIRD-PARTY money flowing in through
  // payment webhooks, not to stop the admin correcting a balance or
  // issuing a refund. Duplicates creditWallet's core logic rather than
  // calling it, specifically to skip that check.
  if (amount > 0) {
    const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
    const snap = await walletRef.once('value');
    const currentWallet = snap.val();
    const currentBalance = currentWallet ? parseFloat(currentWallet.balance || 0) : 0;
    const rawNewBalance = Math.round((currentBalance + amount) * 100) / 100;
    await walletRef.update({ balance: rawNewBalance, lastUpdated: Date.now() });
    const capped = await enforceWalletCap(userId);
    logger.info(`Wallet credited (admin, bypasses Hide Wallet System): User=${userId}, Amount=₹${amount}, Reason=${reason}, Balance=₹${capped.balance}`);
    return capped.balance;
  } else if (amount < 0) {
    return await debitWallet(userId, Math.abs(amount), reason);
  }
  return await getBalance(userId);
}

/* ============================================================
   ORVIX BONUS — a separate, currently-inert balance.
   Deliberately isolated from every function above: nothing in
   subscriptionService/withdrawalController/paymentController reads or
   writes this. It exists purely so a balance can be tracked and shown to
   the user; what it can actually be spent on is a future decision.
   Structurally mirrors the cash wallet functions above for consistency,
   just pointed at wallet/bonusBalance instead of wallet/balance.
============================================================ */

async function getBonusBalance(userId) {
  const snap = await ref(`${DB_PATHS.USERS}/${userId}/wallet/bonusBalance`).once('value');
  return snap.exists() ? parseFloat(snap.val()) : 0;
}

async function creditBonusWallet(userId, amount, reason = '') {
  const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
  const snap = await walletRef.once('value');
  const currentWallet = snap.val();
  const currentBonus = currentWallet ? parseFloat(currentWallet.bonusBalance || 0) : 0;
  const newBonus = Math.round((currentBonus + amount) * 100) / 100;
  await walletRef.update({ bonusBalance: newBonus, bonusLastUpdated: Date.now() });
  logger.info(`Orvix Bonus credited: User=${userId}, Amount=₹${amount}, Reason=${reason}, Bonus=₹${newBonus}`);
  return newBonus;
}

async function debitBonusWallet(userId, amount, reason = '') {
  const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
  const snap = await walletRef.once('value');
  const currentWallet = snap.val();
  const currentBonus = currentWallet ? parseFloat(currentWallet.bonusBalance || 0) : 0;
  if (currentBonus < amount) throw new Error('INSUFFICIENT_BONUS_BALANCE');
  const newBonus = Math.round((currentBonus - amount) * 100) / 100;
  await walletRef.update({ bonusBalance: newBonus, bonusLastUpdated: Date.now() });
  logger.info(`Orvix Bonus debited: User=${userId}, Amount=₹${amount}, Reason=${reason}, Bonus=₹${newBonus}`);
  return newBonus;
}

async function adminAdjustBonusWallet(userId, amount, reason = 'Admin adjustment') {
  if (amount > 0) {
    return await creditBonusWallet(userId, amount, reason);
  } else if (amount < 0) {
    return await debitBonusWallet(userId, Math.abs(amount), reason);
  }
  return await getBonusBalance(userId);
}

/* ============================================================
   ORVIX CREDIT — the balance that pays a merchant's per-transaction
   commission whenever a customer completes an order (Payment Link,
   Store purchase, Cashier checkout). Separate from Orvix Cash: Orvix Cash
   is the merchant's real money, Orvix Credit is purely "fuel" spent to
   accept payments. New users start with a signup grant (see
   config/constants.js ZAP_CREDIT_SIGNUP_GRANT); existing users are
   backfilled once the same way (see firebaseService.upsertUser).
   Converting Orvix Cash -> Orvix Credit is 1:1 and free (0% commission —
   it's the merchant moving their own money internally). Recharging
   via UPI credits this balance directly once the top-up order succeeds.
============================================================ */

async function getZapCredit(userId) {
  const snap = await ref(`${DB_PATHS.USERS}/${userId}/wallet/zapCredit`).once('value');
  return snap.exists() ? parseFloat(snap.val()) : 0;
}

async function creditZapCredit(userId, amount, reason = '') {
  const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
  const snap = await walletRef.once('value');
  const currentWallet = snap.val();
  const current = currentWallet ? parseFloat(currentWallet.zapCredit || 0) : 0;
  const newBalance = Math.round((current + amount) * 100) / 100;
  await walletRef.update({ zapCredit: newBalance, zapCreditLastUpdated: Date.now() });
  logger.info(`Orvix Credit credited: User=${userId}, Amount=${amount}, Reason=${reason}, Balance=${newBalance}`);
  return newBalance;
}

async function debitZapCredit(userId, amount, reason = '') {
  const walletRef = ref(`${DB_PATHS.USERS}/${userId}/wallet`);
  const snap = await walletRef.once('value');
  const currentWallet = snap.val();
  const current = currentWallet ? parseFloat(currentWallet.zapCredit || 0) : 0;

  // Was: `if (current < amount) throw new Error('INSUFFICIENT_ZAP_CREDIT')`.
  // Every one of this function's ~9 call sites across
  // fampayService/paytmService/smsWebhookController/zapWebhook wraps the
  // call in try/catch and only logs the error — meaning whenever a
  // merchant's Orvix Credit balance was even slightly below the commission
  // owed on ONE order, that entire commission silently went uncollected,
  // with nothing but a log line to show for it. A merchant could keep
  // accepting payments indefinitely once their balance dipped low enough
  // that no single order's commission fit anymore.
  //
  // Fix: debit whatever is actually available (down to exactly 0) rather
  // than refusing the whole amount. The platform is never worse off than
  // before (some commission collected beats none), and the negative
  // balance case doesn't apply here since debits are clamped to what
  // exists — a merchant simply owes nothing further once their credit
  // hits zero, which existing plan-purchase / order-creation gates
  // (checkSufficientCreditForOrder) are what should stop new orders from
  // being accepted in the first place, not this function silently eating
  // the shortfall after the fact.
  const debited = Math.min(current, amount);
  const newBalance = Math.round((current - debited) * 100) / 100;
  await walletRef.update({ zapCredit: newBalance, zapCreditLastUpdated: Date.now() });

  if (debited < amount) {
    logger.warn(`Orvix Credit debit SHORTFALL: User=${userId}, Owed=${amount}, Collected=${debited}, Reason=${reason}, Balance=${newBalance}`);
  } else {
    logger.info(`Orvix Credit debited: User=${userId}, Amount=${amount}, Reason=${reason}, Balance=${newBalance}`);
  }
  return newBalance;
}

/**
 * Checks whether a user has enough Orvix Credit to cover the commission
 * on an order of the given amount, using their plan's commissionPercent.
 * Used to gate checkout creation BEFORE a payment link/page is issued,
 * so a customer never lands on a checkout page the merchant can't
 * actually get paid out for.
 * @returns {{ ok: boolean, required: number, available: number }}
 */
async function checkSufficientCreditForOrder(userId, orderAmount, commissionPercent) {
  const required = Math.round((orderAmount * commissionPercent) / 100 * 100) / 100;
  const available = await getZapCredit(userId);
  return { ok: available >= required, required, available };
}

/**
 * Admin manual adjustment (credit or debit), mirrors adminAdjustWallet.
 */
async function adminAdjustZapCredit(userId, amount, reason = 'Admin adjustment') {
  if (amount > 0) {
    return await creditZapCredit(userId, amount, reason);
  } else if (amount < 0) {
    return await debitZapCredit(userId, Math.abs(amount), reason);
  }
  return await getZapCredit(userId);
}

module.exports = {
  getBalance,
  creditWallet,
  debitWallet,
  adminAdjustWallet,
  enforceWalletCap,
  getOverBalance,
  getBonusBalance,
  creditBonusWallet,
  debitBonusWallet,
  adminAdjustBonusWallet,
  getZapCredit,
  creditZapCredit,
  debitZapCredit,
  checkSufficientCreditForOrder,
  adminAdjustZapCredit,
};

};

// ---- services/webhookService.js ----
__mods[100]=function(module,exports){
// services/webhookService.js
// Lets a merchant register one or more of THEIR OWN server URLs to be
// notified (via an outgoing POST) whenever one of their orders changes
// status — "Order pending" (created) and "Order success/failed" (settled).
// This is separate from OrvixPay's own incoming webhook (webhooks/zapWebhook.js,
// which receives FROM the upstream ZapUPI gateway) — this service SENDS
// OUT to the merchant's own infrastructure instead.
const crypto = require('crypto');
const axios = require('axios');
const { ref, serverTimestamp } = __load(33);
const { DB_PATHS } = __load(0);
const subscriptionService = __load(97);
const logger = __load(105);

const URL_RE = /^https:\/\/.+/i; // https-only — no plaintext http endpoints
const DELIVERY_TIMEOUT_MS = 8000;

/**
 * How many webhook URLs the given plan allows. -1 means unlimited
 * (Developer plan). Falls back to Blaze's limit if a plan is somehow
 * missing the field (shouldn't happen, but fails safe/restrictive rather
 * than accidentally granting unlimited).
 */
function getLimitForPlan(plan) {
  if (!plan) return 3;
  return typeof plan.webhookLimit === 'number' ? plan.webhookLimit : 3;
}

async function listWebhooks(uid) {
  const snap = await ref(`${DB_PATHS.WEBHOOKS}/${uid}`).once('value');
  if (!snap.exists()) return [];
  const val = snap.val();
  return Object.keys(val).map((id) => ({ id, ...val[id] })).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

/**
 * Adds a new webhook URL for this user, enforcing their plan's limit.
 * Throws with a user-facing message on any validation/limit failure so
 * the controller can just forward err.message.
 */
async function addWebhook(uid, url) {
  const trimmed = String(url || '').trim();
  if (!URL_RE.test(trimmed)) {
    throw new Error('Webhook URL must start with https:// (plain http:// is not allowed).');
  }
  if (trimmed.length > 500) {
    throw new Error('Webhook URL is too long.');
  }

  const existing = await listWebhooks(uid);
  if (existing.some((w) => w.url === trimmed)) {
    throw new Error('This URL is already registered.');
  }

  const sub = await subscriptionService.getUserSubscription(uid);
  const limit = getLimitForPlan(sub.plan);
  if (limit !== -1 && existing.length >= limit) {
    throw new Error(`Your ${sub.plan.name} plan allows up to ${limit} webhook URL${limit === 1 ? '' : 's'}. Upgrade your plan to add more, or remove one first.`);
  }

  const id = crypto.randomBytes(8).toString('hex');
  const record = {
    url: trimmed,
    isActive: true,
    createdAt: serverTimestamp(),
    lastTriggeredAt: null,
    lastStatus: null, // 'success' | 'failed' — result of the most recent delivery attempt
  };
  await ref(`${DB_PATHS.WEBHOOKS}/${uid}/${id}`).set(record);
  return { id, ...record };
}

async function deleteWebhook(uid, webhookId) {
  const webhookRef = ref(`${DB_PATHS.WEBHOOKS}/${uid}/${webhookId}`);
  const snap = await webhookRef.once('value');
  if (!snap.exists()) throw new Error('Webhook not found.');
  await webhookRef.remove();
}

async function toggleWebhook(uid, webhookId, isActive) {
  const webhookRef = ref(`${DB_PATHS.WEBHOOKS}/${uid}/${webhookId}`);
  const snap = await webhookRef.once('value');
  if (!snap.exists()) throw new Error('Webhook not found.');
  await webhookRef.update({ isActive: !!isActive });
}

/**
 * Fires a single delivery attempt to every ACTIVE webhook this user has
 * registered. Best-effort and fully isolated per-URL: one merchant's
 * unreachable/slow server can never affect another user's delivery, and a
 * delivery failure never throws back into the payment webhook flow that
 * called this (that flow's own correctness must never depend on the
 * merchant's own server being up). Every attempt updates lastTriggeredAt/
 * lastStatus so the merchant can see delivery health in Developer Portal.
 *
 * @param {string} uid
 * @param {'pending'|'success'|'failed'} event
 * @param {object} payload - order_id, amount, status, etc.
 */
async function notifyUserWebhooks(uid, event, payload) {
  let hooks;
  try {
    hooks = (await listWebhooks(uid)).filter((w) => w.isActive);
  } catch (err) {
    logger.error(`webhookService: failed to list webhooks for ${uid}: ${err.message}`);
    return;
  }
  if (!hooks.length) return;

  // If the customer used one of the merchant's promo codes, tell the merchant's
  // server the original price and the discount too (`amount` is what was paid).
  let promoFields = {};
  if (payload && payload.order_id) {
    try {
      const pSnap = await ref(`${DB_PATHS.PAYMENTS}/${payload.order_id}`).once('value');
      if (pSnap.exists() && pSnap.val().promoCode) {
        const p = pSnap.val();
        promoFields = { promo_code: p.promoCode, original_amount: p.originalAmount, discount: p.promoDiscount };
      }
    } catch (e) { /* enrichment is optional — never block a webhook on it */ }
  }

  const body = {
    event, // 'order.pending' | 'order.success' | 'order.failed'
    ...payload,
    ...promoFields,
    sent_at: Date.now(),
  };

  await Promise.all(hooks.map(async (hook) => {
    const hookRef = ref(`${DB_PATHS.WEBHOOKS}/${uid}/${hook.id}`);
    try {
      await axios.post(hook.url, body, {
        timeout: DELIVERY_TIMEOUT_MS,
        headers: { 'Content-Type': 'application/json', 'User-Agent': 'OrvixPay-Webhook/1.0' },
        // Any 2xx counts as delivered; anything else (4xx/5xx) is a failed
        // delivery from OrvixPay's point of view — don't throw for those,
        // classify them below instead of letting axios reject on non-2xx.
        validateStatus: () => true,
      }).then(async (res) => {
        const delivered = res.status >= 200 && res.status < 300;
        await hookRef.update({ lastTriggeredAt: Date.now(), lastStatus: delivered ? 'success' : 'failed' });
        if (!delivered) logger.warn(`Webhook delivery non-2xx (${res.status}) for ${uid} -> ${hook.url}`);
      });
    } catch (err) {
      // Network error, timeout, DNS failure, etc.
      try { await hookRef.update({ lastTriggeredAt: Date.now(), lastStatus: 'failed' }); } catch (e) {}
      logger.warn(`Webhook delivery failed for ${uid} -> ${hook.url}: ${err.message}`);
    }
  }));
}

module.exports = {
  getLimitForPlan,
  listWebhooks,
  addWebhook,
  deleteWebhook,
  toggleWebhook,
  notifyUserWebhooks,
};

};

// ---- services/zapService.js ----
__mods[101]=function(module,exports){
// services/zapService.js - Zap UPI Gateway API Service
// CRITICAL: This file must NEVER be exposed to frontend
const axios = require('axios');
const logger = __load(105);

const ZAP_API_URL = process.env.ZAP_API_URL || 'https://pay.zapupi.com/api';
const ZAP_KEY = process.env.ZAP_KEY;

// FRONTEND_URL may now hold a comma-separated list (server.js's CORS
// allowlist splits on ',' to support multiple live domains during a
// domain migration, e.g. "https://YOUR-OTHER-DOMAIN.com,https://YOUR-DOMAIN.com").
// The default redirect URLs below need a SINGLE origin, not the raw
// comma-joined value — take the first one, which should be the current
// primary/production domain.
const PRIMARY_FRONTEND_URL = (process.env.FRONTEND_URL || '').split(',')[0].trim().replace(/\/+$/, '');

/**
 * Sanitize remark for Zap UPI gateway.
 * UPI/payment gateways reject remarks containing emoji or non-ASCII
 * characters (e.g. plan names like "🥉 Bronze" cause "Invalid Remark").
 * Strips everything except letters, numbers, spaces and basic punctuation,
 * collapses whitespace, and falls back to a safe default if empty.
 */
function sanitizeRemark(text) {
  if (!text) return 'OrvixPay Payment';
  const cleaned = String(text)
    .replace(/[^\x20-\x7E]/g, '')      // strip emoji & all non-ASCII chars
    .replace(/[^a-zA-Z0-9 .,\-_|:]/g, '') // keep only safe punctuation — NOT parentheses: the
                                           // gateway rejects any remark containing them with
                                           // "Invalid Remark", confirmed by comparing against
                                           // remarks that succeed (e.g. "Wallet Recharge - User
                                           // ID: 2", "Testing") vs ones that failed, which all
                                           // had a "(...)" segment
    .replace(/\s+/g, ' ')
    .trim();
  return (cleaned || 'OrvixPay Payment').slice(0, 50);
}

/**
 * Create a payment order with Zap UPI
 * @param {Object} params
 * @param {string} params.orderId - Unique order ID
 * @param {string} params.amount - Amount in INR
 * @param {string} [params.customerMobile] - Optional customer mobile
 * @param {string} [params.remark] - Optional remark
 */
async function createOrder({ orderId, amount, customerMobile, remark, successUrl, failedUrl, timeoutUrl, omitRedirectUrls }) {
  if (!ZAP_KEY) {
    throw new Error('ZAP_KEY not configured');
  }

  const payload = {
    zap_key: ZAP_KEY,
    order_id: orderId,
    amount: String(amount),
    remark: sanitizeRemark(remark),
  };

  // When the order will be opened via ZapUPI's single-html-web-kit.js
  // (embedded overlay + onSuccess/onFailed/onTimeout JS callbacks), the
  // SDK manages redirect detection internally — adding our own
  // success_url/failed_url/timeout_url here would conflict with that.
  if (!omitRedirectUrls) {
    payload.success_url = successUrl || `${PRIMARY_FRONTEND_URL}/index.html?payment=success&order=${orderId}`;
    payload.failed_url  = failedUrl  || `${PRIMARY_FRONTEND_URL}/index.html?payment=failed&order=${orderId}`;
    payload.timeout_url = timeoutUrl || `${PRIMARY_FRONTEND_URL}/index.html?payment=failed&order=${orderId}`;
  }

  // Add optional fields
  if (customerMobile) payload.customer_mobile = customerMobile;

  // Add webhook URL if configured
  if (process.env.WEBHOOK_URL) {
    payload.webhook_url = process.env.WEBHOOK_URL;
  }

  logger.info(`Creating Zap order: ${orderId}, Amount: ₹${amount}, Remark: ${payload.remark}`);

  const response = await axios.post(`${ZAP_API_URL}/create-order`, payload, {
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
  });

  const data = response.data;

  if (data.status !== 'success' && !data.payment_url) {
    throw new Error(data.message || 'Failed to create payment order');
  }

  return {
    paymentUrl: data.payment_url,
    orderId: data.order_id || orderId,
    status: data.status,
  };
}

/**
 * Check order payment status
 * @param {string} orderId - Order ID to check
 * Per official ZapUPI docs, the response is FLAT and 'status' here is the
 * actual payment status: "Pending" | "Success" | "Failed" — NOT a lowercase
 * API-call-wrapper status like create-order's 'status' field. Treating it
 * like the create-order response was a bug — it made this function throw
 * on every call except a real (rare) literal 'success' string, silently
 * breaking the webhook's server-side double-verification.
 */
async function getOrderStatus(orderId) {
  if (!ZAP_KEY) {
    throw new Error('ZAP_KEY not configured');
  }

  const response = await axios.post(
    `${ZAP_API_URL}/order-status`,
    { zap_key: ZAP_KEY, order_id: orderId },
    { timeout: 15000, headers: { 'Content-Type': 'application/json' } }
  );

  // { status: 'Pending'|'Success'|'Failed', amount, pay_amount, txn_id, utr, environment }
  return response.data;
}

/**
 * Generate a unique order ID
 */
function generateOrderId(userId) {
  const timestamp = Date.now();
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `OP${timestamp}${suffix}`;
}

module.exports = {
  createOrder,
  getOrderStatus,
  generateOrderId,
};

};

// ---- utils/brand.js ----
__mods[102]=function(module,exports){
// Public https URL of the OrvixPay Gateway logo (served by this backend at /logo.png).
// RENDER_EXTERNAL_URL is set automatically by Render; API_PUBLIC_URL can override it.
function logoUrl() {
  const base = (process.env.API_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || process.env.STORE_URL || '').replace(/\/+$/, '');
  return base + '/logo.png';
}
module.exports = { logoUrl };

};

// ---- utils/checkoutUrlBuilder.js ----
__mods[103]=function(module,exports){
// utils/checkoutUrlBuilder.js
//
// Single source of truth for building a customer-facing checkout URL.
// Previously this logic (theme/color query params, base URL) was
// duplicated inline at 6 separate call sites across
// paymentLinkController.js and developerController.js — any new
// customization option (like hideIntent, storeLogoUrl, merchantDisplayName
// below) had to be copy-pasted into all 6 to actually take effect
// everywhere. Centralizing it means a merchant's checkout customizations
// apply consistently regardless of which flow (payment link, OrvixAPI
// order, cashier-routed, wallet-routed) generated the checkout.

/**
 * @param {object} merchantUser - the merchant's user record (for
 *   checkoutTheme, checkoutThemeColor, hideIntent, storeLogoUrl,
 *   merchantDisplayName)
 * @param {object} params - { orderId, amount, upiId, redirectUrl, method }
 *   method is optional — only set for Paytm-routed orders, matches the
 *   existing &method=paytm param checkout.html/check.html already read
 *   to relabel the third quick-pay button.
 * @returns {string} the full checkout URL
 */
function buildCheckoutUrl(merchantUser, { orderId, amount, upiId, redirectUrl, method, testMode, timeoutSec }) {
  // Checkout Page now offers exactly 3 themes — zenith, aurora-x, prism —
  // each a dedicated FILE (check.html/check2.html/check3.html), not a
  // CSS-only theme. checkout.html (the old static QR+buttons template)
  // and every CSS-only theme that used to live there (default, nova,
  // ember, emerald, aurora, obsidian) are retired for Checkout Page —
  // ANY of those old values, or anything else unrecognized, falls back
  // to zenith, which is also the platform default going forward.
  const rawTheme = merchantUser?.checkoutTheme;
  const theme = ['zenith', 'aurora-x', 'prism'].includes(rawTheme) ? rawTheme : 'zenith';

  const checkoutFile =
    theme === 'aurora-x' ? 'check2.html' :
    theme === 'prism'    ? 'check3.html' :
    'check.html';

  const storeBase = (process.env.STORE_URL || 'https://YOUR-DOMAIN.com').replace(/\/+$/, '');
  let url = `${storeBase}/${checkoutFile}?order_id=${orderId}&amount=${amount}&upi=${encodeURIComponent(upiId)}&redirect_url=${encodeURIComponent(redirectUrl)}`;
  url += `&theme=${encodeURIComponent(theme)}`;
  if (merchantUser?.checkoutThemeColor) url += `&color=${encodeURIComponent(merchantUser.checkoutThemeColor)}`;
  // Hide Intent UPI Button: ON by default (checkout pages hide the UPI app
  // list unless told otherwise) — only an explicit false sends hide_intent=0.
  if (merchantUser?.hideIntent === false) url += `&hide_intent=0`;
  if (merchantUser?.storeLogoUrl) url += `&logo=${encodeURIComponent(merchantUser.storeLogoUrl)}`;
  if (merchantUser?.merchantDisplayName) url += `&mname=${encodeURIComponent(merchantUser.merchantDisplayName)}`;
  if (method) url += `&method=${encodeURIComponent(method)}`;
  // Checkout-page countdown timer duration, in seconds. Driven by Admin
  // Settings -> "Amount + Time Verification Mode" (3 min when ON, 8 min
  // default when OFF — see config/constants.js VERIFICATION_TIMEOUT_MS).
  // Every call site passes this explicitly (computed from the same
  // `settings` object it already fetches for order creation) rather than
  // defaulting here, so the window check.html/check2.html/check3.html
  // actually count down never drifts out of sync with the window
  // fampayService.js enforces server-side. check*.html fall back to 480
  // if this param is ever missing (e.g. an old cached checkout link).
  if (timeoutSec) url += `&timeout_sec=${encodeURIComponent(timeoutSec)}`;
  // Test Mode (OrvixAPI orders only) — the SAME checkout page the merchant
  // picked on the Customize Page opens, with a floating flask button in
  // its bottom-right corner (see each check*.html's TEST MODE FAB block)
  // that simulates a payment result against POST /api/gateway-test/
  // :orderId/simulate. Replaces sending the customer to the separate
  // test.html page for OrvixAPI orders.
  if (testMode) url += `&test_mode=1`;

  return url;
}

module.exports = { buildCheckoutUrl };

};

// ---- utils/encryption.js ----
__mods[104]=function(module,exports){

// utils/encryption.js
const crypto = require('crypto');

// ENCRYPTION_KEY hamesha 32 characters ki honi chahiye
const ENCRYPTION_KEY = process.env.ENCRYPTION_KEY || '12345678901234567890123456789012'; 
const IV_LENGTH = 16;

module.exports = {
  encrypt: (text) => {
    if (!text) return text;
    let iv = crypto.randomBytes(IV_LENGTH);
    let cipher = crypto.createCipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
    let encrypted = cipher.update(text);
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return iv.toString('hex') + ':' + encrypted.toString('hex');
  },
  
  decrypt: (text) => {
    if (!text) return text;
    // Agar text already plain text hai (jaise pehle save hua tha), toh wahi return karega error nahi dega
    if (!text.includes(':')) return text; 
    
    try {
      let textParts = text.split(':');
      let iv = Buffer.from(textParts.shift(), 'hex');
      let encryptedText = Buffer.from(textParts.join(':'), 'hex');
      let decipher = crypto.createDecipheriv('aes-256-cbc', Buffer.from(ENCRYPTION_KEY), iv);
      let decrypted = decipher.update(encryptedText);
      decrypted = Buffer.concat([decrypted, decipher.final()]);
      return decrypted.toString();
    } catch (e) {
      console.error('Decryption failed:', e);
      return null;
    }
  }
};

};

// ---- utils/logger.js ----
__mods[105]=function(module,exports){
// utils/logger.js
const winston = require('winston');

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    return stack
      ? `[${timestamp}] ${level.toUpperCase()}: ${message}\n${stack}`
      : `[${timestamp}] ${level.toUpperCase()}: ${message}`;
  })
);

// ⚠️ Vercel serverless has NO writable filesystem
// Only use Console transport — no File transports
const transports = [
  new winston.transports.Console({
    format: winston.format.combine(
      winston.format.colorize(),
      logFormat
    ),
  }),
];

const logger = winston.createLogger({
  level: 'info',
  transports,
});

module.exports = logger;

};

// ---- utils/phonepeChecksum.js ----
__mods[106]=function(module,exports){
// utils/phonepeChecksum.js
// PhonePe Checksum Generation
// Converted from checksum_my.php

const crypto = require('crypto');

// Random string generator
const randomString = (length, chars = '0123456789abcdef') => {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
};

// Random number generator
const randomNumber = (length) => {
  let result = '';
  for (let i = 0; i < length; i++) {
    result += Math.floor(Math.random() * 10);
  }
  return result;
};

// Generate device fingerprint
const generateDeviceFingerprint = () => {
  const mom = randomString(16);
  const mon = randomString(64);
  const aa = crypto.createHash('sha256').update(randomNumber(19)).digest('hex').substring(0, 32);
  const aa2 = crypto.createHash('sha256').update(randomNumber(13)).digest('hex').substring(0, 32);

  return {
    deviceFingerprint: `${mom}c2RtNjM2-cWNvbQ-`,
    fingerprint: `${aa2}.${aa}.Xiaomi.${mon}`,
    raw: { mom, mon, aa, aa2 }
  };
};

// Generate checksum
const generateChecksum = (payload, endpoint) => {
  const timestamp = Date.now();
  const nonce = randomString(16);

  const dataToHash = `${endpoint}${payload}${timestamp}${nonce}`;
  const checksum = crypto.createHash('sha256').update(dataToHash).digest('base64');

  return {
    checksum,
    timestamp,
    nonce
  };
};

// Generate random IP
const generateRandomIP = () => {
  return `${Math.floor(Math.random() * 240) + 1}.${Math.floor(Math.random() * 240) + 1}.${Math.floor(Math.random() * 240) + 1}.${Math.floor(Math.random() * 240) + 1}`;
};

// Generate location
const generateLocation = () => {
  const latitude = (Math.random() * 15 + 10).toFixed(6);
  const longitude = (Math.random() * 53 + 27).toFixed(6);

  return { latitude, longitude };
};

module.exports = {
  randomString,
  randomNumber,
  generateDeviceFingerprint,
  generateChecksum,
  generateRandomIP,
  generateLocation
};

};

// ---- webhooks/zapWebhook.js ----
__mods[107]=function(module,exports){
// webhooks/zapWebhook.js
const firebaseService     = __load(85);
const walletService       = __load(99);
const notificationService = __load(88);
const subscriptionService = __load(97);
const referralService     = __load(93);
const zapService          = __load(101);
const storeService        = __load(96);
const webhookService      = __load(100);
const { ref }             = __load(33);
const { DB_PATHS, DEFAULT_PLANS } = __load(0);
const logger              = __load(105);

async function handleZapWebhook(req, res) {
  const { order_id, status, txn_id, amount, pay_amount, utr, environment } = req.body;
  if (!order_id) {
    logger.warn('Webhook: missing order_id');
    return res.status(200).json({ status: 'ok' });
  }
  logger.info(`Webhook: ${order_id} status=${status}`);

  await processWebhookAsync({ order_id, status, txn_id, amount, pay_amount, utr, environment });

  return res.status(200).json({ status: 'ok' });
}

async function processWebhookAsync(data) {
  const { order_id, status, txn_id, amount, pay_amount, utr, environment } = data;
  try {
    const payment = await firebaseService.getPayment(order_id);
    if (!payment) { logger.error(`Payment not found: ${order_id}`); return; }

    // ─── Normalize status ──────────────────────────────────────────
    const normalize = (s) => {
      const v = String(s || '').trim().toLowerCase();
      if (v === 'success') return 'Success';
      if (v === 'failed'
        || v.startsWith('cancel')
        || v.startsWith('reject')
        || v.startsWith('decline')
        || v.startsWith('expire')
      ) return 'Failed';
      if (v === 'pending') return 'Pending';
      return null;
    };

    let verifiedStatus = normalize(status);
    if (verifiedStatus !== 'Success' && verifiedStatus !== 'Failed') {
      try {
        const api = await zapService.getOrderStatus(order_id);
        const apiStatus = normalize(api.status);
        if (apiStatus === 'Success' || apiStatus === 'Failed') {
          verifiedStatus = apiStatus;
        }
      } catch (e) { logger.warn(`API verify failed: ${e.message}`); }
    } else {
      try {
        const api = await zapService.getOrderStatus(order_id);
        const apiStatus = normalize(api.status);
        if (apiStatus && apiStatus !== verifiedStatus) {
          logger.warn(`Webhook/API mismatch ${order_id}: webhook=${verifiedStatus}, API=${apiStatus} — trusting webhook`);
        }
      } catch (e) { /* non-critical */ }
    }

    // ─── Duplicate prevention ──────────────────────────────────────
    // Status-aware: only skips a REPEAT delivery of the same final status
    // for this order (e.g. Zap retrying its own webhook). A genuine status
    // transition for the same order — most importantly Failed → Success,
    // when a payment that first reported as failed is later confirmed —
    // is NOT a duplicate and must still update the DB and notify the user.
    if (await firebaseService.isOrderProcessed(order_id, verifiedStatus)) {
      logger.warn(`Duplicate ignored: ${order_id} (status=${verifiedStatus})`); return;
    }
    await firebaseService.markOrderProcessed(order_id, verifiedStatus);

    await firebaseService.updatePaymentStatus(order_id, { status: verifiedStatus, txn_id, utr, amount, pay_amount, environment });

    if (verifiedStatus !== 'Success' && verifiedStatus !== 'Failed') {
      await firebaseService.unmarkOrderProcessed(order_id);
      logger.warn(`Webhook ${order_id}: inconclusive status (raw="${status}"), released claim for retry`);
      return;
    }

    if (verifiedStatus !== 'Success') {
      // ─── Failure notification ────────────────────────────────────
      let title = '❌ Payment Failed';
      let message = `Your payment of ₹${amount} failed. Order: ${order_id}`;
      if (payment.type === 'subscription' && payment.planId) {
        title = '❌ Subscription Payment Failed';
        message = `Your plan upgrade payment of ₹${amount} failed. Order: ${order_id}`;
      } else if (payment.storeId) {
        title = '⚠️ Purchase Attempt Failed';
        message = `A customer's ₹${amount} purchase from your store did not go through. Order: ${order_id}`;
      } else if (payment.linkId) {
        title = '⚠️ Payment Attempt Failed';
        message = `A customer's payment of ₹${amount} via your payment link did not go through. Order: ${order_id}`;
      }
      await notificationService.createNotification(payment.userId, { title, message, type: 'payment' });

      webhookService.notifyUserWebhooks(payment.userId, 'order.failed', {
        order_id, status: 'failed', amount: parseFloat(amount || 0),
      }).catch((e) => logger.warn(`notifyUserWebhooks(failed) error: ${e.message}`));

      return;
    }

    const grossAmount = parseFloat(pay_amount || amount || 0);
    if (grossAmount <= 0) return;

    // ─── ──────────────────────────────────────────────────────────────
    // ─── CRITICAL FIX: FamPay/Cashier Payments — NO Wallet Credit ──
    // If payment method is 'fampay' or routingEngine is 'cashier',
    // the merchant already received money in their FamPay account.
    // DO NOT credit OrvixPay wallet again. Just mark success + notify.
    //
    // EXCEPTION: wallet_topup, zap_credit_topup, and store_unlock orders
    // are a user paying ZAPPAY ITSELF (their own wallet, their own Zap
    // Credit, or a one-time platform feature-unlock) — never a customer
    // paying a separate merchant. When systemRoutingMode is 'self' (see
    // paymentController.js's/storeController.js's createOrder), EVERY
    // order type gets paymentMethod:'fampay' — including these three —
    // since that field only describes which cashier handled the bank
    // rail, not who owns the money. Skipping the credit here silently
    // ate 100% of FamPay-routed top-ups and unlocks: the money left the
    // customer's bank, the cashier's FamPay received it, and this early-
    // return meant nothing ever finished the platform-side effect (wallet
    // credit / Orvix Credit credit / store unlock) — exactly the reported
    // bugs: a ₹50 Orvix Credit purchase that never landed, and a ₹29 store
    // unlock via UPI that never unlocked (while the Wallet-pay path,
    // which never touches this webhook, worked instantly). These three
    // types must still fall through to their normal handlers below
    // regardless of paymentMethod/routingEngine.
    // ─── ──────────────────────────────────────────────────────────────
    const isSelfFundingTopup = payment.type === 'wallet_topup' || payment.type === 'zap_credit_topup' || payment.type === 'store_unlock';
    if (!isSelfFundingTopup && (payment.paymentMethod === 'fampay' || payment.routingEngine === 'cashier')) {
      logger.info(`FamPay/Cashier payment ${order_id} — skipping wallet credit (merchant already received money in FamPay)`);

      await notificationService.createNotification(payment.userId, {
        title: '✅ Payment Received via FamPay',
        message: `₹${grossAmount} has been received in your FamPay account. Order: ${order_id}`,
        type: 'payment',
      });

      await firebaseService.logActivity(payment.userId, 'FAMPAY_PAYMENT_RECEIVED', {
        orderId: order_id,
        amount: grossAmount,
        utr: utr || null,
      });

      await webhookService.notifyUserWebhooks(payment.userId, 'order.success', {
        order_id, status: 'success', amount: grossAmount, utr: utr || null,
      }).catch((e) => logger.warn(`Webhook notify error: ${e.message}`));

      return;
    }

    // ─── Outgoing webhook for success (non-FamPay) ──────────────────
    webhookService.notifyUserWebhooks(payment.userId, 'order.success', {
      order_id, status: 'success', amount: grossAmount, utr: utr || null,
    }).catch((e) => logger.warn(`notifyUserWebhooks(success) error: ${e.message}`));

    // ─── SUBSCRIPTION PAYMENT ──────────────────────────────────────
    if (payment.type === 'subscription' && payment.planId) {
      await handleSubscriptionPayment(payment, grossAmount, order_id);
      return;
    }

    // ─── STORE UNLOCK ──────────────────────────────────────────────
    if (payment.type === 'store_unlock') {
      await handleStoreUnlockPayment(payment, grossAmount, order_id);
      return;
    }

    // ─── STORE PORTAL PURCHASE ─────────────────────────────────────
    if (payment.storeId) {
      await handleStorePurchase(payment, grossAmount, order_id, utr);
      return;
    }

    // ─── ORVIX CREDIT TOP-UP (direct, via UPI) ────────────────────────
    if (payment.type === 'zap_credit_topup') {
      await handleZapCreditTopup(payment, grossAmount, order_id);
      return;
    }

    // ─── ZAPAPI ORDER (developer-created, no linkId) ────────────────
    // Was previously falling into the `!payment.linkId` wallet-topup
    // branch below purely because it also lacks a linkId — but a
    // wallet-topup is the merchant funding their OWN wallet (no
    // commission owed), while a OrvixAPI order is a CUSTOMER paying the
    // merchant through their own website/app (commission owed, exactly
    // like a payment-link order). That misrouting meant OrvixAPI orders
    // never had Orvix Credit debited at all. Must be checked before the
    // wallet-topup fallback below, since both share "no linkId".
    if (payment.type === 'api') {
      await handleApiOrderPayment(payment, grossAmount, order_id, utr);
      return;
    }

    // ─── WALLET TOP-UP (direct) ────────────────────────────────────
    if (!payment.linkId) {
      await handleWalletTopup(payment, grossAmount, order_id);
      if (payment.type === 'wallet_topup') {
        await referralService.processQualifyingDeposit(payment.userId, grossAmount);
      }
      return;
    }

    // ─── PAYMENT LINK PAYMENT ─────────────────────────────────────
    await handleLinkPayment(payment, grossAmount, order_id, utr);

  } catch (err) {
    logger.error(`Webhook error ${order_id}:`, err.message);
  }
}

// ─── SUBSCRIPTION PAYMENT ────────────────────────────────────────
async function handleSubscriptionPayment(payment, amount, orderId) {
  try {
    const plan = await subscriptionService.getPlan(payment.planId) || DEFAULT_PLANS[payment.planId];
    if (!plan) { logger.error(`Plan not found: ${payment.planId}`); return; }

    const durationDays = payment.durationDays || 30;
    const durationLabel = payment.durationMonths && payment.durationMonths !== 1
      ? `${payment.durationMonths} months`
      : `${durationDays} days`;

    await subscriptionService.activateSubscription(payment.userId, payment.planId, durationDays);

    if (payment.couponId) {
      try { await __load(79).markCouponUsed(payment.userId, payment.couponId, orderId); }
      catch (couponErr) { logger.error(`Could not mark coupon used (${payment.couponId}): ${couponErr.message}`); }
    }

    await notificationService.createNotification(payment.userId, {
      title: `🎉 ${plan.name} Plan Activated!`,
      message: `Your ${plan.name} subscription is now active for ${durationLabel}. Payment ₹${amount} confirmed.`,
      type: 'subscription',
    });

    await firebaseService.logActivity(payment.userId, 'SUBSCRIPTION_ACTIVATED', {
      planId: payment.planId, planName: plan.name, amount, orderId, durationDays,
    });

    logger.info(`Subscription activated: ${payment.userId} → ${payment.planId} (${durationDays}d)`);
  } catch (err) {
    logger.error(`Subscription activation failed: ${err.message}`);
  }
}

// ─── WALLET TOP-UP ──────────────────────────────────────────────
async function handleWalletTopup(payment, amount, orderId) {
  // NOTE: the "already processed?" re-fetch-and-skip guard that used to be
  // here was removed — see the comment in handleLinkPayment above for why:
  // updatePaymentStatus() has already written status:'success' to the DB
  // by the time this function runs, so re-checking it here always looked
  // like a duplicate and skipped crediting the wallet on every real
  // top-up. Duplicate-delivery protection is handled earlier and
  // correctly via isOrderProcessed/markOrderProcessed.

  const sub  = await subscriptionService.getUserSubscription(payment.userId);
  const plan = sub.plan;
  const balance  = await walletService.getBalance(payment.userId);
  const available = plan.walletLimit - balance;

  if (available <= 0) {
    await notificationService.createNotification(payment.userId, {
      title: '⚠️ Wallet Full',
      message: `Payment of ₹${amount} received but wallet is full (limit ₹${plan.walletLimit}). Please withdraw first.`,
      type: 'payment',
    });
    return;
  }

  const credit = Math.min(amount, available);
  await walletService.creditWallet(payment.userId, credit, `Top-up ${orderId}`);
  try { await subscriptionService.maybeAutoUpgrade(payment.userId); } catch (e) { logger.error('Auto-upgrade check failed: ' + e.message); }

  await notificationService.createNotification(payment.userId, {
    title: '💰 Wallet Credited',
    message: `₹${credit} added to your wallet. Order: ${orderId}`,
    type: 'payment',
  });

  await firebaseService.logActivity(payment.userId, 'WALLET_TOPUP', { orderId, amount: credit });
  logger.info(`Wallet top-up: ${payment.userId} +₹${credit}`);
}

// ─── ORVIX CREDIT TOP-UP (via UPI) ──────────────────────────────────
// Unlike Orvix Cash, Orvix Credit has no plan-based wallet limit — it's not
// withdrawable real money, just "fuel" spent on commission. So the full
// paid amount always credits, no partial/available-space capping needed.
async function handleZapCreditTopup(payment, amount, orderId) {
  // See handleLinkPayment's comment above — same stale-guard bug, removed
  // for the same reason (the DB already shows 'success' by this point in
  // every real invocation, so this always false-flagged as a duplicate).

  const newBalance = await walletService.creditZapCredit(payment.userId, amount, `UPI Top-up ${orderId}`);

  await notificationService.createNotification(payment.userId, {
    title: '⚡ Orvix Credit Added',
    message: `${amount} Orvix Credit added to your account. Order: ${orderId}`,
    type: 'payment',
  });

  await firebaseService.logActivity(payment.userId, 'ZAP_CREDIT_TOPUP', { orderId, amount });
  logger.info(`Orvix Credit top-up: ${payment.userId} +${amount} (balance: ${newBalance})`);
}

// ─── ZAPAPI ORDER PAYMENT ─────────────────────────────────────────
// A customer paying a merchant through the merchant's own website/app via
// OrvixAPI — commission is owed exactly like a payment-link order, just
// with no paymentLinks/{linkId} stats to update since there's no link
// involved. Mirrors handleLinkPayment's wallet-full / commission logic;
// see that function's comments for why wallet-full only blocks the cash
// credit, never the commission.
async function handleApiOrderPayment(payment, grossAmount, orderId, utr) {
  const sub  = await subscriptionService.getUserSubscription(payment.userId);
  const plan = sub.plan;
  const balance   = await walletService.getBalance(payment.userId);
  const available = plan.walletLimit - balance;

  let walletFull = available <= 0;
  let credit = 0;
  if (walletFull) {
    await notificationService.createNotification(payment.userId, {
      title: '⚠️ Wallet Full',
      message: `Payment ₹${grossAmount} received via OrvixAPI but wallet full. Withdraw funds.`,
      type: 'payment',
    });
  } else {
    credit = Math.min(grossAmount, available);
    await walletService.creditWallet(payment.userId, credit, `API Order ${orderId}`);
    try { await subscriptionService.maybeAutoUpgrade(payment.userId); } catch (e) { logger.error('Auto-upgrade check failed: ' + e.message); }
  }

  // ─── Orvix Credit deduction (unconditional — see handleLinkPayment) ──
  const commissionPct = payment.commissionPercent ?? plan.commissionPercent ?? 5;
  const creditCost = Math.round((grossAmount * commissionPct) / 100 * 100) / 100;
  if (creditCost > 0) {
    try {
      await walletService.debitZapCredit(payment.userId, creditCost, `Commission for Order ${orderId}`);
    } catch (e) {
      logger.error(`Orvix Credit debit failed for already-verified order ${orderId}: ${e.message}`);
    }
  }

  // (order.success webhook already fired in processWebhookAsync above,
  // before type-specific routing — not repeated here)

  if (!walletFull) {
    await notificationService.createNotification(payment.userId, {
      title: '💰 Payment Received via OrvixAPI',
      message: `₹${credit} credited to your wallet. Order: ${orderId}`,
      type: 'payment',
    });
  }

  await firebaseService.logActivity(payment.userId, 'API_ORDER_PAYMENT_SUCCESS', {
    orderId, grossAmount, netAmount: credit, utr,
  });

  logger.info(`OrvixAPI order payment: ${payment.userId} +₹${credit} (commission ₹${creditCost})`);
}

// ─── PAYMENT LINK PAYMENT ────────────────────────────────────────
async function handleLinkPayment(payment, grossAmount, orderId, utr) {
  // NOTE: there used to be a second "already processed?" guard here that
  // re-fetched the payment and skipped crediting if its status was
  // already 'success'. That's actively wrong: updatePaymentStatus() (in
  // processWebhookAsync, above) already writes status:'success' to the DB
  // BEFORE handleLinkPayment ever runs — so this guard was reading back
  // the write this same webhook invocation just made, one line earlier,
  // and always skipping wallet credit as a false "duplicate". Real
  // duplicate-delivery protection already happens earlier via
  // isOrderProcessed/markOrderProcessed (status-aware, checked before any
  // DB write occurs), so it doesn't need to be repeated — incorrectly —
  // here.

  const sub  = await subscriptionService.getUserSubscription(payment.userId);
  const plan = sub.plan;
  const balance   = await walletService.getBalance(payment.userId);
  const available = plan.walletLimit - balance;

  // Wallet-full only blocks the CASH credit — commission is owed on this
  // order regardless, since the customer already paid successfully. This
  // used to `return` here before the Orvix Credit deduction below ever ran,
  // meaning a merchant with a full wallet paid zero commission on every
  // order that overflowed it. It also used to skip updating the link's
  // paymentCount/totalCollected and the success notification below — the
  // same "Paid 0x despite a real successful order" symptom as before, just
  // triggered by a full wallet instead of a crash. Wallet-full and
  // order-succeeded are two separate facts and must not gate each other.
  let walletFull = available <= 0;
  let credit = 0;
  if (walletFull) {
    await notificationService.createNotification(payment.userId, {
      title: '⚠️ Wallet Full',
      message: `Payment ₹${grossAmount} received but wallet full. Withdraw funds.`,
      type: 'payment',
    });
  } else {
    credit = Math.min(grossAmount, available);
    await walletService.creditWallet(payment.userId, credit, `Link ${payment.linkId}`);
    try { await subscriptionService.maybeAutoUpgrade(payment.userId); } catch (e) { logger.error('Auto-upgrade check failed: ' + e.message); }
  }

  // ─── Orvix Credit deduction (unconditional — see comment above) ──
  const commissionPct = payment.commissionPercent ?? plan.commissionPercent ?? 5;
  const creditCost = Math.round((grossAmount * commissionPct) / 100 * 100) / 100;
  if (creditCost > 0) {
    try {
      await walletService.debitZapCredit(payment.userId, creditCost, `Commission for Order ${orderId}`);
    } catch (e) {
      logger.error(`Orvix Credit debit failed for already-verified order ${orderId}: ${e.message}`);
    }
  }

  // ─── Link stats + success notification (unconditional) ─────────
  const linkRef = ref(`${DB_PATHS.PAYMENT_LINKS}/${payment.linkId}`);
  const linkSnap = await linkRef.once('value');
  const linkData = linkSnap.val();
  if (linkData) {
    await linkRef.update({
      paymentCount: (linkData.paymentCount || 0) + 1,
      totalCollected: (linkData.totalCollected || 0) + grossAmount,
      lastPaidAt: Date.now(),
    });
  }

  if (!walletFull) {
    await notificationService.createNotification(payment.userId, {
      title: '💰 Payment Received via Link',
      message: `₹${credit} credited to your wallet. Order: ${orderId}`,
      type: 'payment',
    });
  }

  await firebaseService.logActivity(payment.userId, 'PAYMENT_SUCCESS', {
    orderId, grossAmount, netAmount: credit, linkId: payment.linkId, utr,
  });

  logger.info(`Link payment: ${payment.userId} +₹${credit}`);
}

// ─── STORE UNLOCK ────────────────────────────────────────────────
async function handleStoreUnlockPayment(payment, amount, orderId) {
  try {
    await storeService.setUnlocked(payment.userId, true);

    await notificationService.createNotification(payment.userId, {
      title: '🎉 Store Unlocked!',
      message: `Your OrvixPay Store is now unlocked (₹${amount} confirmed) — customize it and start selling!`,
      type: 'general',
    });

    await firebaseService.logActivity(payment.userId, 'STORE_UNLOCKED_UPI', { amount, orderId });
    logger.info(`Store unlocked via UPI: ${payment.userId}`);
  } catch (err) {
    logger.error(`Store unlock activation failed: ${err.message}`);
  }
}

// ─── STORE PURCHASE ──────────────────────────────────────────────
async function handleStorePurchase(payment, grossAmount, orderId, utr) {
  // Same stale-guard bug as handleLinkPayment/handleWalletTopup/
  // handleZapCreditTopup above — removed for the same reason.

  const sub  = await subscriptionService.getUserSubscription(payment.userId);
  const plan = sub.plan;
  const balance   = await walletService.getBalance(payment.userId);
  const available = plan.walletLimit - balance;

  // See handleLinkPayment's comment on this same pattern — wallet-full
  // only blocks the cash credit and its notification/stats, never the
  // commission owed, nor the product's own sales stats, since the order
  // itself succeeded either way.
  let walletFull = available <= 0;
  let credit = 0;
  if (walletFull) {
    await notificationService.createNotification(payment.userId, {
      title: '⚠️ Wallet Full — Sale Still Recorded',
      message: `A product sold for ₹${grossAmount} but your wallet is full, so cash wasn't credited. Withdraw funds to receive future sales.`,
      type: 'payment',
    });
  } else {
    credit = Math.min(grossAmount, available);
    await walletService.creditWallet(payment.userId, credit, `Store ${payment.storeId} product ${payment.productId}`);
    try { await subscriptionService.maybeAutoUpgrade(payment.userId); } catch (e) { logger.error('Auto-upgrade check failed: ' + e.message); }
  }

  // ─── Orvix Credit deduction (unconditional — see comment above) ──
  const commissionPct = payment.commissionPercent ?? plan.commissionPercent ?? 5;
  const creditCost = Math.round((grossAmount * commissionPct) / 100 * 100) / 100;
  if (creditCost > 0) {
    try {
      await walletService.debitZapCredit(payment.userId, creditCost, `Commission for Order ${orderId}`);
    } catch (e) {
      logger.error(`Orvix Credit debit failed for already-verified order ${orderId}: ${e.message}`);
    }
  }

  // ─── Product sales stats + success notification (unconditional) ─
  let productTitle = 'Product';
  if (payment.productId) {
    const productRef = ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`);
    const productSnap = await productRef.once('value');
    const productData = productSnap.val();
    if (productData) {
      productTitle = productData.title || productTitle;
      await productRef.update({
        salesCount: (productData.salesCount || 0) + 1,
        totalCollected: (productData.totalCollected || 0) + grossAmount,
        lastSoldAt: Date.now(),
      });
    }
  }

  if (!walletFull) {
    await notificationService.createNotification(payment.userId, {
      title: '🛍️ Product Sold!',
      message: `"${productTitle}" sold for ₹${credit}, credited to your wallet. Order: ${orderId}`,
      type: 'payment',
    });
  }

  await firebaseService.logActivity(payment.userId, 'STORE_SALE', {
    orderId, grossAmount, netAmount: credit, storeId: payment.storeId, productId: payment.productId, utr,
  });

  logger.info(`Store sale: ${payment.userId} +₹${credit} (product ${payment.productId})`);
}

module.exports = { handleZapWebhook };

};

// ---- services/cashierKit.js ----
__mods[111]=function(module,exports){
// services/cashierKit.js
//
// Shared engine for every "OTP-login cashier" (MobiKwik, Paytm). It is the
// generalisation of naviService.js: the merchant connects THEIR OWN account
// (mobile + OTP, with explicit consent), the login session is stored
// encrypted, and from then on a customer pays the merchant's own UPI ID and
// the credit is matched to the pending order from the account's incoming
// transaction list.
//
// Each provider only supplies a small `client`:
//   requestOtp(mobile)                       -> { ok, message, fields }
//   validateOtp(mobile, otp, pendingFields)  -> { ok, message, session }
//   getUpi(session)                          -> { ok, upiId, message }
//   listTransactions(session, limit)         -> { ok, data:[normalized txn], authFailed }
//   logout(session)
//
// Matching rules (strict on purpose, same as naviService / amazonService):
//   1. Amount must equal the order amount exactly.
//   2. It must be a successful CREDIT (money received).
//   3. It must have happened AFTER the order was created.
//   4. Its UTR must not already be claimed by another order.
//   5. If more than one open order of the same amount exists for this
//      merchant, the order is left 'ambiguous' (manual UTR resolves).
const axios = require('axios');
const firebaseService = __load(85);
const walletService = __load(99);
const webhookService = __load(100);
const notificationService = __load(88);
const encryption = __load(104);
const logger = __load(105);
const { ref } = __load(33);
const { DB_PATHS, VERIFICATION_METHOD } = __load(0);

/* ───────────────────────── tolerant response helpers ───────────────────────── */

const ENVELOPE_KEYS = new Set(['success', 'status', 'status_code', 'message', 'msg', 'error', 'code', 'statusCode', 'data', 'result', 'timestamp', 'otp']);

const pick = (obj, keys) => {
  if (!obj || typeof obj !== 'object') return undefined;
  for (const k of keys) {
    if (obj[k] !== undefined && obj[k] !== null && obj[k] !== '') return obj[k];
  }
  return undefined;
};

const isPlainObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

// body + body.data + body.result merged one level deep (inner wins).
function flatten(body) {
  if (!isPlainObject(body)) return {};
  const out = { ...body };
  for (const k of ['data', 'result']) {
    if (isPlainObject(body[k])) Object.assign(out, body[k]);
  }
  return out;
}

// Only short primitive values are kept as "session / state" fields.
function extractFields(body) {
  const flat = flatten(body);
  const fields = {};
  for (const [k, v] of Object.entries(flat)) {
    if (ENVELOPE_KEYS.has(k)) continue;
    if ((typeof v === 'string' && v.length <= 2000) || typeof v === 'number') fields[k] = v;
  }
  return fields;
}

function isSuccessResponse(status, body) {
  if (status < 200 || status >= 300) return false;
  if (!isPlainObject(body)) return true;
  if (body.success === false || body.status === false || body.error === true) return false;
  if (typeof body.status === 'string' && /fail|error|invalid|denied|expired/i.test(body.status)) return false;
  return true;
}

function messageOf(body, fallback) {
  if (isPlainObject(body)) {
    const m = pick(body, ['message', 'msg', 'error', 'detail', 'reason']);
    if (typeof m === 'string' && m.trim()) return m.trim().slice(0, 200);
  }
  return fallback;
}

function authFailure(res) {
  if (!res) return false;
  if (res.status === 401 || res.status === 403) return true;
  return !res.ok && /token|session|expire|unauthori[sz]ed|logged out|login again|re-?auth|invalid auth/i.test(res.message || '');
}

function findArray(body) {
  if (Array.isArray(body)) return body;
  if (!isPlainObject(body)) return [];
  for (const k of ['transactions', 'data', 'result', 'results', 'items', 'list', 'history', 'txns']) {
    if (Array.isArray(body[k])) return body[k];
  }
  for (const k of ['data', 'result']) {
    if (isPlainObject(body[k])) {
      const inner = findArray(body[k]);
      if (inner.length) return inner;
    }
  }
  return [];
}

/* ───────────────────────────── timestamps (IST aware) ───────────────────────────── */

const MONTHS = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11 };
const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;

function istToMs(y, mo, d, h, mi, s) {
  return Date.UTC(y, mo, d, h, mi, s) - IST_OFFSET_MS;
}

// Returns { ts, precisionMs } or null. Strings without a timezone are IST
// (these gateways are Indian PHP panels). A string with no seconds only
// tells us the minute, so precisionMs = 60000 — callers must treat the real
// time as anywhere inside that minute.
function parseTsDetailed(v) {
  if (v === undefined || v === null || v === '') return null;
  if (typeof v === 'number' || /^\d{9,13}$/.test(String(v).trim())) {
    const n = Number(v);
    return { ts: n < 1e12 ? n * 1000 : n, precisionMs: 0 };
  }
  const s = String(v).trim();

  // "5 Nov '26 at 3:14PM" / "04 Nov 2026, 10:29 PM" / "5 Nov 2026 3:14:20 PM"
  let m = s.match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*\.?,?\s+'?(\d{2}|\d{4}),?\s*(?:at\s+)?(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (m) {
    let year = parseInt(m[3], 10);
    if (year < 100) year += 2000;
    const mo = MONTHS[m[2].toLowerCase()];
    if (mo !== undefined) {
      let h = parseInt(m[4], 10);
      const ap = (m[7] || '').toUpperCase();
      if (ap === 'PM' && h < 12) h += 12;
      if (ap === 'AM' && h === 12) h = 0;
      return { ts: istToMs(year, mo, parseInt(m[1], 10), h, parseInt(m[5], 10), m[6] ? parseInt(m[6], 10) : 0), precisionMs: m[6] ? 0 : 60000 };
    }
  }

  // "22-12-2026 14:35:10" / "22/12/2026 2:35 PM"
  m = s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})[ T,]+(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?$/i);
  if (m) {
    let h = parseInt(m[4], 10);
    const ap = (m[7] || '').toUpperCase();
    if (ap === 'PM' && h < 12) h += 12;
    if (ap === 'AM' && h === 12) h = 0;
    return { ts: istToMs(parseInt(m[3], 10), parseInt(m[2], 10) - 1, parseInt(m[1], 10), h, parseInt(m[5], 10), m[6] ? parseInt(m[6], 10) : 0), precisionMs: m[6] ? 0 : 60000 };
  }

  // ISO without a timezone → IST
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (m) {
    return { ts: istToMs(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], m[6] ? +m[6] : 0), precisionMs: m[6] ? 0 : 60000 };
  }

  const t = Date.parse(s);
  return Number.isNaN(t) ? null : { ts: t, precisionMs: 0 };
}

/* ───────────────────────────── transaction normaliser ───────────────────────────── */

// Generic, tolerant normaliser (snake_case and camelCase). Providers with a
// known response shape may pre-map their rows and still reuse this.
function normalizeTxn(raw) {
  if (!isPlainObject(raw)) return null;
  const amount = parseFloat(String(pick(raw, ['amount', 'txnAmount', 'transactionAmount', 'txn_amount', 'amt', 'value']) ?? '').replace(/[^\d.\-]/g, ''));
  const utrRaw = pick(raw, ['utr', 'UTR', 'rrn', 'RRN', 'upiRefId', 'upiRefNo', 'upi_ref_id', 'bankTxnId', 'bank_txn_id', 'referenceId', 'reference_id', 'refId', 'txnId', 'txn_id', 'transactionId', 'id']);
  let utr = utrRaw === undefined ? '' : String(utrRaw).trim();

  // Some gateways put a short internal id in `utr` and the real 12-digit bank
  // reference in `rrn` (or similar). Keep every reference so a customer can
  // paste whichever one their app shows, and prefer the 12-digit one as primary.
  const ids = [];
  for (const k of ['utr', 'UTR', 'rrn', 'RRN', 'upiRefId', 'upiRefNo', 'upi_ref_id', 'bankTxnId', 'bank_txn_id', 'referenceId', 'reference_id', 'refId', 'txnId', 'txn_id', 'transactionId', 'order_id', 'orderId', 'id']) {
    const v = raw[k];
    if ((typeof v === 'string' || typeof v === 'number') && String(v).trim()) {
      const sv = String(v).trim();
      if (!ids.includes(sv)) ids.push(sv);
    }
  }
  const twelve = ids.find((x) => /^\d{12}$/.test(x));
  if (twelve) utr = twelve;

  const dirRaw = pick(raw, ['type', 'direction', 'txnType', 'txn_type', 'transactionType', 'drCr', 'cr_dr', 'flow']);
  let credit;
  if (dirRaw === undefined) {
    credit = raw.isCredit !== false && raw.isDebit !== true;
  } else {
    const d = String(dirRaw);
    credit = /^(cr|credit|credited|received|receive|in|incoming|collect)$/i.test(d) || (/credit|receiv|incoming/i.test(d) && !/debit/i.test(d));
  }

  const statusRaw = pick(raw, ['status', 'txnStatus', 'txn_status', 'transactionStatus', 'state']);
  const successful = statusRaw === undefined || /success|completed|credited|settled|processed|paid/i.test(String(statusRaw));

  const nameRaw = pick(raw, ['payerName', 'payer_name', 'senderName', 'sender_name', 'fromName', 'counterpartyName', 'payer', 'name']);
  const tsInfo = parseTsDetailed(pick(raw, ['timestamp', 'createdAt', 'created_at', 'time', 'date', 'date_string', 'txnTime', 'transactionTime', 'transactionDate', 'datetime', 'updatedAt']));
  return {
    amount,
    utr,
    ids,
    ts: tsInfo ? tsInfo.ts : null,
    tsPrecisionMs: tsInfo ? tsInfo.precisionMs : 0,
    credit,
    successful,
    payerName: typeof nameRaw === 'string' ? nameRaw.slice(0, 60) : null,
  };
}

/* ───────────────────────────────── HTTP helper ───────────────────────────────── */

// One JSON request. Never logs values (OTPs, tokens, mobile numbers) — keys only.
async function callJson({ label, url, method, payload, headers, timeoutMs }) {
  const h = { 'Content-Type': 'application/json', Accept: 'application/json', ...(headers || {}) };
  let res;
  try {
    res = String(method || 'POST').toUpperCase() === 'GET'
      ? await axios.get(url, { headers: h, params: payload, timeout: timeoutMs || 12000, validateStatus: () => true })
      : await axios.post(url, payload, { headers: h, timeout: timeoutMs || 12000, validateStatus: () => true });
  } catch (e) {
    logger.warn(`[${label}] ${url.split('/').pop()} network error: ${e.code || e.message}`);
    return { ok: false, status: 0, network: true, message: `${label} service did not respond. Please try again shortly.`, body: null };
  }
  let body = res.data;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (e) { /* leave as text */ }
  }
  const ok = isSuccessResponse(res.status, body);
  logger.info(`[${label}] ${url.split('/').pop().split('?')[0]} -> HTTP ${res.status} ok=${ok} keys=${isPlainObject(body) ? Object.keys(flatten(body)).join(',') : typeof body}`);
  return { ok, status: res.status, network: false, message: messageOf(body, ok ? 'OK' : `${label} returned HTTP ${res.status}`), body };
}

/* ───────────────────────────── session (de)serialisation ───────────────────────────── */

function encodeSession(session) {
  return encryption.encrypt(JSON.stringify(session));
}

function decodeSession(enc) {
  try {
    const raw = enc ? encryption.decrypt(enc) : null;
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function fmtTime(ts) {
  return ts ? new Date(ts).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) : '—';
}

function toMs(v) {
  return typeof v === 'number' ? v : (Date.parse(v) || 0);
}

// A cancelled/timeout order is still re-checkable for this long (a payment
// made right as checkout expired shouldn't be orphaned).
const LATE_RECONCILE_WINDOW_MS = 30 * 60 * 1000;
const CLOCK_SKEW_MS = 2000;
const NO_TIMESTAMP_MAX_ORDER_AGE_MS = 10 * 60 * 1000;
const LIST_CACHE_TTL_MS = 3000;

// true = definitely after, false = definitely before, null = no usable time.
// A minute-precision time (no seconds) may really be anywhere inside that
// minute, so the END of the minute is what must beat the order's creation.
function isTxnAfterOrder(txn, orderCreatedAt) {
  if (!orderCreatedAt || !txn) return false;
  if (typeof txn.ts !== 'number') return null;
  return txn.ts + (txn.tsPrecisionMs || 0) + CLOCK_SKEW_MS > orderCreatedAt;
}

/* ───────────────────────────── verification service factory ───────────────────────────── */

// cfg: { key:'mobikwik', label:'MobiKwik', engine:'mobikwik_cashier', userField:'mobikwik', client }
function createCashierService(cfg) {
  const { key, label, engine, userField, client } = cfg;
  const accountsField = `${userField}Accounts`;

  // Short per-merchant cache so many concurrent checkout polls / cron runs
  // don't each hit the provider's transaction list.
  const listCache = new Map(); // uid -> { at, limit, promise }

  async function listFor(uid, session, limit, fresh) {
    if (!fresh) {
      const hit = listCache.get(uid);
      if (hit && hit.limit >= limit && Date.now() - hit.at < LIST_CACHE_TTL_MS) return hit.promise;
    }
    const promise = client.listTransactions(session, limit);
    listCache.set(uid, { at: Date.now(), limit, promise });
    if (listCache.size > 500) listCache.clear();
    return promise;
  }

  async function loadSession(payment) {
    const user = await firebaseService.getUser(payment.userId);
    const u = user && user[userField];
    if (!u || !u.isConnected || u.sessionExpired) return null;
    const session = decodeSession(u.session);
    return session ? { user, session } : null;
  }

  // The provider stopped accepting the stored login. Flag it (checkout stops
  // routing to it until the merchant reconnects) and tell the merchant once.
  async function markSessionExpired(uid) {
    try {
      const user = await firebaseService.getUser(uid);
      const u = user && user[userField];
      if (!u || u.sessionExpired) return;
      const updates = { [`${DB_PATHS.USERS}/${uid}/${userField}/sessionExpired`]: true };
      const activeId = Object.entries(user[accountsField] || {}).find(([, a]) => a.isActive)?.[0];
      if (activeId) updates[`${DB_PATHS.USERS}/${uid}/${accountsField}/${activeId}/sessionExpired`] = true;
      await ref().update(updates);
      await notificationService.createNotification(uid, {
        title: `⚠️ ${label} session expired`,
        message: `Your ${label} connection needs a fresh OTP login. Open ${label} Connect and reconnect to keep receiving payments.`,
        type: 'security',
      });
    } catch (e) {
      logger.error(`${label} markSessionExpired error for ${uid}: ${e.message}`);
    }
  }

  const verifyPayment = async (orderId) => {
    const startedAt = Date.now();
    try {
      const payment = await firebaseService.getPayment(orderId);
      if (!payment) return false;

      const isLateReconcile = payment.status === 'cancelled' || payment.status === 'timeout';
      const isRecheckable = payment.status === 'pending' || payment.status === 'ambiguous';
      if (!isRecheckable && !isLateReconcile) return false;
      if (isLateReconcile && Date.now() - toMs(payment.updatedAt) > LATE_RECONCILE_WINDOW_MS) return false;

      const loaded = await loadSession(payment);
      if (!loaded) return false;
      const settings = await firebaseService.getSettings();

      const verificationMode = settings.amountTimeVerificationMode ? 'AMOUNT_TIME' : 'NORMAL';
      const createdAtMs = toMs(payment.createdAt);
      const paymentAmount = parseFloat(payment.amount);

      const result = await listFor(payment.userId, loaded.session, 20, false);
      if (!result.ok) {
        if (result.authFailed) await markSessionExpired(payment.userId);
        return false;
      }
      if (result.data.length === 0) {
        logger.info(`[${label}] verify ${orderId}: provider returned 0 successful credits`);
        return false;
      }

      const orderAgeMs = Date.now() - createdAtMs;
      let latest = null;
      let sameAmount = 0, newerThanOrder = 0;
      for (const t of result.data) {
        if (t.amount !== paymentAmount) continue;
        sameAmount++;
        const after = isTxnAfterOrder(t, createdAtMs);
        if (after === false) continue;
        newerThanOrder++;
        if (after === null && orderAgeMs > NO_TIMESTAMP_MAX_ORDER_AGE_MS) continue; // can't prove it's new → only trust fresh orders
        const claimed = await firebaseService.getPaymentByUtr(t.utr);
        if (claimed && claimed.orderId !== orderId) continue;
        latest = t;
        break;
      }
      if (!latest) {
        const newest = result.data[0] && result.data[0].ts ? new Date(result.data[0].ts).toISOString() : 'n/a';
        logger.info(`[${label}] verify ${orderId}: no match — ${result.data.length} credits, ${sameAmount} with amount ${paymentAmount}, ${newerThanOrder} newer than order (order created ${new Date(createdAtMs).toISOString()}, newest credit ${newest})`);
        return false;
      }

      const txnAmount = latest.amount;
      const txnIdentifier = latest.utr;

      // Ambiguous-match guard: bounded to this merchant's most recent orders.
      const sibSnap = await ref(DB_PATHS.PAYMENTS).orderByChild('userId').equalTo(payment.userId).limitToLast(60).once('value');
      let candidateCount = 0;
      if (sibSnap.exists()) {
        const nowMs = Date.now();
        sibSnap.forEach((child) => {
          const o = child.val();
          if (child.key === orderId) { candidateCount++; return; }
          if (!(o.paymentMethod === key && (o.status === 'pending' || o.status === 'ambiguous') && parseFloat(o.amount) === txnAmount)) return;
          const oCreated = toMs(o.createdAt);
          if (!oCreated || (nowMs - oCreated) > 15 * 60 * 1000) return;
          if (isTxnAfterOrder(latest, oCreated) === false) return;
          candidateCount++;
        });
      }
      if (candidateCount > 1) {
        if (payment.status !== 'ambiguous') {
          await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).update({ status: 'ambiguous', updatedAt: Date.now() });
        }
        await firebaseService.logVerificationAttempt({
          orderId, amount: txnAmount, paymentTime: fmtTime(latest.ts),
          utrMasked: firebaseService.maskIdentifier(txnIdentifier),
          verificationMethod: VERIFICATION_METHOD.AUTO_AMOUNT_TIME, verificationMode,
          result: 'AMBIGUOUS',
          reason: `Multiple currently-open ${label} orders share this amount for the same merchant`,
          processingTimeMs: Date.now() - startedAt,
        });
        return false;
      }

      // Atomically claim the transition so two concurrent polls can never
      // both credit commission / fire webhooks for the same order.
      const claim = await ref(`${DB_PATHS.PAYMENTS}/${orderId}`).transaction((cur) => {
        if (!cur) return;
        const open = cur.status === 'pending' || cur.status === 'ambiguous';
        const late = cur.status === 'cancelled' || cur.status === 'timeout';
        if (!open && !late) return; // already handled elsewhere
        cur.status = 'success';
        cur.utr = latest.utr;
        cur.txnId = latest.utr;
        cur.payerName = latest.payerName || null;
        cur.updatedAt = Date.now();
        return cur;
      });
      if (!claim.committed) {
        const now = await firebaseService.getPayment(orderId);
        return !!now && now.status === 'success';
      }

      logger.info(`${label} Match Found for Order ${orderId}! UTR: ${latest.utr}${isLateReconcile ? ' (late reconciliation — order was ' + payment.status + ')' : ''}`);

      // The merchant's OWN account collected the money directly; it never
      // passes through OrvixPay, so Orvix Cash must NOT be credited (that
      // would double-pay the merchant). Only the Orvix Credit commission
      // below applies.
      const subSnap = await ref(`${DB_PATHS.USER_SUBSCRIPTIONS}/${payment.userId}`).once('value');
      const plan = subSnap.val()?.plan || { walletLimit: 500 };

      if (payment.routingEngine === engine) {
        logger.info(`Order ${orderId}: ${label} cashier routing — money already in merchant's own ${label} account, skipping Orvix Cash credit.`);
      } else {
        try {
          const balance = await walletService.getBalance(payment.userId);
          const credit = Math.min(txnAmount, plan.walletLimit - balance);
          if (credit > 0) await walletService.creditWallet(payment.userId, credit, `Order ${orderId}`);
        } catch (e) {
          logger.error(`Error crediting wallet for ${payment.routingEngine}: ${e.message}`);
        }
      }

      const commissionPct = payment.commissionPercent ?? plan.commissionPercent ?? 5;
      const creditCost = Math.round((txnAmount * commissionPct) / 100 * 100) / 100;
      if (creditCost > 0) {
        try {
          await walletService.debitZapCredit(payment.userId, creditCost, `Commission for Order ${orderId}`);
        } catch (e) {
          logger.error(`Orvix Credit debit failed for order ${orderId}: ${e.message}`);
        }
      }

      webhookService.notifyUserWebhooks(payment.userId, 'order.success', {
        order_id: orderId, status: 'success', amount: txnAmount, utr: latest.utr, payer_name: latest.payerName || null,
      }).catch(() => {});

      if (payment.linkId) await firebaseService.incrementPaymentLinkStats(payment.linkId, txnAmount);

      let title = isLateReconcile ? '💰 Late Payment Reconciled' : `💰 Payment Received via ${label}`;
      let message = isLateReconcile
        ? `₹${txnAmount} arrived after checkout had expired and was still matched to Order: ${orderId}.`
        : `₹${txnAmount} received in your ${label} account. Order: ${orderId}`;
      if (payment.storeId && payment.productId) {
        try {
          const productSnap = await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).once('value');
          const productData = productSnap.val();
          if (productData) {
            title = '🛍️ Product Sold!';
            message = `"${productData.title || 'Product'}" sold for ₹${txnAmount} via ${label}. Order: ${orderId}`;
            await ref(`${DB_PATHS.STORES}/${payment.userId}/products/${payment.productId}`).update({
              salesCount: (productData.salesCount || 0) + 1,
              totalCollected: (productData.totalCollected || 0) + txnAmount,
              lastSoldAt: Date.now(),
            });
          }
        } catch (e) {
          logger.warn(`Product stats update failed for ${orderId}: ${e.message}`);
        }
      } else if (payment.linkId) {
        title = '💰 Payment Received via Link';
        message = `₹${txnAmount} received via your payment link (${label}). Order: ${orderId}`;
      }

      await notificationService.createNotification(payment.userId, { title, message, type: 'payment' });

      await firebaseService.logVerificationAttempt({
        orderId, amount: txnAmount, paymentTime: fmtTime(latest.ts),
        utrMasked: firebaseService.maskIdentifier(txnIdentifier),
        verificationMethod: VERIFICATION_METHOD.AUTO_AMOUNT_TIME, verificationMode,
        result: 'VERIFIED',
        reason: `Amount matched a ${label} credit that arrived after the order was created`,
        processingTimeMs: Date.now() - startedAt,
      });

      return true;
    } catch (err) {
      logger.error(`${label} verification error for ${orderId}: ${err.message}`);
      return false;
    }
  };

  // Manual "I paid, here's my UTR" check.
  async function checkUtrForOrder(orderId, identifier) {
    const startedAt = Date.now();
    try {
      const payment = await firebaseService.getPayment(orderId);
      if (!payment) return false;

      const loaded = await loadSession(payment);
      if (!loaded) return false;
      const settings = await firebaseService.getSettings();
      const verificationMode = settings.amountTimeVerificationMode ? 'AMOUNT_TIME' : 'NORMAL';

      const result = await listFor(payment.userId, loaded.session, 40, true);
      if (!result.ok) {
        if (result.authFailed) await markSessionExpired(payment.userId);
        return false;
      }

      const paymentAmount = parseFloat(payment.amount);
      const wanted = String(identifier || '').trim();
      const createdAtMs = toMs(payment.createdAt);

      let utrSeen = false, amountOk = false;
      const wantedLc = wanted.toLowerCase();
      const refMatches = (t) => t.utr.toLowerCase() === wantedLc || (Array.isArray(t.ids) && t.ids.some((x) => x.toLowerCase() === wantedLc));
      for (const txn of result.data) {
        if (refMatches(txn)) { utrSeen = true; amountOk = txn.amount === paymentAmount; }
        if (!refMatches(txn) || txn.amount !== paymentAmount) continue;
        // Even a typed UTR can't claim a payment that predates the order.
        if (isTxnAfterOrder(txn, createdAtMs) === false) continue;
        const claimed = await firebaseService.getPaymentByUtr(txn.utr);
        if (claimed && claimed.orderId !== orderId) continue;

        await firebaseService.logVerificationAttempt({
          orderId, amount: paymentAmount, paymentTime: fmtTime(txn.ts),
          utrMasked: firebaseService.maskIdentifier(wanted),
          verificationMethod: VERIFICATION_METHOD.MANUAL_UTR, verificationMode,
          result: 'VERIFIED',
          reason: `User-submitted UTR matched a ${label} transaction record`,
          processingTimeMs: Date.now() - startedAt,
        });
        return true;
      }
      logger.info(`[${label}] manual UTR ${orderId}: not matched — ${result.data.length} credits fetched, utrFound=${utrSeen}, amountEqual=${amountOk}, orderCreated ${new Date(createdAtMs).toISOString()}`);
      return false;
    } catch (err) {
      logger.error(`${label} checkUtrForOrder error for ${orderId}: ${err.message}`);
      return false;
    }
  }

  // Non-mutating peek for the checkout page's "Refresh" button — only ever
  // returns something for THIS order's exact amount.
  async function peekLatestTransaction(orderId) {
    try {
      const payment = await firebaseService.getPayment(orderId);
      if (!payment) return null;
      const loaded = await loadSession(payment);
      if (!loaded) return null;

      const createdAtMs = toMs(payment.createdAt);
      const result = await listFor(payment.userId, loaded.session, 10, false);
      if (!result.ok) return null;

      const paymentAmount = parseFloat(payment.amount);
      const latest = result.data.find((t) => t.amount === paymentAmount && isTxnAfterOrder(t, createdAtMs) === true);
      if (!latest) return null;
      return { amount: latest.amount, payerName: latest.payerName || null };
    } catch (err) {
      logger.error(`${label} peekLatestTransaction error for ${orderId}: ${err.message}`);
      return null;
    }
  }

  // Read-only explanation of why an order is (not) matching. Never changes
  // anything. Exposed only through the CRON_SECRET-protected /api/cron/debug-order.
  async function diagnose(orderId) {
    const out = { provider: label, orderId };
    try {
      const payment = await firebaseService.getPayment(orderId);
      if (!payment) return { ...out, error: 'order not found' };
      const createdAtMs = toMs(payment.createdAt);
      out.order = {
        status: payment.status, amount: payment.amount, paymentMethod: payment.paymentMethod, routingEngine: payment.routingEngine,
        createdAt: createdAtMs ? new Date(createdAtMs).toISOString() : null, ageSec: createdAtMs ? Math.round((Date.now() - createdAtMs) / 1000) : null,
      };
      if (payment.paymentMethod !== key) out.problem = `Order paymentMethod is "${payment.paymentMethod}", not "${key}" — it was not routed through ${label}.`;
      const user = await firebaseService.getUser(payment.userId);
      const u = user && user[userField];
      out.merchantConnection = { connected: !!(u && u.isConnected), hasSession: !!(u && u.session), sessionExpired: !!(u && u.sessionExpired), apiRoutingEngine: user && user.apiRoutingEngine };
      const loaded = await loadSession(payment);
      out.sessionLoaded = !!loaded;
      if (!loaded) { out.problem = out.problem || `No usable ${label} session for this merchant (not connected, expired, or unreadable).`; return out; }
      const r = await client.listTransactions(loaded.session, 40);
      out.list = { ok: r.ok, authFailed: !!r.authFailed, message: r.message || null, count: r.data ? r.data.length : 0 };
      const amount = parseFloat(payment.amount);
      out.credits = [];
      for (const t of (r.data || []).slice(0, 15)) {
        const after = isTxnAfterOrder(t, createdAtMs);
        const claimed = t.utr ? await firebaseService.getPaymentByUtr(t.utr) : null;
        out.credits.push({
          amount: t.amount, amountEqual: t.amount === amount, utr: t.utr, ids: t.ids,
          time: t.ts ? new Date(t.ts).toISOString() : null, timeIST: fmtTime(t.ts), afterOrder: after,
          claimedByOtherOrder: !!(claimed && claimed.orderId !== orderId), payer: t.payerName,
        });
      }
      const wouldMatch = out.credits.find((c) => c.amountEqual && c.afterOrder !== false && !c.claimedByOtherOrder);
      out.wouldMatch = !!wouldMatch;
      if (!out.problem) {
        out.problem = wouldMatch ? 'A matching credit exists — check for several open orders of the same amount (ambiguous) or run verify again.'
          : (out.credits.some((c) => c.amountEqual) ? 'Same-amount credit exists but it is OLDER than the order or already claimed.' : `No credit of ₹${amount} in the ${label} list.`);
      }
      return out;
    } catch (e) {
      return { ...out, error: e.message };
    }
  }

  return {
    verifyPayment,
    checkUtrForOrder,
    peekLatestTransaction,
    diagnose,
    // used by the controller
    client,
    encodeSession,
    decodeSession,
    markSessionExpired,
    fmtTime,
  };
}

module.exports = {
  createCashierService,
  // shared helpers for provider clients
  callJson, pick, isPlainObject, flatten, extractFields, findArray, messageOf, authFailure,
  normalizeTxn, parseTsDetailed, encodeSession, decodeSession, fmtTime,
};

};

// ---- controllers/cashierController.js ----
__mods[112]=function(module,exports){
// controllers/cashierController.js
//
// Multi-account connect controller shared by MobiKwik and Paytm (the
// counterpart of naviController.js). The merchant proves ownership with an
// OTP sent to their own registered mobile number.
//
//   POST /accounts/add     { mobile, consent:true }  -> provider sends an OTP
//   POST /accounts/verify  { cashierId, otp }        -> login stored, UPI ID fetched,
//                                                       first account auto-activates
//   POST /accounts/resend  { cashierId }             -> new OTP (cooldown + hourly cap)
//   POST /accounts/activate | /accounts/remove | /disconnect
//   GET  /accounts | /status | /history
//
// Storage: user.<key>Accounts = { <cashierId>: { upiId, mobile, session
// (encrypted JSON), pending (encrypted JSON, only while an OTP is open),
// isVerified, isActive, sessionExpired, consentAt, createdAt } }
// The single active account is mirrored to user.<key> (the object every
// payment-routing controller reads) and routing is switched to the engine.
//
// Safety: explicit consent box; OTPs / session tokens are never logged or
// returned to the browser; OTP sends are rate limited; wrong OTP attempts
// are capped; the provider is told to log out on remove / disconnect.
const encryption = __load(104);
const response = __load(34);
const firebaseService = __load(85);
const { ref } = __load(33);
const { DB_PATHS } = __load(0);
const logger = __load(105);

const MAX_ACCOUNTS = 3;
const OTP_VALID_MS = 10 * 60 * 1000;
const OTP_RESEND_COOLDOWN_MS = 30 * 1000;
const OTP_MAX_SENDS_PER_HOUR = 5;
const OTP_MAX_WRONG_ATTEMPTS = 5;
const MOBILE_RE = /^[6-9]\d{9}$/;

const maskMobile = (m) => (m ? `${String(m).slice(0, 2)}******${String(m).slice(-2)}` : '');

function generateCashierId(existingIds) {
  let id;
  do {
    id = String(Math.floor(1000 + Math.random() * 9000));
  } while (existingIds.includes(id));
  return id;
}

// cfg: { key, label, engine, userField, service }
module.exports = function createCashierController(cfg) {
  const { label, engine, userField, service } = cfg;
  const accountsField = `${userField}Accounts`;
  const { client, encodeSession, decodeSession, fmtTime } = service;

  // A verified account with no stored session (e.g. an old Paytm "Merchant ID"
  // account from before OTP login existed) is treated as expired: it must be
  // reconnected with an OTP before checkout will use it.
  const isExpired = (a) => !!a.sessionExpired || (!!a.isVerified && !a.session);
  const isLive = (a) => !!a.isVerified && !!a.session && !a.sessionExpired;

  async function syncActiveAccountToLegacyField(uid, accounts, switchRouting) {
    const activeEntry = Object.entries(accounts || {}).find(([, acc]) => acc.isActive);

    if (!activeEntry) {
      await ref(`${DB_PATHS.USERS}/${uid}/${userField}`).remove();
      const user = await firebaseService.getUser(uid);
      if (user?.apiRoutingEngine === engine) {
        await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: 'wallet' });
      }
      return;
    }

    const [, acc] = activeEntry;
    await ref(`${DB_PATHS.USERS}/${uid}/${userField}`).set({
      upiId: acc.upiId || null,
      mobile: acc.mobile || null,
      session: acc.session || null,
      sessionExpired: isExpired(acc),
      isConnected: true,
      connectedAt: acc.connectedAt || acc.createdAt || Date.now(),
    });
    if (switchRouting) {
      await ref(`${DB_PATHS.USERS}/${uid}`).update({ apiRoutingEngine: engine });
    }
  }

  // Sends (or re-sends) an OTP for one account, enforcing cooldown + hourly cap.
  async function sendOtpForAccount(uid, cashierId, mobile) {
    const accRef = ref(`${DB_PATHS.USERS}/${uid}/${accountsField}/${cashierId}`);
    const snap = await accRef.once('value');
    const acc = snap.val() || {};
    const now = Date.now();

    if (acc.otpSentAt && now - acc.otpSentAt < OTP_RESEND_COOLDOWN_MS) {
      const wait = Math.ceil((OTP_RESEND_COOLDOWN_MS - (now - acc.otpSentAt)) / 1000);
      return { ok: false, status: 429, message: `Please wait ${wait}s before requesting another OTP.`, retryAfterSec: wait };
    }
    let windowStart = acc.otpWindowStart || now;
    let sendCount = acc.otpSendCount || 0;
    if (now - windowStart > 60 * 60 * 1000) { windowStart = now; sendCount = 0; }
    if (sendCount >= OTP_MAX_SENDS_PER_HOUR) {
      return { ok: false, status: 429, message: 'Too many OTP requests. Please try again after an hour.' };
    }

    const result = await client.requestOtp(mobile);
    if (!result.ok) {
      return { ok: false, status: 400, message: result.message || `${label} could not send the OTP. Check the number and try again.` };
    }

    await accRef.update({
      pending: encryption.encrypt(JSON.stringify({ fields: result.fields || {}, expiresAt: now + OTP_VALID_MS, attempts: 0 })),
      otpSentAt: now,
      otpWindowStart: windowStart,
      otpSendCount: sendCount + 1,
    });
    return { ok: true, resendAfterSec: OTP_RESEND_COOLDOWN_MS / 1000 };
  }

  const getAccounts = async (req, res) => {
    try {
      const user = await firebaseService.getUser(req.user.uid);
      const accounts = user?.[accountsField] || {};

      const list = Object.entries(accounts).map(([cashierId, acc]) => ({
        cashierId,
        upiId: acc.upiId || null,
        mobile: acc.mobile,
        isVerified: !!acc.isVerified,
        isActive: !!acc.isActive,
        sessionExpired: isExpired(acc),
        createdAt: acc.createdAt || 0,
        // session / pending OTP state are intentionally never sent to the browser.
      })).sort((a, b) => a.createdAt - b.createdAt);

      return response.success(res, `${label} accounts fetched`, {
        accounts: list,
        maxAccounts: MAX_ACCOUNTS,
        canAddMore: list.length < MAX_ACCOUNTS,
      });
    } catch (err) {
      logger.error(`Get ${label} Accounts Error:`, err.message);
      return response.serverError(res, err.message);
    }
  };

  // Step 1: mobile + consent -> OTP. Saved immediately as Inactive / unverified.
  const addAccountBasic = async (req, res) => {
    try {
      const mobile = String(req.body.mobile || '').trim();
      if (!MOBILE_RE.test(mobile)) {
        return response.error(res, `Enter the valid 10-digit mobile number registered with your ${label} account`, 400);
      }
      if (req.body.consent !== true) {
        return response.error(res, `Please confirm that this is your own ${label} account and you allow OrvixPay to read its incoming payments.`, 400);
      }

      const user = await firebaseService.getUser(req.user.uid);
      const accounts = user?.[accountsField] || {};
      const existingIds = Object.keys(accounts);

      // Same number already saved: reuse it only if it still needs an OTP
      // (never finished verifying, or its login expired).
      const sameMobile = existingIds.find((id) => accounts[id].mobile === mobile);
      if (sameMobile && isLive(accounts[sameMobile])) {
        return response.error(res, `This ${label} number is already connected.`, 400);
      }
      if (!sameMobile && existingIds.length >= MAX_ACCOUNTS) {
        return response.error(res, `You can connect up to ${MAX_ACCOUNTS} ${label} accounts. Remove one before adding another.`, 400);
      }

      const cashierId = sameMobile || generateCashierId(existingIds);
      const isNew = !sameMobile;
      if (isNew) {
        await ref(`${DB_PATHS.USERS}/${req.user.uid}/${accountsField}/${cashierId}`).set({
          mobile,
          upiId: null,
          session: null,
          isVerified: false,
          isActive: false,
          consentAt: Date.now(),
          createdAt: Date.now(),
        });
      } else {
        await ref(`${DB_PATHS.USERS}/${req.user.uid}/${accountsField}/${cashierId}`).update({ consentAt: Date.now() });
      }

      const sent = await sendOtpForAccount(req.user.uid, cashierId, mobile);
      if (!sent.ok) {
        if (isNew) await ref(`${DB_PATHS.USERS}/${req.user.uid}/${accountsField}/${cashierId}`).remove();
        return response.error(res, sent.message, sent.status || 400);
      }

      await firebaseService.logActivity(req.user.uid, `${userField.toUpperCase()}_OTP_REQUESTED`, { cashierId, mobile: maskMobile(mobile) });
      return response.success(res, `OTP sent to ${maskMobile(mobile)}`, {
        cashierId, maskedMobile: maskMobile(mobile), resendAfterSec: sent.resendAfterSec,
      });
    } catch (err) {
      logger.error(`Add ${label} Account (basic) Error:`, err.message);
      return response.serverError(res, err.message);
    }
  };

  const resendOtp = async (req, res) => {
    try {
      const { cashierId } = req.body;
      if (!cashierId) return response.error(res, 'cashierId is required', 400);

      const user = await firebaseService.getUser(req.user.uid);
      const acc = user?.[accountsField]?.[cashierId];
      if (!acc) return response.error(res, 'Account not found', 404);

      const sent = await sendOtpForAccount(req.user.uid, cashierId, acc.mobile);
      if (!sent.ok) return response.error(res, sent.message, sent.status || 400);
      return response.success(res, `OTP sent to ${maskMobile(acc.mobile)}`, {
        cashierId, maskedMobile: maskMobile(acc.mobile), resendAfterSec: sent.resendAfterSec,
      });
    } catch (err) {
      logger.error(`Resend ${label} OTP Error:`, err.message);
      return response.serverError(res, err.message);
    }
  };

  // Step 2: OTP -> login. The merchant's first verified account auto-activates.
  const verifyAccount = async (req, res) => {
    try {
      const cashierId = req.body.cashierId;
      const otp = String(req.body.otp || '').trim();
      if (!cashierId || !otp) return response.error(res, 'OTP is required', 400);
      if (!/^\d{4,8}$/.test(otp)) return response.error(res, 'Enter the numeric OTP you received', 400);

      const user = await firebaseService.getUser(req.user.uid);
      const accounts = user?.[accountsField] || {};
      const acc = accounts[cashierId];
      if (!acc) return response.error(res, 'Account not found', 404);

      let pending = null;
      try { pending = acc.pending ? JSON.parse(encryption.decrypt(acc.pending)) : null; } catch (e) { pending = null; }
      if (!pending || Date.now() > pending.expiresAt) {
        return response.error(res, 'This OTP has expired. Tap "Resend OTP" to get a new one.', 400);
      }
      if (pending.attempts >= OTP_MAX_WRONG_ATTEMPTS) {
        return response.error(res, 'Too many wrong attempts. Tap "Resend OTP" to get a new one.', 400);
      }

      // Count the attempt BEFORE calling the provider so a failed/slow call can't be retried for free.
      pending.attempts += 1;
      const accRef = ref(`${DB_PATHS.USERS}/${req.user.uid}/${accountsField}/${cashierId}`);
      await accRef.update({ pending: encryption.encrypt(JSON.stringify(pending)) });

      const login = await client.validateOtp(acc.mobile, otp, pending.fields);
      if (!login.ok) {
        const left = OTP_MAX_WRONG_ATTEMPTS - pending.attempts;
        return response.error(res, `${login.message || 'Invalid OTP'}${left > 0 ? ` (${left} attempt${left === 1 ? '' : 's'} left)` : ''}`, 400);
      }

      const upi = await client.getUpi(login.session);
      if (!upi.ok) {
        await client.logout(login.session);
        return response.error(res, upi.message || `Logged in, but your ${label} UPI ID could not be fetched. Please try again.`, 400);
      }

      // First healthy account auto-activates; if a DIFFERENT healthy account is
      // already in use, this one stays Inactive until the merchant toggles it.
      const otherHealthyActive = Object.entries(accounts).some(
        ([id, a]) => id !== cashierId && a.isActive && isLive(a)
      );
      const willBeActive = !otherHealthyActive;

      await accRef.update({
        session: encodeSession(login.session),
        upiId: upi.upiId,
        pending: null,
        isVerified: true,
        isActive: willBeActive,
        sessionExpired: false,
        connectedAt: Date.now(),
        mid: null, // legacy Paytm Merchant-ID field, no longer used
      });

      const updatedUser = await firebaseService.getUser(req.user.uid);
      await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.[accountsField] || {}, willBeActive);
      await firebaseService.logActivity(req.user.uid, `${userField.toUpperCase()}_ACCOUNT_CONNECTED`, { cashierId, mobile: maskMobile(acc.mobile) });

      return response.success(res, `${label} account connected successfully`, { upiId: upi.upiId });
    } catch (err) {
      logger.error(`Verify ${label} Account Error:`, err.message);
      return response.serverError(res, 'Verification failed: ' + err.message);
    }
  };

  // Explicit single-active toggle, enforced server-side.
  const setActiveAccount = async (req, res) => {
    try {
      const { cashierId } = req.body;
      if (!cashierId) return response.error(res, 'cashierId is required', 400);

      const user = await firebaseService.getUser(req.user.uid);
      const accounts = user?.[accountsField] || {};
      if (!accounts[cashierId]) return response.error(res, 'Account not found', 404);
      if (!accounts[cashierId].isVerified) {
        return response.error(res, `Verify this account with the ${label} OTP before activating it.`, 400);
      }
      if (isExpired(accounts[cashierId])) {
        return response.error(res, `This ${label} login has expired. Reconnect it with a new OTP first.`, 400);
      }

      const updates = {};
      Object.keys(accounts).forEach((id) => {
        updates[`${accountsField}/${id}/isActive`] = (id === cashierId);
      });
      await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update(updates);

      const updatedUser = await firebaseService.getUser(req.user.uid);
      await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.[accountsField] || {}, true);

      return response.success(res, `Active ${label} account updated`);
    } catch (err) {
      logger.error(`Set Active ${label} Account Error:`, err.message);
      return response.serverError(res, err.message);
    }
  };

  const removeAccount = async (req, res) => {
    try {
      const { cashierId } = req.body;
      if (!cashierId) return response.error(res, 'cashierId is required', 400);

      const user = await firebaseService.getUser(req.user.uid);
      const session = decodeSession(user?.[accountsField]?.[cashierId]?.session);
      if (session) await client.logout(session); // best effort — invalidate the stored login on the provider's side

      await ref(`${DB_PATHS.USERS}/${req.user.uid}/${accountsField}/${cashierId}`).remove();

      const updatedUser = await firebaseService.getUser(req.user.uid);
      await syncActiveAccountToLegacyField(req.user.uid, updatedUser?.[accountsField] || {}, false);
      await firebaseService.logActivity(req.user.uid, `${userField.toUpperCase()}_ACCOUNT_REMOVED`, { cashierId });

      return response.success(res, 'Account removed');
    } catch (err) {
      logger.error(`Remove ${label} Account Error:`, err.message);
      return response.serverError(res, err.message);
    }
  };

  const getStatus = async (req, res) => {
    try {
      const user = await firebaseService.getUser(req.user.uid);
      const u = user?.[userField];

      if (u && u.isConnected) {
        const expired = !!u.sessionExpired || !u.session;
        return response.success(res, `${label} is connected`, {
          isConnected: !expired,
          sessionExpired: expired,
          upiId: u.upiId,
          mobile: u.mobile,
        });
      }

      return response.success(res, `${label} is disconnected`, { isConnected: false });
    } catch (err) {
      logger.error(`Get ${label} Status Error:`, err.message);
      return response.serverError(res, err.message);
    }
  };

  const disconnect = async (req, res) => {
    try {
      const user = await firebaseService.getUser(req.user.uid);
      const session = decodeSession(user?.[userField]?.session);
      if (session) await client.logout(session);

      await ref(`${DB_PATHS.USERS}/${req.user.uid}/${userField}`).remove();
      if (user?.apiRoutingEngine === engine) {
        await ref(`${DB_PATHS.USERS}/${req.user.uid}`).update({ apiRoutingEngine: 'wallet' });
      }
      await firebaseService.logActivity(req.user.uid, `${userField.toUpperCase()}_DISCONNECTED`, { routingResetTo: 'wallet' });
      return response.success(res, `${label} disconnected successfully`);
    } catch (err) {
      logger.error(`Disconnect ${label} Error:`, err.message);
      return response.serverError(res, err.message);
    }
  };

  // Live transaction history for the Connect page (incoming payments only).
  const getHistory = async (req, res) => {
    try {
      const user = await firebaseService.getUser(req.user.uid);
      const u = user?.[userField];

      if (!u || !u.isConnected) {
        return response.error(res, `${label} is not connected. Please connect first.`, 400);
      }
      if (u.sessionExpired || !u.session) {
        return response.error(res, `Your ${label} login has expired. Reconnect with a new OTP.`, 400);
      }
      const session = decodeSession(u.session);
      if (!session) {
        return response.error(res, `Stored ${label} login could not be read. Please reconnect ${label}.`, 400);
      }

      const result = await client.listTransactions(session, 15);
      if (!result.ok) {
        if (result.authFailed) await service.markSessionExpired(req.user.uid);
        return response.error(res, result.message || `Failed to fetch transactions from ${label}.`, 400);
      }

      return response.success(res, 'History fetched', result.data.map((t) => ({
        amount: t.amount,
        utr: t.utr,
        payerName: t.payerName || null,
        datetime: fmtTime(t.ts),
      })));
    } catch (err) {
      logger.error(`Fetch ${label} History Error:`, err.message);
      return response.serverError(res, 'Error fetching history: ' + err.message);
    }
  };

  return {
    getAccounts,
    addAccountBasic,
    resendOtp,
    verifyAccount,
    setActiveAccount,
    removeAccount,
    getStatus,
    disconnect,
    getHistory,
  };
};

};

// ---- services/mobikwikService.js ----
__mods[113]=function(module,exports){
// services/mobikwikService.js
//
// MobiKwik cashier. Client for the "MobiKwik Merchant & UPI Integration
// Suite" (request_otp.php, validate_otp.php, get-upi.php, transactions.php,
// details.php, logout.php). All matching / commission / webhook logic lives
// in cashierKit.js — this file is only the API client.
//
// Env (optional): MOBIKWIK_API_BASE  (default https://demo.4qrcode.in/mobikwik-upi)
const kit = __load(111);
const logger = __load(105);

const BASE = (process.env.MOBIKWIK_API_BASE || 'https://demo.4qrcode.in/mobikwik-upi').replace(/\/+$/, '');
const TIMEOUT_MS = 15000; // transactions.php enriches every row, so it can be slow

const { pick, isPlainObject, flatten, extractFields, findArray, authFailure, callJson, parseTsDetailed } = kit;

async function call(endpoint, payload, session) {
  const headers = {};
  const auth = session && (session.authorization || (session.hash_id && session.token ? `${session.hash_id}.${session.token}` : null));
  if (auth) headers.Authorization = String(auth);
  return callJson({ label: 'MobiKwik', url: `${BASE}/${endpoint}`, method: 'POST', payload, headers, timeoutMs: TIMEOUT_MS });
}

function authPayload(session) {
  const auth = session && (session.authorization || (session.hash_id && session.token ? `${session.hash_id}.${session.token}` : null));
  return { mobile_number: session && session.mobile, authorization: auth, authToken: auth };
}

// transactions.php rows: { utr, rrn, amount, type:'CREDIT', status:'SUCCESS', payer_name,
// payer_vpa, payee_vpa, timestamp:"5 Nov '26 at 3:14PM" }
// details.php rows:      { utr, amount, status, sender_name, sender_vpa, receiver_vpa, timestamp(ms) }
function normalizeRow(raw, myVpa) {
  if (!isPlainObject(raw)) return null;
  const amount = parseFloat(String(pick(raw, ['amount', 'amount_in_paise']) ?? '').replace(/[^\d.\-]/g, ''));
  const utr = String(pick(raw, ['utr', 'rrn']) ?? '').trim();

  let credit;
  if (raw.type !== undefined) {
    credit = /credit/i.test(String(raw.type)) && !/debit/i.test(String(raw.type));
  } else if (raw.receiver_vpa && myVpa) {
    credit = String(raw.receiver_vpa).toLowerCase() === String(myVpa).toLowerCase();
  } else {
    credit = true;
  }
  const successful = raw.status === undefined || /success|completed|credited|settled/i.test(String(raw.status));
  const t = parseTsDetailed(pick(raw, ['timestamp', 'date_string']));
  const nameRaw = pick(raw, ['payer_name', 'sender_name', 'payer_vpa', 'sender_vpa']);
  const ids = ['utr', 'rrn', 'txn_id', 'order_id'].map((k) => raw[k]).filter((v) => v !== undefined && v !== null && String(v).trim()).map((v) => String(v).trim());
  return {
    amount, utr, ids,
    ts: t ? t.ts : null,
    tsPrecisionMs: t ? t.precisionMs : 0,
    credit, successful,
    payerName: typeof nameRaw === 'string' ? nameRaw.slice(0, 60) : null,
  };
}

const client = {
  async requestOtp(mobile) {
    const res = await call('request_otp.php', { mobile_number: mobile }, null);
    if (!res.ok) return { ok: false, message: res.message, fields: {} };
    const f = flatten(res.body);
    const otpId = pick(f, ['otp_id', 'otpId']);
    if (!otpId) return { ok: false, message: 'MobiKwik did not return an OTP session. Please try again.', fields: {} };
    return { ok: true, message: res.message, fields: { otp_id: String(otpId) } };
  },

  async validateOtp(mobile, otp, pendingFields) {
    const res = await call('validate_otp.php', { mobile_number: mobile, otp, otp_id: pendingFields && pendingFields.otp_id }, null);
    if (!res.ok) return { ok: false, message: res.message };
    const f = flatten(res.body);
    const authorization = pick(f, ['authorization']) || (f.hash_id && f.token ? `${f.hash_id}.${f.token}` : null);
    if (!authorization) return { ok: false, message: 'MobiKwik login succeeded but returned no session token.' };
    return {
      ok: true,
      session: { mobile, authorization: String(authorization), hash_id: f.hash_id || null, token: f.token || null, vpa: f.vpa || null },
    };
  },

  async getUpi(session) {
    const res = await call('get-upi.php', authPayload(session), session);
    if (res.ok) {
      const vpa = pick(flatten(res.body), ['vpa', 'upiId', 'upi_id']);
      if (typeof vpa === 'string' && vpa.includes('@')) return { ok: true, upiId: vpa.trim() };
    }
    // validate_otp.php already returns the VPA — use it if the profile call failed.
    if (session && typeof session.vpa === 'string' && session.vpa.includes('@')) return { ok: true, upiId: session.vpa.trim() };
    return { ok: false, authFailed: authFailure(res), message: res.ok ? 'Could not read a UPI ID from your MobiKwik account.' : res.message };
  },

  async listTransactions(session, limit = 20) {
    let res = await call('transactions.php', { ...authPayload(session), limit }, session);
    let rows = res.ok ? findArray(res.body) : [];
    // Fallback: details.php (slower, but has epoch timestamps) when the passbook call fails.
    if (!res.ok && !authFailure(res)) {
      const alt = await call('details.php', { ...authPayload(session), limit: Math.min(limit, 20) }, session);
      if (alt.ok) { res = alt; rows = findArray(alt.body); }
    }
    if (!res.ok) return { ok: false, authFailed: authFailure(res), network: res.network, message: res.message, data: [] };
    const data = rows.map((r) => normalizeRow(r, session && session.vpa)).filter((t) => t && t.utr && t.amount > 0 && t.credit && t.successful);
    data.sort((a, b) => (b.ts || 0) - (a.ts || 0));
    return { ok: true, data };
  },

  async logout(session) {
    try { await call('logout.php', { ...authPayload(session), mobile: session && session.mobile }, session); } catch (e) { logger.warn('[MobiKwik] logout failed (ignored)'); }
  },
};

module.exports = kit.createCashierService({
  key: 'mobikwik', label: 'MobiKwik', engine: 'mobikwik_cashier', userField: 'mobikwik', client,
});

};

// ---- controllers/mobikwikController.js ----
__mods[114]=function(module,exports){
// controllers/mobikwikController.js — MobiKwik Connect (see cashierController.js)
module.exports = __load(112)({
  key: 'mobikwik', label: 'MobiKwik', engine: 'mobikwik_cashier', userField: 'mobikwik', service: __load(113),
});

};

// ---- routes/mobikwik.js ----
__mods[115]=function(module,exports){
// routes/mobikwik.js
const express = require('express');
const router = express.Router();
const c = __load(114);
const { authenticate, blockIfBanned } = __load(37);

router.get('/accounts', authenticate, blockIfBanned, c.getAccounts);
router.post('/accounts/add', authenticate, blockIfBanned, c.addAccountBasic);
router.post('/accounts/resend', authenticate, blockIfBanned, c.resendOtp);
router.post('/accounts/verify', authenticate, blockIfBanned, c.verifyAccount);
router.post('/accounts/activate', authenticate, blockIfBanned, c.setActiveAccount);
router.post('/accounts/remove', authenticate, blockIfBanned, c.removeAccount);

router.get('/status', authenticate, blockIfBanned, c.getStatus);
router.post('/disconnect', authenticate, blockIfBanned, c.disconnect);

// Live incoming-transaction history
router.get('/history', authenticate, blockIfBanned, c.getHistory);

module.exports = router;

};

// ---- utils/cashierVerifier.js ----
__mods[116]=function(module,exports){
// utils/cashierVerifier.js
//
// ONE place that maps an order's paymentMethod to the service that verifies
// it, and a "is this cashier really usable right now" check for the
// session-based cashiers (MobiKwik / Paytm). A stored login that is missing
// or flagged expired is NOT usable (checkout would never verify).
function forMethod(method) {
  switch (method) {
    case 'amazon': return __load(80);
    case 'navi': return __load(108);
    case 'mobikwik': return __load(113);
    case 'paytm': return __load(90);
    default: return __load(83); // FamPay
  }
}

function forPayment(payment) {
  return forMethod(payment && payment.paymentMethod);
}

// key: 'mobikwik' | 'paytm'
function sessionReady(user, key) {
  const u = user && user[key];
  return !!(u && u.isConnected && u.session && !u.sessionExpired);
}

// Engines whose money lands DIRECTLY in the merchant's own account — never
// credit Orvix Cash for these.
const DIRECT_ENGINES = ['cashier', 'system_cashier', 'amazon_cashier', 'navi_cashier', 'mobikwik_cashier', 'paytm_cashier'];

module.exports = { forMethod, forPayment, sessionReady, DIRECT_ENGINES };

};

module.exports=__load(77);
