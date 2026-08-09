// Copia el brandbook real (directivas/BRAND.md) a docs/guides/ para que el
// convertidor de design-sync lo recoja como guideline. Correr siempre como
// parte del build: la copia nunca se edita a mano.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, '..', '..', 'directivas', 'BRAND.md');
const dst = join(here, '..', 'docs', 'guides', 'brand.md');
mkdirSync(dirname(dst), { recursive: true });
copyFileSync(src, dst);
console.log('[sync-brand] BRAND.md -> docs/guides/brand.md');
