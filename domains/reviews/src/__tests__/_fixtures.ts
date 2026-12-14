import type { ReviewCreated } from "@twinkltest/events";

export function reviewCreated(time: string): ReviewCreated {
  return {
    metadata: { id: `created-${time}`, time, type: "reviewCreated" },
    data: {
      resourceId: "13c2b5da-05d6-46d2-ba16-fd5e540e6b89",
      resourceName: "Easter Egg Hunt",
      userId: "56a316d3-9dd9-4ec0-94f4-041c94a0a9b7",
      rating: 4,
    },
  };
}
