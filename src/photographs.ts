// The studios' photographs. Only ones the owner has published or cleared, and
// never one studio's room standing in for the other's.
import type { ImageMetadata } from "astro";
import farmingdaleRoom from "./assets/farmingdale-room.jpg";
import type { StudioSlug } from "./business";

export const photographs: Partial<Record<StudioSlug, { image: ImageMetadata; imageAlt: string }>> = {
  farmingdale: {
    image: farmingdaleRoom,
    imageAlt:
      "A massage therapist in black scrubs works on a client’s back in a candle-lit room with an autumn forest mural",
  },
};
