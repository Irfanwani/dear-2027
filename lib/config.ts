export const BRAND = "Dear 2027";
export const CONTACT_EMAIL = "irfanwani347@gmail.com";
export const OWNER_NAME = "Irfan Wani";

/** How long a share-to-unlock token stays valid on a device. */
export const UNLOCK_TTL_DAYS = 30;

export const LIMITS = {
  freeMessageChars: 600,
  unlockedMessageChars: 2500,
  freeRecipients: 1,
  unlockedRecipients: 5,
  senderNameChars: 30,
  recipientNameChars: 30,
  publicWishChars: 200,
  publicWishMinChars: 5,
  wallAuthorChars: 24,
  wallPageSize: 24,
  landingWishes: 6,
} as const;

export const WALL_ACCENTS = ["midnight", "gold", "rose", "emerald", "aurora"] as const;
