import type { Db } from "../../config/db";
import type { Role } from "../../types";

export interface UserRow {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  created_at: Date;
  updated_at: Date;
}

export type PublicUser = Omit<UserRow, "password">;

export const authRepository = {
  async findByEmail(db: Db, email: string): Promise<UserRow | undefined> {
    const result = await db.query(
      "SELECT id, name, email, password, role, created_at, updated_at FROM users WHERE email = $1",
      [email],
    );
    return (result.rows as UserRow[])[0];
  },

  async create(
    db: Db,
    name: string,
    email: string,
    passwordHash: string,
    role: Role,
  ): Promise<PublicUser> {
    const result = await db.query(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, passwordHash, role],
    );
    return (result.rows as PublicUser[])[0] as PublicUser;
  },
};
