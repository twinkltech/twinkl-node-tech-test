import type {
  IncomingMessage,
  RequestListener,
  ServerResponse,
} from "node:http";

export type Params = Record<string, string>;

export type RouteHandler = (
  req: IncomingMessage,
  res: ServerResponse,
  params: Params,
) => Promise<void>;

export type Route = { method: string; path: string; handler: RouteHandler };

export function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(body));
}

function matchPath(path: string, pathname: string): Params | undefined {
  const expected = path.split("/");
  const actual = pathname.split("/");
  if (expected.length !== actual.length) return undefined;
  const params: Params = {};
  for (const [i, segment] of expected.entries()) {
    if (segment.startsWith(":") && actual[i] !== "") {
      params[segment.slice(1)] = decodeURIComponent(actual[i]);
    } else if (segment !== actual[i]) {
      return undefined;
    }
  }
  return params;
}

export function createRouter(routes: Route[]): RequestListener {
  return async (req, res) => {
    try {
      const { pathname } = new URL(req.url ?? "/", "http://localhost");
      let pathFound = false;
      for (const route of routes) {
        const params = matchPath(route.path, pathname);
        if (!params) continue;
        pathFound = true;
        if (route.method === req.method)
          return await route.handler(req, res, params);
      }
      if (pathFound) return send(res, 405, { error: "Method not allowed" });
      send(res, 404, { error: "Not found" });
    } catch (e) {
      if (e instanceof URIError)
        return send(res, 400, { error: "Invalid path" });
      console.error(e);
      send(res, 500, { error: "Internal server error" });
    }
  };
}
