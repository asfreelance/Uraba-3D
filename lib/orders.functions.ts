import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { quoteSchema, validateOrder } from "./orders.schema";
import { saveOrder, saveQuote, signUpload } from "./orders.server";

export const createOrder = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    const check = validateOrder(d);
    if (!check.ok) throw new Error("Los datos del pedido no son válidos.");
    return check.data;
  })
  .handler(async ({ data }) => saveOrder(data));

export const createQuote = createServerFn({ method: "POST" })
  .inputValidator((d) => quoteSchema.parse(d))
  .handler(async ({ data }) => saveQuote(data));

// Public on purpose: guests check out without an account. It only returns a one-time upload link.
export const createUploadUrl = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ name: z.string().min(1).max(200), size: z.number().int().positive() }).parse(d),
  )
  .handler(async ({ data }) => signUpload(data));
