export type Legislative2025District = {
  jurisdiction: string;
  deputies: number;
  senators: number;
  actaStatus: "published-pending-transcription" | "transcribed-primary-source-validated" | "transcribed-primary-source-review-required";
  sourceUrl: string;
};

const cneActasUrl = "https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php";

export const legislative2025Districts: Legislative2025District[] = [
  { jurisdiction: "Buenos Aires", deputies: 35, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/BUENOS%20AIRES.pdf" },
  { jurisdiction: "Ciudad Autónoma de Buenos Aires", deputies: 13, senators: 3, actaStatus: "published-pending-transcription", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CAPITAL%20FEDERAL.pdf" },
  { jurisdiction: "Catamarca", deputies: 3, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CATAMARCA.pdf" },
  { jurisdiction: "Chaco", deputies: 4, senators: 3, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CHACO.pdf" },
  { jurisdiction: "Chubut", deputies: 2, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CHUBUT.pdf" },
  { jurisdiction: "Córdoba", deputies: 9, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CORDOBA.pdf" },
  { jurisdiction: "Corrientes", deputies: 3, senators: 0, actaStatus: "transcribed-primary-source-review-required", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/CORRIENTES.pdf" },
  { jurisdiction: "Entre Ríos", deputies: 5, senators: 3, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/ENTRE%20RIOS.pdf" },
  { jurisdiction: "Formosa", deputies: 2, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/FORMOSA.pdf" },
  { jurisdiction: "Jujuy", deputies: 3, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/JUJUY.pdf" },
  { jurisdiction: "La Pampa", deputies: 3, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/LA%20PAMPA.pdf" },
  { jurisdiction: "La Rioja", deputies: 2, senators: 0, actaStatus: "transcribed-primary-source-review-required", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/LA%20RIOJA.pdf" },
  { jurisdiction: "Mendoza", deputies: 5, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/MENDOZA.pdf" },
  { jurisdiction: "Misiones", deputies: 3, senators: 0, actaStatus: "transcribed-primary-source-review-required", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/MISIONES.pdf" },
  { jurisdiction: "Neuquén", deputies: 3, senators: 3, actaStatus: "transcribed-primary-source-review-required", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/NEUQUEN.pdf" },
  { jurisdiction: "Río Negro", deputies: 2, senators: 3, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/RIO%20NEGRO.pdf" },
  { jurisdiction: "Salta", deputies: 3, senators: 3, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SALTA.pdf" },
  { jurisdiction: "San Juan", deputies: 3, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SAN%20JUAN.pdf" },
  { jurisdiction: "San Luis", deputies: 3, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SAN%20LUIS.pdf" },
  { jurisdiction: "Santa Cruz", deputies: 3, senators: 0, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTA%20CRUZ.pdf" },
  { jurisdiction: "Santa Fe", deputies: 9, senators: 0, actaStatus: "transcribed-primary-source-review-required", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTA%20FE.pdf" },
  { jurisdiction: "Santiago del Estero", deputies: 3, senators: 3, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/SANTIAGO%20DEL%20ESTERO.pdf" },
  { jurisdiction: "Tierra del Fuego, Antártida e Islas del Atlántico Sur", deputies: 2, senators: 3, actaStatus: "transcribed-primary-source-validated", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/TIERRA%20DEL%20FUEGO.pdf" },
  { jurisdiction: "Tucumán", deputies: 4, senators: 0, actaStatus: "published-pending-transcription", sourceUrl: "https://www.electoral.gob.ar/nuevo/paginas/pdf/actas_escrutinio/2025/TUCUMAN.pdf" },
];

export const legislative2025Totals = {
  districts: legislative2025Districts.length,
  deputies: legislative2025Districts.reduce((sum, district) => sum + district.deputies, 0),
  senateDistricts: legislative2025Districts.filter(district => district.senators > 0).length,
  senators: legislative2025Districts.reduce((sum, district) => sum + district.senators, 0),
};

export const legislative2025DataStatus = {
  electionDate: "2025-10-26",
  source: "Cámara Nacional Electoral — Actas de escrutinio definitivo, elecciones generales 2025",
  sourceUrl: cneActasUrl,
  legalSource: "Decreto 335/2025",
  legalSourceUrl: "https://www.argentina.gob.ar/normativa/nacional/decreto-335-2025-412945/texto",
  officialActasPublished: true,
  structuredResultsTranscribed: "partial",
  note: "La matriz documenta cargos sometidos a renovación según el Decreto 335/2025. Las 24 actas distritales tienen enlace directo a la fuente primaria. Buenos Aires, Catamarca, Chaco, Chubut, Córdoba, Entre Ríos, Formosa, Jujuy, La Pampa, Mendoza, Río Negro, Salta, Santa Cruz y San Luis cuentan con transcripciones conciliadas; Corrientes, La Rioja, Misiones, Santa Fe y Neuquén tienen transcripciones con discrepancias documentales que requieren revisión; San Juan y otros tres distritos siguen pendientes de transcripción. Las actas deben procesarse y validarse distrito por distrito antes de cargar cifras.",
};
