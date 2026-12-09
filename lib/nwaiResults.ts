/**
 * Results of Namaste World Apnea India 2026 (28–29 Nov 2026, Bengaluru).
 * Source: the organisers' overall results sheet ("INDIA - OVERAL RESULTS")
 * and their prize list, both received 2026-12-09. Names are given-name first;
 * the sheet lists some surname first.
 */

export type Discipline = "STA" | "DYN" | "DYNB" | "DNF";
export type Card = "W" | "Y" | "R" | "DNS";

export interface Performance {
  discipline: Discipline;
  /** Realised performance: m:ss for STA, metres for the dynamics. */
  rp: string;
  card: Card;
  /** Judges' reason for a yellow or red card. */
  reason?: string;
  points: number;
}

export interface OverallRow {
  name: string;
  day1: Performance;
  day2: Performance;
  total: number;
}

export interface Podium {
  discipline: Discipline;
  women: string[];
  men: string[];
}

export interface OverallPrize {
  place: 1 | 2 | 3;
  name: string;
  prize: string;
}

const p = (discipline: Discipline, rp: string, card: Card, points: number, reason?: string): Performance => ({
  discipline,
  rp,
  card,
  points,
  ...(reason ? { reason } : {}),
});

export const DISCIPLINE_NAMES: Record<Discipline, string> = {
  STA: "Static apnea (STA)",
  DYN: "Dynamic with monofin (DYN)",
  DYNB: "Dynamic with bifins (DYNB)",
  DNF: "Dynamic no fins (DNF)",
};

export const OVERALL_PRIZES: { women: OverallPrize[]; men: OverallPrize[] } = {
  women: [
    { place: 1, name: "Dwija Prashant Bagwe", prize: "Molchanovs Core bi-fins (version 2)" },
    { place: 2, name: "Sharanya Bhat", prize: "Branciiia neck weight" },
    { place: 3, name: "Archana Thiagarajan", prize: "Line training with Divers of Vingoria" },
  ],
  men: [
    { place: 1, name: "Dinesh Sharavana", prize: "Molchanovs Core monofin" },
    { place: 2, name: "Akshay Sanjay Thatte", prize: "Branciiia neck weight" },
    { place: 3, name: "Shanmukha Reddy Komma", prize: "Line training with Divers of Vingoria" },
  ],
};

/** Gold, silver, bronze in each discipline (fewer where fewer finished with a white card). */
export const DISCIPLINE_PODIUMS: Podium[] = [
  {
    discipline: "STA",
    women: ["Dwija Prashant Bagwe", "Sharanya Bhat", "Rainna Borua"],
    men: ["Nevin Manuel", "Dinesh Sharavana", "Ganesh Kumar"],
  },
  {
    discipline: "DYN",
    women: ["Sharanya Bhat", "Romi Gupta", "Megha Nagar"],
    men: ["Dinesh Sharavana", "Siva Sridhar", "Mario Fernandes"],
  },
  {
    discipline: "DYNB",
    women: ["Rukmini Vijayakumar", "Dwija Prashant Bagwe", "Rachael Jaichandran"],
    men: ["Prasanna Sarashetti", "Shanmukha Reddy Komma", "Clinton Fernandes"],
  },
  {
    discipline: "DNF",
    women: ["Archana Thiagarajan"],
    men: ["Akshay Sanjay Thatte", "Vachan H U", "Ajay Kumar Mulagapaka"],
  },
];

export const RISING_STARS = {
  names: ["Dwija Prashant Bagwe", "Dinesh Sharavana"],
  prize: "Orca vouchers",
};

export const OVERALL_WOMEN: OverallRow[] = [
  { name: "Dwija Prashant Bagwe", day1: p("STA", "4:25", "W", 64.08), day2: p("DYNB", "67", "W", 34.74), total: 98.82 },
  { name: "Sharanya Bhat", day1: p("STA", "3:54", "W", 56.58), day2: p("DYN", "75", "W", 37.5), total: 94.08 },
  { name: "Archana Thiagarajan", day1: p("STA", "3:17", "W", 47.63), day2: p("DNF", "68", "W", 44.69), total: 92.33 },
  { name: "Romi Gupta", day1: p("STA", "3:12", "W", 46.42), day2: p("DYN", "73", "W", 36.5), total: 82.92 },
  { name: "Rachael Jaichandran", day1: p("STA", "3:24", "W", 49.33), day2: p("DYNB", "60", "W", 31.11), total: 80.44 },
  { name: "Megha Nagar", day1: p("STA", "3:13", "W", 46.67), day2: p("DYN", "56", "W", 28.0), total: 74.67 },
  { name: "Bhawani Bakshi", day1: p("STA", "3:01", "W", 43.77), day2: p("STA", "1:54", "W", 27.56), total: 71.33 },
  { name: "Sunidhi Sharma", day1: p("STA", "2:43", "W", 39.41), day2: p("DYNB", "57", "W", 29.56), total: 68.97 },
  { name: "Rukmini Vijayakumar", day1: p("STA", "3:54", "R", 0, "DQSP"), day2: p("DYNB", "113", "W", 58.59), total: 58.59 },
  { name: "Sanghitha Shirali", day1: p("STA", "2:12", "W", 31.92), day2: p("DYNB", "50", "W", 25.93), total: 57.84 },
  { name: "Snehaja Rana", day1: p("STA", "2:18", "W", 33.37), day2: p("DYNB", "47", "W", 24.37), total: 57.74 },
  { name: "Rainna Borua", day1: p("STA", "3:34", "W", 51.74), day2: p("DYN", "107", "R", 0, "DQBO-UW / DQTOUCH / DQSP"), total: 51.74 },
  { name: "Mary Shaji Alona", day1: p("STA", "1:52", "W", 27.08), day2: p("DYNB", "40", "W", 20.74), total: 47.82 },
  { name: "Akanksha Sharma", day1: p("STA", "3:06", "W", 44.97), day2: p("DNF", "43", "R", 0, "DQAIRWAY / DQSP / DQTOUCH"), total: 44.97 },
  { name: "Ritu Krishna Raju", day1: p("STA", "3:03", "W", 44.25), day2: p("DYNB", "0", "DNS", 0), total: 44.25 },
];

