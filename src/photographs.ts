// The studios' photographs. Only ones the owner has published or cleared, and
// never one studio's room standing in for the other's. A studio may have none.
import type { ImageMetadata } from "astro";
import award2025 from "./assets/award-2025.jpg";
import farmingdaleAutumnRoom from "./assets/farmingdale-autumn-room.webp";
import farmingdaleRoom from "./assets/farmingdale-room.jpg";
import team from "./assets/team.jpg";
import wantaghRoom from "./assets/wantagh-room.webp";
import { business, studio, type StudioSlug } from "./business";

export interface Photograph {
  image: ImageMetadata;
  imageAlt: string;
  /** The point a crop keeps: a token from tokens.css, by name. */
  imageCrop: `--crop-${string}`;
}

/**
 * The one that stands for the studio, in its panel. The structured data names a
 * copy at a fixed address, public/studio-<slug>.jpg: replace both together.
 */
export const photographs: Partial<Record<StudioSlug, Photograph>> = {
  farmingdale: {
    image: farmingdaleRoom,
    imageAlt: `A massage therapist in black scrubs works on a client’s back in a candle-lit room with an autumn forest mural, at ${studio("farmingdale").displayName}.`,
    imageCrop: "--crop-farmingdale",
  },
  wantagh: {
    image: wantaghRoom,
    imageAlt: `The massage room at ${studio("wantagh").displayName}, with a massage table, cabinets and a tree mural on the wall.`,
    imageCrop: "--crop-wantagh",
  },
};

/** A studio's second room, for its own page. */
export const secondRooms: Partial<Record<StudioSlug, Omit<Photograph, "imageCrop">>> = {
  farmingdale: {
    image: farmingdaleAutumnRoom,
    imageAlt: `The second massage room at ${studio("farmingdale").displayName}, with an autumn forest mural; a therapist stretches a client’s leg.`,
  },
};

/** The team, for the About page. Nobody in it is named or singled out. */
export const teamPhotograph: Omit<Photograph, "imageCrop"> = {
  image: team,
  imageAlt: `The massage therapists of ${business.name}, in black uniforms, standing together in a corridor.`,
};

/** The organiser's certificate for the latest year of the recognition, for the About page. */
export const certificate: Omit<Photograph, "imageCrop"> = {
  image: award2025,
  imageAlt: `Certificate from the ${business.recognition.event}: winner, ${business.recognition.years.at(-1)}, Wellness, ${business.recognition.category}.`,
};
