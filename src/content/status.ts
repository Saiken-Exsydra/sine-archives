import { z } from 'zod/mini';

export const contentStatuses = ['published', 'draft', 'retired'] as const;
export type ContentStatus = typeof contentStatuses[number];

export const contentStatusSchema = z.enum(contentStatuses);
export const nonEmptyText = z.string().check(z.trim(), z.minLength(1));
export const slugId = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const slugSchema = z.string().check(z.regex(slugId, 'Use a lowercase hyphenated identifier'));

const parseOptions = { error: z.locales.en().localeError };

export function isContentVisible(status: ContentStatus | undefined, includeDrafts = false): boolean {
  const effective = status ?? 'published';
  return effective === 'published' || (includeDrafts && effective === 'draft');
}

export function failContent(file: string, message: string): never {
  throw new Error(`${file}: ${message}`);
}

export function parseContentJson<T>(schema: z.ZodMiniType<T>, raw: string, file: string): T {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    failContent(file, 'Invalid JSON');
  }
  const result = schema.safeParse(data, parseOptions);
  if (!result.success) {
    failContent(
      file,
      result.error.issues
        .map(issue => [issue.path.join('.'), issue.message].filter(Boolean).join(': '))
        .join('\n  '),
    );
  }
  return result.data;
}
