import type { Request } from 'express';
import type { Role } from '@prisma/client';

// The request after JwtAuthGuard has run; req.user is set by JwtStrategy.validate().
export type AuthedRequest = Request & { user: { userId: number; email: string; role: Role } };
