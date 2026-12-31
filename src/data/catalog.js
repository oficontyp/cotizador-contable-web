

export const BASE_SERVICES = [
    { id: 'cnt-1', area: 'contabilidad', freq: 'Mensual', name: 'Iguala Contable Mensual — Contribuyente Ordinario', minEur: 70, maxEur: 130, scope: 'Libros de Compra y Venta (IVA) + declaración mensual, Mayor/Diario y conciliaciones bancarias.', vol: true },
    { id: 'cnt-2', area: 'contabilidad', freq: 'Mensual', name: 'Plan Unificado Contable y Tributario PYME', minEur: 120, maxEur: 210, scope: 'Libros de Compra y Venta (IVA) + declaración mensual, retenciones ISLR, tributos municipales y estados mensuales.', vol: true },
    { id: 'cnt-3', area: 'contabilidad', freq: 'Mensual', name: 'Reconstrucción Contable por Período', minEur: 55, maxEur: 150, scope: 'Depuración de soportes, asientos de ajuste y actualización de libros contables y fiscales.' },
    { id: 'cnt-4', area: 'contabilidad', freq: 'Anual', name: 'Cierre de Ejercicio VEN-NIF + Informe de Comisario', minEur: 160, maxEur: 380, scope: 'Estados financieros anuales, notas revelatorias y dictamen de comisario mercantil.' },
    { id: 'trb-1', area: 'tributos', freq: 'Mensual', name: 'Gestión Contribuyente Especial (SENIAT)', minEur: 220, maxEur: 450, scope: 'Libros de Compra y Venta (IVA) + declaración mensual, retenciones quincenales IVA/ISLR, IGTF y anticipos.', vol: true },
    { id: 'trb-2', area: 'tributos', freq: 'Anual', name: 'Declaración Definitiva y Estimada ISLR', minEur: 95, maxEur: 240, scope: 'Determinación de enriquecimiento neto, conciliación fiscal y presentación electrónica.' },
    { id: 'trb-3', area: 'tributos', freq: 'Puntual', name: 'Atención de Fiscalización y Recurso Jerárquico', minEur: 180, maxEur: 550, scope: 'Preparación de recaudos, descargos técnicos y escritos de defensa tributaria.' },
    { id: 'prf-1', area: 'parafiscales', freq: 'Mensual', name: 'Cálculo y Declaración Parafiscales (IVSS, PIE, BANAVIH)', minEur: 45, maxEur: 120, scope: 'Honorario por cálculo de bases, retenciones/aportes y carga en portales oficiales.', staff: true },
    { id: 'prf-2', area: 'parafiscales', freq: 'Trimestral', name: 'Gestión y Enteramiento INCES', minEur: 35, maxEur: 95, scope: 'Honorario por revisión trimestral de nómina/utilidades y soporte de declaración.' },
    { id: 'prf-3', area: 'parafiscales', freq: 'Puntual', name: 'Gestoría Ministerio del Trabajo (MPPPST)', minEur: 50, maxEur: 160, scope: 'Honorario por trámites, RNET, solvencias, reposos o actas laborales.' },
    { id: 'prf-4', area: 'parafiscales', freq: 'Puntual', name: 'Asesoría / Reporte CONATEL', minEur: 70, maxEur: 220, scope: 'Honorario por revisión de obligaciones, soportes o gestiones regulatorias.' },
    { id: 'jur-1', area: 'juridico-laboral', freq: 'Mensual', name: 'Iguala Jurídica y Laboral Preventiva (LOTTT)', minEur: 130, maxEur: 320, scope: 'Revisión de contratos, nómina y asistencia ante Inspectoría del Trabajo.', staff: true },
    { id: 'jur-2', area: 'juridico-laboral', freq: 'Puntual', name: 'Redacción y Visado de Contratos Civiles y Mercantiles', minEur: 60, maxEur: 160, scope: 'Arrendamiento comercial, prestación de servicios, suministro y acuerdos.' },
    { id: 'jur-3', area: 'juridico-laboral', freq: 'Por trabajador', name: 'Cálculo y Liquidación de Prestaciones Sociales', minEur: 25, maxEur: 60, scope: 'Cálculo de prestaciones sociales, antigüedad, intereses, vacaciones pendientes, utilidades y liquidación laboral según corresponda.' },
    { id: 'jur-4', area: 'juridico-laboral', freq: 'Quincenal', name: 'Elaboración de Nómina Quincenal', minEur: 25, maxEur: 50, scope: 'Cálculo de salarios, asignaciones, deducciones, horas extras, retenciones y recibos de pago quincenales.', staff: true },
    { id: 'jur-5', area: 'juridico-laboral', freq: 'Mensual', name: 'Elaboración de Nómina Mensual', minEur: 40, maxEur: 80, scope: 'Procesamiento de nómina mensual, asignaciones, deducciones, retenciones, recibos de pago y resumen de nómina.', staff: true },
    { id: 'soc-1', area: 'sociedades', freq: 'Puntual', name: 'Constitución de Compañía Anónima / S.R.L. / Firma', minEur: 150, maxEur: 340, scope: 'Documento constitutivo estatutario, inventario de apertura visado y gestión registral.' },
    { id: 'soc-2', area: 'sociedades', freq: 'Puntual', name: 'Actas de Asamblea y Aumento / Certificación de Capital', minEur: 95, maxEur: 250, scope: 'Reformas estatutarias, venta de acciones, cambio de junta directiva e informe visado.' }
];

export const DEFAULT_PARAFISCALES = [
    { id: 'p-ivss', label: 'IVSS (SSO)', freq: 'Mensual', scope: 'Honorario cálculo/declaración aporte patronal y retención', unitEur: 18, qty: 1, enabled: true },
    { id: 'p-pie', label: 'PIE (RPE)', freq: 'Mensual', scope: 'Honorario cálculo/declaración régimen prestacional de empleo', unitEur: 12, qty: 1, enabled: true },
    { id: 'p-banavih', label: 'BANAVIH (FAOV)', freq: 'Mensual', scope: 'Honorario cálculo/declaración ahorro habitacional', unitEur: 15, qty: 1, enabled: true },
    { id: 'p-inces', label: 'INCES', freq: 'Trimestral', scope: 'Honorario revisión/enteramiento trimestral', unitEur: 25, qty: 1, enabled: false },
    { id: 'p-mintra', label: 'Ministerio del Trabajo (MPPPST)', freq: 'Puntual', scope: 'Honorario trámites, RNET, solvencias o expedientes', unitEur: 40, qty: 1, enabled: false },
    { id: 'p-conatel', label: 'CONATEL', freq: 'Puntual', scope: 'Honorario asesoría/reporte regulatorio aplicable', unitEur: 60, qty: 1, enabled: false },
    { id: 'p-otros', label: 'Otros Aportes / Contribuciones', freq: 'Puntual', scope: 'Honorario por leyes o contribuciones especiales', unitEur: 0, qty: 1, enabled: false }
];

export const AREA_TABS = [
    { id: 'all', label: 'Todos' },
    { id: 'contabilidad', label: 'Contabilidad' },
    { id: 'tributos', label: 'Tributos' },
    { id: 'parafiscales', label: 'Parafiscales' },
    { id: 'juridico-laboral', label: 'Jurídico/Laboral' },
    { id: 'sociedades', label: 'Sociedades' }
];
