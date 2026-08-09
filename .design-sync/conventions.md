# Vértice Studio — convenciones de uso

## Envoltura obligatoria

Toda composición vive dentro de `<Surface>` (export de `window.VerticeDS`). Surface fija la tipografía DM Sans y el fondo de marca; sin ella el texto cae en la fuente del navegador y el contraste se rompe. Tonos: `ivory` (default, el fondo real del sitio), `white`, `bg` (crema), `carbon` (hero/CTA — el tono premium), `carbon2` (bandas oscuras), `dark`. Los componentes "oscuros" (AvailBadge, StatGroup, LuxuryIndex, SectorCard, variantes `onDark`/`dark`) solo se leen bien sobre `carbon`/`carbon2`.

No hay ThemeProvider: los tokens son variables CSS globales definidas en `styles.css`.

## El idioma de estilo

Componentes con clases propias (`vs-*`) que NO debes escribir a mano — usa los componentes. Para tu propio pegamento de layout (grids, spacing) usa estilos inline o CSS con los tokens de marca:

- Fondos: `var(--ivory)` `var(--bg)` `var(--bg2)` `var(--bg3)` `var(--carbon)` `var(--carbon-2)` `var(--graphite)` `var(--dark)`
- Texto: `var(--ink)` `var(--ink2)` `var(--muted)` `var(--muted2)`
- Acentos: `var(--gold)` (sobre claro) · `var(--champagne)` (sobre oscuro) · `var(--gold-300)` `var(--gold-700)` `var(--gold-lt)`
- Funcionales: `var(--ok)` `var(--warn)` `var(--err)` `var(--live)` `var(--wa)`
- Líneas: `var(--border)` `var(--border2)` sobre claro · `var(--line)` sobre oscuro

Reglas duras de la marca (guidelines/brand.md): el dorado es acento quirúrgico (≤10% de cualquier vista), nunca color de párrafo; sobre oscuro el acento es champagne, no gold; **cero emojis**; bordes rectos (radius 0) — la única píldora es WhatsApp; prohibido introducir colores fuera de los tokens (nada de azules/violetas "tech").

## El patrón firma

El titular lleva UNA palabra clave en `<em>` dentro de `HeroTitle`/`SectionHeading` — sale en itálica Playfair dorada (claro) o champagne (oscuro). Tipografías: Playfair Display 700/900 solo en titulares y cifras; DM Sans 300–600 para todo lo demás, labels en mayúsculas con tracking amplio.

## Dónde está la verdad

- `styles.css` → importa `_ds_bundle.css` (tokens `:root` + todas las clases `vs-*`). Léelo antes de estilizar.
- `guidelines/brand.md` — el brandbook completo (posicionamiento, tono de voz, vocabulario prohibido, hashtags).
- `components/<grupo>/<Nombre>/<Nombre>.prompt.md` — API y ejemplos por componente.

## Composición idiomática

```tsx
const { Surface, SectionHeading, StatGroup, Button } = window.VerticeDS;

<Surface tone="carbon" padding="96px 48px">
  <SectionHeading eyebrow="Hablemos" onDark>
    Tu empresa merece <em>dirección</em>
  </SectionHeading>
  <p style={{ color: 'rgba(255,255,255,.62)', fontSize: 16, lineHeight: 1.85, maxWidth: 560 }}>
    Diagnóstico primero, tecnología después. La Radiografía Empresarial en 24 horas.
  </p>
  <div style={{ display: 'flex', gap: 14, marginTop: 34 }}>
    <Button variant="champagne" href="#diagnostico">Iniciar diagnóstico</Button>
    <Button variant="outline">Ver el método</Button>
  </div>
  <StatGroup items={[
    { value: '30', suffix: '+', label: 'Proyectos ejecutados' },
    { value: '24', suffix: 'h', label: 'Diagnóstico inicial' },
  ]} />
</Surface>
```
