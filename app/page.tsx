"use client";

import { useMemo, useState } from "react";
import { election2027Status, electionRecords, jurisdictions, officialSources, presidential2023, presidentialRunoff2023 } from "../data/electoral";
import { institutionalSources, congressSnapshot, partyRegistrySnapshot, provincialAuthoritiesStatus, mapCoverage, electoralRules } from "../data/institutions";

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
function allocateSenate(forces:Force[]) {
  const ranked=[...forces].sort((a,b)=>b.pct-a.pct);
  return forces.map(f=>({...f,seats:ranked[0]?.name===f.name?2:ranked[1]?.name===f.name?1:0})).filter(f=>f.seats>0).sort((a,b)=>b.seats-a.seats);
}
function allocate(forces:Force[], seats:number, electorate:number, turnout:number) {
  const validVotes = electorate * turnout / 100;
  const eligible = forces.map(f=>({...f,votes:Math.round(validVotes*f.pct/100)})).filter(f=>f.votes >= electorate*0.03);
  const quotients = eligible.flatMap(f => Array.from({length:seats},(_,i)=>({name:f.name,value:f.votes/(i+1)}))).sort((a,b)=>b.value-a.value).slice(0,seats);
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
  const [electorate,setElectorate] = useState(1000000);
  const [mode,setMode] = useState("Diputados");
  const [turnout,setTurnout] = useState(75);
  const [scenario,setScenario] = useState("Escenario de trabajo");
  const [notice,setNotice] = useState("");
  const [jurisdiction,setJurisdiction] = useState("Todas las jurisdicciones");
  const [filter,setFilter] = useState("");
  const [comparison,setComparison] = useState(["Escenario base","Alternativo"]);
  const total = forces.reduce((sum,f)=>sum+f.pct,0);
  const effectiveSeats = mode==="Senado" ? 3 : seats;
  const allocation = useMemo(()=>mode==="Senado"?allocateSenate(forces):allocate(forces,seats,electorate,turnout),[forces,mode,seats,electorate,turnout]);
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
          <div className="metric-grid"><Metric value="24" label="Jurisdicciones"/><Metric value="2" label="Cámaras nacionales"/><Metric value="2023—2025" label="Procesos documentados"/><Metric value="1" label="Elección con cifras definitivas cargadas"/></div>
          <div className="section-intro"><div><span className="section-index">01 / LABORATORIO ELECTORAL</span><h2>{active==="Panorama nacional"?"Explorador de escenarios":"Constructor de escenarios"}</h2><p>Modificá los supuestos y observá una distribución matemática ilustrativa.</p></div><span className="demo-pill">MODO DEMOSTRACIÓN</span></div>
          <div className="simulator-grid">
            <Panel title="Parámetros del escenario" tag="CONFIGURACIÓN">
              <label className="field-label" htmlFor="scenario-name">Nombre del escenario</label><input id="scenario-name" className="text-input" value={scenario} onChange={e=>setScenario(e.target.value)}/>
              <div className="subsection-title">Tipo de elección <span>REGLAS NACIONALES</span></div>
              <label className="field-label" htmlFor="election-mode">Cámara / categoría</label><select id="election-mode" className="text-input" value={mode} onChange={e=>setMode(e.target.value)}><option>Diputados</option><option>Senado</option></select>
              <div className="subsection-title">Parámetros del distrito <span>REGLAS NACIONALES</span></div>
              <label className="field-label" htmlFor="electorate">Electores inscriptos en el padrón</label><input id="electorate" className="text-input" type="number" min="1" value={electorate} onChange={e=>setElectorate(Math.max(1,Number(e.target.value)||1))}/>
              <label className="field-label" htmlFor="turnout">Participación estimada (%)</label><input id="turnout" className="text-input" type="number" min="0" max="100" step="0.1" value={turnout} onChange={e=>setTurnout(Math.max(0,Math.min(100,Number(e.target.value)||0)))}/>
              <div className="subsection-title">Intención de voto hipotética <span>PORCENTAJE</span></div>
              {forces.map(force=><div className="force-row" key={force.name}><span className="force-name"><i style={{background:force.color}}/>{force.name}</span><input aria-label={"Porcentaje de "+force.name} type="number" min="0" max="100" step="0.1" value={force.pct} onChange={e=>changeForce(force.name,Number(e.target.value))}/><b>%</b></div>)}
              <div className="total-line"><span>Total ingresado</span><strong className={valid?"good":"warning"}>{fmt(total)}%</strong></div>
              {mode==="Diputados"?<div className="seat-control"><div><span className="field-label">Bancas a distribuir</span><strong>{seats}</strong></div><input aria-label="Cantidad de bancas" type="range" min="1" max="70" value={seats} onChange={e=>setSeats(Number(e.target.value))}/><div className="range-labels"><span>1</span><span>70</span></div></div>:<p className="method-note">Senado: tres bancas por distrito; dos para la lista más votada y una para la segunda.</p>}
              <div className="button-row"><button className="primary-button" onClick={saveScenario}>Guardar escenario</button><button className="outline-button" onClick={exportScenario}>Exportar JSON ↓</button></div>
              {notice&&<p className="inline-notice" role="status">{notice}</p>}
            </Panel>
            <div className="results-column">
              <Panel title="Distribución de votos" tag="COMPOSICIÓN"><div className="stacked-bar">{forces.map(f=><i key={f.name} style={{width:Math.max(0,f.pct)+"%",background:f.color}} title={f.name+" "+fmt(f.pct)+"%"}/>)}</div>{forces.map(f=><div className="legend-row" key={f.name}><span><i style={{background:f.color}}/>{f.name}</span><b>{fmt(f.pct)}%</b></div>)}</Panel>
              <Panel title="Asignación de bancas" tag="D’HONDT · ILUSTRATIVO"><div className="seat-total"><strong>{effectiveSeats}</strong><span>bancas simuladas</span></div>{mode==="Diputados"?<p className="method-note">Piso legal aplicado: 3% del padrón del distrito ({fmt(electorate*0.03)} electores). Votos válidos estimados según participación: {fmt(electorate*turnout/100)}.</p>:<p className="method-note">Regla del Senado aplicada: 2 bancas para la primera fuerza y 1 para la segunda.</p>}{allocation.map(f=><div className="allocation-row" key={f.name}><span className="allocation-name"><i style={{background:f.color}}/>{f.name}</span><div className="allocation-track"><i style={{width:(f.seats/effectiveSeats*100)+"%",background:f.color}}/></div><b>{f.seats}</b></div>)}<p className="method-note">En Diputados se aplica D’Hondt y el piso del 3% del padrón; en Senado, el reparto constitucional 2–1. Los porcentajes ingresados son hipotéticos. El simulador todavía requiere seleccionar el distrito y cargar su cantidad oficial de bancas y padrón para representar un caso real.</p></Panel>
            </div>
          </div>
          <PresidentSimulator/>
        </> : <Module active={active} jurisdiction={jurisdiction} setJurisdiction={setJurisdiction} filter={filter} setFilter={setFilter} comparison={comparison} setComparison={setComparison}/>}
        <section className="principles"><div><span>01</span><b>Datos trazables</b><p>Fuente, fecha de captura y estado de validación.</p></div><div><span>02</span><b>Integridad informativa</b><p>Separación entre hechos y simulaciones.</p></div><div><span>03</span><b>Metodología abierta</b><p>Cálculos documentados y reproducibles.</p></div></section>
        <footer className="footer"><img src="/argentina-2027-logo.svg" alt="Elecciones Argentina 2027" /><span>Plataforma independiente · Información pública</span><span>Prototipo 0.3.0</span></footer>
      </div>
    </section>
  </main>;
}

