const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().min(1, 'Name is required').trim(),
  phone: z.string().min(10, 'Phone must be at least 10 digits').optional(),
  email: z.string().email('Invalid email address').optional(),
  password: z.string().min(6, 'Password must be at least 6 characters')
}).refine(data => data.phone || data.email, {
  message: 'Either phone number or email address is required',
  path: ['phone']
});

const loginSchema = z.object({
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional(),
  password: z.string().min(1, 'Password is required')
}).refine(data => data.phone || data.email, {
  message: 'Please provide either phone number or email address to log in',
  path: ['phone']
});

const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required')
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshSchema
};
