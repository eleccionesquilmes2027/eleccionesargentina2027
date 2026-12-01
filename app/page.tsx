"use client";

import { useMemo, useState } from "react";
import { election2027Calendar, election2027Status, electionRecords, jurisdictions, officialSources, presidential2023, presidentialRunoff2023 } from "../data/electoral";
import { legislative2025DataStatus, legislative2025Districts, legislative2025Totals } from "../data/legislative2025";
import { legislative2025DistrictResults } from "../data/legislative2025Results";
import { congressSnapshot } from "../data/congress";

type Force = { name: string; color: string; pct: number };
type SavedScenario = { name: string; forces: Force[]; seats: number; createdAt: string };
const initial: Force[] = [
  { name: "Lista hipotética A", color: "#315b8a", pct: 38 },
  { name: "Lista hipotética B", color: "#9b7a56", pct: 29 },
  { name: "Lista hipotética C", color: "#478477", pct: 18 },
  { name: "Lista hipotética D", color: "#bd9250", pct: 9 },
  { name: "Otras listas", color: "#8993a2", pct: 6 },
];
const groups = [
  ["INICIO", "Panorama nacional", "Actualidad", "Mapa político"],
  ["SISTEMA ELECTORAL", "Elecciones", "Histórico electoral", "Simulador electoral", "Comparador"],
  ["INSTITUCIONES", "Congreso Nacional", "Partidos y alianzas", "Gobiernos"],
  ["OBSERVATORIOS", "Economía y fiscal", "Encuestas", "Análisis con IA"],
  ["PLATAFORMA", "Fuentes y metodología", "Administración"],
];
const provinces = jurisdictions.map(j => j.name);
const descriptions: Record<string,string> = {
  "Panorama nacional":"Una lectura federal de la política, las instituciones y el sistema electoral argentino.",
  "Actualidad":"Agenda pública y seguimiento de acontecimientos institucionales.",
  "Mapa político":"Información territorial de las 24 jurisdicciones argentinas.",
  "Elecciones":"Calendario, categorías, resultados y reglas electorales.",
  "Histórico electoral":"Evolución electoral con documentación y fuentes verificables.",
  "Simulador electoral":"Construí escenarios hipotéticos y explorá sus consecuencias.",
  "Comparador":"Contrastá escenarios y observá diferencias de votos y representación.",
  "Congreso Nacional":"Composición, legisladores, bloques y actividad parlamentaria.",
  "Partidos y alianzas":"Directorio de fuerzas políticas y alianzas electorales.",
  "Gobiernos":"Autoridades ejecutivas y organización institucional.",
  "Economía y fiscal":"Indicadores públicos, presupuesto y series económicas.",
  "Encuestas":"Estudios de opinión con ficha técnica y trazabilidad.",
  "Análisis con IA":"Consultas asistidas con fuentes y límites explícitos.",
  "Fuentes y metodología":"Origen, validación, versiones y metodología de los datos.",
  "Administración":"Gestión controlada de datos, fuentes, usuarios y auditoría."
};
const fmt = (n:number) => new Intl.NumberFormat("es-AR",{maximumFractionDigits:1}).format(n);
function allocate(forces:Force[], seats:number) {
  const eligible = forces.filter(f => f.pct >= 3);
  const quotients = eligible.flatMap(f => Array.from({length:seats},(_,i)=>({name:f.name,value:f.pct/(i+1)}))).sort((a,b)=>b.value-a.value).slice(0,seats);
  return eligible.map(f=>({...f,seats:quotients.filter(q=>q.name===f.name).length})).sort((a,b)=>b.seats-a.seats);
}
function Panel({title,tag,children}:{title:string;tag?:string;children:React.ReactNode}) {
  return <section className="panel"><div className="panel-head"><h3>{title}</h3>{tag&&<span className="tag">{tag}</span>}</div>{children}</section>;
}
function Metric({value,label}:{value:string;label:string}) {
  return <article className="metric"><span>{label}</span><strong>{value}</strong></article>;
}
function DataTable({heads,rows}:{heads:string[];rows:string[][]}) {
  return <div className="table-scroll"><table><thead><tr>{heads.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>;
}
export default function Home() {
  const [active,setActive] = useState("Panorama nacional");
  const [forces,setForces] = useState(initial);
  const [seats,setSeats] = useState(35);
  const [scenario,setScenario] = useState("Escenario de trabajo");
  const [notice,setNotice] = useState("");
  const [jurisdiction,setJurisdiction] = useState("Todas las jurisdicciones");
  const [filter,setFilter] = useState("");
  const [comparison,setComparison] = useState(["Escenario base","Alternativo"]);
  const total = forces.reduce((sum,f)=>sum+f.pct,0);
  const allocation = useMemo(()=>allocate(forces,seats),[forces,seats]);
  const valid = Math.abs(total-100)<0.001;
  const changeForce = (name:string,value:number) => {
    setForces(current=>current.map(f=>f.name===name?{...f,pct:Math.max(0,Math.min(100,Number.isFinite(value)?value:0))}:f));
    setNotice("");
  };
  const saveScenario = () => {
    if(!valid){setNotice("Para guardar, los porcentajes deben sumar exactamente 100%.");return;}
    try {
      const current:SavedScenario[] = JSON.parse(localStorage.getItem("a27-scenarios")||"[]");
      current.unshift({name:scenario,forces,seats,createdAt:new Date().toISOString()});
      localStorage.setItem("a27-scenarios",JSON.stringify(current.slice(0,20)));
      setNotice("Escenario guardado en este dispositivo.");
    } catch { setNotice("No se pudo guardar el escenario en este dispositivo."); }
  };
  const exportScenario = () => {
    const payload={product:"ARGENTINA 2027",kind:"simulated-scenario",scenario,forces,seats,createdAt:new Date().toISOString(),notice:"Datos hipotéticos. No son resultados oficiales ni proyecciones."};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));
    const link=document.createElement("a");link.href=url;link.download="argentina-2027-escenario.json";link.click();URL.revokeObjectURL(url);
  };
  return <main className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#" aria-label="Elecciones Argentina 2027 — inicio" onClick={e=>{e.preventDefault();setActive("Panorama nacional")}}><img className="brand-logo" src="/argentina-2027-logo.svg" alt="Elecciones Argentina 2027"/></a>
      <div className="sidebar-rule"/>
      <div className="nav-scroll">{groups.map(group=><nav className="nav-group" key={group[0]}><p>{group[0]}</p>{group.slice(1).map(item=><button key={item} className={active===item?"nav-link selected":"nav-link"} onClick={()=>{setActive(item);setFilter("");}}><span className="nav-dot"/>{item}</button>)}</nav>)}</div>
      <div className="sidebar-bottom"><span className="status-dot"/> Plataforma en desarrollo <small>VERSIÓN 0.3 · PROTOTIPO</small></div>
    </aside>
    <section className="workspace">
      <header className="topbar"><div className="breadcrumb">Argentina <span>/</span> {active}</div><div className="topbar-right"><span className="public-label">ACCESO PÚBLICO</span><span className="avatar">A27</span></div></header>
      <div className="page-content">
        <div className="page-kicker">CENTRO DE ANÁLISIS ELECTORAL <span/> REPÚBLICA ARGENTINA</div>
        <div className="page-heading"><div><h1>{active}</h1><p>{descriptions[active]}</p></div><div className="edition">EDICIÓN DIGITAL <b>2027</b></div></div>
        <div className="integrity-banner"><span className="integrity-icon">i</span><p><b>Transparencia de datos.</b> Esta plataforma distingue información oficial, datos pendientes de validación y escenarios hipotéticos. Las cifras de demostración no representan encuestas ni resultados reales.</p></div>
        {active==="Panorama nacional"||active==="Simulador electoral" ? <>
          <div className="metric-grid"><Metric value="24" label="Jurisdicciones"/><Metric value="2" label="Cámaras nacionales"/><Metric value="2023—2025" label="Procesos documentados"/><Metric value="2" label="Etapas presidenciales 2023 con cifras definitivas"/></div>
          <div className="section-intro"><div><span className="section-index">01 / LABORATORIO ELECTORAL</span><h2>{active==="Panorama nacional"?"Explorador de escenarios":"Constructor de escenarios"}</h2><p>Modificá los supuestos y observá una distribución matemática ilustrativa.</p></div><span className="demo-pill">MODO DEMOSTRACIÓN</span></div>
          <div className="simulator-grid">
            <Panel title="Parámetros del escenario" tag="CONFIGURACIÓN">
              <label className="field-label" htmlFor="scenario-name">Nombre del escenario</label><input id="scenario-name" className="text-input" value={scenario} onChange={e=>setScenario(e.target.value)}/>
              <div className="subsection-title">Intención de voto hipotética <span>PORCENTAJE</span></div>
              {forces.map(force=><div className="force-row" key={force.name}><span className="force-name"><i style={{background:force.color}}/>{force.name}</span><input aria-label={"Porcentaje de "+force.name} type="number" min="0" max="100" step="0.1" value={force.pct} onChange={e=>changeForce(force.name,Number(e.target.value))}/><b>%</b></div>)}
              <div className="total-line"><span>Total ingresado</span><strong className={valid?"good":"warning"}>{fmt(total)}%</strong></div>
              <div className="seat-control"><div><span className="field-label">Bancas a distribuir</span><strong>{seats}</strong></div><input aria-label="Cantidad de bancas" type="range" min="5" max="127" value={seats} onChange={e=>setSeats(Number(e.target.value))}/><div className="range-labels"><span>5</span><span>127</span></div></div>
              <div className="button-row"><button className="primary-button" onClick={saveScenario}>Guardar escenario</button><button className="outline-button" onClick={exportScenario}>Exportar JSON ↓</button></div>
              {notice&&<p className="inline-notice" role="status">{notice}</p>}
            </Panel>
            <div className="results-column">
              <Panel title="Distribución de votos" tag="COMPOSICIÓN"><div className="stacked-bar">{forces.map(f=><i key={f.name} style={{width:Math.max(0,f.pct)+"%",background:f.color}} title={f.name+" "+fmt(f.pct)+"%"}/>)}</div>{forces.map(f=><div className="legend-row" key={f.name}><span><i style={{background:f.color}}/>{f.name}</span><b>{fmt(f.pct)}%</b></div>)}</Panel>
              <Panel title="Asignación de bancas" tag="D’HONDT · ILUSTRATIVO"><div className="seat-total"><strong>{seats}</strong><span>bancas simuladas</span></div>{allocation.map(f=><div className="allocation-row" key={f.name}><span className="allocation-name"><i style={{background:f.color}}/>{f.name}</span><div className="allocation-track"><i style={{width:(f.seats/seats*100)+"%",background:f.color}}/></div><b>{f.seats}</b></div>)}<p className="method-note">Cálculo demostrativo. No contempla la totalidad de las reglas legales, umbrales y particularidades de cada elección y distrito.</p></Panel>
            </div>
          </div>
        </> : <Module active={active} jurisdiction={jurisdiction} setJurisdiction={setJurisdiction} filter={filter} setFilter={setFilter} comparison={comparison} setComparison={setComparison}/>}
        <section className="principles"><div><span>01</span><b>Datos trazables</b><p>Fuente, fecha de captura y estado de validación.</p></div><div><span>02</span><b>Integridad informativa</b><p>Separación entre hechos y simulaciones.</p></div><div><span>03</span><b>Metodología abierta</b><p>Cálculos documentados y reproducibles.</p></div></section>
        <footer className="footer"><img src="/argentina-2027-logo.svg" alt="Elecciones Argentina 2027" /><span>Plataforma independiente · Información pública</span><span>Prototipo 0.3.0</span></footer>
      </div>
    </section>
  </main>;
}
function Module({active,jurisdiction,setJurisdiction,filter,setFilter,comparison,setComparison}:{active:string;jurisdiction:string;setJurisdiction:(s:string)=>void;filter:string;setFilter:(s:string)=>void;comparison:string[];setComparison:(s:string[])=>void}) {
  const electionRows=electionRecords.map(e=>[String(e.year),e.name,e.stage,e.resultStatus]);
  if(active==="Congreso Nacional") return <CongressModule/>;
  if(active==="Mapa político"||active==="Gobiernos") return <><div className="two-column"><Panel title="Organización federal" tag="24 JURISDICCIONES"><div className="map-placeholder"><div className="map-silhouette">ARGENTINA</div><span>Representación territorial esquemática</span></div></Panel><Panel title="Directorio jurisdiccional"><label className="field-label" htmlFor="jurisdiction">Seleccionar jurisdicción</label><select className="text-input" id="jurisdiction" value={jurisdiction} onChange={e=>setJurisdiction(e.target.value)}><option>Todas las jurisdicciones</option>{provinces.map(p=><option key={p}>{p}</option>)}</select><div className="jurisdiction-list">{jurisdictions.filter(j=>jurisdiction==="Todas las jurisdicciones"||j.name===jurisdiction).map(j=><div key={j.name}><b>{j.name}</b><span>{j.type==="provincia"?"Provincia":"Ciudad autónoma"} · ficha institucional pendiente</span></div>)}</div></Panel></div><Panel title="Ficha institucional"><p className="body-copy">Autoridades ejecutivas, composición legislativa, calendario electoral, resultados, partidos e indicadores, con fuentes documentales asociadas.</p></Panel></>;
  if(active==="Elecciones"||active==="Histórico electoral") return <><Panel title={active==="Elecciones"?"Procesos electorales documentados":"Resultados históricos incorporados"} tag="FUENTES OFICIALES"><input className="text-input search-input" aria-label="Buscar elecciones" placeholder="Filtrar por año, categoría o estado…" value={filter} onChange={e=>setFilter(e.target.value)}/><DataTable heads={["Año","Proceso","Etapa","Estado de los datos"]} rows={electionRows.filter(row=>row.join(" ").toLowerCase().includes(filter.toLowerCase()))}/><p className="method-note">La existencia de un acta publicada no significa que sus resultados estén ya transcritos a esta plataforma. Se indica el estado de cada conjunto.</p></Panel>{active==="Histórico electoral"?<><Panel title="Legislativas nacionales 2025 · cobertura por distrito" tag="MATRIZ OFICIAL DE CARGOS"><div className="metric-grid"><Metric value={String(legislative2025Totals.deputies)} label="Bancas de Diputados renovadas"/><Metric value={String(legislative2025Totals.senators)} label="Bancas de Senado renovadas"/><Metric value={String(legislative2025Totals.districts)} label="Distritos con actas publicadas"/><Metric value={String(legislative2025Totals.senateDistricts)} label="Distritos que eligieron senadores"/></div><p className="body-copy">{legislative2025DataStatus.note}</p><DataTable heads={["Distrito","Diputados","Senadores","Acta definitiva"]} rows={legislative2025Districts.map(d=>[d.jurisdiction,String(d.deputies),String(d.senators), d.actaStatus==="transcribed-primary-source-validated"?"Transcripta · controles OK":d.actaStatus==="transcribed-primary-source-review-required"?"Transcripta · revisar discrepancia":"Publicada · transcripción pendiente"])}/><p className="method-note">Las cantidades corresponden a bancas sometidas a renovación, no a votos ni a bancas ganadas por cada fuerza. Las 24 actas oficiales están enlazadas individualmente; la transcripción estructurada y conciliación de resultados sigue en curso.</p><div className="source-row"><div><b>Actas definitivas por distrito</b><small>Acceso directo a los 24 documentos originales de la CNE</small></div><div>{legislative2025Districts.map(d=><a key={d.jurisdiction} href={d.sourceUrl} target="_blank" rel="noreferrer" className="source-link">{d.jurisdiction} ↗</a>)}</div></div><div className="source-row"><div><b>Decreto 335/2025 · convocatoria y distribución de cargos</b><small>Normativa oficial que establece la fecha y las bancas a renovar por distrito</small></div><a href={legislative2025DataStatus.legalSourceUrl} target="_blank" rel="noreferrer">Consultar decreto ↗</a></div><div className="source-row"><div><b>CNE · Actas definitivas 2025</b><small>Documentación primaria de escrutinio definitivo de los 24 distritos</small></div><a href={legislative2025DataStatus.sourceUrl} target="_blank" rel="noreferrer">Consultar actas ↗</a></div></Panel><Panel title="Resultados legislativos 2025 · actas transcritas" tag="COBERTURA PARCIAL">
{legislative2025DistrictResults.map(result=><div key={result.jurisdiction}>
<div className="metric-grid"><Metric value={(result.participationPct===null?"s/d":result.participationPct.toLocaleString("es-AR")+"%")} label="Participación"/><Metric value={(result.voters===null?"s/d":result.voters.toLocaleString("es-AR"))} label="Votantes"/><Metric value={(result.examinedPollingStations===null?"s/d":result.examinedPollingStations.toLocaleString("es-AR"))} label="Mesas examinadas"/><Metric value={result.actaNumber} label="Número de acta"/></div>
<p className="body-copy">{result.note}</p>
{result.categories.map(category=><div key={category.category}><h4>{category.category}</h4><div className="metric-grid"><Metric value={category.affirmative.toLocaleString("es-AR")} label="Afirmativos"/><Metric value={category.blank.toLocaleString("es-AR")} label="Blancos"/><Metric value={category.nullVotes.toLocaleString("es-AR")} label="Nulos"/><Metric value={category.emitted.toLocaleString("es-AR")} label="Emitidos"/></div><DataTable heads={["Agrupación","Votos"]} rows={category.partyVotes.map(party=>[party.name,party.votes.toLocaleString("es-AR")])}/></div>)}
<p className="method-note">Controles automáticos: votos por agrupación = total afirmativo conciliado ({result.validation.deputyPartyVotesMatchAffirmative?"OK":"REVISAR"}); afirmativos + blancos + nulos = emitidos ({result.validation.categoryTotalsMatchEmitted?"OK":"REVISAR"}). {result.validation.sourceReportedAffirmativeMatchesPartySum===false?"ATENCIÓN: el total afirmativo impreso en el acta no coincide con la suma de agrupaciones. Valor impreso: "+result.categories[0].sourceReportedAffirmative?.toLocaleString("es-AR")+"; suma conciliada: "+result.categories[0].affirmative.toLocaleString("es-AR")+".":""}</p>
<a className="source-link" href={result.sourceUrl} target="_blank" rel="noreferrer">Consultar Acta N.º {result.actaNumber} de la Junta Electoral Nacional ↗</a>
</div>)}
<p className="method-note">Cobertura parcial: Entre Ríos y Santa Fe tienen transcripciones; Santa Fe queda pendiente de aclaración documental por una discrepancia interna. No extrapolar estos resultados al total nacional. No extrapolar estos resultados al total nacional ni interpretar la ausencia de otros distritos como cero. Los distritos con discrepancias permanecen identificados para revisión.</p>
</Panel>
<Panel title="Elección presidencial 2023 · primera vuelta" tag="ESCRUTINIO DEFINITIVO"><div className="metric-grid"><Metric value={presidential2023.participation.toLocaleString("es-AR")+"%"} label="Participación"/><Metric value={presidential2023.totals.emitted.toLocaleString("es-AR")} label="Votos emitidos"/><Metric value={presidential2023.totals.affirmative.toLocaleString("es-AR")} label="Votos afirmativos"/><Metric value={presidential2023.totals.blank.toLocaleString("es-AR")} label="Votos en blanco"/></div><DataTable heads={["Agrupación","Votos","% afirmativos"]} rows={presidential2023.votes.map(v=>[v.name,v.votes.toLocaleString("es-AR"),v.affirmativePct.toLocaleString("es-AR")+"%"])}/><p className="method-note">{presidential2023.note}</p><a className="source-link" href={presidential2023.sourceUrl} target="_blank" rel="noreferrer">Consultar actas oficiales de la CNE ↗</a></Panel><Panel title="Elección presidencial 2023 · balotaje" tag="ESCRUTINIO DEFINITIVO"><div className="metric-grid"><Metric value={presidentialRunoff2023.participation.toLocaleString("es-AR")+"%"} label="Participación"/><Metric value={presidentialRunoff2023.totals.emitted.toLocaleString("es-AR")} label="Votos emitidos"/><Metric value={presidentialRunoff2023.totals.affirmative.toLocaleString("es-AR")} label="Votos afirmativos"/><Metric value={presidentialRunoff2023.totals.blank.toLocaleString("es-AR")} label="Votos en blanco"/></div><DataTable heads={["Fórmula / agrupación","Votos","% afirmativos"]} rows={presidentialRunoff2023.votes.map(v=>[v.name,v.votes.toLocaleString("es-AR"),v.affirmativePct.toLocaleString("es-AR")+"%"])}/><p className="method-note">{presidentialRunoff2023.note}</p><a className="source-link" href={presidentialRunoff2023.sourceUrl} target="_blank" rel="noreferrer">Consultar actas definitivas de segunda vuelta de la CNE ↗</a></Panel></>:<><Panel title="Calendario electoral 2027" tag="ACTUALIZACIÓN · DICIEMBRE 2026"><div className="metric-grid"><Metric value="24 OCT" label="Fecha nacional prevista"/><Metric value="PASO" label="Situación pendiente de definición legislativa"/><Metric value={String(election2027Calendar.length-1)} label="Hitos provinciales registrados"/></div><p className="body-copy"><b>{election2027Status.status}.</b> {election2027Status.nationalDateStatus} {election2027Status.primariesStatus}</p><DataTable heads={["Distrito","Fecha","Instancia","Estado documental"]} rows={election2027Calendar.map(e=>[e.jurisdiction,new Date(e.date+"T12:00:00").toLocaleDateString("es-AR"),e.event,e.status==="decreto-publicado"?"Decreto publicado":e.status==="anunciado-pendiente-decreto"?"Anunciado · formalización pendiente":"Fecha legal prevista"])}/><p className="method-note">Las fechas anunciadas no equivalen a convocatorias formalizadas. El calendario se debe revisar ante nuevos decretos, leyes o resoluciones. La eventual segunda vuelta presidencial no tiene fecha fija cargada.</p>{election2027Calendar.map(e=><div className="source-row" key={e.jurisdiction+e.date}><div><b>{e.jurisdiction} · {e.event}</b><small>{e.detail}</small></div><a href={e.sourceUrl} target="_blank" rel="noreferrer">Fuente ↗</a></div>)}</Panel></>}<Panel title="Fuentes documentales" tag="REGISTRO DE FUENTES">{officialSources.map(source=><div className="source-row" key={source.id}><div><b>{source.name}</b><small>{source.institution} · {source.scope}</small></div><a href={source.url} target="_blank" rel="noreferrer">{source.status} ↗</a></div>)}</Panel></>;
  if(active==="Comparador") return <Panel title="Comparación de escenarios" tag="HASTA CUATRO"><p className="body-copy">Seleccioná escenarios para preparar una comparación de votos, participación y representación.</p><div className="comparison-options">{["Escenario base","Alternativo","Cambio de participación","Nueva alianza"].map(x=><label key={x}><input type="checkbox" checked={comparison.includes(x)} disabled={!comparison.includes(x)&&comparison.length>=4} onChange={e=>setComparison(e.target.checked?[...comparison,x]:comparison.filter(v=>v!==x))}/>{x}</label>)}</div><div className="metric-grid">{comparison.map((x,i)=><Metric key={x} value={"0"+(i+1)} label={x}/>)}</div><p className="method-note">La comparación cuantitativa estará disponible cuando existan escenarios guardados y datos de referencia.</p></Panel>;
  const content:Record<string,{title:string;stats:string[];description:string}>={
    "Congreso Nacional":{title:"Congreso de la Nación",stats:["257 Diputados","72 Senadores","129 Quórum Diputados","37 Quórum Senado"],description:"Fichas de representantes, mandatos, bloques, cambios de bloque, votaciones nominales, comisiones, proyectos, DNU, vetos y mayorías. La composición nominal requiere integración de fuentes oficiales."},
    "Partidos y alianzas":{title:"Directorio de organizaciones políticas",stats:["Partidos","Alianzas","Candidaturas","Bloques"],description:"Identidad partidaria, alianzas por elección y representación parlamentaria actual e histórica, con vigencia y jurisdicción."},
    "Economía y fiscal":{title:"Observatorio económico y fiscal",stats:["Presupuesto","Ejecución","Ingresos","Deuda"],description:"Series temporales con unidad de medida, organismo fuente, fecha de actualización y metodología comparable."},
    "Encuestas":{title:"Observatorio de opinión pública",stats:["0 estudios verificados","Ficha técnica","Series comparables","Consultoras"],description:"Cada estudio deberá incluir fechas de campo, universo, muestra, método, cobertura, margen de error cuando corresponda y patrocinador."},
    "Actualidad":{title:"Agenda institucional y actualidad",stats:["Nación","Congreso","Gobierno","Provincias"],description:"Seguimiento temático de publicaciones periodísticas, comunicados oficiales y análisis propio, siempre diferenciados."},
    "Análisis con IA":{title:"Análisis asistido",stats:["Consultas","Informes","Fuentes","Metodología"],description:"La IA deberá citar fuentes, indicar incertidumbre y separar hechos, cálculos, estimaciones, hipótesis y opiniones. La conexión aún no está implementada."},
    "Fuentes y metodología":{title:"Trazabilidad y metodología",stats:["Fuente original","Fecha de captura","Validación","Versiones"],description:"Registro documental, contradicciones, responsables, correcciones, estados de validación y versiones reproducibles."},
    "Administración":{title:"Administración de la plataforma",stats:["Usuarios","Roles","Auditoría","Copias de seguridad"],description:"El panel operativo requerirá autenticación robusta, permisos por módulo y auditoría. Esta pantalla informativa no permite modificar datos."}
  };
  const data=content[active]||{title:active,stats:["Estructura","Datos","Análisis","Fuentes"],description:"Módulo previsto dentro de la plataforma integral."};
  return <><div className="metric-grid">{data.stats.map((s,i)=><Metric key={s} value={s.split(" ")[0]} label={s.includes(" ")?s.slice(s.indexOf(" ")+1):"Módulo "+(i+1)}/>)}</div><Panel title={data.title} tag="MÓDULO EN DESARROLLO"><div className="empty-state"><span className="empty-mark">A27</span><h3>{active}</h3><p>{data.description}</p><small>Sin base oficial conectada · No se presentan datos inventados como reales.</small></div></Panel></>;
function CongressModule() {
  const [chamber,setChamber] = useState<"deputies"|"senate">("deputies");
  const [query,setQuery] = useState("");
  const current = congressSnapshot[chamber];
  const blocks = current.blocks.filter(block=>block.name.toLowerCase().includes(query.toLowerCase()));
  const assigned = current.blocks.reduce((sum,block)=>sum+block.seats,0);
  const title = chamber==="deputies"?"Cámara de Diputados":"Senado de la Nación";
  return <>
    <div className="congress-switch" role="tablist" aria-label="Seleccionar cámara">
      <button type="button" role="tab" aria-selected={chamber==="deputies"} className={chamber==="deputies"?"active":""} onClick={()=>{setChamber("deputies");setQuery("");}}>Diputados</button>
      <button type="button" role="tab" aria-selected={chamber==="senate"} className={chamber==="senate"?"active":""} onClick={()=>{setChamber("senate");setQuery("");}}>Senado</button>
    </div>
    <div className="metric-grid">
      <Metric value={String(current.seats)} label="Bancas totales"/>
      <Metric value={String(current.quorum)} label="Quórum reglamentario"/>
      <Metric value={String(current.blocks.length)} label="Bloques registrados"/>
      <Metric value={String(assigned)} label="Bancas distribuidas"/>
    </div>
    <Panel title={title+" · composición por bloques"} tag={"CORTE "+congressSnapshot.asOf}>
      <p className="body-copy">Distribución institucional según los listados oficiales de cada Cámara. La pertenencia a un bloque puede cambiar durante el mandato y no necesariamente coincide con el partido o alianza electoral de origen.</p>
      <label className="field-label" htmlFor="congress-block-search">Buscar bloque</label>
      <input id="congress-block-search" className="text-input search-input" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Escribí el nombre de un bloque…"/>
      <div className="congress-block-list">
        {blocks.map(block=><div className="congress-block" key={block.name}>
          <div className="congress-block-heading"><b>{block.name}</b><span>{block.seats} {block.seats===1?"banca":"bancas"} · {(block.seats/current.seats*100).toLocaleString("es-AR",{maximumFractionDigits:1})}%</span></div>
          <div className="congress-track"><i style={{width:(block.seats/current.seats*100)+"%"}}/></div>
        </div>)}
        {blocks.length===0&&<p className="method-note">No hay bloques que coincidan con esa búsqueda.</p>}
      </div>
      <p className="method-note">Control de integridad: {assigned} de {current.seats} bancas distribuidas en el listado ({assigned===current.seats?"suma conciliada":"la suma requiere revisión"}). La cifra representa bloques parlamentarios, no bancas ganadas por cada fuerza en una elección.</p>
      <div className="source-row"><div><b>{current.sourceLabel}</b><small>Fuente institucional de la composición por bloque.</small></div><a href={current.sourceUrl} target="_blank" rel="noreferrer">Consultar fuente oficial ↗</a></div>
      <div className="source-row"><div><b>Nómina de legisladores</b><small>Listado individual de integrantes, distrito y mandato.</small></div><a href={current.rosterUrl} target="_blank" rel="noreferrer">Consultar nómina ↗</a></div>
    </Panel>
    <div className="two-column">
      <Panel title="Cómo se integra el Congreso" tag="CONSTITUCIÓN NACIONAL">
        <div className="congress-facts"><div><b>Diputados</b><strong>257</strong><span>Representación según población. Mandatos de 4 años y renovación por mitades cada 2 años.</span></div><div><b>Senado</b><strong>72</strong><span>3 representantes por cada provincia y por CABA. Mandatos de 6 años y renovación por tercios cada 2 años.</span></div></div>
        <p className="method-note">El quórum es la mayoría absoluta del total de miembros: 129 diputados y 37 senadores. El quórum no equivale por sí mismo a la mayoría necesaria para aprobar todos los tipos de leyes.</p>
      </Panel>
      <Panel title="Elecciones legislativas 2025" tag="RENOVACIÓN PARCIAL">
        <div className="metric-grid"><Metric value="127" label="Bancas de Diputados renovadas"/><Metric value="24" label="Bancas de Senado renovadas"/></div>
        <p className="body-copy">En 2025 se renovaron 127 bancas de Diputados en los 24 distritos y 24 bancas del Senado en 8 distritos. Los resultados electorales y la composición parlamentaria son conjuntos distintos: esta página muestra la integración por bloques y el histórico electoral conserva las actas y sus controles.</p>
        <a className="source-link" href="https://www.argentina.gob.ar/normativa/nacional/decreto-335-2025-412945/texto" target="_blank" rel="noreferrer">Decreto 335/2025 · distribución de cargos ↗</a>
      </Panel>
    </div>
    <Panel title="Actividad parlamentaria y documentación" tag="PORTALES OFICIALES">
      <div className="source-row"><div><b>Diputados · votaciones nominales 2026</b><small>Estadísticas por legislador, bloque y distrito.</small></div><a href="https://votaciones.hcdn.gob.ar/estadisticas/2026" target="_blank" rel="noreferrer">Consultar votaciones ↗</a></div>
      <div className="source-row"><div><b>Diputados · datos abiertos</b><small>Bloques, interbloques e integración de la Cámara.</small></div><a href="https://datos.hcdn.gob.ar/dataset/bloques-interbloques-integracion" target="_blank" rel="noreferrer">Consultar datos abiertos ↗</a></div>
      <div className="source-row"><div><b>Senado · sesiones y votaciones</b><small>Versiones taquigráficas, sesiones y actividad parlamentaria.</small></div><a href="https://www.senado.gob.ar/" target="_blank" rel="noreferrer">Portal oficial del Senado ↗</a></div>
    </Panel>
    <p className="method-note">Actualización: {congressSnapshot.asOf}. La información de bloques es una fotografía temporal; para decisiones o publicaciones que requieran vigencia diaria, contrastar siempre con los registros oficiales enlazados. Los datos no sustituyen la nómina legal ni el acta de proclamación.</p>
  </>;
}

}
