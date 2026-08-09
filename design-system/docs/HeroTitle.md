---
category: Tipografia
---
# HeroTitle

El titular Playfair Display 900. **Patrón firma de la marca:** la palabra que carga el peso del titular va en `<em>` — itálica dorada sobre claro, champagne sobre oscuro. Una sola `<em>` por titular ("acento quirúrgico, ≤10% de la vista").

Escalas: `hero` (portada, clamp 64–142px), `display` (título de sección, 44–86px), `title` (cards/filas, 26–40px). `shiny` aplica el barrido dorado animado del hero de la landing.

```tsx
<HeroTitle size="hero" onDark shiny as="h1">
  Eliminamos los <em>cuellos de botella</em> que frenan tu crecimiento
</HeroTitle>
```
