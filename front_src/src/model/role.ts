import type { UserRole } from "@/constants/role";

export type UserRole = (typeof UserRole)[keyof typeof UserRole]
