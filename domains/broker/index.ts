import { Aedes } from "aedes";
import { createServer } from "node:net";

const port = Number(process.env.MQTT_PORT ?? 4883);
const broker = await Aedes.createBroker({ id: "broker" });
const server = createServer(broker.handle);

broker.on("client", (client) => {
  console.log(`Client connected: ${client.id}`);
});

broker.on("clientDisconnect", (client) => {
  console.log(`Client disconnected: ${client.id}`);
});

server.listen(port, () => {
  console.log(`Broker listening on port ${port}`);
});

function shutdown() {
  server.close();
  broker.close(() => process.exit(0));
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
