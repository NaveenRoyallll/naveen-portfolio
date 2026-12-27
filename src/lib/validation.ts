import { z } from 'zod';

export const contactFormSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name (min 2 characters).').max(120),
  email: z.string().trim().email('Please enter a valid email address.').max(254),
  subject: z.string().trim().min(3, 'Please enter a subject (min 3 characters).').max(180),
  message: z.string().trim().min(10, 'Please share a bit more detail (min 10 characters).').max(4000),
  website: z.string().max(0).optional(), // honeypot spam field
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export const loginFormSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
});

export const ALLOWED_UPLOAD_MIMES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'video/mp4',
] as const;

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB

export function validateUploadFile(file: File): string | null {
  if (!ALLOWED_UPLOAD_MIMES.includes(file.type as (typeof ALLOWED_UPLOAD_MIMES)[number])) {
    return `Unsupported file type (${file.type || 'unknown'}). Allowed: JPG, JPEG, PNG, WEBP, PDF, MP4.`;
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return `File exceeds 25 MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB).`;
  }
  return null;
}
