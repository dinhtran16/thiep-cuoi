import { requireAdmin } from '../../../lib/auth.js';

export const onRequest = requireAdmin;
