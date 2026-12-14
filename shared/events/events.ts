import { z } from "zod";

export const Topics = {
  reviewCreated: "reviews/created",
  reviewUpdated: "reviews/updated",
  reviewDeleted: "reviews/deleted",
  ratingAggregated: "ratings/aggregated",
} as const;

export type EventEnvelope<Type extends string, Data> = {
  metadata: { id: string; time: string; type: Type; attempts?: number };
  data: Data;
};

function eventSchema<const Type extends string, Data extends z.ZodType>(
  type: Type,
  data: Data,
) {
  return z.object({
    metadata: z.object({
      id: z.string().min(1),
      time: z.iso.datetime(),
      type: z.literal(type),
      attempts: z.number().int().min(1).optional(),
    }),
    data,
  });
}

export const RatingSchema = z.literal([1, 2, 3, 4, 5]);
export type Rating = z.infer<typeof RatingSchema>;

const ReviewKeySchema = z.object({
  resourceId: z.string().min(1),
  resourceName: z.string().min(1),
  userId: z.string().min(1),
});

export const ReviewCreatedSchema = eventSchema(
  "reviewCreated",
  ReviewKeySchema.extend({ rating: RatingSchema }),
);
export type ReviewCreated = z.infer<typeof ReviewCreatedSchema>;

export const ReviewUpdatedSchema = eventSchema(
  "reviewUpdated",
  ReviewKeySchema.extend({
    rating: z.object({ old: RatingSchema, new: RatingSchema }),
  }),
);
export type ReviewUpdated = z.infer<typeof ReviewUpdatedSchema>;

export const ReviewDeletedSchema = eventSchema(
  "reviewDeleted",
  ReviewKeySchema,
);
export type ReviewDeleted = z.infer<typeof ReviewDeletedSchema>;

export const CountByRatingSchema = z.object({
  1: z.number().int(),
  2: z.number().int(),
  3: z.number().int(),
  4: z.number().int(),
  5: z.number().int(),
});
export type CountByRating = z.infer<typeof CountByRatingSchema>;

export const RatingAggregatedSchema = eventSchema(
  "ratingAggregated",
  z.object({
    resourceId: z.string().min(1),
    count: z.number().int(),
    countByRating: CountByRatingSchema,
    averageRating: z.number(),
    sequence: z.number().int(),
  }),
);
export type RatingAggregated = z.infer<typeof RatingAggregatedSchema>;

function json(raw: unknown): unknown {
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}

export function parseReviewCreated(raw: unknown): ReviewCreated {
  return ReviewCreatedSchema.parse(json(raw));
}

export function parseReviewUpdated(raw: unknown): ReviewUpdated {
  return ReviewUpdatedSchema.parse(json(raw));
}

export function parseReviewDeleted(raw: unknown): ReviewDeleted {
  return ReviewDeletedSchema.parse(json(raw));
}

export function parseRatingAggregated(raw: unknown): RatingAggregated {
  return RatingAggregatedSchema.parse(json(raw));
}
