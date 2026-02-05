import bcrypt from "bcrypt";
import { query } from "@/lib/db";
import { createToken, sessionCookie } from "@/lib/auth";
import { registerSchema } from "@/lib/validators";
import { badRequest, ok, withApi } from "@/lib/api";

export const POST = withApi(async (req) => {
  const body = await req.json().catch(() => ({}));
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) return badRequest("Input register tidak valid", parsed.error.flatten());

  const { name, email, password } = parsed.data;

  const existing = await query("SELECT id FROM users WHERE email = ? LIMIT 1", [email]);
  if (existing?.length) return badRequest("Email sudah terdaftar");

  const hashed = await bcrypt.hash(password, 10);
  const result = await query(
    "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
    [name, email, hashed, "staff"]
  );

  
  const userId = result?.insertId;
  const token = await createToken({ sub: String(userId), email, name, role: "staff" });

  const response = ok({
    token,
    user: { id: userId, name, email, role: "staff" },
  });
  response.cookies.set(sessionCookie.name, token, sessionCookie.options);
  return response;
});
