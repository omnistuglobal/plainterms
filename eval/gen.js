'use strict';
/* Generates the document corpus from the hand-written templates.

   Four variants per template, slot-filled with values drawn from fixed pools by
   a seeded generator, so the corpus is identical on every machine and every run.
   Variants of one template share its id in `template`, which is what the
   evaluation groups by: a variant can never be on both sides of a split. */

const fs = require('node:fs');
const path = require('node:path');

const TEMPLATES = [
  ...require('./corpus/templates-ab.js'),
  ...require('./corpus/templates-cde.js')
];

const VARIANTS_PER_TEMPLATE = 4;

const NAMES = ['Rakesh Sharma', 'Sunita Devi', 'Mohammed Irfan', 'Priya Nair', 'Arjun Patil',
  'Kavita Joshi', 'S. Venkatesh', 'Farhan Qureshi', 'Meena Kumari', 'Dilip Barua',
  'Anita Rathore', 'Joseph Mathew', 'Rekha Yadav', 'Harpreet Singh', 'Nandini Rao'];
const CITIES = ['Kanpur', 'Coimbatore', 'Guwahati', 'Nagpur', 'Patna', 'Surat', 'Indore',
  'Ludhiana', 'Vijayawada', 'Ranchi', 'Bhopal', 'Kochi'];
const BANKS = ['State Bank of India', 'Bank of Baroda', 'Punjab National Bank', 'Canara Bank',
  'Union Bank of India', 'Indian Overseas Bank'];
const HOSPS = ['District Civil Hospital', 'Sahyadri General Hospital', 'Netaji Subhash Medical College',
  'Lokmanya Tilak Municipal Hospital', 'Gandhi Memorial Hospital'];
const MUNIS = ['Nagar Nigam', 'Pune Municipal', 'Nagpur Municipal', 'Indore Municipal'];
const DISCOMS = ['Madhya Pradesh Paschim Kshetra Vidyut Vitaran Co. Ltd', 'Tamil Nadu Generation and Distribution Corporation',
  'Uttar Pradesh Power Corporation Ltd', 'Maharashtra State Electricity Distribution Co. Ltd'];
const STATES = ['Madhya Pradesh', 'Tamil Nadu', 'Uttar Pradesh', 'Maharashtra', 'Rajasthan'];
const SOCIETIES = ['Shanti Nagar', 'Green Park', 'Sai Residency', 'Nehru Enclave'];
const UNIVS = ['Visvesvaraya Technological University', 'Savitribai Phule Pune University',
  'Anna University', 'Barkatullah University'];
const VENUES = ['Hotel Ashoka', 'Shree Ram Bhavan', 'Blue Fig Restaurant', 'FitZone Gym', 'SwiftLine Logistics'];
const PRODUCTS = ['Microwave oven', 'Ceiling fan', 'Water purifier', 'Washing machine'];
const DEPTS = ['Orthopaedics', 'General Medicine', 'Cardiology', 'Paediatrics', 'Dermatology'];
const CONDITIONS = ['acute bronchitis', 'viral fever with body ache', 'acute lumbar strain', 'typhoid fever'];
const PROCEDURES = ['laparoscopic cholecystectomy', 'hernia repair', 'knee arthroscopy', 'appendicectomy'];
const INSURERS = ['MediAssist', 'Star Health', 'Vidal Health', 'Paramount Health'];
const STREETS = ['14 Nehru Road', 'B-7 Gandhi Nagar', '22/3 Civil Lines', 'Plot 9 Sector 4',
  '45 Station Road', '8 Ashok Vihar'];

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July',
  'August', 'September', 'October', 'November', 'December'];

/* Indian digit grouping: 125000 -> 1,25,000 */
function rupees(n) {
  const s = String(n);
  if (s.length <= 3) return s;
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3);
  return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
}