export const OVERALL_MEN: OverallRow[] = [
  { name: "Nevin Manuel", day1: p("STA", "4:03", "W", 56.82), day2: p("STA", "5:16", "W", 73.88), total: 130.7 },
  { name: "Dinesh Sharavana", day1: p("STA", "4:42", "W", 65.94), day2: p("DYN", "106", "W", 53.0), total: 118.94 },
  { name: "Ganesh Kumar", day1: p("STA", "4:33", "W", 63.83), day2: p("STA", "3:35", "W", 50.27), total: 114.1 },
  { name: "Akshay Sanjay Thatte", day1: p("STA", "4:14", "W", 59.39), day2: p("DNF", "75", "W", 48.36), total: 107.75 },
  { name: "Shanmukha Reddy Komma", day1: p("STA", "3:22", "W", 47.23), day2: p("DYNB", "79", "W", 43.08), total: 90.31 },
  { name: "Prasanna Sarashetti", day1: p("STA", "3:05", "W", 43.26), day2: p("DYNB", "84", "W", 45.81), total: 89.06 },
  { name: "Vachan H U", day1: p("STA", "3:02", "W", 42.55), day2: p("DNF", "68", "W", 43.85), total: 86.4 },
  { name: "Clinton Fernandes", day1: p("STA", "3:19", "W", 46.53), day2: p("DYNB", "66", "W", 35.99), total: 82.52 },
  { name: "Mario Fernandes", day1: p("STA", "3:32", "W", 49.57), day2: p("DYN", "60", "W", 30.0), total: 79.57 },
  { name: "Madhav Gupta", day1: p("STA", "2:59", "W", 41.85), day2: p("DNF", "58", "W", 37.4), total: 79.25 },
  { name: "Shoaib Siddiquie", day1: p("STA", "3:11", "W", 44.66), day2: p("DNF", "48", "W", 30.95), total: 75.61 },
  { name: "Vargees Tamilvanan", day1: p("STA", "3:29", "Y", 47.7, "Late start (12 s), 1 point penalty"), day2: p("DYNB", "50", "W", 27.27), total: 74.96 },
  { name: "Bux Khurana", day1: p("STA", "3:07", "W", 43.72), day2: p("DYN", "59", "W", 29.5), total: 73.22 },
  { name: "Sumanth Sharma", day1: p("STA", "4:03", "W", 56.82), day2: p("DYNB", "105", "R", 0, "DQSP / DQAIRWAY / DQTOUCH"), total: 56.82 },
  { name: "Jilson George Pulickal", day1: p("STA", "2:37", "W", 36.71), day2: p("DNF", "25", "W", 16.12), total: 52.83 },
  { name: "Abhishek Mehta", day1: p("STA", "3:40", "W", 51.44), day2: p("STA", "4:15", "R", 0, "DQSP / DQTOUCH"), total: 51.44 },
  { name: "Siva Sridhar", day1: p("STA", "—", "DNS", 0), day2: p("DYN", "100", "W", 50.0), total: 50.0 },
  { name: "Vishvesh Singh Pal", day1: p("STA", "3:30", "W", 49.1), day2: p("DNF", "82", "R", 0, "DQBO / DQAIRWAY / DQSP / DQTOUCH"), total: 49.1 },
  { name: "Saptarshi Das", day1: p("STA", "4:29", "R", 0, "DQBO / DQSP"), day2: p("STA", "3:26", "W", 48.17), total: 48.17 },
  { name: "Ajay Kumar Mulagapaka", day1: p("STA", "3:38", "R", 0, "DQSP (>15 s)"), day2: p("DNF", "61", "W", 39.34), total: 39.34 },
  { name: "Nigel Noronha", day1: p("STA", "3:39", "R", 0, "DQBO / DQSP / DQAIRWAY"), day2: p("DYNB", "64", "W", 34.9), total: 34.9 },
  { name: "Kim Heej", day1: p("STA", "6:10", "R", 0, "DQTOUCH / DQSP"), day2: p("DYNB", "124", "R", 0, "DQAIRWAY / DQSP (>15 s)"), total: 0 },
  { name: "Subhash Rai", day1: p("STA", "—", "DNS", 0), day2: p("DNF", "112", "R", 0, "DQSP (>15 s)"), total: 0 },
  { name: "Zal Madon", day1: p("STA", "4:24", "R", 0, "DQBO / DQSP / DQAIRWAY"), day2: p("DYNB", "100", "R", 0, "DQSP (sequence)"), total: 0 },
];
