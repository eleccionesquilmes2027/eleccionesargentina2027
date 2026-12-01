export const institutionalSources = [
  { id:"hcdn-roster", name:"Cámara de Diputados — Nómina actual", url:"https://www.hcdn.gob.ar/diputados/", institution:"Honorable Cámara de Diputados", status:"Nómina oficial por diputado, distrito, bloque y mandato" },
  { id:"hcdn-blocks", name:"Cámara de Diputados — Datos abiertos de bloques", url:"https://datos.hcdn.gob.ar/dataset/bloques-interbloques-e-integracion", institution:"Datos Abiertos HCDN", status:"Bloques e interbloques e integración actual" },
  { id:"senate", name:"Senado de la Nación", url:"https://www.senado.gob.ar/senadores/listados/listaSenado", institution:"Honorable Senado de la Nación", status:"Directorio institucional; verificar bloque y mandato" },
  { id:"party-registry", name:"Partidos políticos reconocidos", url:"https://www.argentina.gob.ar/interior/observatorioelectoral/partidospoliticos", institution:"Ministerio del Interior / Justicia Nacional Electoral", status:"Registro oficial; corte publicado al 30/04/2026: 44 partidos nacionales y 710 de distrito" },
  { id:"cne-alliances", name:"Cámara Nacional Electoral", url:"https://www.electoral.gob.ar/", institution:"Poder Judicial de la Nación", status:"Fuente primaria para reconocimiento, alianzas y resoluciones electorales" },
  { id:"provinces", name:"Portal oficial de provincias", url:"https://www.argentina.gob.ar/pais/provincias", institution:"Argentina.gob.ar", status:"Directorio de las 24 jurisdicciones" },
  { id:"ba-authorities", name:"Autoridades de la Provincia de Buenos Aires", url:"https://mapadelestado.gba.gob.ar/autoridades/autoridades", institution:"Gobierno de la Provincia de Buenos Aires", status:"Directorio oficial de autoridades; ejemplo de fuente provincial" },
  { id:"electoral-rules", name:"Sistema electoral argentino", url:"https://www.argentina.gob.ar/interior/observatorioelectoral/sistema-electoral-argentino/una-mirada-al-interior-de-nuestro-2", institution:"Dirección Nacional Electoral", status:"Reglas de elección presidencial, Diputados y Senado" },
];
export const congressSnapshot = {
  checkedAt: "2026-12-01",
  chamberOfDeputies: { seats:257, rosterUrl:"https://www.hcdn.gob.ar/diputados/", blocksUrl:"https://datos.hcdn.gob.ar/dataset/bloques-interbloques-e-integracion" },
  senate: { seats:72, rosterUrl:"https://www.senado.gob.ar/senadores/listados/listaSenado" },
  note:"La integración nominal y los bloques son datos dinámicos: se enlazan los directorios oficiales para evitar publicar un recuento estático que quede desactualizado por renuncias, reemplazos o cambios de bloque. La extracción estructurada y el versionado por fecha están pendientes.",
};
export const partyRegistrySnapshot = {
  checkedAt:"2026-12-01",
  officialCutoff:"2026-04-30",
  nationalParties:44,
  districtParties:710,
  sourceUrl:"https://www.argentina.gob.ar/interior/observatorioelectoral/partidospoliticos",
  note:"El reconocimiento jurídico de un partido no equivale a integrar una alianza electoral. Las alianzas deben verificarse por distrito y proceso mediante las resoluciones de la Justicia Nacional Electoral.",
};
export const verifiedProvincialAuthorities = [
  { jurisdiction:"Buenos Aires", office:"Gobernador", name:"Axel Kicillof", checkedAt:"2026-12-01", source:"https://mapadelestado.gba.gob.ar/autoridades/autoridades" },
  { jurisdiction:"Corrientes", office:"Gobernador", name:"Juan Pablo Valdés", checkedAt:"2026-12-01", source:"https://www.corrientes.gob.ar/gobernador" },
  { jurisdiction:"Chaco", office:"Gobernador", name:"Leandro Zdero", checkedAt:"2026-12-01", source:"https://www.chaco.gov.ar/" },
  { jurisdiction:"Río Negro", office:"Gobernador", name:"Alberto Weretilneck", checkedAt:"2026-12-01", source:"https://rionegro.gov.ar/" },
];
export const provincialAuthoritiesStatus = {
  jurisdictions:24,
  verified:verifiedProvincialAuthorities.length,
  status:"Verificación parcial con fuentes oficiales provinciales",
  note:"Se publican únicamente autoridades contrastadas en portales oficiales de sus gobiernos. Las demás jurisdicciones permanecen pendientes de verificación individual; no se completan con fuentes secundarias.",
};
export const mapCoverage = {
  jurisdictions:24,
  resultCoverage:"Los resultados presidenciales 2023 incorporados son nacionales; los resultados desagregados por jurisdicción todavía requieren transcripción desde las actas definitivas.",
};
export const electoralRules = {
  presidential:{ firstRoundMoreThan:45, firstRoundAtLeast:40, requiredLeadMoreThan:10, runoff:"Las dos fórmulas más votadas; gana la que obtiene más sufragios." },
  deputies:{ formula:"D'Hondt", thresholdPercentOfRegisteredElectorate:3, districts:24, note:"El piso del 3% se calcula sobre el padrón del distrito, no sobre votos afirmativos." },
  senate:{ seatsPerDistrict:3, firstPartySeats:2, secondPartySeats:1, districts:24 },
  sources:["https://www.argentina.gob.ar/interior/observatorioelectoral/sistema-electoral-argentino/una-mirada-al-interior-de-nuestro-2","https://www.argentina.gob.ar/normativa/nacional/ley-19945-19442/actualizacion"],
};
