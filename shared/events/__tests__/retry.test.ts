import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { retryOrDrop } from "../mqtt.ts";

const TOPIC = "reviews/updated";

function event(attempts?: number) {
  return {
    metadata: {
      id: "b1c5b1a7-4a8d-4e3d-ab3e-5921721413c5",
      time: "2025-08-15T17:32:04.598Z",
      type: "reviewUpdated",
      ...(attempts === undefined ? {} : { attempts }),
    },
    data: {},
  };
}

function packet(payload: unknown) {
  return {
    topic: TOPIC,
    payload: Buffer.from(
      typeof payload === "string" ? payload : JSON.stringify(payload),
    ),
  };
}

describe("retryOrDrop", () => {
  const client = { publish: vi.fn() };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
    client.publish.mockReset();
  });

  it("publishes the first failure again after 1 second, as attempt 2", () => {
    retryOrDrop(client, packet(event()), new Error("db down"));

    vi.advanceTimersByTime(999);
    expect(client.publish).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(client.publish).toHaveBeenCalledWith(
      TOPIC,
      JSON.stringify(event(2)),
      { qos: 1 },
    );
  });

  it("waits 2 seconds after attempt 2", () => {
    retryOrDrop(client, packet(event(2)), new Error("db down"));

    vi.advanceTimersByTime(1999);
    expect(client.publish).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);

    expect(client.publish).toHaveBeenCalledWith(
      TOPIC,
      JSON.stringify(event(3)),
      { qos: 1 },
    );
  });

  it("drops the event after attempt 3", () => {
    retryOrDrop(client, packet(event(3)), new Error("db down"));

    vi.runAllTimers();

    expect(client.publish).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledOnce();
  });

  it("drops a payload that is not JSON at once", () => {
    retryOrDrop(client, packet("not json"), new Error("parse"));

    vi.runAllTimers();

    expect(client.publish).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledOnce();
  });
});
