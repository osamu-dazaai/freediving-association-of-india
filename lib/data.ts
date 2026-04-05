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
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAN_MD7ahh4aqza-KMwu1Ik6yNOyxqMbAIgQ8abbtq_BaE01ibyB_YPVgoQTNHD77XtkBKaiXkU-z9Lv4FI26b51Bo1NP9NqblXQ-90ctThSoZ4pYAtRqp-FzwOIXD-1z8uJJXj9umBRhOAyrvaaUzEBJHJwGtQuEPg0jZ3COD5XT0jQ_aRZYu5a7FuY5POntqVhejgvQXRYAt2NGpSKgIS5JnYPCzGGTMVPmTb72OrXD1RBDDJEEZMYalFP92P4gF7CwE21330Oi0J",
    isFounder: true,
  },
  {
    name: "Pooja Maheshwar",
    role: "Co-Founder, Vice-President & Secretary",
    bio: "A decade of compliance and secretarial expertise. Ensures FAI operates with world-class governance and administrative precision.",
    handle: "@pooja.fd",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDNcOAbiB6zZWATYLlmSaJj6Wb0nZ4srL-dPeH4PX9USL5HEcUm34PZijRMDqd6tsqn9BaAjXhN0_lJsyz2ZhuU1g5lLGVirH8teMU84dkPfe3eCjw6TT06yJgS0w46-dfu9PiEPZRf-kK7cjClzfm9mMzpfp0knYcq36XwYCeaMW-Kv946q9D96YgaE2r25u2B7FPs71wKY6W1Ke4fJXB8-Xpa6Hds71r4E0kIZlFC4dnrxNl0-ZvTbfurnqeXRVGNME70JR9o8Irf",
    isFounder: true,
  },
];

