import { describe, expect, it } from 'vitest';
import { z } from 'zod';

// The Play Store (Trusted Web Activity) build needs an installable web app: this guards its static pieces.

const files = import.meta.glob<string>(['/public/manifest.webmanifest', '/public/sw.js', '/index.html'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

const manifestSchema = z.object({
  name: z.string().min(1),
  short_name: z.string().min(1).max(12),
  start_url: z.literal('/'),
  scope: z.literal('/'),
  display: z.literal('standalone'),
  icons: z.array(z.object({ src: z.string(), sizes: z.string(), purpose: z.string().optional() })),
});

describe('installable app (PWA)', () => {
  it('has a valid manifest with 192, 512 and maskable icons', () => {
    const manifest = manifestSchema.parse(JSON.parse(files['/public/manifest.webmanifest'] ?? ''));
    const sizes = manifest.icons.map((icon) => icon.sizes);

    expect(sizes).toEqual(expect.arrayContaining(['192x192', '512x512']));
    expect(manifest.icons.some((icon) => icon.purpose === 'maskable')).toBe(true);
  });

  it('links the manifest from index.html', () => {
    expect(files['/index.html']).toContain('rel="manifest" href="/manifest.webmanifest"');
  });

  it('service worker never caches other hosts or non-GET requests (no account data stored)', () => {
    const worker = files['/public/sw.js'] ?? '';

    expect(worker).toContain("request.method !== 'GET'");
    expect(worker).toContain('url.origin !== self.location.origin');
  });
});