function PresidentSimulator() {
  const [formulas,setFormulas]=useState([{name:"Fórmula A",pct:38},{name:"Fórmula B",pct:29},{name:"Fórmula C",pct:18},{name:"Fórmula D",pct:9},{name:"Otras fórmulas",pct:6}]);
  const [runoff,setRunoff]=useState([55,45]);
  const total=formulas.reduce((n,f)=>n+f.pct,0);
  const ranked=[...formulas].sort((a,b)=>b.pct-a.pct);
  const first=ranked[0], second=ranked[1], lead=first&&second?first.pct-second.pct:0;
  const elected=first&&(first.pct>45||(first.pct>=40&&lead>10));
  const change=(index:number,pct:number)=>setFormulas(current=>current.map((f,i)=>i===index?{...f,pct:Math.max(0,Math.min(100,Number.isFinite(pct)?pct:0))}:f));
  const runoffValid=Math.abs(runoff[0]+runoff[1]-100)<0.001;
  return <Panel title="Simulador presidencial" tag="PRIMERA VUELTA Y BALOTAJE">
    <p className="body-copy">Ingresá porcentajes sobre votos afirmativos válidamente emitidos. El territorio nacional funciona como distrito único.</p>
    <div className="subsection-title">Primera vuelta <span>PORCENTAJES HIPOTÉTICOS</span></div>
    {formulas.map((f,i)=><div className="force-row" key={f.name}><span className="force-name">{f.name}</span><input aria-label={"Porcentaje de "+f.name} type="number" min="0" max="100" step="0.1" value={f.pct} onChange={e=>change(i,Number(e.target.value))}/><b>%</b></div>)}
    <div className="total-line"><span>Total ingresado</span><strong className={Math.abs(total-100)<0.001?"good":"warning"}>{fmt(total)}%</strong></div>
    {Math.abs(total-100)>=0.001?<p className="inline-notice" role="status">Los porcentajes deben sumar 100% para evaluar el escenario.</p>:elected?<p className="inline-notice" role="status">Primera vuelta: {first.name} resulta electa en este escenario hipotético ({fmt(first.pct)}%).</p>:<p className="inline-notice" role="status">Corresponde balotaje entre {first.name} ({fmt(first.pct)}%) y {second.name} ({fmt(second.pct)}%). Diferencia: {fmt(lead)} puntos.</p>}
    {!elected&&Math.abs(total-100)<0.001&&<><div className="subsection-title">Simular balotaje <span>LAS DOS MÁS VOTADAS</span></div><div className="force-row"><span className="force-name">{first.name}</span><input aria-label={"Porcentaje de balotaje de "+first.name} type="number" min="0" max="100" step="0.1" value={runoff[0]} onChange={e=>setRunoff([Math.max(0,Math.min(100,Number(e.target.value)||0)),runoff[1]])}/><b>%</b></div><div className="force-row"><span className="force-name">{second.name}</span><input aria-label={"Porcentaje de balotaje de "+second.name} type="number" min="0" max="100" step="0.1" value={runoff[1]} onChange={e=>setRunoff([runoff[0],Math.max(0,Math.min(100,Number(e.target.value)||0))])}/><b>%</b></div><div className="total-line"><span>Total balotaje</span><strong className={runoffValid?"good":"warning"}>{fmt(runoff[0]+runoff[1])}%</strong></div>{runoffValid&&<p className="inline-notice" role="status">{runoff[0]===runoff[1]?"Empate en el escenario: no hay ganador matemático.":runoff[0]>runoff[1]?"Ganaría "+first.name+" en este escenario hipotético.":"Ganaría "+second.name+" en este escenario hipotético."}</p>}</>}
    <p className="method-note">Regla constitucional: más del 45%, o al menos 40% con una ventaja estrictamente mayor a 10 puntos sobre la segunda fórmula. Si no, compiten las dos más votadas y gana quien obtenga más votos afirmativos. Simulación matemática, no pronóstico ni resultado oficial.</p>
    <a className="source-link" href={electoralRules.sources[0]} target="_blank" rel="noreferrer">Consultar reglas oficiales de la DNE ↗</a>
    <a className="source-link" href="https://www.congreso.gob.ar/constitucionSeccion2Cap2.php" target="_blank" rel="noreferrer">Consultar artículos 94 a 98 de la Constitución Nacional ↗</a>
  </Panel>;
}

