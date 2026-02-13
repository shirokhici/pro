import express from "express";
import fs from "node:fs";
import session from "express-session";
import path from "path";
import { dirname } from "path";
import { createBareServer } from "@tomphttp/bare-server-node";
import { fileURLToPath } from "url";
import * as http from "node:http";
import { createClient } from "redis";
import apiRoutes from "./api.js";
import requestIp from 'request-ip';
import httpProxy from "http-proxy"
import { RedisStore } from "connect-redis";
import cors from "cors";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const app = express();
const bareServer = createBareServer("/b/");
const proxy = httpProxy.createProxyServer({ ws: true, changeOrigin: true });

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use((req, res, next) => {
  req.on("aborted", () => {
    // Silently handle aborted requests
  });
  next();
});

app.use(cors({
  origin: "*"
}));

let redisClient = createClient();
redisClient.connect().catch(console.error);

let redisStore = new RedisStore({
  client: redisClient,
  prefix: "myapp:",
});

const sessionMiddleware = session({
  store: redisStore,
  secret: process.env.EXPRESSJS_SECRET || "default_secret", // Ensure secret exists
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false }, // Set to true if using HTTPS
})

app.use(sessionMiddleware);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Site Override Proxy Middleware
app.use((req, res, next) => {
  let override = req.session.siteOveride || null
  if((req.path === "/reset" || req.path === "/reset/") && override) {
    delete req.session.siteOveride;
    return res.redirect("/");
  }
  if(!override) {
    next()
  } else {
    proxy.web(req, res, { target: override, changeOrigin: true });
  }
})

// Ultraviolet Static Files
app.get("/uv/sw.js", (req, res) => {
  res.set("Service-Worker-Allowed", "/~/uv/");
  res.sendFile(__dirname + "/static/uv/sw.js");
});

app.get("/~/uv/uv/uv.bundle.js", (req, res) => {
  res.sendFile(__dirname + "/static/uv/uv.bundle.js");
});

app.get("/~/uv/uv/uv.config.js", (req, res) => {
  res.sendFile(__dirname + "/static/uv/uv.config.js");
});

app.get("/~/uv/uv/uv.handler.js", (req, res) => {
  res.sendFile(__dirname + "/static/uv/uv.handler.js");
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const sitemapPath = path.join(process.cwd(), 'static', 'sitemap.xml');
    const raw = await fs.promises.readFile(sitemapPath, 'utf8');

    const domain = req.hostname;
    const modified = raw.replace(/canlite\.org/g, domain);

    res.set('Content-Type', 'application/xml');
    res.send(modified);
  } catch (err) {
    console.error('Error reading sitemap:', err);
    res.status(500).send('Internal Server Error');
  }
});

app.get("/validate-domain", async (req, res) => {
  res.status(200).send("OK");
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname + "/dist/index.html"));
});

// Cache Control
app.use(function (req, res, next) {
  if (
      req.path.endsWith(".png") ||
      req.path.endsWith(".jpg") ||
      req.path.endsWith(".jpeg") ||
      req.path.endsWith(".gif")
  ) {
    res.set("Cache-Control", "public, max-age=31557600, immutable");
  } else {
    res.set("Cache-Control", "max-age=600");
  }
  return next();
});

app.use("/api", apiRoutes);
app.use(express.static(__dirname + "/dist"));
app.use(express.static(__dirname + "/static"));

const server = http.createServer();

server.on("request", async (req, res) => {
  req.on("aborted", () => {
    // Silently handle
  });
  try {
    if (bareServer.shouldRoute(req)) {
      bareServer.routeRequest(req, res);
    } else {
      app(req, res);
    }
  } catch (error) {
    if (error.message && error.message.includes("aborted")) {
      return;
    }
    res.statusCode = 500;
    res.write(String(error));
    res.end();
  }
});

function runSessionMiddleware(req, socket, callback) {
  sessionMiddleware(req, {}, (err) => {
    if (err) {
      callback(err);
    } else {
      callback();
    }
  });
}

server.on("upgrade", async (req, socket, head) => {
  runSessionMiddleware(req, socket, (err) => {
    if (err) {
      socket.end();
      return;
    }

    try {
      const override = req.session?.siteOverride;
      if (override) {
        proxy.ws(req, socket, head, { target: override, changeOrigin: true });
      } else if (bareServer.shouldRoute(req)) {
        bareServer.routeUpgrade(req, socket, head);
      } else {
        socket.end();
      }
    } catch (error) {
      socket.end();
    }
  });
});

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

function shutdown() {
  console.log("SIGTERM signal received: closing HTTP server");
  server.close();
  process.exit(0);
}

if(process.env.environment === "testing") {
  server.listen(9908, () => {
    console.log("Testing server http://localhost:9908");
  });
} else {
  server.listen(9909, () => {
    console.log("Main server http://localhost:9909");
  });
}

const verify = express();
verify.get("/validate-domain", (req, res) => {
  try {
    const requestedDomain = req.query.domain;
    if (requestedDomain && requestedDomain.includes("104.36.85.249")) {
      res.status(403).send("Forbidden");
    } else {
      res.status(200).send("OK");
    }
  } catch (error) {
    console.log("Verify error " + error);
  }
});

if(process.env.environment === "testing") {
  verify.listen(3999, () => {
    console.log("Test domain validation server running on http://localhost:3999");
  });
} else {
  verify.listen(4000, () => {
    console.log("Domain validation server running on http://localhost:4000");
  });
}

proxy.on('error', (err, req, res) => {
    console.error('Proxy error:', err);
    if (res && !res.headersSent) {
        res.writeHead(502, { 'Content-Type': 'text/plain' });
    }
    if (res && !res.writableEnded) res.end('Bad Gateway');
});

proxy.on('proxyReq', (pReq) => {
    pReq.setTimeout(10000, () => {
        try { pReq.destroy(); } catch (e) {}
    });
});