function words(n) {
  const a = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
    'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
  const t = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
  if (n < 20) return a[n];
  if (n < 100) return t[Math.floor(n / 10)] + (n % 10 ? ' ' + a[n % 10] : '');
  if (n < 1000) return a[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' + words(n % 100) : '');
  if (n < 100000) return words(Math.floor(n / 1000)) + ' thousand' + (n % 1000 ? ' ' + words(n % 1000) : '');
  return words(Math.floor(n / 100000)) + ' lakh' + (n % 100000 ? ' ' + words(n % 100000) : '');
}

const BANK_IFSC = {
  'State Bank of India': 'SBIN', 'Bank of Baroda': 'BARB', 'Punjab National Bank': 'PUNB',
  'Canara Bank': 'CNRB', 'Union Bank of India': 'UBIN', 'Indian Overseas Bank': 'IOBA'
};

function makePools(rnd) {
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const int = (lo, hi) => lo + Math.floor(rnd() * (hi - lo + 1));
  const used = new Set();
  const name = () => {
    for (let i = 0; i < 50; i += 1) {
      const n = pick(NAMES);
      if (!used.has(n)) { used.add(n); return n; }
    }
    return pick(NAMES) + ' (2)';
  };

  // A run of dates, each a different day, in one of three formats. Real
  // documents mix formats, and so does this corpus.
  let day = int(1, 28), month = int(0, 11), year = 2026;
  const dateSeq = [];
  for (let i = 0; i < 8; i += 1) {
    const d = day, m = month, y = year;
    const fmt = int(0, 2);
    dateSeq.push(fmt === 0 ? `${d} ${MONTH_NAMES[m]} ${y}`
      : fmt === 1 ? `${String(d).padStart(2, '0')}/${String(m + 1).padStart(2, '0')}/${y}`
        : `${String(d).padStart(2, '0')}-${String(m + 1).padStart(2, '0')}-${y}`);
    day += int(3, 20);
    if (day > 28) { day -= 28; month = (month + 1) % 12; if (month === 0) year += 1; }
  }

  const amt = (lo, hi) => rupees(int(lo, hi));

  const bank = pick(BANKS);
  const city = pick(CITIES);
  const pools = {
    NAME: name(), NAME2: name(), NAME3: name(),
    LANDLORD: name(), DOC: name(), DOC2: name(),
    ADDR: `${pick(STREETS)}, ${city}`,
    CITY: city, STATE: pick(STATES),
    BANK: bank, BRANCH: city,
    HOSP: pick(HOSPS), MUNICIPAL: pick(MUNIS), DISCOM: pick(DISCOMS),
    SOCIETY: pick(SOCIETIES), UNIV: pick(UNIVS), VENUE: pick(VENUES),
    PRODUCT: pick(PRODUCTS), MODEL: 'MX-' + int(100, 999),
    DEPARTMENT: pick(DEPTS), CONDITION: pick(CONDITIONS), PROCEDURE: pick(PROCEDURES),
    INSURER: pick(INSURERS), WARD: 'Ward ' + int(1, 24), BLOCK: 'B',
    FLAT: String(int(1, 40)) + pick(['A', 'B', 'C']),
    KHATA: String(int(100, 999)), VILLAGE: pick(['Bilaspur', 'Kotla', 'Rampur', 'Devgaon']),
    SQFT: String(int(400, 1800)), GRAMS: String(int(20, 120)),
    AGE: String(int(19, 74)), COUNT: String(int(9000, 16000)), HB: (int(85, 145) / 10).toFixed(1),
    PLT: String(int(150000, 400000)), GLU: String(int(95, 180)), HBA1C: (int(55, 92) / 10).toFixed(1),
    CREAT: (int(6, 14) / 10).toFixed(1), TSH: (int(3, 60) / 10).toFixed(1),
    CHOL: String(int(180, 260)), UREA: String(int(20, 60)),
    BP: int(110, 150) + '/' + int(70, 95),
    TIME: pick(['7:00 pm', '6:30 pm', '8:00 pm']), TIME2: pick(['4:00 pm', '5:30 pm']),
    LAST4: String(int(1000, 9999)),
    PHONE: '+91 9' + int(100000000, 899999999), PHONE2: '+91 9' + int(100000000, 899999999),
    EMAIL: 'support@' + pick(['bankmail.in', 'servicecentre.in', 'hospitalmail.in']),
    PAN: 'ABCPD' + int(1000, 9999) + 'K', PAN2: 'XYZPD' + int(1000, 9999) + 'M',
    GSTIN: '23ABCPD' + int(1000, 9999) + 'K1Z' + int(1, 9),
    IFSC: BANK_IFSC[bank] + '0' + int(100000, 999999),
    ACCT: String(int(10000000000, 99999999999)),
    REF: int(1000, 9999) + '/' + int(20, 99),
    REF2: String(int(10000, 99999)),
    CLAIM: 'CLM' + int(100000, 999999),
    DAYS: String(pick([7, 10, 15, 21, 30, 45, 60])),
    DAYS2: String(pick([15, 30, 45, 60, 90])),
    MONTHS: pick(['April 2026', 'May 2026', 'June 2026', 'July 2026']),
    MONTHS2: String(pick([6, 11, 12, 24])),
    WORDS: ''
  };

  dateSeq.forEach((d, i) => { pools['DATE' + (i === 0 ? '' : i + 1)] = d; });

  const amtRanges = [[3000, 12000], [200, 900], [8000, 40000], [120000, 900000], [500, 4000],
    [20000, 90000], [1500, 9000], [200, 1500], [40000, 200000], [10000, 80000], [1200, 6000],
    [400, 2000], [100, 800], [50000, 250000]];
  amtRanges.forEach((r, i) => { pools['AMT' + (i === 0 ? '' : i + 1)] = amt(r[0], r[1]); });

  // The bill's amount in words must match its own total, so it is filled after
  // the numbers exist rather than drawn independently.
  const total = Number(String(pools.AMT8).replace(/,/g, ''));
  pools.WORDS = words(total);
  return pools;
}

/* Templates whose numbers have to add up. A bill whose components are larger
   than its total is not a document anyone would print, and a classifier trained
   on nonsense learns nonsense. Each derive() rewrites the amounts it owns. */
const num = (s) => Number(String(s).replace(/,/g, ''));
const DERIVE = {
  'bank-01': (p) => {
    const principal = num(p.AMT2), interest = num(p.AMT3);
    p.AMT = rupees(principal + interest);
  },
  'bank-03': (p) => {
    const open = num(p.AMT), credits = num(p.AMT2), debits = num(p.AMT3);
    p.AMT4 = rupees(open + credits - debits);
    p.AMT5 = '5,000';
  },
  'bank-09': (p) => {
    p.AMT2 = rupees(num(p.AMT3) + num(p.AMT4));
  },
  'govt-01': (p) => {
    const income = num(p.AMT);
    p.AMT2 = rupees(income + Math.round(income * 0.03));
    p.AMT3 = rupees(Math.round(income * 0.18));
    p.AMT6 = '0';
    p.AMT7 = '0';
    p.AMT8 = '0';
  },
  'govt-02': (p) => {
    const base = num(p.AMT), general = Math.round(base * 0.12);
    const water = Math.round(base * 0.06), sewer = Math.round(base * 0.04), light = Math.round(base * 0.02);
    p.AMT2 = rupees(general); p.AMT3 = rupees(water); p.AMT4 = rupees(sewer); p.AMT5 = rupees(light);
    const total = general + water + sewer + light;
    p.AMT6 = rupees(total);
    p.AMT7 = rupees(Math.round(total * 0.05));
  },
  'hosp-02': (p) => {
    const days = Math.max(3, Math.min(12, Math.round(num(p.DAYS) / 4)));
    p.DAYS = String(days);
    const room = 3500, nursing = 1200 * days, visit = 800 * days;
    const lab = 4200, pharm = 9000 + 400 * days, ot = 18000;
    p.AMT = rupees(room);
    p.AMT2 = rupees(room * days);
    p.AMT3 = rupees(nursing); p.AMT4 = rupees(visit); p.AMT5 = rupees(lab);
    p.AMT6 = rupees(pharm); p.AMT7 = rupees(ot);
    const total = room * days + nursing + visit + lab + pharm + ot;
    p.AMT8 = rupees(total);
    p.AMT9 = rupees(Math.round(total * 0.6));
    p.AMT10 = rupees(total - Math.round(total * 0.6));
    p.WORDS = words(total - Math.round(total * 0.6));
  },
  'hosp-05': (p) => {
    const days = Math.max(2, Math.min(7, Math.round(num(p.DAYS) / 6)));
    p.DAYS = String(days);
    const room = 4200 * days, surgeon = 28000, anaes = 9000, ot = 16000, inv = 7500, pharm = 11000;
    p.AMT = rupees(room); p.AMT2 = rupees(surgeon); p.AMT3 = rupees(anaes);
    p.AMT4 = rupees(ot); p.AMT5 = rupees(inv); p.AMT6 = rupees(pharm);
    const total = room + surgeon + anaes + ot + inv + pharm;
    p.AMT7 = rupees(total);
    p.AMT8 = rupees(Math.round(total * 0.5));
  },
  'hosp-08': (p) => {
    const total = num(p.AMT), advance = num(p.AMT2), approved = num(p.AMT3), disallowed = num(p.AMT4);
    p.AMT5 = rupees(Math.max(0, total - advance - approved + disallowed));
  },
  'rent-07': (p) => {
    p.AMT2 = rupees(Math.round(num(p.AMT) * 1.1));
  },
  'rent-10': (p) => {
    const rent = num(p.AMT2), water = num(p.AMT3), elec = num(p.AMT4), late = num(p.AMT5);
    p.AMT6 = rupees(rent + water + elec + late);
  }
};

function fill(template, pools) {
  return template.replace(/\{\{([A-Z0-9]+)\}\}/g, (whole, key) => {
    if (!(key in pools)) throw new Error('no pool for slot ' + key + ' in ' + template.slice(0, 40));
    return pools[key];
  });
}

const docs = [];
for (const t of TEMPLATES) {
  for (let v = 0; v < VARIANTS_PER_TEMPLATE; v += 1) {
    const rnd = mulberry32(hash(t.id + ':' + v));
    const pools = makePools(rnd);
    if (DERIVE[t.id]) DERIVE[t.id](pools);
    const text = fill(t.text, pools);
    docs.push({
      id: `${t.id}-v${v + 1}`,
      template: t.id,
      class: t.class,
      register: t.register,
      text
    });
  }
}

const out = path.join(__dirname, 'corpus', 'docs.json');
fs.writeFileSync(out, JSON.stringify(docs, null, 1));
const byClass = {};
docs.forEach((d) => { byClass[d.class] = (byClass[d.class] || 0) + 1; });
console.log('wrote', out);
console.log('documents', docs.length, 'templates', TEMPLATES.length);
console.log('by class', JSON.stringify(byClass));
console.log('avg chars', Math.round(docs.reduce((s, d) => s + d.text.length, 0) / docs.length));
