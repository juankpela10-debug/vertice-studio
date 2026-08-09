---
category: Formularios
---
# FormField

Campo con etiqueta pequeña en mayúsculas y bordes rectos; el foco enciende el borde en dorado (`tone="light"`) o champagne (`tone="dark"`). `multiline` lo vuelve textarea.

```tsx
<FormField label="Tu nombre" placeholder="Sara Gómez" />
<FormField label="Tu WhatsApp" type="tel" placeholder="+57 300 000 0000" tone="dark" />
<FormField label="Cuéntanos tu fricción" multiline tone="dark" />
```
