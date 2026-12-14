import type {
  ReviewCreated,
  ReviewDeleted,
  ReviewUpdated,
} from "@twinkltest/events";

export const RESOURCE_ID = "13c2b5da-05d6-46d2-ba16-fd5e540e6b89";
export const USER_ID = "56a316d3-9dd9-4ec0-94f4-041c94a0a9b7";
export const OTHER_USER_ID = "8854fa58-515f-42b8-a661-6e55e0e888f5";

const review = {
  resourceId: RESOURCE_ID,
  resourceName: "Easter Egg Hunt",
  userId: USER_ID,
};

export function reviewCreated(
  data: Partial<ReviewCreated["data"]> = {},
  metadata: Partial<ReviewCreated["metadata"]> = {},
): ReviewCreated {
  return {
    metadata: {
      id: "910a724f-2693-49f9-923d-93a333fceb87",
      time: "2025-08-15T16:30:46.598Z",
      type: "reviewCreated",
      ...metadata,
    },
    data: { ...review, rating: 4, ...data },
  };
}

export function reviewUpdated(
  data: Partial<ReviewUpdated["data"]> = {},
  metadata: Partial<ReviewUpdated["metadata"]> = {},
): ReviewUpdated {
  return {
    metadata: {
      id: "27e91525-132f-4f49-8d55-725b204650ab",
      time: "2025-08-15T17:30:46.598Z",
      type: "reviewUpdated",
      ...metadata,
    },
    data: { ...review, rating: { old: 4, new: 2 }, ...data },
  };
}

export function reviewDeleted(
  data: Partial<ReviewDeleted["data"]> = {},
  metadata: Partial<ReviewDeleted["metadata"]> = {},
): ReviewDeleted {
  return {
    metadata: {
      id: "891e32a6-9184-4be4-a822-38e8fd387668",
      time: "2025-08-15T18:30:46.598Z",
      type: "reviewDeleted",
      ...metadata,
    },
    data: { ...review, ...data },
  };
}
