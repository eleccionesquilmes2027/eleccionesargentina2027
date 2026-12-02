export type Authority = { role: string; name: string; group: "Ejecutivo nacional" | "BCRA"; sourceLabel: string; sourceUrl: string };

export const authoritiesAsOf = "08/11/2026";

// Nómina respaldada por publicaciones institucionales consultadas al 8/11/2026.
// Los cargos se vuelven a cotejar antes de cada actualización del sitio.
export const executiveAuthorities: Authority[] = [
  { role: "Presidente de la Nación", name: "Javier Gerardo Milei", group: "Ejecutivo nacional", sourceLabel: "Presidencia de la Nación", sourceUrl: "https://www.argentina.gob.ar/presidencia" },
  { role: "Vicepresidenta de la Nación", name: "Victoria Eugenia Villarruel", group: "Ejecutivo nacional", sourceLabel: "Presidencia de la Nación", sourceUrl: "https://www.argentina.gob.ar/presidencia" },
  { role: "Jefe de Gabinete de Ministros", name: "Diego César Santilli", group: "Ejecutivo nacional", sourceLabel: "Jefatura de Gabinete · autoridades", sourceUrl: "https://www.argentina.gob.ar/jefatura" },
  { role: "Secretaria General de la Presidencia", name: "Karina Elizabeth Milei", group: "Ejecutivo nacional", sourceLabel: "Secretaría General · autoridades", sourceUrl: "https://www.argentina.gob.ar/secretariageneral/transparencia/autoridades-personal" },
  { role: "Ministro de Relaciones Exteriores, Comercio Internacional y Culto", name: "Pablo Quirno", group: "Ejecutivo nacional", sourceLabel: "Comunicación oficial del 8/11/2026", sourceUrl: "https://www.argentina.gob.ar/noticias/el-presidente-milei-recibio-al-papa-leon-xiv-con-una-ceremonia-de-bienvenida-en-casa-rosada" },
  { role: "Ministro de Defensa", name: "Carlos Presti", group: "Ejecutivo nacional", sourceLabel: "Comunicación oficial del 8/11/2026", sourceUrl: "https://www.argentina.gob.ar/noticias/el-presidente-milei-recibio-al-papa-leon-xiv-con-una-ceremonia-de-bienvenida-en-casa-rosada" },
  { role: "Ministro de Economía", name: "Luis Caputo", group: "Ejecutivo nacional", sourceLabel: "Comunicación oficial del 8/11/2026", sourceUrl: "https://www.argentina.gob.ar/noticias/el-presidente-milei-recibio-al-papa-leon-xiv-con-una-ceremonia-de-bienvenida-en-casa-rosada" },
  { role: "Ministro de Justicia", name: "Juan Bautista Mahiques", group: "Ejecutivo nacional", sourceLabel: "Ministerio de Justicia · autoridades", sourceUrl: "https://www.argentina.gob.ar/justicia/transparencia/autoridades-personal" },
  { role: "Ministra de Seguridad Nacional", name: "Alejandra Monteoliva", group: "Ejecutivo nacional", sourceLabel: "Comunicación oficial del 8/11/2026", sourceUrl: "https://www.argentina.gob.ar/noticias/el-presidente-milei-recibio-al-papa-leon-xiv-con-una-ceremonia-de-bienvenida-en-casa-rosada" },
  { role: "Ministro de Salud", name: "Mario Lugones", group: "Ejecutivo nacional", sourceLabel: "Comunicación oficial del 8/11/2026", sourceUrl: "https://www.argentina.gob.ar/noticias/el-presidente-milei-recibio-al-papa-leon-xiv-con-una-ceremonia-de-bienvenida-en-casa-rosada" },
  { role: "Ministra de Capital Humano", name: "Sandra Pettovello", group: "Ejecutivo nacional", sourceLabel: "Comunicación oficial del 8/11/2026", sourceUrl: "https://www.argentina.gob.ar/noticias/el-presidente-milei-recibio-al-papa-leon-xiv-con-una-ceremonia-de-bienvenida-en-casa-rosada" },
  { role: "Ministro de Desregulación y Transformación del Estado", name: "Federico Sturzenegger", group: "Ejecutivo nacional", sourceLabel: "Comunicación oficial del 8/11/2026", sourceUrl: "https://www.argentina.gob.ar/noticias/el-presidente-milei-recibio-al-papa-leon-xiv-con-una-ceremonia-de-bienvenida-en-casa-rosada" },
];

export const bcraAuthorities: Authority[] = [
  { role: "Presidente", name: "Santiago Bausili", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Vicepresidente", name: "Vladimir Werning", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Vicepresidente segundo", name: "Baltasar Felipe Romero Krause", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Director", name: "Juan Ernesto Curutchet", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Director", name: "Nicolás Marcelo Ferro", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Director", name: "Marcelo Eugenio Griffi", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Director", name: "Pedro Juan Inchauspe", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Directora", name: "Silvina Rivarola", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Director", name: "Sebastián Sánchez Sarmiento", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
  { role: "Director", name: "Martín Vauthier", group: "BCRA", sourceLabel: "Directorio oficial del BCRA", sourceUrl: "https://www.bcra.gob.ar/directorio/" },
];