function Module({active,jurisdiction,setJurisdiction,filter,setFilter,comparison,setComparison}:{active:string;jurisdiction:string;setJurisdiction:(s:string)=>void;filter:string;setFilter:(s:string)=>void;comparison:string[];setComparison:(s:string[])=>void}) {
  const electionRows=electionRecords.map(e=>[String(e.year),e.name,e.stage,e.resultStatus]);
  if(false && (active==="Mapa político"||active==="Gobiernos")) return <><div className="two-column"><Panel title="Organización federal" tag="24 JURISDICCIONES"><div className="map-placeholder"><div className="map-silhouette">ARGENTINA</div><span>Representación territorial esquemática</span></div></Panel><Panel title="Directorio jurisdiccional"><label className="field-label" htmlFor="jurisdiction">Seleccionar jurisdicción</label><select className="text-input" id="jurisdiction" value={jurisdiction} onChange={e=>setJurisdiction(e.target.value)}><option>Todas las jurisdicciones</option>{provinces.map(p=><option key={p}>{p}</option>)}</select><div className="jurisdiction-list">{jurisdictions.filter(j=>jurisdiction==="Todas las jurisdicciones"||j.name===jurisdiction).map(j=><div key={j.name}><b>{j.name}</b><span>{j.type==="provincia"?"Provincia":"Ciudad autónoma"} · ficha institucional pendiente</span></div>)}</div></Panel></div><Panel title="Ficha institucional"><p className="body-copy">Autoridades ejecutivas, composición legislativa, calendario electoral, resultados, partidos e indicadores, con fuentes documentales asociadas.</p></Panel></>;
  if(active==="Elecciones"||active==="Histórico electoral") return <><Panel title={active==="Elecciones"?"Procesos electorales documentados":"Resultados históricos incorporados"} tag="FUENTES OFICIALES"><input className="text-input search-input" aria-label="Buscar elecciones" placeholder="Filtrar por año, categoría o estado…" value={filter} onChange={e=>setFilter(e.target.value)}/><DataTable heads={["Año","Proceso","Etapa","Estado de los datos"]} rows={electionRows.filter(row=>row.join(" ").toLowerCase().includes(filter.toLowerCase()))}/><p className="method-note">La existencia de un acta publicada no significa que sus resultados estén ya transcritos a esta plataforma. Se indica el estado de cada conjunto.</p></Panel>{active==="Histórico electoral"?<><Panel title="Elección presidencial 2023 · primera vuelta" tag="ESCRUTINIO DEFINITIVO"><div className="metric-grid"><Metric value={presidential2023.participation.toLocaleString("es-AR")+"%"} label="Participación"/><Metric value={presidential2023.totals.emitted.toLocaleString("es-AR")} label="Votos emitidos"/><Metric value={presidential2023.totals.affirmative.toLocaleString("es-AR")} label="Votos afirmativos"/><Metric value={presidential2023.totals.blank.toLocaleString("es-AR")} label="Votos en blanco"/></div><DataTable heads={["Agrupación","Votos","% afirmativos"]} rows={presidential2023.votes.map(v=>[v.name,v.votes.toLocaleString("es-AR"),v.affirmativePct.toLocaleString("es-AR")+"%"])}/><p className="method-note">{presidential2023.note}</p><a className="source-link" href={presidential2023.sourceUrl} target="_blank" rel="noreferrer">Consultar actas oficiales de la CNE ↗</a></Panel><Panel title="Elección presidencial 2023 · balotaje" tag="ESCRUTINIO DEFINITIVO"><div className="metric-grid"><Metric value={presidentialRunoff2023.participation.toLocaleString("es-AR")+"%"} label="Participación"/><Metric value={presidentialRunoff2023.totals.emitted.toLocaleString("es-AR")} label="Votos emitidos"/><Metric value={presidentialRunoff2023.totals.affirmative.toLocaleString("es-AR")} label="Votos afirmativos"/><Metric value={presidentialRunoff2023.totals.blank.toLocaleString("es-AR")} label="Votos en blanco"/></div><DataTable heads={["Fórmula / agrupación","Votos","% afirmativos"]} rows={presidentialRunoff2023.votes.map(v=>[v.name,v.votes.toLocaleString("es-AR"),v.affirmativePct.toLocaleString("es-AR")+"%"])}/><p className="method-note">{presidentialRunoff2023.note}</p><a className="source-link" href={presidentialRunoff2023.sourceUrl} target="_blank" rel="noreferrer">Consultar actas definitivas de segunda vuelta de la CNE ↗</a></Panel></>:<Panel title="Elecciones nacionales 2027" tag="CALENDARIO"><p className="body-copy"><b>{election2027Status.status}.</b> {election2027Status.note}</p></Panel>}<Panel title="Fuentes documentales" tag="REGISTRO DE FUENTES">{officialSources.map(source=><div className="source-row" key={source.id}><div><b>{source.name}</b><small>{source.institution} · {source.scope}</small></div><a href={source.url} target="_blank" rel="noreferrer">{source.status} ↗</a></div>)}</Panel></>;
  if(active==="Comparador") return <Panel title="Comparación de escenarios" tag="HASTA CUATRO"><p className="body-copy">Seleccioná escenarios para preparar una comparación de votos, participación y representación.</p><div className="comparison-options">{["Escenario base","Alternativo","Cambio de participación","Nueva alianza"].map(x=><label key={x}><input type="checkbox" checked={comparison.includes(x)} disabled={!comparison.includes(x)&&comparison.length>=4} onChange={e=>setComparison(e.target.checked?[...comparison,x]:comparison.filter(v=>v!==x))}/>{x}</label>)}</div><div className="metric-grid">{comparison.map((x,i)=><Metric key={x} value={"0"+(i+1)} label={x}/>)}</div><p className="method-note">La comparación cuantitativa estará disponible cuando existan escenarios guardados y datos de referencia.</p></Panel>;
  if(active==="Congreso Nacional") return <><div className="metric-grid"><Metric value="257" label="Bancas en Diputados"/><Metric value="72" label="Bancas en Senado"/><Metric value="329" label="Integrantes totales"/><Metric value="01/12/2026" label="Fecha de referencia"/></div><Panel title="Cámara de Diputados" tag="257 BANCAS"><p className="body-copy">Nómina oficial con nombre, distrito, bloque y período de mandato. La integración cambia por reemplazos y movimientos de bloque; se prioriza el directorio institucional vigente.</p><a className="source-link" href={congressSnapshot.chamberOfDeputies.rosterUrl} target="_blank" rel="noreferrer">Abrir nómina oficial de Diputados ↗</a><a className="source-link" href={congressSnapshot.chamberOfDeputies.blocksUrl} target="_blank" rel="noreferrer">Descargar datos abiertos de bloques e interbloques ↗</a></Panel><Panel title="Senado de la Nación" tag="72 BANCAS"><p className="body-copy">Directorio institucional de senadores nacionales. La Cámara se integra con tres representantes por cada una de las 24 jurisdicciones.</p><a className="source-link" href={congressSnapshot.senate.rosterUrl} target="_blank" rel="noreferrer">Abrir nómina oficial del Senado ↗</a></Panel><Panel title="Criterio de actualización"><p className="method-note">{congressSnapshot.note}</p></Panel></>;
  if(active==="Partidos y alianzas") return <><div className="metric-grid"><Metric value={String(partyRegistrySnapshot.nationalParties)} label="Partidos de orden nacional"/><Metric value={String(partyRegistrySnapshot.districtParties)} label="Partidos de distrito"/><Metric value="24" label="Jurisdicciones"/><Metric value="30/04/2026" label="Corte oficial publicado"/></div><Panel title="Registro de partidos reconocidos" tag="JUSTICIA NACIONAL ELECTORAL"><p className="body-copy">El registro oficial distingue partidos nacionales (reconocidos en al menos cinco distritos) y partidos de distrito. El reconocimiento partidario no significa que una fuerza integre una alianza en todas las jurisdicciones.</p><a className="source-link" href={partyRegistrySnapshot.sourceUrl} target="_blank" rel="noreferrer">Consultar registro oficial de partidos políticos ↗</a><p className="method-note">{partyRegistrySnapshot.note}</p></Panel><Panel title="Alianzas electorales"><p className="body-copy">Las alianzas se registrarán por elección, categoría y distrito, con denominación, partidos integrantes y resolución judicial. No se confundirán bloques parlamentarios con alianzas electorales.</p><a className="source-link" href="https://www.electoral.gob.ar/" target="_blank" rel="noreferrer">Consultar Cámara Nacional Electoral ↗</a></Panel></>;
  if(active==="Fuentes y metodología") return <Panel title="Registro de fuentes institucionales" tag="FUENTES PRIMARIAS">{institutionalSources.map(s=><div className="source-row" key={s.id}><div><b>{s.name}</b><small>{s.institution} · {s.status}</small></div><a href={s.url} target="_blank" rel="noreferrer">Consultar ↗</a></div>)}</Panel>;
  if(active==="Gobiernos") return <><div className="metric-grid"><Metric value="23" label="Gobernaciones"/><Metric value="1" label="Jefatura de Gobierno CABA"/><Metric value="24" label="Jurisdicciones"/><Metric value="En curso" label="Estado de verificación"/></div><Panel title="Autoridades provinciales" tag="DIRECTORIO FEDERAL"><p className="body-copy">{provincialAuthoritiesStatus.note}</p><a className="source-link" href="https://www.argentina.gob.ar/pais/provincias" target="_blank" rel="noreferrer">Directorio oficial de las 24 jurisdicciones ↗</a><a className="source-link" href="https://mapadelestado.gba.gob.ar/autoridades/autoridades" target="_blank" rel="noreferrer">Ejemplo: autoridades oficiales de la Provincia de Buenos Aires ↗</a></Panel></>;
  if(active==="Mapa político") return <><Panel title="Explorador federal" tag="24 JURISDICCIONES"><label className="field-label" htmlFor="map-jurisdiction">Seleccioná una jurisdicción</label><select className="text-input" id="map-jurisdiction" value={jurisdiction} onChange={e=>setJurisdiction(e.target.value)}><option>Todas las jurisdicciones</option>{jurisdictions.map(j=><option key={j.name}>{j.name}</option>)}</select><div className="jurisdiction-list">{jurisdictions.filter(j=>jurisdiction==="Todas las jurisdicciones"||j.name===jurisdiction).map(j=><div key={j.name}><b>{j.name}</b><span>{j.type==="provincia"?"Provincia":"Ciudad Autónoma"} · resultados por jurisdicción pendientes de transcripción</span></div>)}</div><p className="method-note">{mapCoverage.resultCoverage}</p></Panel><Panel title="Cobertura electoral"><p className="body-copy">La vista territorial ya reconoce las 24 jurisdicciones. Se incorporará el mapa geográfico y los indicadores de resultados cuando se completen las series distritales desde las actas definitivas; no se asignan porcentajes nacionales a cada provincia.</p></Panel></>;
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
}
