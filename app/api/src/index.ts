import { DatabaseResumingException } from "@aws-sdk/client-rds-data";
import { type ApiError, rideParamsSchema } from "@bike/shared";
import { handle } from "@hono/aws-lambda";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";
import { retryLater } from "./http-errors.ts";
import { getRide, getRideImage, getRideTrack } from "./rides.ts";

const app = new Hono();

const validateRideParam = zValidator("param", rideParamsSchema, (result, c) => {
  if (!result.success) {
    return c.json({ message: "Invalid id" } satisfies ApiError, 400);
  }
  return undefined;
});

app.get("/rides/:id", validateRideParam, getRide);
app.get("/rides/:id/track", validateRideParam, getRideTrack);
app.get("/rides/:id/image", validateRideParam, getRideImage);

app.notFound((c) => c.json({ message: "Not found" } satisfies ApiError, 404));

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return error.getResponse();
  }
  if (error instanceof DatabaseResumingException) {
    return retryLater("Database is starting, try again", 30, error).getResponse();
  }
  console.error(error);
  return c.json({ message: "Internal server error" } satisfies ApiError, 500);
});

export const handler = handle(app);
