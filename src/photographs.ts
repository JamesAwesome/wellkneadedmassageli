// The studios' photographs. Only ones the owner has published or cleared, and
// never one studio's room standing in for the other's. A studio may have none.
import type { ImageMetadata } from "astro";
import award2025 from "./assets/award-2025.jpg";
import farmingdaleAutumnRoom from "./assets/farmingdale-autumn-room.jpg";
import farmingdaleCouples from "./assets/farmingdale-couples.jpg";
import farmingdaleGreenRoom from "./assets/farmingdale-green-room.jpg";
import farmingdaleRoomsOpen from "./assets/farmingdale-rooms-open.jpg";
import farmingdaleRoom from "./assets/farmingdale-room.jpg";
import owner from "./assets/owner.jpg";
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

type Uncropped = Omit<Photograph, "imageCrop">;

/** A studio's second photograph, beside the text about its rooms. */
export const secondRooms: Partial<Record<StudioSlug, Uncropped>> = {
  farmingdale: {
    image: farmingdaleCouples,
    imageAlt: `The two massage rooms at ${studio("farmingdale").displayName} with the partition between them open for a couples massage: a therapist works at each table, in front of an autumn forest mural.`,
  },
};

/** More of a studio's rooms, in a row on its own page. Upright ones first: on a phone two of them stand side by side. */
export const roomPhotographs: Partial<Record<StudioSlug, readonly Uncropped[]>> = {
  farmingdale: [
    {
      image: farmingdaleRoomsOpen,
      imageAlt: `A therapist works on a client’s leg in one room at ${studio("farmingdale").displayName}; through the open partition, a second therapist works in the room with the green forest mural.`,
    },
    {
      image: farmingdaleGreenRoom,
      imageAlt: `Two therapists each work on a client’s back at two massage tables in the room with the green forest mural at ${studio("farmingdale").displayName}.`,
    },
    {
      image: farmingdaleAutumnRoom,
      imageAlt: `A massage table made up and ready in the room with the autumn forest mural at ${studio("farmingdale").displayName}.`,
    },
  ],
};

/** The owner, for the About page, in the form of her name she approved. */
export const ownerPhotograph: Uncropped = {
  image: owner,
  imageAlt: `${business.founder.givenName} ${business.founder.familyName} of ${business.name}, in the practice’s black uniform.`,
};

/** The team, for the About page. Nobody in it is named or singled out. */
export const teamPhotograph: Uncropped = {
  image: team,
  imageAlt: `The massage therapists of ${business.name}, in black uniforms, standing together in a corridor.`,
};

/** The organiser's certificate for the latest year of the recognition, for the About page. */
export const certificate: Uncropped = {
  image: award2025,
  imageAlt: `Certificate from the ${business.recognition.event}: winner, ${business.recognition.years.at(-1)}, Wellness, ${business.recognition.category}.`,
};
