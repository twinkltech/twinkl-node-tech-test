import mqtt, { type IPublishPacket, type MqttClient } from "mqtt";

const MAX_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

export function connect(clientId: string): MqttClient {
  const port = process.env.MQTT_PORT ?? "4883";
  return mqtt.connect(`mqtt://localhost:${port}`, { clientId, clean: false });
}

export async function ready(
  client: MqttClient,
  clientId: string,
): Promise<void> {
  const waiting = new Set(
    (process.env.WAIT_FOR ?? "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean),
  );
  if (waiting.size > 0) {
    console.log(`${clientId} waiting for ${[...waiting].join(", ")}`);
    await new Promise<void>((resolve) => {
      const onMessage = (topic: string) => {
        const name = topic.replace("system/ready/", "");
        if (!topic.startsWith("system/ready/") || !waiting.delete(name)) {
          return;
        }
        console.log(`${clientId} sees ${name} ready`);
        if (waiting.size === 0) {
          client.off("message", onMessage);
          resolve();
        }
      };
      client.on("message", onMessage);
      void client.subscribeAsync("system/ready/+", { qos: 1 });
    });
  }
  await client.publishAsync(`system/ready/${clientId}`, "ready", {
    qos: 1,
    retain: true,
  });
  console.log(`${clientId} ready`);
}

export function retryOrDrop(
  client: Pick<MqttClient, "publish">,
  packet: Pick<IPublishPacket, "topic" | "payload">,
  error: unknown,
): void {
  const event = readEvent(packet.payload.toString());
  if (!event) {
    log(
      "error",
      "Dropped event that cannot be retried",
      packet.topic,
      1,
      error,
    );
    return;
  }
  const attempts = event.metadata.attempts ?? 1;
  if (attempts >= MAX_ATTEMPTS) {
    log(
      "error",
      `Dropped event after ${MAX_ATTEMPTS} attempts`,
      packet.topic,
      attempts,
      error,
    );
    return;
  }
  log("warn", "Retrying event", packet.topic, attempts, error);
  const retry = {
    ...event,
    metadata: { ...event.metadata, attempts: attempts + 1 },
  };
  setTimeout(() => {
    client.publish(packet.topic, JSON.stringify(retry), { qos: 1 });
  }, RETRY_DELAY_MS * attempts);
}

type RetryableEvent = {
  metadata: { attempts?: number } & Record<string, unknown>;
} & Record<string, unknown>;

function readEvent(payload: string): RetryableEvent | undefined {
  let value: unknown;
  try {
    value = JSON.parse(payload);
  } catch {
    return undefined;
  }
  if (!isObject(value) || !isObject(value.metadata)) return undefined;
  const { attempts } = value.metadata;
  return {
    ...value,
    metadata: {
      ...value.metadata,
      attempts:
        Number.isInteger(attempts) && Number(attempts) >= 1
          ? Number(attempts)
          : undefined,
    },
  };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function log(
  level: "warn" | "error",
  message: string,
  topic: string,
  attempts: number,
  error: unknown,
): void {
  console[level](
    JSON.stringify({ level, message, topic, attempts, error: String(error) }),
  );
}
