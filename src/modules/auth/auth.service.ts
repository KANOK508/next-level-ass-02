import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import { pool } from "../../config/db";
import { env } from "../../config/env";
import { AppError } from "../../utils/AppError";
import { authRepository, type PublicUser } from "./auth.repository";
import type { LoginInput, SignupInput } from "./auth.validation";

const SALT_ROUNDS = 10;

export const authService = {
  async signup(input: SignupInput): Promise<PublicUser> {
    const existing = await authRepository.findByEmail(pool, input.email);
    if (existing) {
      throw new AppError(409, "Email already registered");
    }

    const passwordHash = await bcrypt.hash(input.password, SALT_ROUNDS);
    return authRepository.create(
      pool,
      input.name,
      input.email,
      passwordHash,
      input.role ?? "attendee",
    );
  },

  async login(input: LoginInput) {
    const user = await authRepository.findByEmail(pool, input.email);
    const valid = user ? await bcrypt.compare(input.password, user.password) : false;
    if (!user || !valid) {
      throw new AppError(401, "Invalid email or password");
    }

    const token = jwt.sign({ id: user.id, role: user.role }, env.jwtSecret, {
      algorithm: "HS256",
      expiresIn: env.jwtExpiresIn as SignOptions["expiresIn"],
    });

    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  },
};
