export interface Record {
  discipline: string;
  record: string;
  holder: string;
}

export interface TeamMember {
  name: string;
  role: string;
  bio: string;
  handle: string;
  imageUrl: string;
  isFounder?: boolean;
}

export const womensRecords: Record[] = [
  { discipline: "CWT",  record: "45m",   holder: "Archana T." },
  { discipline: "CWTB", record: "43m",   holder: "Archana T." },
  { discipline: "CNF",  record: "36m",   holder: "Archana T." },
  { discipline: "FIM",  record: "45m",   holder: "Archana T." },
  { discipline: "STA",  record: "04:22", holder: "Archana T." },
  { discipline: "DYN",  record: "125m",  holder: "Archana T." },
  { discipline: "DYNB", record: "137m",  holder: "Archana T." },
  { discipline: "DNF",  record: "94m",   holder: "Archana T." },
];

export const mensRecords: Record[] = [
  { discipline: "CWT",  record: "73m",   holder: "Bux Khurana" },
  { discipline: "CWTB", record: "72m",   holder: "Bux Khurana" },
  { discipline: "CNF",  record: "45m",   holder: "Bux Khurana" },
  { discipline: "FIM",  record: "50m",   holder: "Bux K. / Shubham P." },
  { discipline: "STA",  record: "05:16", holder: "Akshay Thatte" },
  { discipline: "DYN",  record: "128m",  holder: "Akshay Thatte" },
  { discipline: "DYNB", record: "129m",  holder: "Adib Nagarajan" },
  { discipline: "DNF",  record: "112m",  holder: "Harshvardhan J." },
];

export const founders: TeamMember[] = [
  {
    name: "Archana Sankaranarayanan",
    role: "Founder, President & Treasurer",
    bio: "National Record Holder, AIDA Judge & Molchanovs Ambassador. Combines competitive mastery with a passion for institutionalising the sport in India.",
    handle: "@archana.fd",
    imageUrl: "/team/archana.png",
    isFounder: true,
  },
  {
    name: "Pooja Maheshwar",
    role: "Co-Founder, Vice-President & Secretary",
    bio: "A decade of compliance and secretarial expertise. Ensures FAI operates with world-class governance and administrative precision.",
    handle: "@pooja.fd",
    imageUrl: "/team/pooja.png",
    isFounder: true,
  },
];

export const foundationalMembers: TeamMember[] = [
  {
    name: "Mukund T. Srikanth",
    role: "Advanced Freediver",
    bio: "",
    handle: "@mukundts",
    imageUrl: "/team/mukund.jpeg",
  },
  {
    name: "Adib Nagarajan",
    role: "National Record Holder",
    bio: "",
    handle: "@adib.n",
    imageUrl: "/team/adib.jpeg",
  },
  {
    name: "Bux Khurana",
    role: "Deepest Indian Freediver",
    bio: "",
    handle: "@bux.freediver",
    imageUrl: "/team/bux.jpeg",
  },
  {
    name: "Shubham Pandey",
    role: "Instructor · Record Holder",
    bio: "",
    handle: "@unobreath",
    imageUrl: "/team/shubham.jpeg",
  },
  {
    name: "Rachael Jaichandran",
    role: "Freediver",
    bio: "",
    handle: "@r.jaichandran",
    imageUrl: "/team/rachel.jpeg",
  },
  {
    name: "Niveditha D. Joseph",
    role: "Advanced Freediver",
    bio: "",
    handle: "@niffpot",
    imageUrl: "/team/nivedita.jpeg",
  },
  {
    name: "Kenny Khandka",
    role: "Advanced Freediver · Scuba",
    bio: "",
    handle: "@kennyblenny",
    imageUrl: "/team/kenny.jpeg",
  },
  {
    name: "Swethnisha Panicker",
    role: "Skateboarder · Freediver",
    bio: "",
    handle: "@girlwithboard",
    imageUrl: "/team/shweta.jpeg",
  },
  {
    name: "Vachan H U",
    role: "Freediver · Lawyer",
    bio: "",
    handle: "@mr.litigator",
    imageUrl: "/team/vachan_gowda.jpeg",
  },
];
