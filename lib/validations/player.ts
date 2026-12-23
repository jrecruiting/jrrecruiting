import { z } from "zod";

const emptyToUndefined = (val: unknown) =>
  typeof val === "string" && val.trim() === "" ? undefined : val;

const optionalInt = (min: number, max: number) =>
  z.preprocess(emptyToUndefined, z.coerce.number().int().min(min).max(max).optional());

const optionalString = (max: number) =>
  z.preprocess(emptyToUndefined, z.string().trim().max(max).optional());

const videoEntrySchema = z.object({
  url: z.string().trim().url("Enter a valid video URL"),
  title: optionalString(100),
  notes: optionalString(500),
});

const basePlayerFields = {
  firstName: z.string().trim().min(1, "First name is required").max(60),
  lastName: z.string().trim().min(1, "Last name is required").max(60),
  gender: z.enum(["MALE", "FEMALE"], { message: "Select a gender" }),
  playerType: z.enum(["HIGH_SCHOOL", "JUCO", "TRANSFER"], { message: "Select a player type" }),
  // Not applicable to JUCO/Transfer athletes -- required only for High School,
  // enforced below since it depends on the playerType field.
  gradYear: optionalInt(2024, 2035),
  country: z.string().trim().min(2, "Country is required").max(2),
  state: optionalString(2),
  schoolName: optionalString(150),
  heightFeet: optionalInt(3, 8),
  heightInches: optionalInt(0, 11),
  weightLb: optionalInt(40, 400),
  gpa: z.preprocess(emptyToUndefined, z.coerce.number().min(0).max(5).optional()),
  bio: optionalString(2000),
  // Blob pathname (e.g. "player-photos/xyz.png"), not a full URL -- photos
  // are private and only ever resolved through /api/blob/photo.
  primaryPhotoUrl: optionalString(300),
  // Up to 3 additional blob pathnames beyond the primary photo -- together
  // they power the rotating gallery on the full profile page. Empty slots
  // are filtered out before this is parsed, so this is always a compact
  // ordered list, never sparse.
  extraPhotos: z.array(z.string().trim().max(300)).max(3).default([]),
  photoConsent: z.coerce.boolean().optional(),
  // No fixed cap on how many highlight clips a player can list -- the 50
  // ceiling is only an anti-abuse backstop, not a product limit.
  videos: z.array(videoEntrySchema).max(50).default([]),
  instagramHandle: optionalString(30),
  xHandle: optionalString(15),
  cellPhone: optionalString(20),
  // The parent's own number, not the athlete's -- lives on User.cellPhone,
  // not Player, since one parent can add several athletes and shouldn't
  // have to repeat (or risk desyncing) the same number per profile. Only
  // meaningful on the parent-facing forms and the admin edit form when a
  // parent account is actually linked; see createPlayerParent/
  // updatePlayerParent/updatePlayerAdmin for where it's written.
  parentCellPhone: optionalString(20),
};

// For the parent-facing forms only: a photo can't be saved unless the parent
// has confirmed they have the right to publish it. Admin forms don't use this.
export function photoConsentError(data: {
  primaryPhotoUrl?: string;
  extraPhotos: string[];
  photoConsent?: boolean;
}) {
  const hasPhoto = Boolean(data.primaryPhotoUrl) || data.extraPhotos.length > 0;
  return hasPhoto && !data.photoConsent
    ? "Check the box confirming you have the right to publish the photo, or remove the photo."
    : null;
}

// Graduation year only applies to High School athletes -- JUCO/Transfer
// players don't have one, so it's optional at the field level and enforced
// here instead, where playerType is available to check against.
function checkGradYear(
  data: { playerType: string; gradYear?: number },
  ctx: z.RefinementCtx
) {
  if (data.playerType === "HIGH_SCHOOL" && data.gradYear == null) {
    ctx.addIssue({
      code: "custom",
      message: "Graduation year is required",
      path: ["gradYear"],
    });
  }
}

// Creating a player requires picking its first sport; editing the shared
// profile fields afterward doesn't touch sports -- those are managed one at
// a time via their own add/edit-details flow.
export const createPlayerFormSchema = z
  .object({
    ...basePlayerFields,
    sportId: z.string().min(1, "Select a sport"),
    position: optionalString(60),
  })
  .superRefine(checkGradYear);

export const updatePlayerFormSchema = z.object(basePlayerFields).superRefine(checkGradYear);

export type CreatePlayerFormValues = z.infer<typeof createPlayerFormSchema>;
export type UpdatePlayerFormValues = z.infer<typeof updatePlayerFormSchema>;

export const addSportFormSchema = z.object({
  sportId: z.string().min(1, "Select a sport"),
});

const statEntrySchema = z.object({
  label: z.string().trim().min(1).max(60),
  value: z.string().trim().min(1).max(60),
});

export const sportDetailsFormSchema = z.object({
  position: optionalString(60),
  projections: z.array(z.enum(["FBS", "FCS", "D2", "D3", "NAIA"])).max(5).default([]),
  bio: optionalString(2000),
  stats: z.array(statEntrySchema).max(20).default([]),
});

export type SportDetailsFormValues = z.infer<typeof sportDetailsFormSchema>;
