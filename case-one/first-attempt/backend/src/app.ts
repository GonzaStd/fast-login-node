import express from "express";
import helmet from "helmet";
import session from "express-session";
import path from "path";
import { environment } from "./config/environment";
import { rootRouter } from "./routes";
import { handleError } from "./middleware/errorHandler";

const app = express();

app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
        ],
        styleSrc: [
          "'self'",
          "https://cdn.jsdelivr.net",
          "'unsafe-inline'",
        ],
        imgSrc: ["'self'", "data:"],
      },
    },
  }),
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));

app.use(
  session({
    name: "sessionId",
    secret: environment.session.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: environment.isProduction,
      sameSite: "strict",
      maxAge: environment.session.maxAgeMs,
    },
  }),
);

app.use(
  express.static(path.join(__dirname, "../../frontend"), {
    index: "index.html",
  }),
);

app.use("/api", rootRouter);

app.use(handleError);

export { app };
