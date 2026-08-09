import { SectorCard, Surface } from '@vertice/design-system';

export const Celda = () => (
  <Surface tone="carbon2" padding="24px" style={{ maxWidth: 320 }}>
    <SectorCard num="01" title="Inmobiliarias">
      Captación y calificación de leads sin fricción, con seguimiento automático.
    </SectorCard>
  </Surface>
);

export const GrillaDeSectores = () => (
  <Surface tone="carbon2" padding="24px">
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 1, background: 'rgba(255,255,255,.13)' }}>
      <SectorCard num="01" title="Inmobiliarias">Leads calificados y seguimiento sin fricción.</SectorCard>
      <SectorCard num="02" title="Salud y estética">Agenda llena sin responder mensajes a mano.</SectorCard>
      <SectorCard num="03" title="Comercio">El catálogo vende también a las 2am.</SectorCard>
      <SectorCard num="04" title="Servicios B2B">Propuestas y cotizaciones que no se enfrían.</SectorCard>
    </div>
  </Surface>
);
