import bcrypt from "bcrypt";
import { query } from "@/lib/db";
import { createToken, sessionCookie } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { badRequest, ok, unauthorized, withApi } from "@/lib/api";

export const POST = withApi(async (req) => {
  const body = await req.json().catch(() => ({}));
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) return badRequest("Input login tidak valid", parsed.error.flatten());

  const { email, password } = parsed.data;

  const rows = await query(
    "SELECT id, name, email, password, role FROM users WHERE email = ? LIMIT 1",
    [email]
  );
  const user = rows?.[0];

  if (!user) return unauthorized("Email belum terdaftar");

  const isValid = await bcrypt.compare(password, user.password);
  if (!isValid) return unauthorized("Password salah");

  const token = await createToken({
    sub: String(user.id),
    email: user.email,
    name: user.name,
    role: user.role,
  });

  const response = ok({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
  response.cookies.set(sessionCookie.name, token, sessionCookie.options);
  return response;
});