export const foundationalMembers: TeamMember[] = [
  {
    name: "Mukund T. Srikanth",
    role: "Advanced Freediver",
    bio: "",
    handle: "@mukundts",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBZlxfZ-G7-fvOtyFuknyIvPkKo0gQcc8Ml4C6417jRz1oqKQuVYWp48yxjpJ-V9987n2g2mHTp6Zv8HBEJo1Pm64FfCqaLgsbmoHOZ-maW_SHz-hnA_GiRbGgUG6TnNzZdAsjhebaE3ce9ZqC4hoqaIJs-z7yYXEp5_Nhl6Sr93LH-KzRXI6GJiXTxm-0gBuTVYj_x7--N0uZlcc6UybSoEOGVccW-7dJ2EMcIlNEytLMu5XS9ajil8wMc7WFzOqWEikrZTnVnHMZz",
  },
  {
    name: "Adib Nagarajan",
    role: "National Record Holder",
    bio: "",
    handle: "@adib.n",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuD7Ts3Yf4WOuUXV_rOS2aVIRnHSYL6DZGgX0_S15R_zWVfMuasXDXSmT-Zn-KpsOzoPrfD0DQfYj5ZoBssDLLJHOEvx3ujTFm0QgG0Bh7eqIvSETvM0ayKH6YoRlw-OuXmBgxARmBcdZYMxhnAXEOfH5pgPdwrDwXngJLcM-aWDngnA_7TSBi1VE5LQ0BPP9t7TYAVbOzMzBe6b9xc-dPQh-xgwra36eGARzrWH-NhYTuJ333xSXObw3vMCtC3HfJ_Ycqz_wYVUtOQV",
  },
  {
    name: "Bux Khurana",
    role: "Deepest Indian Freediver",
    bio: "",
    handle: "@bux.freediver",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCzBXDar45Q3ujkMcd5IGzVr7CyE_zpDnqeKHYxdDSBJBIZ2k-b65-3eBuEY_7YIBacrdKXSi88B0oSZVpVE9SluKDLqlmn_74JTj05SSawLt1sPySv3kNmyKy7fLWf5pY4zAhU9YKZ4DPNXnq0wapFMunkJnP3WzvkMWALusNEyDvatUUjuQ-OF6Q5BjEE8QykseSaGw84DltJwBXB6c3s0q-x9bbL4ss_9Za6ueAbvdHHYCQCs-aLhRpmSfP8X-8aMNvdFXm3koBu",
  },
  {
    name: "Shubham Pandey",
    role: "Instructor · Record Holder",
    bio: "",
    handle: "@unobreath",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuBOZ5zw20RnQgqC0b6LuLP83yF-4_ss4P-RNMwn3vDlA2Prm_QXay5hVaqcS1ETkVhJrABQMM-8zajP22F_5cLtmedr4vaKvRrHhN_2tocctq_EeV8c23Tjd22InTtPuInFSn7eDpey-eMIQayq4ErK34GFEBXrrARXkgTfICElog74UJ7O4KVT3X4G0_JjIRzDW69_RlUPGMjvqh9yt_TCB9Y3JnXfDmj066UrwcvbqtnVm5sROmQ95lmgjkPYix6oKs_ZIQmMd5Wm",
  },
  {
    name: "Rachael Jaichandran",
    role: "Freediver",
    bio: "",
    handle: "@r.jaichandran",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuDOWzJv4vzB7TM3YEFJgb0619TR2SQISVmgjreHh3aEeH-a3LKX38eAekTl7_9S-jsD_To2g_Y6YxNZ759rarrMFatU1glouDJuMc9dR5xYM1dGqhtR6dMWbX1vgdzuQrnXfkdKzvdzVDN-pnqyC7AN45KFfCkHPCN_Js_Axu_-3tZoic-5mNcDBHNE6z9ERSkGwH-OoLR4F3dfiSi4WTuqEDV1TpIlgdiBdayWUjo0l7tGFvFD1ylJEh8J5Nvnf-Mai73OYhpA4Or8",
  },
  {
    name: "Niveditha D. Joseph",
    role: "Advanced Freediver",
    bio: "",
    handle: "@niffpot",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuCqn39IqXzgZ1vTO_i9wyVwQbU0eb1uVVbPymskCBjS6cGfhG-ocuKKwdHQoAvyk4tkCBLAdFszZY2Szfh4ttyge1BgfRas17wMmxBbnnxdW0ZUugE536w-ErH81HNWBV5_HOMWLC_lZ053nrWsgAGpIZevRgrsRBNfto6KzZQ0iLZ3r54tW1UMZam2dkjAXzXXxlINemHMogBAqQ1KOMQcCsTygWZabzMK9jLgh9TVaDPrbHHJAmJA2bZcYKolUvQjfxOiCQ2KI0Ca",
  },
  {
    name: "Kenny Khandka",
    role: "Advanced Freediver · Scuba",
    bio: "",
    handle: "@kennyblenny",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAO9PfbWNpPOY5aRw9lmigupKoXxbSPhswTs9AFHV677HbfVKr6CIbHy_seJVdikYWt-YU2FZSm6tkRlzHOxzt5ZG1RxQOgtELDBbckOIIs7EjfS7ApPgJhtD-WcS_K4faoCRf3Ai9fQSzuUw0tLp6swCXQLoPU4NQ4NZBHJr3c1iMeWX-H14mPhLBpwGQSGqhBComTeXDaz4l5YbH7WSgHr5nVMW1j0CrOiJN2dOfuvqVVyywWuFqAx7dPAhgHmjkYtvI7AVtA",
  },
  {
    name: "Swethnisha Panicker",
    role: "Skateboarder · Freediver",
    bio: "",
    handle: "@girlwithboard",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAiyvN5kpiKHHfIl0nCW3WYfW3p-HY3C780k2INUJIVUCqaYia0bNmO0jrBOycq6uz-bN6e3KHFsWERLVUEr0gLG0tU3nGHqnwUGcIcaJ91FCrRbCEIA9zo8btUNQfD7vn0980qTWbry_nf5JEp0EYwdX0jUGjdgv_dpTdWl_vTW52Z25julhLgTb1dhSgl2T80rqKi7gEiTm4-rk5Rd23tTsNZ7_UFDW8zvy7ao5TLU4_aG7pUN5epPFgz5kHbTHzBSuQwTSkFQqpp",
  },
  {
    name: "Vachan H U",
    role: "Freediver · Lawyer",
    bio: "",
    handle: "@mr.litigator",
    imageUrl:
      "https://lh3.googleusercontent.com/aida-public/AB6AXuAoqXETTOWHThKtdRJi2pr0UZ4e5HJFET5TodDa5c4wN3qp3oW7vmIri41qrFYASyvDL-_-27a6Cqp03YQwpdkTIMLXUXFTrpIeR9witVsEBvyc0YU36W-a0MbxlWqgO3RdwO7HS2tPxif-6rAR6CkxBglqHtUOj-txVJ5u2rn7Y2k2oupnZU0syLgj-g_LS2r33ruN6PPUdeDGxYIonpeCWX9Jt78BQli5EEvf56bbTTYewLd16-YDxhAd1tFsNNm0kdAMEgM1_15L",
  },
];
