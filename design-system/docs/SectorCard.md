---
category: Cards
---
# SectorCard

Celda de la banda oscura de sectores: número champagne, título Playfair blanco, descripción tenue. Se compone en grilla con gap de 1px sobre un fondo `rgba(255,255,255,.13)` que hace de línea divisoria (así lo hace la landing).

```tsx
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 1, background: 'rgba(255,255,255,.13)' }}>
  <SectorCard num="01" title="Inmobiliarias">Captación y calificación de leads sin fricción.</SectorCard>
  <SectorCard num="02" title="Salud y estética">Agenda llena sin responder mensajes a mano.</SectorCard>
</div>
```
