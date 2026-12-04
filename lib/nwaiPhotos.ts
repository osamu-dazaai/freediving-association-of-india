/**
 * Photos from Namaste World Apnea India 2026 (28–29 Nov, The School of Raya,
 * Bengaluru), by Flashbulbzz, used with their permission.
 *
 * The files in public/photos/nwai-2026 are NOT covered by the repository's
 * MIT or CC BY licences: copyright stays with Flashbulbzz. Credit every use
 * with PHOTO_CREDIT. The corner stamp is the event's own mark.
 */

export const PHOTO_CREDIT = "Photo: Flashbulbzz";
export const GALLERY_URL = "https://flashbulbzz.com/event/apneablr2026";

export type PhotoGroup = "people" | "safety" | "disciplines" | "competition" | "venue";

export interface EventPhoto {
  src: string;
  width: number;
  height: number;
  title: string;
  /** What the picture shows, for screen readers. */
  alt: string;
  group: PhotoGroup;
  /**
   * object-position for cropped frames: where the subject is, so a wide or
   * tall box keeps it in view. Omit for centred subjects.
   */
  focus?: string;
}

export const PHOTO_GROUPS: { id: PhotoGroup; title: string }[] = [
  { id: "people", title: "The people" },
  { id: "safety", title: "Safety" },
  { id: "disciplines", title: "Static and dynamic" },
  { id: "competition", title: "Results and awards" },
  { id: "venue", title: "The venue" },
];

const p = (
  file: string,
  width: number,
  height: number,
  title: string,
  alt: string,
  group: PhotoGroup,
  focus?: string,
): EventPhoto => ({ src: `/photos/nwai-2026/${file}.jpg`, width, height, title, alt, group, focus });

export const NWAI_PHOTOS: EventPhoto[] = [
  p("viky5651", 2400, 1600, "The crew", "The event's safety divers, judges and organisers posing together at the pool's edge", "people"),
  p("viky5671", 1600, 2400, "The closing jump", "Organisers leaping into the pool at the close of the competition", "people", "50% 0%"),
  p("viky5695", 1600, 2400, "Celebrating in the water", "A volunteer laughing in the pool, surrounded by safety divers cheering", "people"),
  p("akp_0284", 2400, 1600, "Opening briefing", "Athletes and volunteers seated on the stands for the opening briefing", "people"),
  p("viky4670", 2400, 1600, "The volunteer team", "Volunteers in event t-shirts gathered for a team photo by the pool", "people"),
  p("viky4475", 1600, 2400, "Surface protocol", "An athlete surfacing and giving the OK sign as part of the surface protocol", "safety", "50% 8%"),
  p("viky3998", 1600, 2400, "Surface protocol, judged", "An athlete at the pool wall making the OK sign while a judge watches", "safety"),
  p("viky3339", 1600, 2400, "A safety diver", "A safety diver on the pool deck, SAFETY printed on the back of his shirt", "safety"),
  p("viky5720", 1600, 2400, "Safety in the water", "A safety diver in the water watching a lane, SAFETY on his back", "safety"),
  p("viky3691", 1600, 2400, "The touch check", "A safety diver resting a hand on an athlete's back during static apnea", "safety"),
  p("viky3990", 1600, 2400, "Timing", "A judge holding a stopwatch during a static attempt", "safety"),
  p("viky3425", 2400, 1600, "Static apnea", "An athlete floating face down in a wetsuit during a static apnea attempt", "disciplines"),
  p("viky4429", 1600, 2400, "Static, from above", "An athlete in a striped wetsuit floating face down, seen from above", "disciplines"),
  p("viky3761", 1600, 2400, "Breathe-up", "An athlete with eyes closed, breathing calmly at the wall before a hold", "disciplines", "50% 16%"),
  p("viky3849", 1600, 2400, "Before the top", "An athlete in a hood resting her chin on her arms at the pool's edge", "disciplines"),
  p("viky3408", 1600, 2400, "Ready", "An athlete in a hood with a nose clip, poised at the surface", "disciplines"),
  p("viky3677", 1600, 2400, "Focus", "An athlete in a patterned hood looking down, focusing before a static", "disciplines"),
  p("viky4202", 1600, 2400, "Recovery", "An athlete resting her head on her arms at the wall after a hold", "disciplines"),
  p("viky5237", 1600, 2400, "Monofin", "An athlete in a wetsuit walking along the pool deck carrying a monofin", "disciplines"),
  p("viky5080", 1600, 2400, "At the wall", "A judge holding a JUDGE card beside an athlete at the turn wall", "disciplines"),
  p("viky5407", 1600, 2400, "Celebration", "An athlete in a blue suit throwing her arms wide, holding bifins", "disciplines"),
  p("viky3516", 1600, 2400, "Namaste", "An athlete pressing her palms together beside a 3:17 static result card", "competition"),
  p("viky4013", 1600, 2400, "3:12 static", "An athlete smiling with a 3:12 static result card", "competition"),
  p("viky4408", 1600, 2400, "After surfacing", "An athlete in a hood grinning at the pool wall after surfacing", "competition"),
  p("viky3879", 1600, 2400, "Smiles at the wall", "A smiling athlete in a hood resting at the pool's edge", "competition"),
  p("viky4934", 1600, 2400, "OK, and happy", "An athlete smiling and making the OK sign at the pool wall", "competition"),
  p("viky5221", 2400, 1600, "Laughter", "An athlete in a hood laughing in the water", "competition"),
  p("viky5625", 1600, 2400, "Shaka", "An athlete making shaka signs after a dynamic swim", "competition"),
  p("viky4181", 1600, 2400, "The judges' table", "Judges at the poolside table watching an athlete in the water", "competition"),
  p("viky8100", 2400, 1600, "The medals", "Medals laid out on a table before the awards ceremony", "competition"),
  p("viky8103", 2400, 1600, "A medal", "A Namaste World Apnea India medal, close up", "competition"),
  p("viky8276", 2400, 1600, "Awards", "An athlete receiving a certificate on stage with the organisers", "competition"),
  p("akp_0209", 2400, 1600, "The flag", "The Indian flag flying over the venue", "venue"),
  p("viky3322", 1600, 2400, "The pool", "The competition pool, with the School of Raya emblem painted on its floor", "venue"),
  p("viky3327", 1600, 2400, "The start", "A starting block and lane line in the empty competition pool", "venue"),
  p("akp_0267", 2400, 1600, "Briefing", "An organiser addressing athletes in the stands", "venue"),
];

export const photo = (file: string): EventPhoto => {
  const found = NWAI_PHOTOS.find((x) => x.src.endsWith(`/${file}.jpg`));
  if (!found) throw new Error(`Unknown event photo: ${file}`);
  return found;
};
