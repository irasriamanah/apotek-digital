import { NextResponse } from "next/server";
import { ZodError } from "zod";

type JsonInit = ResponseInit | undefined;

export function ok<T = any>(data: T, init?: JsonInit) {
  return NextResponse.json(data as any, init);
}

export function badRequest(message: string = "Bad Request", details?: any, init?: JsonInit) {
  return NextResponse.json(
    { message, details },
    { status: 400, ...(init || {}) }
  );
}

export function notFound(message = "Not found") {
  return NextResponse.json({ message }, { status: 404 });
}


export function unauthorized(message: string = "Unauthorized", details?: any, init?: JsonInit) {
  return NextResponse.json(
    { message, details },
    { status: 401, ...(init || {}) }
  );
}

export function forbidden(message: string = "Forbidden", details?: any, init?: JsonInit) {
  return NextResponse.json(
    { message, details },
    { status: 403, ...(init || {}) }
  );
}

export function serverError(message: string = "Internal Server Error", details?: any, init?: JsonInit) {
  return NextResponse.json(
    { message, details },
    { status: 500, ...(init || {}) }
  );
}

/**
 * Wrapper supaya API route rapi:
 * - auto handle JSON parse error
 * - auto handle ZodError
 * - auto handle error tak terduga
 */
export function withApi(handler: (req: Request, ctx?: any) => Promise<Response> | Response) {
  return async (req: Request, ctx?: any) => {
    try {
      return await handler(req, ctx);
    } catch (err: any) {
      if (err instanceof ZodError) {
        return badRequest("Input tidak valid", err.flatten());
      }
      // eslint-disable-next-line no-console
      console.error("API error:", err);
      return serverError("Internal Server Error");
    }
  };
}
