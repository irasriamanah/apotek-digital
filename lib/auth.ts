import jwt from "jsonwebtoken";


const COOKIE_NAME = "access_token";

function getSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set");
  return secret;
}


export async function createToken(payload) {
  return jwt.sign(payload, getSecret(), { expiresIn: "7d" });
}

export async function verifyToken(token) {
  try {
    return jwt.verify(token, getSecret());
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req) {
  const cookie = req.cookies?.get?.(COOKIE_NAME)?.value;
  if (cookie) return cookie;

  
  const auth = req.headers.get("authorization") || "";
  if (auth.toLowerCase().startsWith("bearer ")) return auth.slice(7);
  return null;
}

export async function verifySession(req) {
  const token = getTokenFromRequest(req);
  if (!token) return null;
  return await verifyToken(token);
}

export const sessionCookie = {
  name: COOKIE_NAME,
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  },
};
