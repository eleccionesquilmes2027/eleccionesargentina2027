"use client";

import { useEffect, useState } from "react";
import { election2027Calendar, election2027Status, electionRecords, jurisdictions, officialSources, presidential2023, presidentialRunoff2023, deputies2027ByDistrict, deputiesTotalByDistrict, senate2027Districts, executiveElections2027 } from "../data/electoral";
import { legislative2025DataStatus, legislative2025Districts, legislative2025Totals } from "../data/legislative2025";
import { legislative2025DistrictResults, legislative2025UnverifiedFigures } from "../data/legislative2025Results";
import { legislative2025WikipediaElectorate } from "../data/legislative2025WikipediaFallback";
import { congressSnapshot } from "../data/congress";
import { authoritiesAsOf, executiveAuthorities, bcraAuthorities } from "../data/authorities";
import argentinaProvincesGeo from "../data/argentinaProvincesGeo";
import { presidentialDistrictResults2023, paso2023National, legislative2023National, legislative2025NationalDeputies, legislative2025NationalSenate } from "../data/historicalElectionData";

type Force = { name: string; color: string; pct: number };
type SavedScenario = { id:string; name:string; jurisdiction:string; category:string; forces:Force[]; seats:number; registeredVoters:number|null; affirmativeVotes:number; participation:number; createdAt:string };
const groups = [
  ["EXPLORAR", "Inicio", "Mi distrito", "Simulador 2027", "Simulación nacional", "Resultados históricos"],
  ["CONTEXTO", "Actualidad", "Instituciones", "Fuentes y metodología"],
];
const moreGroups: string[][] = [];
const provinces = jurisdictions.map(j => j.name);
const descriptions: Record<string,string> = {
  "Inicio":"Tu punto de partida: qué se vota en 2027, cómo simular escenarios y cómo leer los antecedentes.",
  "Panorama nacional":"Tu punto de partida para el ciclo electoral 2027.",
  "Noticias":"Novedades electorales y fuentes institucionales para seguir el ciclo 2027.",
  "Actualidad":"Noticias y panorama del ciclo electoral, con fuentes identificadas.",
  "Mapa político":"Información territorial de las 24 jurisdicciones argentinas.",
  "Elecciones 2027":"Qué se vota, cuándo, dónde y qué está confirmado en cada jurisdicción.",
  "Mi distrito":"Elegí tu provincia o CABA y consultá qué cargos se votan y qué fechas están confirmadas para 2027.",
  "Instituciones":"Consultá la composición actual del Congreso y las autoridades del Poder Ejecutivo nacional.",
  "Presidente y ministros":"Presidente, jefe de Gabinete y ministros del Poder Ejecutivo nacional, con fuentes oficiales.",
  "Elecciones":"Qué se vota en 2027, cuándo, dónde y qué está confirmado en cada jurisdicción.",
  "Resultados históricos":"Resultados nacionales y por jurisdicción de las elecciones 2023 y 2025.",
  "Histórico electoral":"Evolución electoral con documentación y fuentes verificables.",
  "Simulador 2027":"Simulá un distrito con la base electoral 2025.",
  "Simulación nacional":"Proyectá las bancas de Diputados y Senado distrito por distrito y mirá el resultado nacional.",
  "Simulador electoral":"Construí escenarios hipotéticos para 2027 y observá cómo cambian los votos y la representación.",
  "Comparar resultados":"Contrastá escenarios con antecedentes de 2025 y 2023, sin mezclar categorías.",
  "Comparador":"Compará escenarios 2027 con resultados oficiales de 2025 y 2023.",
  "Congreso Nacional":"Composición, legisladores, bloques y actividad parlamentaria.",
  "Partidos y alianzas":"Directorio de fuerzas políticas y alianzas electorales.",
  "Gobiernos":"Autoridades ejecutivas y organización institucional.",
  "Economía y fiscal":"Indicadores públicos, presupuesto y series económicas.",
  "Encuestas":"Estudios de opinión con ficha técnica y trazabilidad.",
  "Análisis con IA":"Consultas asistidas con fuentes y límites explícitos.",
  "Fuentes y metodología":"Origen, validación, versiones y metodología de los datos."
};
const fmt = (n:number) => new Intl.NumberFormat("es-AR",{maximumFractionDigits:1}).format(n);

function build2025ScenarioForces(partyVotes:{name:string;votes:number}[]):Force[] {
  const total=partyVotes.reduce((sum,p)=>sum+p.votes,0);
  if(!total)return [];
  const used=new Set<string>();
  const matches=(pattern:RegExp)=>partyVotes.filter(p=>pattern.test(p.name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase()));
  const take=(pattern:RegExp)=>matches(pattern).reduce((sum,p)=>{used.add(p.name);return sum+p.votes;},0);
  const lla=take(/libertad avanza/);
  const union=take(/fuerza patria|union por la patria/);
  const left=take(/izquierda|movimiento al socialismo|politica obrera|partido obrero|nueva izquierda|partido socialista/);
  const colors=["#315b8a","#9b7a56","#478477","#bd9250","#8993a2","#8b6a9c","#4f83a1","#b56d60"];
  const districtForce=partyVotes.filter(p=>!used.has(p.name)).sort((a,b)=>b.votes-a.votes)[0];
  const entries:{name:string;votes:number}[]=[
    {name:"La Libertad Avanza",votes:lla},
    {name:"Unión por la Patria / Fuerza Patria",votes:union},
    {name:districtForce?districtForce.name:"Fuerza provincial principal",votes:districtForce?.votes||0},
    {name:"Izquierda",votes:left},
  ];
  if(districtForce)used.add(districtForce.name);
  const remaining=partyVotes.filter(p=>!used.has(p.name)).sort((a,b)=>b.votes-a.votes);
  const relevant=remaining.filter(p=>p.votes/total>=0.03);
  relevant.forEach(p=>{entries.push({name:p.name,votes:p.votes});used.add(p.name);});
  const otherVotes=partyVotes.filter(p=>!used.has(p.name)).reduce((sum,p)=>sum+p.votes,0);
  if(otherVotes>0)entries.push({name:"Otras fuerzas",votes:otherVotes});
  const mapped=entries.map((item,i)=>({name:item.name,color:colors[i%colors.length],pct:Number((item.votes/total*100).toFixed(3))}));
  const sum=mapped.reduce((acc,item)=>acc+item.pct,0);
  if(mapped.length)mapped[mapped.length-1].pct=Number((mapped[mapped.length-1].pct+100-sum).toFixed(3));
  return mapped;
}
function redistributeForcePercentages<T extends {pct:number}>(items:T[],changedIndex:number,value:number,precision=1):T[] {
  if(!items.length||changedIndex<0||changedIndex>=items.length)return items;
  const scale=10**precision,totalUnits=100*scale;
  const targetUnits=Math.max(0,Math.min(totalUnits,Math.round((Number.isFinite(value)?value:0)*scale)));
  const otherIndexes=items.map((_,index)=>index).filter(index=>index!==changedIndex);
  if(!otherIndexes.length)return items.map((item,index)=>({...item,pct:index===changedIndex?100:0}));
  const remaining=totalUnits-targetUnits;
  const weights=otherIndexes.map(index=>Math.max(0,items[index].pct));
  const weightTotal=weights.reduce((sum,weight)=>sum+weight,0);
  const effectiveWeights=weightTotal>0?weights:weights.map(()=>1);
  const effectiveTotal=effectiveWeights.reduce((sum,weight)=>sum+weight,0);
  const shares=otherIndexes.map((index,position)=>({index,raw:remaining*effectiveWeights[position]/effectiveTotal}));
  const units=shares.map(share=>Math.floor(share.raw));
  let leftover=remaining-units.reduce((sum,unit)=>sum+unit,0);
  shares.map((share,position)=>({position,fraction:share.raw-units[position],index:share.index})).sort((a,b)=>b.fraction-a.fraction||a.index-b.index).slice(0,leftover).forEach(item=>{units[item.position]++;});
  const result=items.map((item,index)=>({...item,pct:index===changedIndex?targetUnits/scale:0}));
  shares.forEach((share,position)=>{result[share.index].pct=units[position]/scale;});
  return result;
}
function normalizeForcePercentages<T extends {pct:number}>(items:T[],precision=1):T[] {
  if(!items.length)return items;
  const scale=10**precision,totalUnits=100*scale;
  const weights=items.map(item=>Math.max(0,item.pct));
  const weightTotal=weights.reduce((sum,weight)=>sum+weight,0);
  const effectiveWeights=weightTotal>0?weights:weights.map(()=>1);
  const effectiveTotal=effectiveWeights.reduce((sum,weight)=>sum+weight,0);
  const shares=items.map((item,index)=>({index,raw:totalUnits*effectiveWeights[index]/effectiveTotal}));
  const units=shares.map(share=>Math.floor(share.raw));
  const leftover=totalUnits-units.reduce((sum,unit)=>sum+unit,0);
  shares.map((share)=>({index:share.index,fraction:share.raw-units[share.index]})).sort((a,b)=>b.fraction-a.fraction||a.index-b.index).slice(0,leftover).forEach(item=>{units[item.index]++;});
  return items.map((item,index)=>({...item,pct:units[index]/scale}));
}
function roundPercentages<T extends {pct:number}>(items:T[]):T[] {
  if(!items.length)return items;
  const rounded=items.map(item=>({...item,pct:Math.round(item.pct)}));
  const sum=rounded.reduce((total,item)=>total+item.pct,0);
  const target=rounded.reduce((best,item,index)=>item.pct>rounded[best].pct?index:best,0);
  rounded[target].pct=Math.max(0,rounded[target].pct+100-sum);
  return rounded;
}
function Panel({title,tag,id,children}:{title:string;tag?:string;id?:string;children:React.ReactNode}) {
  return <section className="panel" id={id}><div className="panel-head"><h3>{title}</h3>{tag&&<span className="tag">{tag}</span>}</div>{children}</section>;
}
function Metric({value,label}:{value:string;label:string}) {
  return <article className="metric"><span>{label}</span><strong>{value}</strong></article>;
}
function DataTable({heads,rows}:{heads:string[];rows:string[][]}) {
  return <div className="table-scroll"><table><thead><tr>{heads.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>;
}
export default function Home() {
  const [active,setActive]=useState("Inicio");
  const [jurisdiction,setJurisdiction]=useState("Todas las jurisdicciones");
  const [filter,setFilter]=useState("");
  const [compactHeader,setCompactHeader]=useState(false);
  const [menuOpen,setMenuOpen]=useState(false);
  const [navHistory,setNavHistory]=useState<string[]>([]);
  useEffect(()=>{
    const onScroll=()=>setCompactHeader(window.scrollY>90);
    const readLocation=(event:PopStateEvent)=>{
      const section=typeof event.state?.section==="string"?event.state.section:decodeURIComponent(window.location.hash.slice(1))||"Inicio";
      setActive(section);setMenuOpen(false);setNavHistory(typeof event.state?.previous==="string"?[event.state.previous]:[]);
    };
    const initial=decodeURIComponent(window.location.hash.slice(1));
    if(initial){setActive(initial);window.history.replaceState({section:initial,previous:null},"",window.location.href);}
    else window.history.replaceState({section:"Inicio",previous:null},"",window.location.href);
    onScroll();
    window.addEventListener("scroll",onScroll,{passive:true});
    window.addEventListener("popstate",readLocation);
    return ()=>{window.removeEventListener("scroll",onScroll);window.removeEventListener("popstate",readLocation);};
  },[]);
  useEffect(()=>{window.scrollTo({top:0,left:0,behavior:"auto"});document.getElementById("main-content")?.focus({preventScroll:true});},[active]);
  const go=(item:string)=>{
    if(item===active){setMenuOpen(false);window.scrollTo({top:0,left:0,behavior:"auto"});return;}
    window.history.pushState({section:item,previous:active},"",`#${encodeURIComponent(item)}`);
    setNavHistory(items=>[...items,active]);setActive(item);setFilter("");setMenuOpen(false);
  };
  const home=()=>{if(active!=="Inicio"){window.history.pushState({section:"Inicio",previous:active},"","#Inicio");setNavHistory([active]);}setActive("Inicio");setMenuOpen(false);};
  const back=()=>{
    const previous=navHistory[navHistory.length-1];
    if(previous){
      window.history.back();
      setNavHistory(items=>items.slice(0,-1));
      setActive(previous);setMenuOpen(false);setFilter("");
    } else home();
  };
  return <main className="app-shell">
    <a className="skip-link" href="#main-content">Saltar al contenido</a>
    <header className={compactHeader?"topbar compact":"topbar"}>
      <div className="topbar-title"><img className="topbar-brand-logo" src="/argentina-2027-logo.svg" alt="Elecciones Argentina 2027"/><span className="topbar-current">{compactHeader?"":active}</span></div>
      <div className="topbar-right"><span className="public-label">INFORMACIÓN PÚBLICA</span><button type="button" className="menu-toggle" aria-expanded={menuOpen} aria-controls="primary-navigation" aria-label={menuOpen?"Cerrar menú de navegación":"Abrir menú de navegación"} onClick={()=>setMenuOpen(value=>!value)}><span className="menu-toggle-icon" aria-hidden="true">{menuOpen?"×":"☰"}</span>{menuOpen?"CERRAR":"MENÚ"}</button></div>
    </header>
    <div className={menuOpen?"app-body menu-open":"app-body menu-collapsed"}>
      <aside id="primary-navigation" className="sidebar" aria-label="Navegación principal">
        <a className="brand" href="#Inicio" aria-label="Elecciones Argentina 2027 — inicio" onClick={e=>{e.preventDefault();home()}}><img className="brand-logo" src="/argentina-2027-logo.svg" alt="Elecciones Argentina 2027"/></a>
        <div className="sidebar-rule"/>
        <div className="nav-scroll">
          {groups.map(group=><nav className="nav-group" key={group[0]} aria-label={group[0]}><p>{group[0]}</p>{group.slice(1).map(item=><button key={item} className={active===item?"nav-link selected":"nav-link"} aria-current={active===item?"page":undefined} onClick={()=>go(item)}><span className="nav-dot"/>{item}</button>)}</nav>)}
          {moreGroups.map(group=><nav className="nav-group" key={group[0]}><p>{group[0]}</p>{group.slice(1).map(item=><button key={item} className={active===item?"nav-link selected":"nav-link"} aria-current={active===item?"page":undefined} onClick={()=>go(item)}><span className="nav-dot"/>{item}</button>)}</nav>)}
        </div>
        <div className="sidebar-bottom"><span className="status-dot"/> Guía electoral argentina <small>VERSIÓN 1.0 · DATOS TRAZABLES</small></div>
      </aside>
      {menuOpen&&<button type="button" className="nav-backdrop" aria-label="Cerrar menú" onClick={()=>setMenuOpen(false)}/>}
      <section className="workspace">
        <div className="page-content" id="main-content" tabIndex={-1} key={active}>
          <div className="page-kicker">GUÍA ELECTORAL ARGENTINA <span/> ELECCIONES 2027</div>
          <div className="page-heading"><div><h1>{active}</h1><p>{descriptions[active]||"Explorá información electoral con fuentes y metodología documentadas."}</p></div><div className="edition">VERSIÓN <b>1.0</b></div></div>
          <div className="integrity-banner"><span className="integrity-icon">i</span><p><b>Cómo leer esta plataforma:</b> los resultados históricos identifican su fuente; las simulaciones son hipótesis editables y nunca resultados reales.</p></div>
          <div className="section-navigation" aria-label="Navegación de sección"><button type="button" onClick={back}>← Volver</button><button type="button" onClick={home}>Inicio</button><span>{active}</span></div>
          {active==="Inicio" ? <OverviewDashboard setActive={go} jurisdiction={jurisdiction} setJurisdiction={setJurisdiction}/> : active==="Simulador 2027" ? <ElectionSimulator2027/> : active==="Simulación nacional" ? <NationalSimulator2027/> : <Module active={active} jurisdiction={jurisdiction} setJurisdiction={setJurisdiction} filter={filter} setFilter={setFilter} setActive={go}/ >}
          <section className="principles"><div><span>01</span><b>Fuente visible</b><p>Cada dato debe poder rastrearse a su documento.</p></div><div><span>02</span><b>Hechos y escenarios separados</b><p>Un resultado hipotético nunca se presenta como real.</p></div><div><span>03</span><b>Comparaciones equivalentes</b><p>Solo se comparan categorías y distritos compatibles.</p></div></section>
          <footer className="footer footer-malvinas">
            <img src="/argentina-2027-logo.svg" alt="Elecciones Argentina 2027"/>
            <span>Plataforma independiente · Información pública</span>
            <div className="malvinas-signature"><strong>LAS MALVINAS SON ARGENTINAS</strong></div>
            <span>Versión 1.0</span>
          </footer>
        </div>
      </section>
    </div>
  </main>;
}
function Module({active,jurisdiction,setJurisdiction,filter,setFilter,setActive}:{active:string;jurisdiction:string;setJurisdiction:(s:string)=>void;filter:string;setFilter:(s:string)=>void;setActive:(s:string)=>void}) {
  const electionRows=electionRecords.map(e=>[String(e.year),e.name,e.stage,e.resultStatus]);
  if(active==="Congreso Nacional") return <CongressModule/>;
  if(active==="Instituciones") return <InstitutionsModule setActive={setActive}/>;
  if(active==="Presidente y ministros") return <ExecutiveAuthoritiesModule/>; 
  if(active==="Mi distrito") return <District2027Module jurisdiction={jurisdiction} setJurisdiction={setJurisdiction} setActive={setActive}/>;
  if(active==="Fuentes y metodología") return <SourcesMethodologyModule/>;
  if(active==="Mapa político") return <PoliticalMapExplorer setActive={setActive}/>;
  if(active==="Gobiernos") return <><div className="two-column"><Panel title="Organización federal" tag="24 JURISDICCIONES"><div className="map-placeholder"><div className="map-silhouette">ARGENTINA</div><span>Representación territorial esquemática</span></div></Panel><Panel title="Directorio jurisdiccional"><label className="field-label" htmlFor="jurisdiction">Seleccionar jurisdicción</label><select className="text-input" id="jurisdiction" value={jurisdiction} onChange={e=>setJurisdiction(e.target.value)}><option>Todas las jurisdicciones</option>{provinces.map(p=><option key={p}>{p}</option>)}</select><div className="jurisdiction-list">{jurisdictions.filter(j=>jurisdiction==="Todas las jurisdicciones"||j.name===jurisdiction).map(j=><div key={j.name}><b>{j.name}</b><span>{j.type==="provincia"?"Provincia":"Ciudad autónoma"} · ficha institucional pendiente</span></div>)}</div></Panel></div><Panel title="Ficha institucional"><p className="body-copy">Autoridades ejecutivas, composición legislativa, calendario electoral, resultados, partidos e indicadores, con fuentes documentales asociadas.</p></Panel></>;
  if(active==="Elecciones 2027" || active==="Elecciones") return <Election2027Module setActive={setActive}/>;
  if(active==="Resultados históricos" || active==="Histórico electoral") return <HistoricalResultsNationalOverview/>;
  if(active==="Noticias" || active==="Actualidad") return <ElectionNewsModule/>;
  if(active==="Comparar resultados" || active==="Comparador") return <HistoricalComparisonModule setActive={setActive}/>;
  const content:Record<string,{title:string;stats:string[];description:string}>={
    "Congreso Nacional":{title:"Congreso de la Nación",stats:["257 Diputados","72 Senadores","129 Quórum Diputados","37 Quórum Senado"],description:"Fichas de representantes, mandatos, bloques, cambios de bloque, votaciones nominales, comisiones, proyectos, DNU, vetos y mayorías. La composición nominal requiere integración de fuentes oficiales."},
    "Partidos y alianzas":{title:"Directorio de organizaciones políticas",stats:["Partidos","Alianzas","Candidaturas","Bloques"],description:"Identidad partidaria, alianzas por elección y representación parlamentaria actual e histórica, con vigencia y jurisdicción."},
    "Economía y fiscal":{title:"Observatorio económico y fiscal",stats:["Presupuesto","Ejecución","Ingresos","Deuda"],description:"Series temporales con unidad de medida, organismo fuente, fecha de actualización y metodología comparable."},
    "Encuestas":{title:"Observatorio de opinión pública",stats:["0 estudios verificados","Ficha técnica","Series comparables","Consultoras"],description:"Cada estudio deberá incluir fechas de campo, universo, muestra, método, cobertura, margen de error cuando corresponda y patrocinador."},
    "Actualidad":{title:"Actualidad electoral 2027",stats:["Calendario","Normativa","Alianzas","Noticias"],description:"Centro de seguimiento de novedades electorales. La integración automática de noticias todavía no está conectada; no se muestran titulares inventados ni publicaciones sin fuente."},
    "Análisis con IA":{title:"Análisis asistido",stats:["Consultas","Informes","Fuentes","Metodología"],description:"La IA deberá citar fuentes, indicar incertidumbre y separar hechos, cálculos, estimaciones, hipótesis y opiniones. La conexión aún no está implementada."},
    "Fuentes y metodología":{title:"Trazabilidad y metodología",stats:["Fuente original","Fecha de captura","Validación","Versiones"],description:"Registro documental, contradicciones, responsables, correcciones, estados de validación y versiones reproducibles."},
    "Administración":{title:"Administración de la plataforma",stats:["Usuarios","Roles","Auditoría","Copias de seguridad"],description:"El panel operativo requerirá autenticación robusta, permisos por módulo y auditoría. Esta pantalla informativa no permite modificar datos."}
  };
  const data=content[active]||{title:active,stats:["Estructura","Datos","Análisis","Fuentes"],description:"Módulo previsto dentro de la plataforma integral."};
  return <><div className="metric-grid">{data.stats.map((s,i)=><Metric key={s} value={s.split(" ")[0]} label={s.includes(" ")?s.slice(s.indexOf(" ")+1):"Módulo "+(i+1)}/>)}</div><Panel title={data.title} tag="MÓDULO EN DESARROLLO"><div className="empty-state"><span className="empty-mark">A27</span><h3>{active}</h3><p>{data.description}</p><small>Sin base oficial conectada · No se presentan datos inventados como reales.</small></div></Panel></>;
}


const districtTiles = [
  {name:"Jujuy",short:"Jujuy",col:3,row:1},{name:"Salta",short:"Salta",col:4,row:1},{name:"Formosa",short:"Formosa",col:5,row:2},
  {name:"Misiones",short:"Misiones",col:6,row:2},{name:"Catamarca",short:"Catamarca",col:3,row:2},{name:"Tucumán",short:"Tucumán",col:4,row:2},
  {name:"Santiago del Estero",short:"S. Estero",col:4,row:3},{name:"Chaco",short:"Chaco",col:5,row:3},{name:"Corrientes",short:"Corrientes",col:6,row:3},
  {name:"La Rioja",short:"La Rioja",col:3,row:3},{name:"Santa Fe",short:"Santa Fe",col:5,row:4},{name:"Entre Ríos",short:"E. Ríos",col:6,row:4},
  {name:"San Juan",short:"San Juan",col:2,row:4},{name:"Córdoba",short:"Córdoba",col:4,row:4},{name:"San Luis",short:"San Luis",col:3,row:5},
  {name:"Mendoza",short:"Mendoza",col:2,row:5},{name:"CABA",short:"CABA",col:6,row:5},{name:"Buenos Aires",short:"Bs. Aires",col:5,row:5},
  {name:"La Pampa",short:"La Pampa",col:4,row:5},{name:"Neuquén",short:"Neuquén",col:2,row:6},{name:"Río Negro",short:"R. Negro",col:3,row:6},
  {name:"Chubut",short:"Chubut",col:3,row:7},{name:"Santa Cruz",short:"S. Cruz",col:3,row:8},
  {name:"Tierra del Fuego, Antártida e Islas del Atlántico Sur",short:"T. del Fuego",col:3,row:9}
];


function OverviewDashboard({setActive,jurisdiction,setJurisdiction}:{setActive:(s:string)=>void;jurisdiction:string;setJurisdiction:(s:string)=>void}) {
  return <>
    <section className="home-hero election-2027-hero home-hero-v10">
      <div className="home-flag-mark" aria-hidden="true"><i/><i/><i/><b>☀</b></div>
      <span className="section-index">ARGENTINA · ELECCIONES 2027</span>
      <h2>Las elecciones que vienen.<br/><em>Todo en un solo lugar.</em></h2>
      <p>Elegí tu distrito, conocé qué se vota y explorá cómo podrían quedar los resultados de 2027.</p>
      <div className="home-district-picker">
        <label htmlFor="home-district">Primero, elegí tu distrito</label>
        <div><select id="home-district" className="text-input" value={jurisdiction==="Todas las jurisdicciones"?"":jurisdiction} onChange={event=>setJurisdiction(event.target.value)}><option value="" disabled>Provincia o Ciudad Autónoma de Buenos Aires</option>{jurisdictions.map(item=><option key={item.name} value={item.name}>{item.name}</option>)}</select><button className="primary-button" onClick={()=>setActive("Mi distrito")} disabled={!jurisdiction||jurisdiction==="Todas las jurisdicciones"}>Ver qué voto <span aria-hidden="true">→</span></button></div>
      </div>
    </section>
    <section className="home-main-actions" aria-label="Accesos principales">
      <button className="home-main-card home-main-card-primary" onClick={()=>setActive("Simulador 2027")}><span>01 · SIMULACIÓN POR DISTRITO</span><b>Simulá tu provincia</b><p>Partí de los resultados 2025, cambiá las fuerzas y mové los porcentajes.</p><strong>Entrar al simulador →</strong></button>
      <button className="home-main-card" onClick={()=>setActive("Simulación nacional")}><span>02 · SIMULACIÓN NACIONAL</span><b>Recorré los 24 distritos</b><p>Armá el escenario nacional y mirá cómo se distribuyen los escaños.</p><strong>Empezar recorrido →</strong></button>
      <button className="home-main-card" onClick={()=>setActive("Resultados históricos")}><span>03 · RESULTADOS HISTÓRICOS</span><b>Consultá 2023 y 2025</b><p>Mapas, resultados por provincia y composición por fuerza.</p><strong>Ver resultados →</strong></button>
      <button className="home-main-card" onClick={()=>setActive("Noticias")}><span>04 · ACTUALIDAD</span><b>Noticias y política</b><p>Seguí la agenda electoral, nacional y parlamentaria.</p><strong>Leer noticias →</strong></button>
    </section>
    <section className="home-current-institutions" aria-label="Instituciones nacionales actuales">
      <div className="home-current-heading"><div><span className="section-index">INSTITUCIONES ACTUALES</span><h3>Quién gobierna y cómo está integrado el Congreso.</h3></div><button className="text-action" onClick={()=>setActive("Instituciones")}>Ver instituciones →</button></div>
      <div className="home-current-grid">
        <article className="home-current-card"><span>PRESIDENCIA</span><b>{executiveAuthorities.find(person=>person.role==="Presidente de la Nación")?.name||"Consultar autoridades"}</b><small>Presidente de la Nación · corte {authoritiesAsOf}</small><a href={executiveAuthorities.find(person=>person.role==="Presidente de la Nación")?.sourceUrl||"https://www.argentina.gob.ar/presidencia"} target="_blank" rel="noreferrer">Fuente oficial ↗</a></article>
        <article className="home-current-card"><span>GABINETE NACIONAL</span><b>{executiveAuthorities.filter(person=>person.role.includes("Ministro")||person.role.includes("Ministra")||person.role.includes("Jefe de Gabinete")).length} autoridades registradas</b><small>{executiveAuthorities.filter(person=>person.role.includes("Ministro")||person.role.includes("Ministra")).map(person=>person.name).join(" · ")} · corte {authoritiesAsOf}</small><button onClick={()=>setActive("Presidente y ministros")}>Ver presidente y ministros →</button></article>
        <article className="home-current-card"><span>CONGRESO NACIONAL</span><b>257 Diputados · 72 Senadores</b><small>{congressSnapshot.deputies.blocks.slice(0,3).map(block=>block.name+" "+block.seats).join(" · ")+" · corte "+congressSnapshot.asOf}</small><button onClick={()=>setActive("Congreso Nacional")}>Ver composición y directorio →</button></article>
      </div>
    </section>
    <div className="home-secondary-links"><button onClick={()=>setActive("Elecciones 2027")}>Calendario electoral 2027 →</button><button onClick={()=>setActive("Fuentes y metodología")}>Fuentes y metodología →</button></div>
  </>;
}

function Election2027Module({setActive}:{setActive:(s:string)=>void}) {
  const [filter,setFilter]=useState("");
  const [status,setStatus]=useState("Todas");
  const filtered=election2027Calendar.filter(e=>e.jurisdiction!=="Argentina"&&(e.jurisdiction+" "+e.event+" "+e.detail).toLocaleLowerCase("es-AR").includes(filter.toLocaleLowerCase("es-AR"))&&(status==="Todas"||e.status===status)).sort((a,b)=>a.date.localeCompare(b.date));
  const rows=filtered.map(e=>[new Date(e.date+"T12:00:00").toLocaleDateString("es-AR"),e.jurisdiction,e.event,e.status==="decreto-publicado"?"Decreto publicado":e.status==="anunciado-pendiente-decreto"?"Anunciado · falta decreto":"Fecha legal prevista"]);
  const executiveRows=executiveElections2027.filter(e=>(e.jurisdiction+" "+e.office).toLocaleLowerCase("es-AR").includes(filter.toLocaleLowerCase("es-AR"))).map(e=>{const event=e.date?election2027Calendar.find(item=>item.jurisdiction===e.jurisdiction&&item.date===e.date):undefined;return [e.jurisdiction,e.office,e.date?new Date(e.date+"T12:00:00").toLocaleDateString("es-AR"):"Fecha provincial no publicada",event?.status==="decreto-publicado"?"Decreto publicado":event?.status==="anunciado-pendiente-decreto"?"Anunciada · falta decreto":"Sin fecha formal publicada"];});
  return <>
    <section className="methodology-hero election-module-hero"><span className="section-index">AGENDA ELECTORAL · 2027</span><h2>Primero, la elección nacional. Después, cada provincia.</h2><p>La fecha nacional prevista y su estado de convocatoria aparecen arriba. Las fechas provinciales se consultan por separado porque cada jurisdicción define su propio calendario.</p><div className="home-hero-actions"><button className="primary-button" onClick={()=>setActive("Simulación nacional")}>Simular todos los distritos →</button><button className="outline-button" onClick={()=>setActive("Mi distrito")}>Ver mi distrito</button></div></section>
    <Panel title="Convocatoria nacional 2027" tag="PRIMERO · ELECCIÓN GENERAL">
      <div className="national-callout-large"><div><span className="section-index">FECHA NACIONAL PREVISTA</span><strong>24 OCTUBRE 2027</strong><small>Domingo · elección general nacional</small></div><span className="status-chip announced">Convocatoria formal pendiente</span></div>
      <div className="metric-grid"><Metric value="24/10/2027" label="Fecha prevista por el art. 53 del Código Electoral"/><Metric value="Pendiente" label="Decreto de convocatoria"/><Metric value="En revisión" label="PASO nacionales"/><Metric value="Presidencia + Congreso" label="Categorías nacionales previstas"/></div>
      <p className="body-copy"><b>{election2027Status.status}.</b> {election2027Status.nationalDateStatus} {election2027Status.primariesStatus}</p>
      <div className="validation-rules"><div><b>Presidencia</b><p>Elección de presidente y vicepresidente; las reglas de primera vuelta y eventual balotaje se aplican según los artículos 97 y 98 de la Constitución.</p></div><div><b>Congreso</b><p>Renovación parcial de Diputados y del Senado en los distritos correspondientes. El detalle se confirmará con la convocatoria oficial.</p></div><div><b>PASO</b><p>No se presenta como fecha confirmada mientras no exista una definición normativa vigente.</p></div></div>
      <div className="source-row"><div><b>Código Electoral Nacional · artículo 53</b><small>Base legal de la fecha prevista; no reemplaza el decreto de convocatoria.</small></div><a href="https://www.argentina.gob.ar/interior/observatorioelectoral/normativa-electoral/normativa-electoral-nacional/codigo-electoral" target="_blank" rel="noreferrer">Consultar norma ↗</a></div>
    </Panel>
    <Panel title="Calendario provincial 2027" tag="DESPUÉS · POR JURISDICCIÓN">
      <p className="body-copy">Las provincias pueden desdoblar sus elecciones. Una fecha nacional prevista no implica que la elección provincial se realice el mismo día. Los anuncios pendientes de decreto se distinguen de las convocatorias formalizadas.</p>
      <div className="calendar-filters"><input className="text-input" aria-label="Buscar en el calendario provincial" placeholder="Buscar provincia o tipo de elección…" value={filter} onChange={e=>setFilter(e.target.value)}/><select className="text-input" aria-label="Filtrar por estado de convocatoria" value={status} onChange={e=>setStatus(e.target.value)}><option value="Todas">Todos los estados</option><option value="decreto-publicado">Decreto publicado</option><option value="anunciado-pendiente-decreto">Anunciado · falta decreto</option><option value="fecha-legal-prevista">Fecha legal prevista</option></select></div>
      <DataTable heads={["Fecha","Jurisdicción","Elección / evento","Estado"]} rows={rows}/>
      {filtered.map(e=><div className="source-row" key={e.jurisdiction+e.date}><div><b>{e.jurisdiction} · {e.event}</b><small>{e.detail}</small></div><a href={e.sourceUrl} target="_blank" rel="noreferrer">Ver fuente ↗</a></div>)}
      {filtered.length===0&&<p className="method-note">No hay hitos que coincidan con esos filtros.</p>}
      <div className="section-intro compact-intro"><div><span className="section-index">CARGOS EJECUTIVOS</span><h3>Gobernadores y jefe de Gobierno</h3><p>Mandatos que vencen en 2027 y situación de las fechas provinciales.</p></div></div>
      <DataTable heads={["Distrito","Cargo ejecutivo","Fecha provincial","Estado"]} rows={executiveRows}/>
      <p className="method-note">En 2027 vencen los mandatos ejecutivos de 21 provincias y CABA. Corrientes y Santiago del Estero no eligen gobernador ese año. Los demás cargos provinciales y municipales se completarán con cada convocatoria.</p>
      <a className="source-link" href="https://www.clarin.com/informacion-general/vota-argentina-2027-cargos-juego-fechas-clave-elecciones_0_zbZlAL8re6.html" target="_blank" rel="noreferrer">Fuente secundaria de mandatos y cargos ejecutivos ↗</a>
    </Panel>
    <Panel title="Criterio de publicación" tag="TRANSPARENCIA"><p className="body-copy">Una fecha con decreto publicado tiene respaldo normativo. Un anuncio político o institucional se muestra como pendiente de formalización. Una fecha derivada del Código Electoral se identifica como prevista por ley, no como convocatoria ya emitida.</p></Panel>
  </>;
}
function District2027Module({jurisdiction,setJurisdiction,setActive}:{jurisdiction:string;setJurisdiction:(s:string)=>void;setActive:(s:string)=>void}) {
  const selected=jurisdiction==="Todas las jurisdicciones"?"Buenos Aires":jurisdiction;
  const events=election2027Calendar.filter(event=>event.jurisdiction===selected);
  const executive=executiveElections2027.find(event=>event.jurisdiction===selected);
  const deputyRenew=deputies2027ByDistrict.find(item=>item.jurisdiction===selected)?.seats;
  const deputyTotal=deputiesTotalByDistrict.find(item=>item.jurisdiction===selected)?.totalSeats;
  const senateRenew=senate2027Districts.includes(selected);
  const formatDate=(date:string)=>new Date(date+"T12:00:00").toLocaleDateString("es-AR",{day:"numeric",month:"long",year:"numeric"});
  const executiveEvent=executive?.date?events.find(event=>event.date===executive.date):undefined;
  return <>
    <section className="methodology-hero election-module-hero"><span className="section-index">TU DISTRITO · ELECCIONES 2027</span><h2>¿Qué se vota donde vivís?</h2><p>Elegí tu provincia o CABA. En una sola vista tenés los cargos, las bancas y las fechas que corresponden a tu distrito.</p></section>
    <Panel title="Tu boleta 2027" tag="PUNTO DE PARTIDA">
      <label className="field-label" htmlFor="my-district">Provincia o Ciudad Autónoma de Buenos Aires</label>
      <select id="my-district" className="text-input" value={selected} onChange={event=>setJurisdiction(event.target.value)}>{jurisdictions.map(item=><option key={item.name} value={item.name}>{item.name}</option>)}</select>
      <div className="metric-grid district-seat-metrics">
        <Metric value={deputyTotal===undefined?"s/d":String(deputyTotal)} label="Diputados nacionales · total del distrito"/>
        <Metric value={deputyRenew===undefined?"s/d":String(deputyRenew)} label="Diputados que renuevan en 2027"/>
        <Metric value="3" label="Senadores nacionales · total por distrito"/>
        <Metric value={senateRenew?"3":"0"} label="Senadores que renuevan en 2027"/>
      </div>
      <div className="district-ballot-grid">
        <article className="district-ballot-item"><span className="district-ballot-label">GOBIERNO PROVINCIAL</span>{executive?<><b>{executive.office}</b><p>{executive.date?"Fecha prevista: "+formatDate(executive.date):"El mandato vence en 2027; la fecha provincial todavía no fue publicada."}</p>{executiveEvent&&<small className="district-election-status">{executiveEvent.status==="decreto-publicado"?"Convocatoria publicada":executiveEvent.status==="anunciado-pendiente-decreto"?"Fecha anunciada · falta decreto":"Fecha prevista por ley"}</small>}</>:<><b>No se elige gobernador en 2027</b><p>Corrientes y Santiago del Estero son las excepciones del ciclo ejecutivo provincial.</p></>}</article>
        <article className="district-ballot-item"><span className="district-ballot-label">PRESIDENCIA DE LA NACIÓN</span><b>Presidente y vicepresidente</b><p>Elección general nacional prevista para el 24 de octubre de 2027. Convocatoria formal pendiente.</p></article>
        
        {events.map(event=><article className="district-ballot-item" key={event.jurisdiction+event.date}><span className="district-ballot-label">CALENDARIO PROVINCIAL</span><b>{formatDate(event.date)} · {event.event}</b><p>{event.detail}</p><a href={event.sourceUrl} target="_blank" rel="noreferrer">Ver convocatoria / fuente ↗</a></article>)}
      </div>
      <p className="method-note">Las bancas totales de Diputados reflejan la distribución vigente de la Cámara (257 miembros); la renovación 2027 se basa en la cohorte prevista y queda sujeta a la convocatoria oficial. En Senado cada distrito tiene 3 bancas y la renovación 2027 alcanza a 8 distritos.</p>
      <a className="source-link" href="https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" target="_blank" rel="noreferrer">Fuente institucional · Sistema Electoral Argentino ↗</a>
      <div className="home-hero-actions"><button className="primary-button" onClick={()=>setActive("Simulador 2027")}>Simular este distrito →</button><button className="outline-button" onClick={()=>setActive("Resultados históricos")}>Consultar resultados históricos →</button></div>
    </Panel>
  </>;
}
function InstitutionsModule({setActive}:{setActive:(s:string)=>void}) {
  return <>
    <section className="methodology-hero"><span className="section-index">INSTITUCIONES NACIONALES</span><h2>Quién gobierna y cómo está representado el país.</h2><p>Dos consultas principales: la composición actual del Congreso y las autoridades del Poder Ejecutivo.</p></section>
    <div className="home-action-grid">
      <button className="home-action-card featured" onClick={()=>setActive("Congreso Nacional")}><span className="section-index">PODER LEGISLATIVO</span><h3>Congreso de la Nación</h3><p>Diputados, Senado, bloques y distribución de bancas.</p><b>Consultar composición →</b></button>
      <button className="home-action-card" onClick={()=>setActive("Presidente y ministros")}><span className="section-index">PODER EJECUTIVO</span><h3>Presidente y ministros</h3><p>Autoridades nacionales y fuentes institucionales.</p><b>Consultar autoridades →</b></button>
    </div>
  </>;
}

function ExecutiveAuthoritiesModule() {
  const president=executiveAuthorities.filter(person=>person.role.includes("Presidente de la Nación")||person.role.includes("Vicepresidenta"));
  const cabinet=executiveAuthorities.filter(person=>person.role.includes("Jefe de Gabinete")||person.role.includes("Ministro")||person.role.includes("Ministra"));
  const secretariat=executiveAuthorities.filter(person=>person.role.includes("Secretaria General"));
  return <>
    <section className="methodology-hero"><span className="section-index">PODER EJECUTIVO NACIONAL</span><h2>Presidencia, Jefatura de Gabinete y ministerios.</h2><p>La estructura del Ejecutivo se presenta por organismo y cartera. Cada autoridad enlaza el registro institucional utilizado; los cargos sin titular confirmado no se completan por inferencia.</p></section>
    <Panel title="Presidencia de la Nación" tag={"CORTE "+authoritiesAsOf}><div className="authority-card-grid">{president.map(person=><article className="authority-card" key={person.role}><span>{person.role}</span><b>{person.name}</b><a href={person.sourceUrl} target="_blank" rel="noreferrer">{person.sourceLabel} ↗</a></article>)}</div><div className="authority-card-grid">{secretariat.map(person=><article className="authority-card" key={person.role}><span>{person.role}</span><b>{person.name}</b><a href={person.sourceUrl} target="_blank" rel="noreferrer">{person.sourceLabel} ↗</a></article>)}</div></Panel>
    <Panel title="Jefatura de Gabinete y ministerios" tag="GABINETE NACIONAL">
      <p className="body-copy">Autoridades a cargo de la coordinación del gabinete y de las carteras nacionales vigentes. La nómina corresponde al corte indicado y debe cotejarse con los decretos de designación ante cada cambio.</p>
      <div className="authority-card-grid">{cabinet.map(person=><article className="authority-card" key={person.role}><span>{person.role}</span><b>{person.name}</b><a href={person.sourceUrl} target="_blank" rel="noreferrer">{person.sourceLabel} ↗</a></article>)}</div>
      <div className="source-row"><div><b>Estructura oficial de ministerios nacionales</b><small>Listado institucional de carteras y organismos del Poder Ejecutivo.</small></div><a href="https://www.argentina.gob.ar/jefatura/ministerios-nacionales" target="_blank" rel="noreferrer">Consultar estructura ↗</a></div>
      <div className="source-row"><div><b>Autoridades y designaciones de Jefatura de Gabinete</b><small>Organigrama, decretos y nómina de autoridades.</small></div><a href="https://www.argentina.gob.ar/jefatura/transparencia/autoridades-personal" target="_blank" rel="noreferrer">Consultar designaciones ↗</a></div>
      <div className="source-row"><div><b>Ministerio del Interior · competencias</b><small>El DNU 571/2026 suprimió el Ministerio del Interior y reasignó sus competencias a la Jefatura de Gabinete.</small></div><a href="https://www.boletinoficial.gov.ar/detalleAviso/primera/343964/20260703" target="_blank" rel="noreferrer">Consultar DNU 571/2026 ↗</a></div>
    </Panel>
    <Panel title="Banco Central de la República Argentina" tag="AUTORIDAD AUTÁRQUICA"><p className="body-copy">El BCRA no integra el gabinete ministerial. Se incluye separado por su relevancia institucional y autonomía.</p><div className="authority-card-grid">{bcraAuthorities.map(person=><article className="authority-card" key={person.role+person.name}><span>{person.role}</span><b>{person.name}</b><a href={person.sourceUrl} target="_blank" rel="noreferrer">{person.sourceLabel} ↗</a></article>)}</div><div className="source-row"><div><b>Designaciones y nómina de autoridades</b><small>Decretos de designación y cargos informados por el BCRA.</small></div><a href="https://www.bcra.gob.ar/designacion-de-autoridades-y-nomina-de-personal/" target="_blank" rel="noreferrer">Consultar designaciones ↗</a></div></Panel>
    <p className="method-note">Corte de consulta: {authoritiesAsOf}. Fuentes: Presidencia, Jefatura de Gabinete, ministerios nacionales y Boletín Oficial. Las autoridades pueden cambiar durante el mandato; los enlaces permiten volver a verificar su vigencia.</p>
  </>;
}

type NationalDistrictScenario={jurisdiction:string;forces:Force[];affirmative:number|null;registeredVoters:number|null;complete:boolean;projectable:boolean;electorateSource?:string;status:string;sourceUrl?:string};
function buildNationalDistrictScenarios():NationalDistrictScenario[] {
  return jurisdictions.map(j=>{
    const official=legislative2025DistrictResults.find(d=>d.jurisdiction===j.name);
    const secondary=legislative2025UnverifiedFigures.find(d=>d.jurisdiction===j.name);
    const category=official?.categories.find(c=>c.category==="Diputados nacionales")||secondary?.categories.find(c=>c.category==="Diputados nacionales");
    const partyVotes=category?.partyVotes||[];
    const total=category?.affirmative??partyVotes.reduce((sum,p)=>sum+p.votes,0);
    const complete=!!official||secondary?.categories.find(c=>c.category==="Diputados nacionales")?.partyVotesComplete===true;
    const electorateFallback=legislative2025WikipediaElectorate[j.name];
    const registeredVoters=official?.registeredVoters??electorateFallback?.registeredVoters??null;
    const electorateSource=official?.registeredVoters?undefined:electorateFallback?.sourceLabel;
    const forces=partyVotes.map((p,index)=>({name:p.name,color:["#315b8a","#9b7a56","#478477","#bd9250","#8993a2","#8b6a9c","#4f83a1","#b56d60"][index%8],pct:total?Number((p.votes/total*100).toFixed(4)):0}));
    if(!complete&&total>partyVotes.reduce((sum,p)=>sum+p.votes,0))forces.push({name:"Votos de otras listas no desglosadas",color:"#c8d0d7",pct:Number(((total-partyVotes.reduce((sum,p)=>sum+p.votes,0))/total*100).toFixed(4))});
    const sum=forces.reduce((acc,p)=>acc+p.pct,0);
    if(forces.length)forces[forces.length-1].pct=Number((forces[forces.length-1].pct+100-sum).toFixed(4));
    const projectable=forces.length>0&&!!total&&!!registeredVoters;
    return {jurisdiction:j.name,forces:roundPercentages(forces),affirmative:total||null,registeredVoters,complete,projectable,electorateSource,status:official?.status==="transcribed-primary-source-validated"?"Acta validada":official?.status==="transcribed-primary-source-review-required"?"Acta en revisión":secondary?"Datos secundarios no cotejados":"Sin transcripción estructurada",sourceUrl:official?.sourceUrl||electorateFallback?.sourceUrl||legislative2025Districts.find(d=>d.jurisdiction===j.name)?.sourceUrl};
  });
}
function NationalSimulator2027() {
  const [tab,setTab]=useState<"deputies"|"senate"|"president">("deputies");
  const [selected,setSelected]=useState("Buenos Aires");
  const [selectedForce,setSelectedForce]=useState("Todas las fuerzas");
  const [presidentScope,setPresidentScope]=useState<"national"|"province">("national");
  const [districts,setDistricts]=useState<NationalDistrictScenario[]>(()=>buildNationalDistrictScenarios());
  const [presidential,setPresidential]=useState(()=>presidentialDistrictResults2023.map(d=>{const votes=[{name:"Unión por la Patria",votes:d.firstRound.massa,color:"#00a4d6"},{name:"La Libertad Avanza",votes:d.firstRound.milei,color:"#6c4c99"},{name:"Juntos por el Cambio",votes:d.firstRound.bullrich,color:"#d6a800"},{name:"Hacemos por Nuestro País",votes:d.firstRound.schiaretti,color:"#2e8b73"},{name:"Frente de Izquierda",votes:d.firstRound.bregman,color:"#d85b62"}];const total=votes.reduce((sum,p)=>sum+p.votes,0);return {jurisdiction:d.jurisdiction,baseVotes:total,forces:roundPercentages(votes.map(p=>({...p,pct:Number((p.votes/total*100).toFixed(4))})))};}));
  const [presidentialNationalForces,setPresidentialNationalForces]=useState(()=>roundPercentages(presidential2023.votes.map((force,index)=>({name:force.name,color:["#00a4d6","#6c4c99","#d6a800","#2e8b73","#d85b62"][index%5],pct:force.affirmativePct}))));
  const [currentRoster,setCurrentRoster]=useState<ParliamentMember[]>([]);
  const [rosterLoading,setRosterLoading]=useState(true);
  const [rosterError,setRosterError]=useState("");
  useEffect(()=>{
    let mounted=true;
    const loadRoster=async()=>{
      try{
        const pages=await Promise.all([1,2,3,4].map(async page=>{
          const response=await fetch("https://dipudata.com/api/legisladores?pagina="+page+"&limite=100");
          if(!response.ok)throw new Error("La nómina parlamentaria no respondió.");
          return await response.json() as ParliamentApiPage;
        }));
        const all=pages.flatMap(page=>page.datos||[]);
        const unique=Array.from(new Map(all.map(person=>[person.camara+":"+person.slug,person])).values());
        if(mounted)setCurrentRoster(unique);
      }catch(error){if(mounted)setRosterError(error instanceof Error?error.message:"No se pudo consultar la nómina de mandatos.");}
      finally{if(mounted)setRosterLoading(false);}
    };
    void loadRoster();
    return ()=>{mounted=false;};
  },[]);
  const selectedIndex=Math.max(0,jurisdictions.findIndex(item=>item.name===selected));
  const previousDistrict=jurisdictions[Math.max(0,selectedIndex-1)]?.name||selected;
  const nextDistrict=jurisdictions[Math.min(jurisdictions.length-1,selectedIndex+1)]?.name||selected;
  const current=districts.find(d=>d.jurisdiction===selected)||districts[0];
  const presidentCurrent=presidential.find(d=>d.jurisdiction===selected)||presidential[0];
  const deputySeats=deputies2027ByDistrict.find(d=>d.jurisdiction===selected)?.seats||0;
  const senateSeats=senate2027Districts.includes(selected)?3:0;
  const forces=tab==="president"?(presidentScope==="national"?presidentialNationalForces:presidentCurrent.forces):current.forces;
  const totalPct=forces.reduce((sum,f)=>sum+f.pct,0);
  const validPct=Math.abs(totalPct-100)<0.02;
  const updateForce=(index:number,value:number)=>tab==="president"?(presidentScope==="national"?setPresidentialNationalForces(rows=>redistributeForcePercentages(rows,index,value,0)):setPresidential(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:redistributeForcePercentages(d.forces,index,value,0)}:d))):setDistricts(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:redistributeForcePercentages(d.forces,index,value,0)}:d));
  const addForce=()=>tab==="president"?(presidentScope==="national"?setPresidentialNationalForces(rows=>[...rows,{name:"Nueva fuerza "+(rows.length+1),color:"#8993a2",pct:0}]):setPresidential(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:[...d.forces,{name:"Nueva fuerza "+(d.forces.length+1),color:"#8993a2",votes:0,pct:0}]}:d))):setDistricts(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:[...d.forces,{name:"Nueva fuerza "+(d.forces.length+1),color:"#8993a2",pct:0}]}:d));
  const removeForce=(index:number)=>tab==="president"?(presidentScope==="national"?setPresidentialNationalForces(rows=>normalizeForcePercentages(rows.filter((_,i)=>i!==index),0)):setPresidential(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:normalizeForcePercentages(d.forces.filter((_,i)=>i!==index),0)}:d))):setDistricts(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:normalizeForcePercentages(d.forces.filter((_,i)=>i!==index),0)}:d));
  const renameForce=(index:number,name:string)=>tab==="president"?(presidentScope==="national"?setPresidentialNationalForces(rows=>rows.map((f,i)=>i===index?{...f,name}:f)):setPresidential(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:d.forces.map((f,i)=>i===index?{...f,name}:f)}:d))):setDistricts(rows=>rows.map(d=>d.jurisdiction===selected?{...d,forces:d.forces.map((f,i)=>i===index?{...f,name}:f)}:d));
  const nationalVotes=presidential.reduce((sum,d)=>sum+d.baseVotes,0);
  const baseVotes=tab==="president"?(presidentScope==="national"?nationalVotes:presidentCurrent.baseVotes):current.affirmative||0;
  const voteRows=forces.map(f=>({...f,votes:Math.round(baseVotes*f.pct/100)})).sort((a,b)=>b.votes-a.votes);
  const seatsInDistrict=tab==="deputies"?deputySeats:senateSeats;
  const eligible=tab==="deputies"?voteRows.filter(f=>current.registeredVoters&&f.votes>=current.registeredVoters*.03):voteRows;
  const dhondt=eligible.flatMap(f=>Array.from({length:Math.max(0,seatsInDistrict)},(_,index)=>({name:f.name,value:f.votes/(index+1)}))).sort((a,b)=>b.value-a.value).slice(0,seatsInDistrict);
  const allocation=tab==="deputies"?eligible.map(f=>({name:f.name,seats:dhondt.filter(q=>q.name===f.name).length})).filter(f=>f.seats>0).sort((a,b)=>b.seats-a.seats):tab==="senate"?voteRows.slice(0,2).map((f,index)=>({name:f.name,seats:index===0?2:1})):[];
  const presidentialByProvince=presidential.flatMap(d=>d.forces.map(f=>({name:f.name,votes:Math.round(d.baseVotes*f.pct/100)}))).reduce((acc,item)=>{acc[item.name]=(acc[item.name]||0)+item.votes;return acc;},{} as Record<string,number>);
  const aggregatedPresidentialTotals=Object.entries(presidentialByProvince).map(([name,votes])=>({name,votes,pct:nationalVotes?votes/nationalVotes*100:0})).sort((a,b)=>b.votes-a.votes);
  const nationalPresidentialTotals=presidentialNationalForces.map(force=>({name:force.name,votes:Math.round(nationalVotes*force.pct/100),pct:force.pct})).sort((a,b)=>b.votes-a.votes);
  const presidentialTotals=presidentScope==="national"?nationalPresidentialTotals:aggregatedPresidentialTotals;
  const presidentTop=presidentialTotals[0],presidentSecond=presidentialTotals[1];
  const presidentFirstRound=!!presidentTop&&(presidentTop.pct>45||(presidentTop.pct>=40&&!!presidentSecond&&presidentTop.pct-presidentSecond.pct>10));
  const districtSummary=districts.map(d=>{
    const seats=deputies2027ByDistrict.find(x=>x.jurisdiction===d.jurisdiction)?.seats||0;
    if(!d.projectable||!d.affirmative||!d.registeredVoters||!seats)return {jurisdiction:d.jurisdiction,seats:0,status:d.status,allocation:[] as {name:string;seats:number}[]};
    const rows=d.forces.map(f=>({name:f.name,votes:Math.round(d.affirmative!*f.pct/100)}));
    const eligibleRows=rows.filter(f=>f.votes>=d.registeredVoters!*.03);
    const q=eligibleRows.flatMap(f=>Array.from({length:seats},(_,index)=>({name:f.name,value:f.votes/(index+1)}))).sort((a,b)=>b.value-a.value).slice(0,seats);
    return {jurisdiction:d.jurisdiction,seats:q.length,status:d.status,allocation:eligibleRows.map(f=>({name:f.name,seats:q.filter(item=>item.name===f.name).length})).filter(x=>x.seats>0)};
  });
  const nationalSeatTotals=districtSummary.flatMap(d=>d.allocation||[]).reduce((acc,item)=>{acc[item.name]=(acc[item.name]||0)+item.seats;return acc;},{} as Record<string,number>);
  const baseline2023=legislative2023National.forces.map(force=>({name:force.name,seats:force.deputies,projected:nationalSeatTotals[force.name]??null,change:nationalSeatTotals[force.name]===undefined?null:nationalSeatTotals[force.name]-force.deputies})).filter(force=>force.projected!==null);
  const senateSummary=senate2027Districts.map(jurisdiction=>{
    const d=districts.find(item=>item.jurisdiction===jurisdiction);
    if(!d||!d.projectable||!d.affirmative)return {jurisdiction,first:"s/d",second:"s/d",status:d?.status||"Sin base"};
    const rows=d.forces.map(force=>({name:force.name,votes:Math.round(d.affirmative!*force.pct/100)})).sort((a,b)=>b.votes-a.votes);
    return {jurisdiction,first:rows[0]?.name||"s/d",second:rows[1]?.name||"s/d",status:d.status};
  });
  const senateMapScenario=senate2027Districts.map(jurisdiction=>districts.find(item=>item.jurisdiction===jurisdiction)).filter((item):item is NationalDistrictScenario=>!!item);
  const coveredDistricts=districtSummary.filter(d=>d.seats>0).length;
  const allocatedSeats=districtSummary.reduce((sum,d)=>sum+d.seats,0);
  const deputyRoster=currentRoster.filter(person=>person.camara==="Diputados");
  const senateRoster=currentRoster.filter(person=>person.camara==="Senadores");
  const deputyExpiring=deputyRoster.filter(person=>person.mandato.includes("2027"));
  const senateExpiring=senateRoster.filter(person=>person.mandato.includes("2027"));
  const retainedDeputyBlocks=deputyRoster.filter(person=>!person.mandato.includes("2027")).reduce((acc,person)=>{acc[person.bloque]=(acc[person.bloque]||0)+1;return acc;},{} as Record<string,number>);
  const retainedSenateBlocks=senateRoster.filter(person=>!person.mandato.includes("2027")).reduce((acc,person)=>{acc[person.bloque]=(acc[person.bloque]||0)+1;return acc;},{} as Record<string,number>);
  const projectedSenateForces=senateSummary.reduce((acc,row)=>{if(row.first!=="s/d"){acc[row.first]=(acc[row.first]||0)+2;if(row.second!=="s/d")acc[row.second]=(acc[row.second]||0)+1;}return acc;},{} as Record<string,number>);
  const currentDeputyGroups=[
    {name:"Oficialismo",blocks:congressSnapshot.deputies.blocks.filter(item=>item.name==="La Libertad Avanza")},
    {name:"Aliados",blocks:congressSnapshot.deputies.blocks.filter(item=>["PRO","Producción y Trabajo"].includes(item.name))},
    {name:"Dialoguistas y bloques provinciales",blocks:congressSnapshot.deputies.blocks.filter(item=>!["La Libertad Avanza","PRO","Producción y Trabajo","Unión por la Patria","PTS - Frente de Izquierda y de Trabajadores Unidad","Izquierda Socialista - Frente de Izquierda Unidad","Partido Obrero - Frente de Izquierda y de Trabajadores Unidad"].includes(item.name))},
    {name:"Oposición",blocks:congressSnapshot.deputies.blocks.filter(item=>["Unión por la Patria","PTS - Frente de Izquierda y de Trabajadores Unidad","Izquierda Socialista - Frente de Izquierda Unidad","Partido Obrero - Frente de Izquierda y de Trabajadores Unidad"].includes(item.name))}
  ].map(group=>({...group,seats:group.blocks.reduce((sum,item)=>sum+item.seats,0)})).filter(group=>group.blocks.length);
  const currentSenateGroups=[
    {name:"Oficialismo",blocks:congressSnapshot.senate.blocks.filter(item=>item.name==="La Libertad Avanza")},
    {name:"Aliados",blocks:congressSnapshot.senate.blocks.filter(item=>item.name==="Frente Pro")},
    {name:"Dialoguistas y bloques provinciales",blocks:congressSnapshot.senate.blocks.filter(item=>!["La Libertad Avanza","Frente Pro","Justicialista"].includes(item.name))},
    {name:"Oposición",blocks:congressSnapshot.senate.blocks.filter(item=>item.name==="Justicialista")}
  ].map(group=>({...group,seats:group.blocks.reduce((sum,item)=>sum+item.seats,0)})).filter(group=>group.blocks.length);
  const projectedDeputyRows=Object.entries(nationalSeatTotals).map(([name,seats])=>["Fuerza electoral proyectada · "+name,String(seats)]);
  const retainedDeputyRows=Object.entries(retainedDeputyBlocks).sort((a,b)=>b[1]-a[1]).map(([name,seats])=>["Bloque actual que continúa · "+name,String(seats)]);
  const projectedSenateRows=Object.entries(projectedSenateForces).map(([name,seats])=>["Fuerza electoral proyectada · "+name,String(seats)]);
  const retainedSenateRows=Object.entries(retainedSenateBlocks).sort((a,b)=>b[1]-a[1]).map(([name,seats])=>["Bloque actual que continúa · "+name,String(seats)]);
  const deputyCompositionComplete=deputyRoster.length===257&&deputyExpiring.length===130&&allocatedSeats===130;
  const senateAllocatedSeats=Object.values(projectedSenateForces).reduce((sum,seats)=>sum+seats,0);
  const senateCompositionComplete=senateRoster.length===72&&senateExpiring.length===24&&senateAllocatedSeats===24;
  const statusText=tab==="deputies"?current.status:tab==="senate"?"Base de fuerzas: Diputados nacionales 2025 · proxy para Senado 2027":"Base presidencial: primera vuelta 2023";
  return <>
    <section className="methodology-hero simulator-hero"><span className="section-index">LABORATORIO · PROYECCIÓN NACIONAL 2027</span><h2>Armá el escenario nacional.</h2><p>Elegí una cámara o Presidencia, recorré las provincias y ajustá las listas. Al final vas a ver cómo se distribuyen los votos y las bancas.</p><span className="demo-pill">SIMULACIÓN · NO ES PRONÓSTICO</span></section>
    <div className="results-stage-switch national-sim-tabs"><button className={tab==="deputies"?"active":""} onClick={()=>setTab("deputies")}>Diputados</button><button className={tab==="senate"?"active":""} onClick={()=>setTab("senate")}>Senado</button><button className={tab==="president"?"active":""} onClick={()=>setTab("president")}>Presidencia</button></div>
    {tab!=="president"&&<div className="national-force-selector"><label className="field-label" htmlFor="national-force-filter">Elegí una fuerza para seguirla en el total nacional y por distrito</label><select id="national-force-filter" className="text-input" value={selectedForce} onChange={event=>setSelectedForce(event.target.value)}><option value="Todas las fuerzas">Todas las fuerzas</option>{Array.from(new Set(districts.flatMap(d=>d.forces.map(force=>force.name)))).sort((a,b)=>a.localeCompare(b,"es")).map(name=><option key={name}>{name}</option>)}</select></div>}
    {tab==="president"&&<div className="results-stage-switch president-scope-switch" role="group" aria-label="Alcance de la simulación presidencial"><button className={presidentScope==="national"?"active":""} aria-pressed={presidentScope==="national"} onClick={()=>setPresidentScope("national")}>Total nacional</button><button className={presidentScope==="province"?"active":""} aria-pressed={presidentScope==="province"} onClick={()=>setPresidentScope("province")}>Por provincia</button></div>}
    {tab==="deputies"?<Panel title="Cómo quedaría la Cámara de Diputados" tag="ESCENARIO 2027 · REFERENCIA ACTUAL">
      <div className="sim-warning"><b>Composición actual de referencia · {congressSnapshot.asOf}</b><p>Esta distribución muestra los bloques vigentes hoy. Se presenta como referencia política y no como resultado de la simulación 2027.</p></div>
      <div className="congress-block-groups national-current-composition">{currentDeputyGroups.map(group=><section className="congress-block-group" key={group.name}>
        <div className="congress-block-group-heading"><b>{group.name}</b><span>{group.seats} {group.seats===1?"banca":"bancas"}</span></div>
        <div className="congress-block-list">{group.blocks.sort((a,b)=>b.seats-a.seats||a.name.localeCompare(b.name,"es")).map(item=><div className="congress-block" key={item.name}>
          <div className="congress-block-heading"><b>{item.name}</b><span>{item.seats} {item.seats===1?"banca":"bancas"} · {(item.seats/257*100).toLocaleString("es-AR",{maximumFractionDigits:1})}%</span></div>
          <div className="congress-track"><i style={{width:(item.seats/257*100)+"%",background:congressSnapshot.deputies.blocks.indexOf(item)>=0?["#6c4c99","#009fe3","#ff682c","#ffd700","#d6d015","#294593","#255fcf","#6fb53e","#5aace0","#98142b","#f7c6df","#28ab5f","#478477","#bd9250","#8993a2","#4f83a1","#b56d60","#6d8797","#a76c56","#5d806b","#8a789b"][congressSnapshot.deputies.blocks.indexOf(item)%21]:"#8993a2"}}/></div>
        </div>)}</div>
      </section>)}</div>
      <p className="method-note">Control de integridad: {currentDeputyGroups.reduce((sum,group)=>sum+group.seats,0)} de 257 bancas agrupadas. Las categorías son orientativas; no constituyen interbloques formales.</p>
      <p className="body-copy">Proyección de bancas que se renuevan en 2027 según el escenario y los distritos con datos suficientes:</p>
      {rosterLoading?<p className="method-note">Verificando nómina y mandatos actuales…</p>:<div className="sim-warning"><b>{allocatedSeats} de 130 bancas proyectadas con base disponible.</b><p>{rosterError||"La cobertura de datos no permite cerrar todavía una composición posterior completa. No se completan los faltantes ni se mezclan las bancas actuales con las proyectadas."}</p><small>Nómina parlamentaria consultada: {deputyRoster.length} de 257 integrantes; mandatos con vencimiento 2027: {deputyExpiring.length}.</small></div>}
      <DataTable heads={["Fuerza electoral","Bancas proyectadas"]} rows={Object.entries(nationalSeatTotals).filter(([name])=>selectedForce==="Todas las fuerzas"||name===selectedForce).sort((a,b)=>b[1]-a[1]).map(([name,seats])=>[name,String(seats)])}/>
      <p className="results-footnote">La composición actual se muestra como referencia separada. La proyección 2027 corresponde únicamente a las bancas renovadas y no anticipa que las alianzas electorales futuras coincidan con los bloques parlamentarios actuales.</p>
    </Panel>:tab==="senate"?<Panel title="Cómo quedaría el Senado" tag="ESCENARIO 2027 · REFERENCIA ACTUAL">
      <div className="sim-warning"><b>Composición actual de referencia · {congressSnapshot.asOf}</b><p>Esta distribución muestra los bloques vigentes hoy. Se presenta como referencia política y no como resultado de la simulación 2027.</p></div>
      <div className="congress-block-groups national-current-composition">{currentSenateGroups.map(group=><section className="congress-block-group" key={group.name}>
        <div className="congress-block-group-heading"><b>{group.name}</b><span>{group.seats} {group.seats===1?"banca":"bancas"}</span></div>
        <div className="congress-block-list">{group.blocks.slice().sort((a,b)=>b.seats-a.seats||a.name.localeCompare(b.name,"es")).map(item=><div className="congress-block" key={item.name}>
          <div className="congress-block-heading"><b>{item.name}</b><span>{item.seats} {item.seats===1?"banca":"bancas"} · {(item.seats/72*100).toLocaleString("es-AR",{maximumFractionDigits:1})}%</span></div>
          <div className="congress-track"><i style={{width:(item.seats/72*100)+"%",background:"#478477"}}/></div>
        </div>)}</div>
      </section>)}</div>
      <p className="method-note">Control de integridad: {currentSenateGroups.reduce((sum,group)=>sum+group.seats,0)} de 72 bancas agrupadas. Las categorías son orientativas; no constituyen interbloques formales ni anticipan acuerdos de votación.</p>
      <p className="body-copy">Proyección de bancas que se renuevan en 2027 en los ocho distritos:</p>
      {rosterLoading?<p className="method-note">Verificando nómina y mandatos actuales…</p>:<div className="sim-warning"><b>{senateAllocatedSeats} de 24 bancas proyectadas con base disponible.</b><p>{rosterError||"La cobertura de datos no permite cerrar todavía una composición posterior completa. No se completan los faltantes ni se mezclan las bancas actuales con las proyectadas."}</p><small>Nómina parlamentaria consultada: {senateRoster.length} de 72 integrantes; mandatos con vencimiento 2027: {senateExpiring.length}.</small></div>}
      <DataTable heads={["Fuerza electoral","Bancas proyectadas"]} rows={Object.entries(projectedSenateForces).filter(([name])=>selectedForce==="Todas las fuerzas"||name===selectedForce).sort((a,b)=>b[1]-a[1]).map(([name,seats])=>[name,String(seats)])}/>
      <DataTable heads={["Distrito","2 bancas · primera fuerza","1 banca · segunda fuerza","Base"]} rows={senateSummary.filter(row=>selectedForce==="Todas las fuerzas"||row.first===selectedForce||row.second===selectedForce).map(row=>[row.jurisdiction,row.first,row.second,row.status])}/>
      <p className="results-footnote">En los distritos de la cohorte 2027, la base de fuerzas es Diputados nacionales 2025 porque no renovaron Senado en 2025. Es un proxy de fuerza electoral, no un resultado histórico de Senado. La composición actual se muestra separada de las fuerzas electorales proyectadas.</p>
    </Panel>:<Panel title="Resultado presidencial nacional" tag="BASE 2023 · PRIMERA VUELTA"><div className="metric-grid"><Metric value={fmt(nationalVotes)} label="Votos afirmativos de referencia"/><Metric value={presidentTop?fmt(presidentTop.pct)+"%":"—"} label="Porcentaje de la fuerza más votada"/><Metric value={presidentSecond?fmt(presidentSecond.pct)+"%":"—"} label="Segunda fuerza"/><Metric value={presidentFirstRound?"Primera vuelta":"Balotaje"} label="Resultado según umbral constitucional"/></div><DataTable heads={["Fuerza","Votos simulados","% nacional"]} rows={presidentialTotals.map(f=>[f.name,fmt(f.votes),fmt(f.pct)+"%"])}/><p className={presidentFirstRound?"sim-info":"sim-warning"}>{presidentFirstRound?"El escenario alcanza el umbral constitucional para ganar en primera vuelta.":"El escenario no alcanza los umbrales constitucionales para ganar en primera vuelta; correspondería un balotaje."}</p><p className="results-footnote">Cada provincia conserva su propio escenario; los votos se agregan al total nacional. La base es la primera vuelta de 2023, ya que en 2025 no hubo elección presidencial.</p></Panel>}
    {tab==="deputies"&&<Panel title="Variación frente a la elección de Diputados 2023" tag="MISMO CICLO DE RENOVACIÓN"><p className="body-copy">Compara las bancas elegidas en 2023 (la cohorte que se renueva en 2027) con el escenario actual. Solo se calcula el cambio cuando la denominación de la fuerza coincide exactamente; las alianzas que cambiaron de nombre no se equiparan automáticamente.</p>{baseline2023.length?<DataTable heads={["Fuerza con nombre coincidente","Bancas elegidas en 2023","Proyección 2027","Variación"]} rows={baseline2023.map(force=>[force.name,String(force.seats),String(force.projected),((force.change||0)>0?"+":"")+(force.change||0)])}/>:<p className="sim-warning">Todavía no hay fuerzas con equivalencia exacta entre la base 2023 y el escenario actual.</p>}<p className="results-footnote">Esta variación corresponde a los escaños que se renuevan, no a la composición total posterior del Congreso. Para calcular la composición final hay que identificar qué legisladores terminan mandato y su bloque parlamentario actual.</p></Panel>}
    {tab==="deputies"?<Panel title="Mapa de proyección · Diputados" tag="ESCENARIO 2027"><p className="body-copy">El mapa se actualiza con la fuerza más votada en cada distrito según los porcentajes que editaste. Tocá una provincia para abrir su escenario.</p><ArgentinaResultsMap year="2025" stage="firstRound" selected={selected} setSelected={setSelected} scenario={districts}/></Panel>:tab==="senate"?<Panel title="Mapa de renovación · Senado" tag="COHORTE 2027"><p className="body-copy">Se colorean solo los ocho distritos que renuevan senadores en 2027. La base de fuerzas es Diputados 2025.</p><ArgentinaResultsMap year="2025" stage="firstRound" selected={selected} setSelected={setSelected} scenario={senateMapScenario}/></Panel>:presidentScope==="province"?<Panel title="Mapa presidencial · escenario 2027" tag="24 PROVINCIAS Y CABA"><p className="body-copy">Cada provincia conserva su propio escenario; el mapa marca la fuerza que lidera en cada una.</p><ArgentinaResultsMap year="2023" stage="firstRound" selected={selected} setSelected={setSelected} scenario={presidential}/></Panel>:null}
    {tab!=="president"&&<Panel title={tab==="deputies"?"Bancas de Diputados por distrito":"Bancas de Senado por distrito"} tag="RESUMEN DE LAS 24 JURISDICCIONES">
      <p className="body-copy">Primero mirá cuántas bancas tiene cada distrito y cuántas se renuevan. Después podés elegir una fuerza para seguir su proyección provincia por provincia.</p>
      <p className="results-footnote">La misma fuerza seleccionada arriba se resalta en este resumen distrital.</p>
      <DataTable heads={["Distrito","Diputados · total","Diputados · renueva","Senado · total","Senado · renueva","Bancas proyectadas de la fuerza","Base"]} rows={jurisdictions.map(j=>{
        const deputyTotal=deputiesTotalByDistrict.find(item=>item.jurisdiction===j.name)?.totalSeats??"s/d";
        const deputyRenew=deputies2027ByDistrict.find(item=>item.jurisdiction===j.name)?.seats??0;
        const senateRenew=senate2027Districts.includes(j.name);
        const district=districtSummary.find(item=>item.jurisdiction===j.name);
        const senate=senateSummary.find(item=>item.jurisdiction===j.name);
        const forceSeats=tab==="deputies"?(district?.allocation.find(item=>item.name===selectedForce)?.seats||0):senate?(senate.first===selectedForce?2:senate.second===selectedForce?1:0):0;
        const allSeats=tab==="deputies"?district?.allocation.map(item=>item.name+" · "+item.seats).join(" / ")||"Sin cálculo":senateRenew&&senate&&senate.first!=="s/d"?senate.first+" · 2 / "+senate.second+" · 1":senateRenew?"Base sin cálculo":"No renueva Senado";
        return [j.name,String(deputyTotal),String(deputyRenew),"3",senateRenew?"3":"—",selectedForce==="Todas las fuerzas"?allSeats:String(forceSeats),district?.status||"Base no disponible"];
      })}/>
      <p className="results-footnote">Diputados: 257 bancas totales distribuidas por distrito; la renovación prevista 2027 suma 130. Senado: 72 bancas nacionales, 3 por distrito; renuevan 8 distritos (24 bancas). Las cifras por fuerza son el resultado de esta simulación, no la composición final de la Cámara.</p>
      <a className="source-link" href="https://www.argentina.gob.ar/sites/default/files/2024/08/libro_sistema_electoral_argentino.pdf" target="_blank" rel="noreferrer">Fuente institucional para la distribución de bancas de Diputados ↗</a>
    </Panel>}
    <div className="national-sim-workspace">
      {(tab!=="president"||presidentScope==="province")&&<Panel title="Elegí un distrito" tag="24 JURISDICCIONES"><label className="field-label" htmlFor="national-sim-district">Provincia o CABA</label><select id="national-sim-district" className="text-input" value={selected} onChange={event=>setSelected(event.target.value)}>{jurisdictions.map(j=><option key={j.name}>{j.name}</option>)}</select>
        <div className="district-stepper"><div className="district-stepper-heading"><span>RECORRIDO POR DISTRITOS</span><b>Distrito {selectedIndex+1}: {selected}</b></div><div className="district-stepper-track"><i style={{width:((selectedIndex+1)/jurisdictions.length*100)+"%"}}/></div><div className="district-stepper-actions"><button type="button" className="outline-button" disabled={selectedIndex===0} onClick={()=>setSelected(previousDistrict)}>← Anterior</button><button type="button" className="primary-button" disabled={selectedIndex===jurisdictions.length-1} onClick={()=>setSelected(nextDistrict)}>Siguiente distrito →</button></div></div>
        <div className="district-meta"><span>{tab==="deputies"?deputySeats+" bancas de Diputados previstas 2027":tab==="senate"?(senateSeats?"3 bancas de Senado previstas 2027":"No renueva Senado en 2027"):"Escenario presidencial provincial"}</span><span>{statusText}</span></div>{tab==="senate"&&!senateSeats&&<p className="sim-warning">Este distrito no integra la cohorte de renovación del Senado 2027.</p>}{tab==="deputies"&&!current.projectable&&<p className="sim-warning">Falta una base de votos o el padrón para calcular las bancas de este distrito.</p>}{tab==="deputies"&&current.electorateSource&&<p className="method-note">Padrón electoral 2025 complementado con {current.electorateSource}. Los votos de las fuerzas se identifican según el estado de su fuente.</p>}</Panel>}
      <Panel title={tab==="president"?(presidentScope==="national"?"Editá porcentajes · total nacional":"Editá porcentajes por provincia"):"Editá los porcentajes por fuerza"} tag="ESCENARIO DEL DISTRITO">
        <p className="body-copy">{tab==="president"?(presidentScope==="national"?"Base: primera vuelta presidencial 2023. Editá directamente el total nacional.":"Base: primera vuelta presidencial 2023. Editá cada provincia y mirá cómo se agrega el total nacional."):"Base: resultados legislativos 2025 de Diputados en este distrito. Al cambiar una fuerza, las demás ajustan sus porcentajes proporcionalmente para mantener el total en 100%."}</p>
        {forces.length?forces.map((force,index)=><div className="scenario-force-row" key={force.name+"-"+index}><span className="force-color" style={{background:force.color}}/><input aria-label="Nombre de la fuerza" className="text-input" value={force.name} onChange={event=>renameForce(index,event.target.value)}/><input aria-label={"Porcentaje de "+force.name} className="text-input scenario-percent" type="number" min="0" max="100" step="1" value={force.pct} onChange={event=>updateForce(index,Number(event.target.value))}/><span>%</span><input className="force-range" aria-label={"Ajustar porcentaje de "+force.name} type="range" min="0" max="100" step="1" value={force.pct} style={{"--range-color":force.color} as React.CSSProperties} onChange={event=>updateForce(index,Number(event.target.value))}/><button type="button" className="remove-force" aria-label={"Quitar "+force.name} disabled={forces.length<=2} onClick={()=>removeForce(index)}>×</button></div>):<p className="sim-warning">No hay una base de votos estructurada para este distrito.</p>}
        <div className="total-line"><span>Total de porcentajes</span><strong className={validPct?"good":"warning"}>{fmt(totalPct)}%</strong></div><div className="sim-action-row"><button className="outline-button" onClick={addForce}>+ Agregar fuerza</button></div>
        {!validPct&&<p className="sim-warning">El total se mantiene automáticamente en 100% al ajustar o quitar una fuerza.</p>}
      </Panel>
      <Panel title={tab==="president"?(presidentScope==="national"?"Resultado presidencial nacional":"Resultado presidencial en este distrito"):"Bancas proyectadas en este distrito"} tag="CÁLCULO AUTOMÁTICO">
        {tab==="president"?<><div className="metric-grid"><Metric value={fmt(baseVotes)} label="Votos afirmativos base 2023"/><Metric value={voteRows[0]?fmt(voteRows[0].pct)+"%":"—"} label="Fuerza más votada"/><Metric value={fmt(voteRows[0]?.votes||0)} label="Votos simulados"/></div><DataTable heads={["Fuerza","Votos simulados","%"]} rows={voteRows.map(f=>[f.name,fmt(f.votes),fmt(f.pct)+"%"])}/></>:<>{tab==="deputies"&&<p className="sim-muted">Umbral legal de referencia: 3% del padrón 2025 ({current.registeredVoters?fmt(current.registeredVoters*.03):"sin padrón"} votos).</p>}{validPct&&current.projectable&&current.registeredVoters&&seatsInDistrict>0?<DataTable heads={["Fuerza","Bancas"]} rows={allocation.map(item=>[item.name,String(item.seats)])}/>:<p className="sim-warning">{tab==="senate"&&!senateSeats?"Este distrito no renueva senadores en 2027.":"No se puede calcular el reparto con la información disponible o los porcentajes no suman 100%."}</p>}</>}
      </Panel>
    </div>
    {tab==="deputies"&&<Panel title="Bancas de Diputados por distrito" tag="RESUMEN DE LOS 24 DISTRITOS"><DataTable heads={["Distrito","Bancas 2027","Reparto simulado","Estado de base"]} rows={districtSummary.map(d=>[d.jurisdiction,String(deputies2027ByDistrict.find(x=>x.jurisdiction===d.jurisdiction)?.seats||0),d.allocation?.map(item=>item.name+" · "+item.seats).join(" / ")||"Sin cálculo",d.seats?d.status:"Sin cálculo"])}/></Panel>}
    {tab==="president"&&<Panel title="Resultados presidenciales por provincia" tag="AGREGACIÓN NACIONAL"><DataTable heads={["Provincia","Fuerza más votada","%"]} rows={presidential.map(d=>{const top=d.forces.slice().sort((a,b)=>b.pct-a.pct)[0];return [d.jurisdiction,top.name,fmt(top.pct)+"%"];})}/></Panel>}
    <p className="method-note">Las simulaciones son hipótesis editables, no pronósticos. La base legislativa 2025 se identifica por estado de validación; para Senado 2027 se usa explícitamente una referencia de Diputados 2025 en los distritos que no renovaron Senado ese año. El cálculo nacional de bancas muestra solo los escaños en renovación, no la composición completa posterior del Congreso.</p>
  </>;
}

function ElectionSimulator2027() {
  const [jurisdiction,setJurisdiction]=useState("Buenos Aires");
  const [category,setCategory]=useState("Diputados nacionales");
  const [scenario,setScenario]=useState("Escenario 2027");
  const [forces,setForces]=useState<Force[]>([]);
  const [registeredVoters,setRegisteredVoters]=useState("");
  const [affirmativeVotes,setAffirmativeVotes]=useState("");
  const [participation,setParticipation]=useState(70);
  const [notice,setNotice]=useState("");
  const historical=legislative2025DistrictResults.find(d=>d.jurisdiction===jurisdiction);
  const seats=deputies2027ByDistrict.find(d=>d.jurisdiction===jurisdiction)?.seats||0;
  const senateIn2027=senate2027Districts.includes(jurisdiction);
  const requestedHistoricalCategory=historical?.categories.find(c=>c.category===category);
  const historicalCategory=requestedHistoricalCategory || (category==="Senadores nacionales"?historical?.categories.find(c=>c.category==="Diputados nacionales"):undefined);
  const historicalCategoryIsDeputiesProxy=category==="Senadores nacionales" && !requestedHistoricalCategory && !!historicalCategory;
  const totalPct=forces.reduce((sum,f)=>sum+f.pct,0);
  const validPct=Math.abs(totalPct-100)<0.001;
  const hasPercentages=forces.some(f=>f.pct>0);
  const isPresidential=category==="Presidente y vicepresidente";
  
  const estimatedVotes=Number(affirmativeVotes)||0;
  const padron=Number(registeredVoters)||0;
  const estimatedTurnout=padron>0?Math.round(padron*participation/100):null;
  const turnoutConflict=estimatedTurnout!==null && estimatedVotes>estimatedTurnout;
  const canCalculate=validPct && estimatedVotes>0 && !turnoutConflict;
  const voteRows=forces.map(f=>({...f,votes:Math.round(estimatedVotes*f.pct/100)})).sort((a,b)=>b.votes-a.votes);
  const senateSeats=category==="Senadores nacionales" && senateIn2027 ? voteRows.slice(0,2).map((f,i)=>({...f,seats:i===0?2:1})) : [];
  const deputyThreshold=padron>0?padron*0.03:null;
  const deputyEligible=deputyThreshold===null?[]:voteRows.filter(f=>f.votes>=deputyThreshold);
  const quotients=deputyEligible.flatMap(f=>Array.from({length:Math.max(0,seats)},(_,i)=>({name:f.name,value:f.votes/(i+1)}))).sort((a,b)=>b.value-a.value).slice(0,seats);
  const deputyAllocation=deputyEligible.map(f=>({...f,seats:quotients.filter(q=>q.name===f.name).length}));
  const leading=voteRows[0], runnerUp=voteRows[1];
  const presidentialWinner=!!leading && (leading.pct>45 || (leading.pct>=40 && !!runnerUp && leading.pct-runnerUp.pct>10));
  const colors=["#315b8a","#9b7a56","#478477","#bd9250","#8993a2","#8b6a9c","#4f83a1","#b56d60"];
  const updateForce=(index:number,value:number)=>setForces(current=>redistributeForcePercentages(current,index,value,1));
  const loadHistorical=()=>{
    if(!historicalCategory || !historical) return;
    setForces(build2025ScenarioForces(historicalCategory.partyVotes));
    setRegisteredVoters(historical.registeredVoters===null?"":String(historical.registeredVoters));
    setAffirmativeVotes(String(historicalCategory.affirmative));
    if(historical.participationPct!==null)setParticipation(historical.participationPct);
    setNotice(historicalCategoryIsDeputiesProxy?"No hubo elección de Senado en este distrito en 2025. Se cargaron los porcentajes de Diputados 2025 como referencia de fuerzas, no como resultado de Senado.":historical.status==="transcribed-primary-source-validated"?"Se cargó la base 2025 validada. Editá los porcentajes para construir tu hipótesis 2027.":"Se cargó la base 2025 disponible, pero el acta requiere revisión. Usala como referencia provisoria.");
  };
  useEffect(()=>{
    if(isPresidential){
      const presidentialBase=presidentialDistrictResults2023.find(item=>item.jurisdiction===jurisdiction);
      if(!presidentialBase){
        setForces([]);
        setRegisteredVoters("");
        setAffirmativeVotes("");
        setNotice("No hay una base presidencial distrital 2023 cargada para esta jurisdicción.");
        return;
      }
      const firstRound=presidentialBase.firstRound;
      const historicalForces=[
        {name:"Unión por la Patria",votes:firstRound.massa,color:"#00a4d6"},
        {name:"La Libertad Avanza",votes:firstRound.milei,color:"#6c4c99"},
        {name:"Juntos por el Cambio",votes:firstRound.bullrich,color:"#d6a800"},
        {name:"Hacemos por Nuestro País",votes:firstRound.schiaretti,color:"#2e8b73"},
        {name:"Frente de Izquierda",votes:firstRound.bregman,color:"#d85b62"}
      ];
      const listedVotes=historicalForces.reduce((sum,force)=>sum+force.votes,0);
      setForces(roundPercentages(historicalForces.map(force=>({...force,pct:listedVotes?force.votes/listedVotes*100:0}))));
      setRegisteredVoters("");
      setAffirmativeVotes(String(listedVotes));
      setParticipation(firstRound.participation);
      setNotice("Precarga: primera vuelta presidencial 2023 de "+jurisdiction+". Se incluyen las cinco fuerzas con mayor votación disponibles en la base distrital; los porcentajes se normalizan entre ellas y no incluyen las demás listas. Fuente secundaria, no acta transcripta.");
      return;
    }
    if(!historical || !historicalCategory){
      setForces([]);
      setRegisteredVoters(historical?.registeredVoters===null||!historical?"":String(historical.registeredVoters));
      setAffirmativeVotes("");
      setNotice("Todavía no hay resultados 2025 transcritos para esta categoría y distrito. No se cargan porcentajes inventados.");
      return;
    }
    loadHistorical();
  },[jurisdiction,category]);
  const save=()=>{
    if(!validPct){setNotice("Revisá la distribución automática de porcentajes antes de guardar.");return;}
    if(estimatedVotes<=0){setNotice("Ingresá una cantidad positiva de votos afirmativos estimados.");return;}
    if(turnoutConflict){setNotice("Los votos afirmativos no pueden superar los votantes estimados con el padrón y la participación ingresados.");return;}
    if(category==="Diputados nacionales" && (!padron || seats<1)){setNotice("Para distribuir Diputados necesitás ingresar el padrón estimado y las bancas a renovar según la convocatoria.");return;}
    if(category==="Senadores nacionales" && !senateIn2027){setNotice("Este distrito no integra la renovación del Senado nacional prevista para 2027.");return;}
    const item:SavedScenario={id:Date.now().toString(),name:scenario,jurisdiction,category,forces,seats,registeredVoters:padron||null,affirmativeVotes:estimatedVotes,participation,createdAt:new Date().toISOString()};
    try{const current:SavedScenario[]=JSON.parse(localStorage.getItem("a27-scenarios-2027")||"[]");current.unshift(item);localStorage.setItem("a27-scenarios-2027",JSON.stringify(current.slice(0,30)));setNotice("Escenario guardado en este dispositivo. Ya aparece en el comparador.");}
    catch{setNotice("No se pudo guardar el escenario en este dispositivo.");}
  };
  const exportScenario=()=>{
    const payload={product:"Elecciones Argentina 2027",type:"hypothetical-scenario",scenario,jurisdiction,category,forces,estimatedAffirmativeVotes:estimatedVotes,registeredVoters:padron||null,estimatedParticipationPct:participation,seatsToRenew:category==="Diputados nacionales"?seats:category==="Senadores nacionales"?3:null,createdAt:new Date().toISOString(),disclaimer:"Hipótesis del usuario. No es pronóstico, encuesta ni resultado oficial. Las bancas de Diputados se calculan por distrito; padrón y votos base corresponden a 2025 salvo que el usuario los modifique."};
    const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}));const link=document.createElement("a");link.href=url;link.download="escenario-electoral-2027.json";link.click();URL.revokeObjectURL(url);
  };
  return <>
    <section className="methodology-hero simulator-hero"><span className="section-index">LABORATORIO · ESCENARIOS HIPOTÉTICOS</span><h2>Simulá tu distrito.</h2><p>Elegí el cargo, ajustá las fuerzas y mové los porcentajes. El resultado se actualiza automáticamente.</p><span className="demo-pill">SIMULACIÓN · NO ES PRONÓSTICO</span></section>
    <div className="sim-step-heading"><span>1</span><div><b>Elegí qué se vota</b><p>Seleccioná el cargo y el distrito que querés simular.</p></div></div><Panel title="Elección y distrito" tag="PASO 1"><div className="simulator-config-grid">
      <div><label className="field-label" htmlFor="sim-category">Categoría electoral</label><select id="sim-category" className="text-input" value={category} onChange={e=>{setCategory(e.target.value);setNotice("");}}><option>Diputados nacionales</option><option>Senadores nacionales</option><option>Presidente y vicepresidente</option></select></div>
      <div><label className="field-label" htmlFor="sim-district">Distrito electoral</label><select id="sim-district" className="text-input" value={jurisdiction} onChange={e=>{setJurisdiction(e.target.value);setNotice("");}}>{jurisdictions.map(j=><option key={j.name}>{j.name}</option>)}</select></div>
      <div><label className="field-label" htmlFor="sim-name">Nombre del escenario</label><input id="sim-name" className="text-input" value={scenario} onChange={e=>setScenario(e.target.value)}/></div>
    </div>
    {category==="Senadores nacionales"&&<p className={senateIn2027?"sim-info":"sim-warning"}>{senateIn2027?"Este distrito integra la renovación del Senado prevista para 2027: se eligen 3 bancas, 2 para la fuerza más votada y 1 para la segunda.":"Este distrito no integra la renovación del Senado prevista para 2027."}</p>}
    {category==="Diputados nacionales"&&<p className="sim-info">Para {jurisdiction} se proyectan <b>{seats} bancas de Diputados</b> en juego en 2027 (130 en todo el país). Es una distribución publicada para el ciclo 2027 y queda sujeta a la convocatoria formal.</p>}
    {isPresidential&&<p className="sim-info">La base precargada corresponde a la primera vuelta presidencial 2023 del distrito seleccionado. La Constitución prevé elección en primera vuelta con más del 45% de los votos afirmativos, o al menos 40% y una diferencia superior a 10 puntos sobre la fórmula siguiente (arts. 97 y 98).</p>}
    </Panel>
    <div className="sim-step-heading"><span>2</span><div><b>Mové las listas</b><p>Usá los controles deslizantes para ajustar cada porcentaje.</p></div></div><div className="simulator-grid">
      <Panel title="Participación y cantidad de votos" tag="PASO 2A">
        <label className="field-label" htmlFor="sim-padrón">Electores habilitados · referencia del padrón 2025</label><input id="sim-padrón" className="text-input" type="number" min="0" value={registeredVoters} onChange={e=>setRegisteredVoters(e.target.value)}/>
        <label className="field-label sim-field-gap" htmlFor="sim-participation">Participación hipotética: {fmt(participation)}%</label><input id="sim-participation" type="range" min="40" max="95" step="0.5" value={participation} onChange={e=>setParticipation(Number(e.target.value))}/>
        {estimatedTurnout!==null&&<p className="sim-muted">Votantes estimados con estos supuestos: <b>{fmt(estimatedTurnout)}</b></p>}
        <label className="field-label sim-field-gap" htmlFor="sim-affirmative">Votos afirmativos estimados · base 2025 editable</label><input id="sim-affirmative" className="text-input" type="number" min="1" value={affirmativeVotes} onChange={e=>setAffirmativeVotes(e.target.value)}/>
        <p className="sim-muted">Ingresá un número aproximado. No se deduce automáticamente de la participación porque puede haber votos en blanco y nulos.</p>
        {category==="Diputados nacionales"&&<>{padron>0&&<p className="sim-muted">Base de padrón 2025 cargada: <b>{fmt(padron)} electores</b>. Umbral legal de referencia: 3% del padrón ({fmt(Math.ceil(padron*.03))} votos). El umbral se aplica al padrón, no a los votos afirmativos.</p>}{!padron&&<p className="sim-warning">El padrón 2025 no está disponible en el acta cargada. No se inventa una cantidad de electores 2027.</p>}</>}
        <div className="sim-action-row"><button className="primary-button" onClick={save}>Guardar escenario</button><button className="outline-button" onClick={exportScenario}>Exportar datos ↓</button></div>{notice&&<p className="inline-notice" role="status">{notice}</p>}
      </Panel>
      <Panel title="Porcentaje por lista" tag="PASO 2B">
        <p className="sim-muted">Editá el porcentaje de una fuerza: las demás se ajustan automáticamente en proporción para mantener el total en 100%.</p>
        {forces.map((f,i)=><div className="scenario-force-row" key={f.name+"-"+i}><span className="force-color" style={{background:f.color}}/><input aria-label="Nombre de la fuerza" className="text-input" value={f.name} onChange={e=>setForces(current=>current.map((x,j)=>j===i?{...x,name:e.target.value}:x))}/><input aria-label={"Porcentaje de "+f.name} className="text-input scenario-percent" type="number" min="0" max="100" step="0.1" value={f.pct} onChange={e=>updateForce(i,Number(e.target.value))}/><span>%</span><input className="force-range" aria-label={"Ajustar porcentaje de "+f.name} type="range" min="0" max="100" step="0.1" value={f.pct} style={{"--range-color":f.color} as React.CSSProperties} onChange={e=>updateForce(i,Number(e.target.value))}/><button type="button" className="remove-force" aria-label={"Quitar "+f.name} disabled={forces.length<=2} onClick={()=>setForces(current=>normalizeForcePercentages(current.filter((_,j)=>j!==i),1))}>×</button></div>)}
        <div className="total-line"><span>Total de porcentajes</span><strong className={validPct?"good":"warning"}>{fmt(totalPct)}%</strong></div>
        <div className="sim-action-row"><button className="outline-button" onClick={()=>setForces(current=>[...current,{name:"Nueva fuerza "+(current.length+1),color:colors[current.length%colors.length],pct:0}])}>+ Agregar fuerza</button>{historicalCategory&&<button className="outline-button" onClick={loadHistorical}>Volver a cargar base 2025</button>}</div>
        <div className="stacked-bar sim-stacked-bar">{forces.map((f,i)=><i key={f.name+i} style={{width:Math.max(0,f.pct)+"%",background:f.color}} title={f.name+" "+fmt(f.pct)+"%"}/>)}</div>
        {!validPct&&hasPercentages&&<p className="sim-warning">Los porcentajes se redistribuyen automáticamente y el total se mantiene en 100%.</p>}
      </Panel>
    </div>
    <div className="sim-step-heading"><span>3</span><div><b>Tu resultado</b><p>El cálculo se actualiza con tus datos. No es un pronóstico.</p></div></div><Panel title="Resultado de la simulación" tag="PASO 3">
      {canCalculate?<><div className="result-summary"><div><span className="result-eyebrow">RESULTADO DE TU HIPÓTESIS</span><h3>{isPresidential?"Voto estimado para Presidencia":category+" · "+jurisdiction}</h3><p>Distribución calculada sobre {fmt(estimatedVotes)} votos afirmativos que ingresaste.</p></div><span className="hypothetical-label">SIMULADO</span></div><div className="metric-grid"><Metric value={fmt(estimatedVotes)} label="Votos afirmativos supuestos"/><Metric value={fmt(leading?.votes||0)} label="Votos de la lista más votada"/><Metric value={fmt(leading?.pct||0)+"%"} label="Porcentaje de la lista más votada"/><Metric value={fmt(runnerUp?.pct||0)+"%"} label="Porcentaje de la segunda lista"/></div>
      <div className="scenario-result-list">{voteRows.map(f=><div className="scenario-result-row" key={f.name}><span><i style={{background:f.color}}/>{f.name}</span><div className="scenario-result-track" aria-label={f.name+": "+fmt(f.pct)+" por ciento"}><i style={{width:f.pct+"%",background:f.color}}/></div><b>{fmt(f.votes)} votos</b><strong>{fmt(f.pct)}%</strong></div>)}</div>
      {turnoutConflict&&<p className="sim-warning">Los votos afirmativos ingresados superan los votantes estimados por padrón y participación. Revisá esos supuestos.</p>}
      {isPresidential&&<div className={presidentialWinner?"sim-info":"sim-warning"}><b>{presidentialWinner?"El escenario alcanza el umbral constitucional de primera vuelta.":"El escenario no alcanza los umbrales constitucionales de primera vuelta."}</b><p>{leading?.name}: {fmt(leading?.pct||0)}%; segunda fuerza: {fmt(runnerUp?.pct||0)}%. La condición se evalúa sobre los porcentajes hipotéticos ingresados.</p></div>}
      {category==="Senadores nacionales"&&<>{senateIn2027?<><h4 className="sim-result-heading">Distribución constitucional de las 3 bancas</h4>{senateSeats.map(f=><div className="scenario-result-row" key={f.name}><span>{f.name}</span><b>{f.seats} {f.seats===1?"banca":"bancas"}</b></div>)}</>:<p className="sim-warning">No se calcula asignación: este distrito no tiene renovación de Senado nacional en 2027 según el ciclo identificado.</p>}</>}
      {category==="Diputados nacionales"&&<>{padron>0&&seats>0?<><h4 className="sim-result-heading">Asignación D’Hondt ilustrativa · {seats} bancas</h4>{deputyAllocation.map(f=><div className="scenario-result-row" key={f.name}><span>{f.name}</span><b>{fmt(f.votes)} votos</b><strong>{f.seats} bancas</strong></div>)}</>:<p className="sim-warning">Para calcular bancas ingresá el padrón estimado y el número de bancas a renovar publicado en la convocatoria 2027. Sin esos datos solo se muestran porcentajes y votos hipotéticos.</p>}</>}
      </>:<div className="sim-empty-result"><b>Tu resultado va a aparecer acá.</b><p>Completá la cantidad de votos afirmativos y distribuí el 100% entre las listas. Los votos estimados se calculan automáticamente.</p><span>{fmt(totalPct)}% distribuido · {fmt(Math.max(0,100-totalPct))}% pendiente</span></div>}
      {historicalCategory&&<p className={historical?.status==="transcribed-primary-source-validated"?"sim-muted":"sim-warning"}>Base de referencia: {historicalCategoryIsDeputiesProxy?"Diputados nacionales 2025 (proxy para escenario de Senado)":category+" 2025"} · {jurisdiction}. Estado: {historical?.status==="transcribed-primary-source-validated"?"transcripción validada":"transcripción pendiente de revisión"}. {historicalCategoryIsDeputiesProxy?"No hubo elección de Senado en este distrito en 2025; se usa Diputados como referencia de fuerzas, no como resultado de Senado.":""}</p>}
    </Panel>
    <p className="method-note">Todos los resultados son simulaciones creadas a partir de supuestos editables. No son encuestas, predicciones ni resultados oficiales. Las bancas 2027 se toman de la distribución por distrito publicada y quedan sujetas a convocatoria formal. El padrón y los votos base son datos de 2025, no estimaciones de electores 2027. La simulación de Senado aplica la regla constitucional 2+1 en los ocho distritos de renovación 2027.</p>
  </>;
}


type ArgentinaGeoFeature={properties:{name:string;id:string};geometry:{type:string;coordinates:any}};
const argentinaMapFeatures=(argentinaProvincesGeo as unknown as {features:ArgentinaGeoFeature[]}).features;
const argentinaMapProjection=(()=>{
  const points:number[][]=[];
  const walk=(coords:any)=>{if(typeof coords?.[0]==="number"){points.push(coords as number[]);return;}if(Array.isArray(coords))coords.forEach(walk);};
  argentinaMapFeatures.forEach(feature=>walk(feature.geometry.coordinates));
  const xValues=points.map(point=>point[0]*Math.cos(38*Math.PI/180));
  const yValues=points.map(point=>-point[1]);
  const minX=Math.min(...xValues),maxX=Math.max(...xValues),minY=Math.min(...yValues),maxY=Math.max(...yValues);
  const width=520,height=850,padding=16;
  const scale=Math.min((width-padding*2)/(maxX-minX),(height-padding*2)/(maxY-minY));
  const offsetX=(width-(maxX-minX)*scale)/2,offsetY=(height-(maxY-minY)*scale)/2;
  return {width,height,project:(point:number[])=>[offsetX+(point[0]*Math.cos(38*Math.PI/180)-minX)*scale,offsetY+(-point[1]-minY)*scale]};
})();
function argentinaFeaturePath(feature:ArgentinaGeoFeature) {
  const polygons=feature.geometry.type==="Polygon"?[feature.geometry.coordinates]:feature.geometry.coordinates;
  return polygons.map((polygon:any[])=>polygon.map((ring:any[])=>ring.map((point:number[],index:number)=>{const [x,y]=argentinaMapProjection.project(point);return (index===0?"M":"L")+x.toFixed(1)+" "+y.toFixed(1);}).join(" ")+" Z").join(" ")).join(" ");
}
function argentinaJurisdiction(name:string) {
  if(name==="Ciudad de Buenos Aires"||name==="Capital Federal")return "Ciudad Autónoma de Buenos Aires";
  if(name==="Tierra del Fuego")return "Tierra del Fuego, Antártida e Islas del Atlántico Sur";
  return name;
}

function forceGroup(name:string) {
  const value=name.toLocaleLowerCase("es-AR");
  if(value.includes("libertad avanza"))return "La Libertad Avanza";
  if(value.includes("fuerza patria")||value.includes("unión por la patria")||value.includes("union por la patria"))return "Fuerza Patria / Unión por la Patria";
  if(value.includes("juntos por el cambio"))return "Juntos por el Cambio";
  if(value.includes("izquierda"))return "Frente de Izquierda";
  if(value.includes("hacemos por nuestro país")||value.includes("hacemos por nuestro pais"))return "Hacemos por Nuestro País";
  if(value.includes("provincias unidas"))return "Provincias Unidas";
  if(value.includes("defendamos córdoba")||value.includes("defendamos cordoba")||value.includes("cordoba te quiero"))return "Fuerzas provinciales de Córdoba";
  return name.replace(/^Alianza /i,"");
}
function forceColor(group:string) {
  const colors:Record<string,string>={"La Libertad Avanza":"#6c4c99","Fuerza Patria / Unión por la Patria":"#00a4d6","Juntos por el Cambio":"#d6a800","Frente de Izquierda":"#d85b62","Hacemos por Nuestro País":"#2e8b73","Provincias Unidas":"#d18b36","Fuerzas provinciales de Córdoba":"#347d68"};
  if(colors[group])return colors[group];
  return "#718596";
}

function ArgentinaResultsMap({year,stage,selected,setSelected,category="Diputados nacionales",scenario}:{year:"2023"|"2025";stage:"runoff"|"firstRound"|"paso";selected:string;setSelected:(s:string)=>void;category?:"Diputados nacionales"|"Senadores nacionales";scenario?:Array<{jurisdiction:string;forces:Array<{name:string;pct:number}>;affirmative?:number|null;baseVotes?:number;complete?:boolean;projectable?:boolean;sourceStatus?:"secondary"|"simulated"}>}) {
  const winnerFor=(jurisdiction:string)=>{
    if(scenario){
      const district=scenario.find(item=>item.jurisdiction===jurisdiction);
      if(!district||district.projectable===false)return null;
      const winner=district.forces.slice().sort((a,b)=>b.pct-a.pct)[0];
      if(!winner)return null;
      const total=district.affirmative??district.baseVotes??0;
      return {name:winner.name,group:forceGroup(winner.name),votes:Math.round(total*winner.pct/100),pct:winner.pct,status:district.sourceStatus||"simulated"};
    }
    if(year==="2023"){
      if(stage==="paso")return null;
      const item=presidentialDistrictResults2023.find(d=>d.jurisdiction===jurisdiction);
      if(!item)return null;
      const votes=stage==="runoff"?[
        {name:"La Libertad Avanza — Javier Milei / Victoria Villarruel",votes:item.runoff.milei},
        {name:"Unión por la Patria — Sergio Massa / Agustín Rossi",votes:item.runoff.massa}
      ]:[
        {name:"Unión por la Patria",votes:item.firstRound.massa},
        {name:"La Libertad Avanza",votes:item.firstRound.milei},
        {name:"Juntos por el Cambio",votes:item.firstRound.bullrich},
        {name:"Hacemos por Nuestro País",votes:item.firstRound.schiaretti},
        {name:"Frente de Izquierda y de Trabajadores - Unidad",votes:item.firstRound.bregman}
      ];
      const winner=votes.sort((a,b)=>b.votes-a.votes)[0];
      return {name:winner.name,group:forceGroup(winner.name),votes:winner.votes,pct:undefined as number|undefined,status:"secondary"};
    }
    const result=legislative2025DistrictResults.find(d=>d.jurisdiction===jurisdiction);
    const unverified=legislative2025UnverifiedFigures.find(d=>d.jurisdiction===jurisdiction);
    const categoryResult=result?.categories.find(c=>c.category===category)||unverified?.categories.find(c=>c.category===category);
    if(!categoryResult?.partyVotes.length)return null;
    const winner=categoryResult.partyVotes.slice().sort((a,b)=>b.votes-a.votes)[0];
    return {name:winner.name,group:forceGroup(winner.name),votes:winner.votes,pct:undefined as number|undefined,status:result?.status||"secondary"};
  };
  const mapRows=argentinaMapFeatures.map(feature=>{const jurisdiction=argentinaJurisdiction(feature.properties.name);return {feature,jurisdiction,winner:winnerFor(jurisdiction)};});
  const selectedWinner=winnerFor(selected);
  const groups=Array.from(new Set(mapRows.map(row=>row.winner?.group).filter(Boolean))) as string[];
  return <div className="argentina-results-map-layout">
    <div className="argentina-results-map"><svg viewBox={`0 0 ${argentinaMapProjection.width} ${argentinaMapProjection.height}`} role="img" aria-label={year==="2025"?"Mapa de Argentina coloreado por fuerza ganadora en Diputados nacionales 2025":stage==="runoff"?"Mapa de resultados presidenciales del balotaje 2023":"Mapa de resultados presidenciales de primera vuelta 2023"}>
      {mapRows.map(({feature,jurisdiction,winner})=><path key={feature.properties.id||jurisdiction} d={argentinaFeaturePath(feature)} fill={winner?forceColor(winner.group):"#e8eef2"} stroke={selected===jurisdiction?"#153d5b":"#fff"} strokeWidth={selected===jurisdiction?2.8:1.15} role="button" tabIndex={0} aria-label={jurisdiction+": "+(winner?.name||"sin datos")+". Seleccionar distrito"} onClick={()=>setSelected(jurisdiction)} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();setSelected(jurisdiction);}}}><title>{jurisdiction}: {winner?.name||"Sin datos"}</title></path>)}
    </svg><div className="map-credit">Geometría provincial: amCharts · licencia linkware · <a href="https://amcharts.com/svg-maps/argentina/" target="_blank" rel="noreferrer">fuente y licencia</a></div></div>
    <div className="argentina-map-legend"><b>Referencias del mapa · fuerza ganadora</b>{groups.map(group=><span key={group}><i style={{background:forceColor(group)}}/>{group}</span>)}<span><i style={{background:"#e8eef2",border:"1px solid #cbd6de"}}/>Sin datos disponibles</span><p>Los colores representan la fuerza más votada en cada distrito. Seleccioná una provincia para ver el detalle.</p><div className="map-selected-winner"><small>{selected}</small><strong>{selectedWinner?.name||"Sin desglose cargado"}</strong>{selectedWinner&&<span>{selectedWinner.status==="simulated"?fmt(selectedWinner.pct||0)+"% proyectado":fmt(selectedWinner.votes)+" votos de la fuerza ganadora"}</span>}</div></div>
  </div>;
}
type WikiLegislativeParty={name:string;votes:number;pct:number|null;seats:number|null};
type WikiLegislativeDistrict={jurisdiction:string;category:"deputies"|"senate";parties:WikiLegislativeParty[]};
const wikiDistrictNames=["Buenos Aires","Ciudad Autónoma de Buenos Aires","Catamarca","Chaco","Chubut","Córdoba","Corrientes","Entre Ríos","Formosa","Jujuy","La Pampa","La Rioja","Mendoza","Misiones","Neuquén","Río Negro","Salta","San Juan","San Luis","Santa Cruz","Santa Fe","Santiago del Estero","Tierra del Fuego, Antártida e Islas del Atlántico Sur","Tucumán"];
function normalizeWikiDistrict(value:string){
  const normalized=value.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/provincia(s)?( de| del)?/g,"").replace(/\(argentina\)/g,"").trim();
  if(normalized.includes("capital federal")||normalized.includes("ciudad de buenos aires"))return "Ciudad Autónoma de Buenos Aires";
  return wikiDistrictNames.find(name=>{const target=name.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();return normalized===target||normalized.includes(target);})||"";
}
function parseWikiNumber(value:string){
  const clean=value.replace(/[^\d]/g,"");
  return clean?Number(clean):null;
}
function WikipediaLegislativeArchiveExplorer({year,category}:{year:"2023"|"2025";category:"deputies"|"senate"}){
  const [rows,setRows]=useState<WikiLegislativeDistrict[]>([]);
  const [selected,setSelected]=useState(year==="2025"&&category==="senate"?"Chaco":"Buenos Aires");
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  useEffect(()=>{
    const controller=new AbortController();
    const load=async()=>{
      try{
        const pageTitle=year==="2023"?"Elecciones_legislativas_de_Argentina_de_2023":"Elecciones_legislativas_de_Argentina_de_2025";
        const endpoint="https://es.wikipedia.org/w/api.php?action=parse&page="+pageTitle+"&prop=text&format=json&origin=*";
        const response=await fetch(endpoint,{signal:controller.signal,credentials:"omit",headers:{Accept:"application/json"}});
        if(!response.ok)throw new Error("Wikipedia no respondió correctamente.");
        const payload=await response.json();
        const html=payload?.parse?.text?.["*"];
        if(typeof html!=="string")throw new Error("No se encontró el contenido estructurado de Wikipedia.");
        const doc=new DOMParser().parseFromString(html,"text/html");
        const root=doc.querySelector(".mw-parser-output")||doc.body;
        const nodes=Array.from(root.querySelectorAll("h2,h3,h4,h5,table.wikitable"));
        let currentCategory:"deputies"|"senate"|null=null;
        let currentDistrict="";
        const extracted:WikiLegislativeDistrict[]=[];
        for(const node of nodes){
          if(node.matches("h2,h3,h4,h5")){
            const heading=node.textContent?.replace(/\[editar\]/g,"").trim()||"";
            const clean=heading.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
            if(clean.includes("camara de diputados")){currentCategory="deputies";currentDistrict="";continue;}
            if(clean==="senado"||clean.startsWith("senado ")){currentCategory="senate";currentDistrict="";continue;}
            if(currentCategory){
              const district=normalizeWikiDistrict(heading);
              if(district)currentDistrict=district;
            }
          }else if(node.matches("table.wikitable")&&currentCategory&&currentDistrict){
            const parties:WikiLegislativeParty[]=[];
            for(const row of Array.from(node.querySelectorAll("tr"))){
              const cells=Array.from(row.children).filter(cell=>cell.tagName==="TD"||cell.tagName==="TH") as HTMLTableCellElement[];
              if(cells.length<3)continue;
              const voteIndex=cells.findIndex(cell=>/^\s*[\d.\s]+\s*$/.test(cell.textContent||"")&&parseWikiNumber(cell.textContent||"")!==null&&(parseWikiNumber(cell.textContent||"")||0)>999);
              if(voteIndex<1)continue;
              const partyCell=cells[voteIndex-1];
              const name=(partyCell.querySelector("a")?.textContent||partyCell.textContent||"").replace(/\s+/g," ").trim();
              if(!name||/^(total|votos|participacion|electores)/i.test(name))continue;
              const votes=parseWikiNumber(cells[voteIndex].textContent||"");
              if(votes===null)continue;
              const pctText=cells[voteIndex+1]?.textContent||"";
              const pctMatch=pctText.match(/[\d]+[,.][\d]+/);
              const pct=pctMatch?Number(pctMatch[0].replace(",", ".")):null;
              const seatText=cells[voteIndex+2]?.textContent||"";
              const seatMatch=seatText.match(/(\d+)\s*\/\s*\d+/);
              parties.push({name,votes,pct,seats:seatMatch?Number(seatMatch[1]):null});
            }
            if(parties.length){
              const existing=extracted.findIndex(item=>item.jurisdiction===currentDistrict&&item.category===currentCategory);
              const entry={jurisdiction:currentDistrict,category:currentCategory,parties};
              if(existing>=0)extracted[existing]=entry;else extracted.push(entry);
            }
          }
        }
        if(!extracted.some(item=>item.category==="deputies"))throw new Error("Wikipedia no devolvió tablas distritales que se puedan leer automáticamente.");
        setRows(extracted);
      }catch(err){
        if(!controller.signal.aborted)setError(err instanceof Error?err.message:"No se pudo interpretar la tabla electoral de Wikipedia.");
      }finally{if(!controller.signal.aborted)setLoading(false);}
    };
    load();
    return ()=>controller.abort();
  },[year]);
  useEffect(()=>{
    if(rows.length&&!rows.some(row=>row.jurisdiction===selected&&row.category===category)){
      const first=rows.find(row=>row.category===category);
      if(first)setSelected(first.jurisdiction);
    }
  },[category,rows,selected]);
  const current=rows.find(row=>row.jurisdiction===selected&&row.category===category);
  const mapScenario=rows.filter(row=>row.category===category).map(row=>{
    const total=row.parties.reduce((sum,party)=>sum+party.votes,0);
    return {jurisdiction:row.jurisdiction,complete:true,sourceStatus:"secondary" as const,affirmative:total,forces:row.parties.map((party,index)=>({name:party.name,pct:party.pct??(total?party.votes/total*100:0),color:["#315b8a","#9b7a56","#478477","#bd9250","#8993a2"][index%5]}))};
  });
  const winner=current?.parties.slice().sort((a,b)=>b.votes-a.votes)[0];
  const wikipediaUrl=year==="2023"?"https://es.wikipedia.org/wiki/Elecciones_legislativas_de_Argentina_de_2023":"https://es.wikipedia.org/wiki/Elecciones_legislativas_de_Argentina_de_2025";
  const cneUrl=year==="2023"?"https://www.electoral.gob.ar/nuevo/paginas/btn/actas_esc_generales2023.php":"https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php";
  return <Panel title={"Legislativas "+year+" · resultados por distrito"} tag="WIKIPEDIA · FUENTE SECUNDARIA">
    <p className="body-copy">Se recuperan las tablas distritales de la página de Wikipedia en tiempo real. Los votos y bancas se muestran como aparecen en esa fuente secundaria; no se recalculan ni se presentan como actas oficiales.</p>
    {loading&&<div className="news-feed-empty">Consultando las tablas distritales de Wikipedia…</div>}
    {!loading&&error&&<div className="sim-warning"><b>No se pudo cargar automáticamente la tabla.</b><p>{error} La fuente original sigue disponible para consulta.</p><a className="source-link" href={wikipediaUrl} target="_blank" rel="noreferrer">Abrir resultados distritales en Wikipedia ↗</a></div>}
    {!loading&&rows.length>0&&<>
      <div className="district-results-controls"><div><label className="field-label" htmlFor="wiki-2023-district">Distrito</label><select id="wiki-2023-district" className="text-input" value={selected} onChange={event=>setSelected(event.target.value)}>{wikiDistrictNames.map(name=><option key={name} value={name}>{name}</option>)}</select></div><div><label className="field-label">Cobertura</label><div className="status-chip">{rows.filter(row=>row.category===category).length} jurisdicciones con tabla</div></div></div>
      <ArgentinaResultsMap year={year} stage="firstRound" selected={selected} setSelected={setSelected} scenario={mapScenario}/>
      {current?<><div className="district-detail-head"><h3>{selected}</h3><span className="status-chip">Fuente secundaria · Wikipedia</span></div><div className="map-selected-winner"><small>Fuerza más votada en {category==="deputies"?"Diputados":"Senado"}</small><strong>{winner?.name||"Sin resultado"}</strong>{winner&&<span>{fmt(winner.votes)} votos{winner.seats!==null?" · "+winner.seats+" bancas":""}</span>}</div><DataTable heads={["Fuerza / alianza","Votos","%","Bancas"]} rows={current.parties.slice().sort((a,b)=>b.votes-a.votes).map(party=>[party.name,fmt(party.votes),party.pct===null?"s/d":fmt(party.pct)+"%",party.seats===null?"s/d":String(party.seats)])}/></>:<div className="sim-warning">La página de Wikipedia no devolvió una tabla para {selected} en esta categoría. Podés consultar el artículo original.</div>}
      <p className="results-footnote">La cobertura se actualiza al consultar la fuente. Las tablas de Senado solo existen para los distritos que renovaron esa cámara en {year}. Fuente: Wikipedia, «Elecciones legislativas de Argentina de {year}».</p>
    </>}
    <a className="source-link" href={wikipediaUrl} target="_blank" rel="noreferrer">Consultar artículo y referencias de Wikipedia ↗</a>
    <a className="source-link" href={cneUrl} target="_blank" rel="noreferrer">Contrastar con actas definitivas de la CNE ↗</a>
  </Panel>;
}

function HistoricalResultsNationalOverview() {
  const [year,setYear]=useState<"2025"|"2023">("2025");
  const [stage,setStage]=useState<"runoff"|"firstRound"|"paso">("runoff");
  const [selected,setSelected]=useState("Buenos Aires");
  const [mapDistrict,setMapDistrict]=useState("Buenos Aires");
  const [chamber,setChamber]=useState<"deputies"|"senate">("deputies");
  const validated=legislative2025Districts.filter(d=>d.actaStatus==="transcribed-primary-source-validated").length;
  const review=legislative2025Districts.filter(d=>d.actaStatus==="transcribed-primary-source-review-required").length;
  const presidentialRows=stage==="runoff"?presidentialRunoff2023.votes.map(v=>[v.name,fmt(v.votes),fmt(v.affirmativePct)+"%"]):stage==="firstRound"?presidential2023.votes.map(v=>[v.name,fmt(v.votes),fmt(v.affirmativePct)+"%"]):paso2023National.forces.map(v=>[v.name,fmt(v.votes),fmt(v.pct)+"%"]);
  const presidentialTotals=stage==="runoff"?presidentialRunoff2023.totals:stage==="firstRound"?presidential2023.totals:paso2023National;
  const selected2023=presidentialDistrictResults2023.find(d=>d.jurisdiction===selected);
  const selectedPresVotesRaw=selected2023?(stage==="runoff"?[{name:"La Libertad Avanza — Javier Milei / Victoria Villarruel",votes:selected2023.runoff.milei},{name:"Unión por la Patria — Sergio Massa / Agustín Rossi",votes:selected2023.runoff.massa}]:[{name:"Unión por la Patria — Sergio Massa / Agustín Rossi",votes:selected2023.firstRound.massa},{name:"La Libertad Avanza — Javier Milei / Victoria Villarruel",votes:selected2023.firstRound.milei},{name:"Juntos por el Cambio — Patricia Bullrich / Luis Petri",votes:selected2023.firstRound.bullrich},{name:"Hacemos por Nuestro País — Juan Schiaretti / Florencio Randazzo",votes:selected2023.firstRound.schiaretti},{name:"Frente de Izquierda — Myriam Bregman / Nicolás del Caño",votes:selected2023.firstRound.bregman}].sort((a,b)=>b.votes-a.votes)):[];
  const selectedPresTotal=selectedPresVotesRaw.reduce((sum,item)=>sum+item.votes,0);
  const selectedPresVotes=selectedPresVotesRaw.map(item=>({...item,pct:selectedPresTotal?item.votes/selectedPresTotal*100:0}));
  const congressTotals=chamber==="deputies"?legislative2023National:legislative2023National.senate;
  const congressRows=chamber==="deputies"?legislative2023National.forces.map(force=>[force.name,fmt(force.votes),fmt(force.pct)+"%",String(force.deputies)]):legislative2023National.senateForces.map(force=>[force.name,fmt(force.votes),fmt(force.pct)+"%",String(force.seats)]);
  const congressSeatForces=chamber==="deputies"?legislative2023National.forces.map(force=>({name:force.name,seats:force.deputies})):legislative2023National.senateForces.map(force=>({name:force.name,seats:force.seats}));
  const congressSeatTotal=congressSeatForces.reduce((sum,force)=>sum+force.seats,0);
  return <>
    <section className="methodology-hero results-national-hero"><span className="section-index">RESULTADOS HISTÓRICOS · 2023 / 2025</span><h2>Resultados electorales de Argentina.</h2><p>Elegí el año y la categoría. Consultá resultados nacionales, mapas y el detalle por distrito, con su fuente identificada.</p></section>
    <div className="historical-election-picker"><label className="field-label" htmlFor="historical-election">Primero, elegí la elección</label><select id="historical-election" className="text-input" value={year} onChange={event=>setYear(event.target.value as "2025"|"2023")}><option value="2025">Legislativas nacionales · 2025</option><option value="2023">Presidenciales y Congreso · 2023</option></select></div>
    {year==="2025"?<>
      <div className="results-year-heading"><div><span className="section-index">ELECCIONES GENERALES · 26 OCTUBRE 2025</span><h2>Resultados legislativos nacionales</h2><p>Elegí una cámara para ver votos, porcentajes y bancas.</p></div><span className="source-status secondary">Síntesis secundaria para el total nacional</span></div>
      <div className="results-stage-switch chamber-switch"><button className={chamber==="deputies"?"active":""} onClick={()=>{setChamber("deputies");setMapDistrict("Buenos Aires");}}>Diputados</button><button className={chamber==="senate"?"active":""} onClick={()=>{setChamber("senate");setMapDistrict("Chaco");}}>Senado</button></div>
      {chamber==="deputies"?<Panel title="Diputados nacionales · total por fuerza" tag="127 BANCAS RENOVADAS">
        <div className="metric-grid"><Metric value="127" label="Bancas en renovación"/><Metric value={fmt(legislative2025NationalDeputies.affirmative)} label="Votos afirmativos nacionales"/><Metric value="24" label="Distritos electorales"/><Metric value={String(validated)} label="Actas transcritas y validadas"/></div>
        <div className="national-force-table">{legislative2025NationalDeputies.forces.map((force,index)=><div className="national-force-row" key={force.name}><span>{index+1}</span><b>{force.name}</b><strong>{fmt(force.votes)}</strong><em>{fmt(force.pct)}%</em><small>{force.seats} bancas</small></div>)}</div>
        <div className="results-footnote">“Otras fuerzas” agrupa por diferencia las listas que no aparecen individualizadas en las cuatro alianzas principales. La síntesis agrupa listas vinculadas a alianzas según Wikipedia y no reemplaza una sumatoria oficial de las 24 actas.</div>
        <a className="source-link" href={legislative2025NationalDeputies.sourceUrl} target="_blank" rel="noreferrer">Ver síntesis secundaria y referencias ↗</a>
      </Panel>:<Panel title="Senadores nacionales · total por fuerza" tag="24 BANCAS RENOVADAS">
        <div className="metric-grid"><Metric value="24" label="Bancas en renovación"/><Metric value={fmt(legislative2025NationalSenate.affirmative)} label="Votos afirmativos nacionales"/><Metric value="8" label="Distritos electorales"/><Metric value="13" label="Bancas de La Libertad Avanza"/></div>
        <div className="national-force-table">{legislative2025NationalSenate.forces.map((force,index)=><div className="national-force-row" key={force.name}><span>{index+1}</span><b>{force.name}</b><strong>{fmt(force.votes)}</strong><em>{fmt(force.pct)}%</em><small>{force.seats} bancas</small></div>)}</div>
        <div className="results-footnote">La fuente agrupa listas por alianza. “Otras fuerzas” reúne por diferencia las listas restantes. Los porcentajes se muestran tal como aparecen en la síntesis consultada; los distritos y las actas de origen se detallan más abajo.</div>
        <a className="source-link" href={legislative2025NationalSenate.sourceUrl} target="_blank" rel="noreferrer">Ver síntesis secundaria y referencias ↗</a>
      </Panel>}
      <Panel title="Mapa nacional de ganadores" tag={chamber==="deputies"?"DIPUTADOS · 2025":"SENADO · 2025"}><p className="body-copy">Cada provincia se colorea según la fuerza más votada en la cámara seleccionada. En Senado, solo se colorean los ocho distritos que eligieron senadores en 2025.</p><ArgentinaResultsMap year="2025" stage="firstRound" category={chamber==="deputies"?"Diputados nacionales":"Senadores nacionales"} selected={mapDistrict} setSelected={setMapDistrict}/><div className="map-select-row"><label className="field-label" htmlFor="map-2025-select">Consultar distrito</label><select id="map-2025-select" className="text-input" value={mapDistrict} onChange={event=>setMapDistrict(event.target.value)}>{jurisdictions.map(j=><option key={j.name}>{j.name}</option>)}</select><button className="outline-button" onClick={()=>document.getElementById("explorador-2025")?.scrollIntoView({behavior:"smooth",block:"start"})}>Ver resultados →</button></div></Panel>
      <div id="explorador-2025"><LegislativeResultsExplorer key={chamber} initialCategory={chamber==="deputies"?"Diputados nacionales":"Senadores nacionales"} selected={mapDistrict} setSelected={setMapDistrict}/></div>
      <Panel title="Distritos y bancas renovadas" tag={chamber==="deputies"?"127 DIPUTADOS":"24 SENADORES"}><DataTable heads={["Distrito","Bancas renovadas","Estado del acta"]} rows={legislative2025Districts.filter(d=>chamber==="deputies"?d.deputies>0:d.senators>0).map(d=>[d.jurisdiction,String(chamber==="deputies"?d.deputies:d.senators),d.actaStatus==="transcribed-primary-source-validated"?"Acta validada":d.actaStatus==="transcribed-primary-source-review-required"?"Acta en revisión":legislative2025UnverifiedFigures.some(item=>item.jurisdiction===d.jurisdiction)?"Fuente secundaria · no cotejada con CNE":"Sin transcripción disponible"])}/><a className="source-link" href="https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php" target="_blank" rel="noreferrer">Consultar las actas definitivas 2025 de la CNE ↗</a></Panel>
      <WikipediaLegislativeArchiveExplorer year="2025" category={chamber==="deputies"?"deputies":"senate"}/>
    </>:<>
      <div className="results-year-heading"><div><span className="section-index">ELECCIONES NACIONALES · 2023</span><h2>Presidenciales: del balotaje hacia atrás</h2><p>Primero la segunda vuelta, después la primera vuelta y las PASO.</p></div><span className="source-status official">Presidenciales · escrutinio definitivo nacional</span></div>
      <div className="results-stage-switch" role="group" aria-label="Etapa presidencial 2023"><button className={stage==="runoff"?"active":""} onClick={()=>setStage("runoff")}>Balotaje</button><button className={stage==="firstRound"?"active":""} onClick={()=>setStage("firstRound")}>Primera vuelta</button><button className={stage==="paso"?"active":""} onClick={()=>setStage("paso")}>PASO</button></div>
      <Panel title={stage==="runoff"?"Balotaje · 19 de noviembre de 2023":stage==="firstRound"?"Primera vuelta · 22 de octubre de 2023":"PASO · 13 de agosto de 2023"} tag={stage==="paso"?"SÍNTESIS SECUNDARIA":"ESCRUTINIO DEFINITIVO NACIONAL"}>
        <div className="metric-grid"><Metric value={fmt(stage==="runoff"?presidentialRunoff2023.participation:stage==="firstRound"?presidential2023.participation:paso2023National.participation)+"%"} label="Participación"/><Metric value={fmt(presidentialTotals.emitted)} label="Votos emitidos"/><Metric value={fmt(presidentialTotals.affirmative)} label="Votos afirmativos"/><Metric value={fmt(presidentialTotals.blank)} label="Votos en blanco"/></div><DataTable heads={["Fuerza / fórmula","Votos",stage==="paso"?"% de votos válidos":"% de votos afirmativos"]} rows={presidentialRows}/><p className="results-footnote">{stage==="paso"?"Síntesis secundaria: solo se muestran los totales nacionales recuperados de la fuente consultada.":stage==="runoff"?presidentialRunoff2023.note:presidential2023.note}</p><a className="source-link" href={stage==="runoff"?"https://www.electoral.gob.ar/nuevo/paginas/btn/actas_esc_segvta2023.php":"https://www.electoral.gob.ar/nuevo/paginas/btn/actas_esc_generales2023.php"} target="_blank" rel="noreferrer">Consultar actas definitivas de la CNE ↗</a>{stage==="paso"&&<a className="source-link" href={paso2023National.sourceUrl} target="_blank" rel="noreferrer">Consultar síntesis secundaria de PASO ↗</a>}
      </Panel>
      {stage!=="paso"?<Panel title="Mapa de resultados por provincia" tag={stage==="runoff"?"BALOTAJE 2023":"PRIMERA VUELTA 2023"}><p className="body-copy">El mapa muestra qué fórmula fue la más votada en cada provincia. Seleccioná un distrito para ver los votos de todas las fórmulas principales.</p><ArgentinaResultsMap year="2023" stage={stage} selected={selected} setSelected={setSelected}/><div className="map-select-row"><label className="field-label" htmlFor="map-2023-select">Distrito</label><select id="map-2023-select" className="text-input" value={selected} onChange={event=>setSelected(event.target.value)}>{jurisdictions.map(j=><option key={j.name} value={j.name}>{j.name}</option>)}</select></div>{selected2023&&<><div className="district-detail-head"><h3>{selected}</h3><span className="status-chip">Datos distritales · síntesis secundaria</span></div><div className="metric-grid"><Metric value={fmt(stage==="runoff"?selected2023.runoff.emitted:selected2023.firstRound.emitted)} label="Votos emitidos"/><Metric value={fmt(stage==="runoff"?selected2023.runoff.participation:selected2023.firstRound.participation)+"%"} label="Participación"/></div><DataTable heads={["Fórmula / fuerza","Votos","% afirmativos"]} rows={selectedPresVotes.map(v=>[v.name,fmt(v.votes),fmt(v.pct)+"%"])}/></>}<p className="results-footnote">Valores provinciales transcritos de una síntesis secundaria y pendientes de cotejo con las actas CNE.</p><a className="source-link" href="https://es.wikipedia.org/wiki/Elecciones_presidenciales_de_Argentina_de_2023" target="_blank" rel="noreferrer">Fuente secundaria: resultados presidenciales 2023 por distrito ↗</a></Panel>:null}
      <Panel title="Congreso nacional · legislativas 2023" tag="DIPUTADOS Y SENADO"><div className="metric-grid"><Metric value={chamber==="deputies"?"130":"24"} label={chamber==="deputies"?"Bancas de Diputados renovadas":"Bancas de Senado renovadas"}/><Metric value={fmt(congressTotals.emitted)} label="Votos emitidos"/><Metric value={fmt(congressTotals.affirmative)} label="Votos afirmativos"/><Metric value={fmt(congressTotals.participation)+"%"} label="Participación"/></div><div className="results-stage-switch chamber-switch"><button className={chamber==="deputies"?"active":""} onClick={()=>setChamber("deputies")}>Diputados</button><button className={chamber==="senate"?"active":""} onClick={()=>setChamber("senate")}>Senado</button></div><div className="historical-seat-composition"><div className="historical-seat-bar">{congressSeatForces.map(force=><i key={force.name} title={force.name+": "+force.seats+" bancas"} style={{width:(congressSeatTotal?force.seats/congressSeatTotal*100:0)+"%",background:forceColor(forceGroup(force.name))}}/>)}</div><div className="historical-seat-legend">{congressSeatForces.map(force=><span key={force.name}><i style={{background:forceColor(forceGroup(force.name))}}/>{force.name} · {force.seats}</span>)}</div></div><DataTable heads={["Fuerza","Votos","%","Bancas obtenidas"]} rows={congressRows}/><p className="results-footnote">Resumen nacional secundario de Wikipedia. Diputados y Senado tienen totales de votos y porcentajes distintos: el Senado solo se eligió en ocho distritos. Las actas definitivas por distrito están publicadas por la CNE; la transcripción distrital de legislativas 2023 todavía no está incorporada en esta plataforma.</p><a className="source-link" href={legislative2023National.sourceUrl} target="_blank" rel="noreferrer">Ver síntesis secundaria de legislativas 2023 ↗</a><a className="source-link" href="https://www.electoral.gob.ar/nuevo/paginas/btn/actas_esc_generales2023.php" target="_blank" rel="noreferrer">Consultar actas definitivas de 2023 por distrito ↗</a></Panel>
      <WikipediaLegislativeArchiveExplorer year="2023" category={chamber==="deputies"?"deputies":"senate"}/>
    </>}
    <HistoricalElectionArchive/>
  </>;
}

function HistoricalElectionArchive(){
  const legislativeYears=[2025,2023,2021,2019,2017,2015,2013,2011,2009,2007,2005,2003,2001,1999,1997,1995,1993,1991,1989,1987,1985,1983];
  const presidentialYears=[2023,2019,2015,2011,2007,2003,1999,1995,1989,1983];
  return <Panel title="Archivo electoral argentino" tag="OTROS AÑOS Y CATEGORÍAS">
    <p className="body-copy">Índice de elecciones nacionales con enlaces a las síntesis históricas de Wikipedia. La incorporación de resultados estructurados se ampliará por año, cámara y distrito, conservando la fuente de cada dato.</p>
    <div className="archive-year-grid"><div><b>Elecciones legislativas</b><div>{legislativeYears.map(year=><a key={year} href={`https://es.wikipedia.org/wiki/Elecciones_legislativas_de_Argentina_de_${year}`} target="_blank" rel="noreferrer">{year} ↗</a>)}</div></div><div><b>Elecciones presidenciales</b><div>{presidentialYears.map(year=><a key={year} href={`https://es.wikipedia.org/wiki/Elecciones_presidenciales_de_Argentina_de_${year}`} target="_blank" rel="noreferrer">{year} ↗</a>)}</div></div></div>
  </Panel>;
}

function HistoricalComparisonModule({setActive}:{setActive:(s:string)=>void}) {
  const [scenarios,setScenarios]=useState<SavedScenario[]>([]);
  const [selectedId,setSelectedId]=useState("");
  useEffect(()=>{try{const parsed=JSON.parse(localStorage.getItem("a27-scenarios-2027")||"[]");if(Array.isArray(parsed)){setScenarios(parsed);if(parsed[0]?.id)setSelectedId(parsed[0].id);}}catch{setScenarios([]);}},[]);
  const selected=scenarios.find(item=>item.id===selectedId);
  const isPresidential=selected?.category==="Presidente y vicepresidente";
  const historicDistrict=selected&&!isPresidential?legislative2025DistrictResults.find(d=>d.jurisdiction===selected.jurisdiction):undefined;
  const historicCategory=historicDistrict?.categories.find(c=>c.category===selected?.category);
  const historicalVotes=isPresidential?presidential2023.votes.map(v=>({name:v.name,votes:v.votes,pct:v.affirmativePct})):historicCategory?historicCategory.partyVotes.map(p=>({name:p.name,votes:p.votes,pct:historicCategory.affirmative?p.votes/historicCategory.affirmative*100:0})):[];
  const scenarioRows=selected?.forces||[];
  const historyByName=new Map(historicalVotes.map(v=>[v.name,v]));
  const rows=Array.from(new Set([...historicalVotes.map(v=>v.name),...scenarioRows.map(f=>f.name)])).map(name=>{const old=historyByName.get(name);const current=scenarioRows.find(f=>f.name===name);return [name,old?fmt(old.votes)+" votos · "+fmt(old.pct)+"%":"—",current?fmt(current.pct)+"%":"—",old&&current?((current.pct-old.pct)>=0?"+":"")+fmt(current.pct-old.pct)+" puntos":"Sin equivalencia exacta"];});
  const validReference=isPresidential||historicCategory&&historicDistrict?.status==="transcribed-primary-source-validated";
  return <>
    <section className="methodology-hero"><span className="section-index">COMPARADOR · 2023 / 2025 / 2027</span><h2>Una comparación clara, sin mezclar elecciones distintas.</h2><p>Elegí una simulación guardada. La plataforma busca el antecedente de la misma categoría y distrito; solo calcula diferencias cuando la agrupación coincide exactamente.</p></section>
    <Panel title="1. Elegí tu escenario 2027" tag="GUARDADO EN ESTE DISPOSITIVO">
      <div className="comparison-picker"><div><label className="field-label" htmlFor="saved-scenario">Escenario</label><select id="saved-scenario" className="text-input" value={selectedId} onChange={event=>setSelectedId(event.target.value)}><option value="">Seleccionar escenario…</option>{scenarios.map(item=><option key={item.id} value={item.id}>{item.name} · {item.category} · {item.jurisdiction}</option>)}</select></div><button className="outline-button" onClick={()=>setActive("Simulador 2027")}>Crear escenario →</button></div>
      {scenarios.length===0&&<div className="news-empty-state"><b>Todavía no hay escenarios guardados.</b><p>Primero creá y guardá una simulación. Después vas a poder compararla con el antecedente que corresponda.</p><button className="primary-button" onClick={()=>setActive("Simulador 2027")}>Abrir simulador →</button></div>}
    </Panel>
    {selected&&<>
      <Panel title="2. Referencia histórica correspondiente" tag={isPresidential?"PRESIDENCIAL 2023":"LEGISLATIVAS 2025"}>
        <div className="metric-grid"><Metric value={selected.jurisdiction} label="Distrito del escenario"/><Metric value={selected.category} label="Categoría"/><Metric value={fmt(selected.affirmativeVotes)} label="Votos afirmativos supuestos"/><Metric value={String(selected.forces.length)} label="Fuerzas simuladas"/></div>
        {isPresidential?<p className="sim-info">La referencia presidencial disponible es la primera vuelta nacional de 2023. No se usa el balotaje ni se mezcla con resultados legislativos.</p>:historicCategory&&historicDistrict?.status==="transcribed-primary-source-validated"?<p className="sim-info">Referencia: acta definitiva 2025 de {selected.jurisdiction}, categoría {selected.category}. Los porcentajes se calculan sobre votos afirmativos.</p>:<div className="sim-warning"><b>No hay una referencia histórica conciliada para esta combinación.</b><p>{selected.category==="Senadores nacionales"?"El distrito puede no haber elegido senadores en 2025. No se sustituye por resultados de otra categoría o provincia.":"El acta de 2025 está pendiente de transcripción o revisión; no se usa como referencia cuantitativa hasta conciliarla."}</p></div>}
        {validReference&&<a className="source-link" href={isPresidential?presidential2023.sourceUrl:historicDistrict?.sourceUrl} target="_blank" rel="noreferrer">Abrir fuente de referencia ↗</a>}
      </Panel>
      {validReference&&<Panel title="3. Diferencia entre el resultado histórico y tu escenario" tag="PUNTOS PORCENTUALES">
        <div className="comparison-legend"><span><i className="comparison-dot historical"/> Resultado histórico</span><span><i className="comparison-dot simulated"/> Tu escenario 2027</span></div>
        <div className="comparison-result-table"><DataTable heads={["Fuerza","Antecedente","Escenario 2027","Variación"]} rows={rows}/></div>
        <p className="results-footnote">La variación se calcula como escenario menos antecedente, en puntos porcentuales. Si una alianza cambió de nombre o composición, se muestra sin equivalencia automática; no se presume continuidad política por similitud de nombres.</p>
      </Panel>}
    </>}
    <Panel title="Qué significa cada comparación" tag="REGLAS">
      <div className="validation-rules"><div><b>Presidencial</b><p>Se compara con la primera vuelta presidencial 2023, no con las legislativas 2025.</p></div><div><b>Diputados y Senado</b><p>Se compara con la misma categoría y el mismo distrito cuando hay un acta 2025 transcripta y conciliada.</p></div><div><b>Fuerzas y alianzas</b><p>Solo se calcula la variación si el nombre de la agrupación coincide exactamente. Las equivalencias políticas requieren una tabla documentada.</p></div></div>
    </Panel>
  </>;
}




type GoogleNewsItem={title:string;link:string;source:string;published:string;category:string};
function ElectionNewsModule() {
  const [items,setItems]=useState<GoogleNewsItem[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const [refreshKey,setRefreshKey]=useState(0);
  const feeds=[
    {category:"Argentina",query:"Argentina noticias nacionales"},
    {category:"Política",query:"Argentina política gobierno Congreso"},
    {category:"Economía",query:"Argentina economía inflación actividad empleo mercados"}
  ];
  const feedUrls=feeds.map(feed=>({category:feed.category,url:"https://www.bing.com/news/search?q="+encodeURIComponent(feed.query)+"&format=rss&setmkt=es-AR"}));
  useEffect(()=>{
    const controller=new AbortController();
    const readFeed=async(feed:{category:string;url:string})=>{
      let response:Response|null=null;
      try{response=await fetch("https://proxy.cors.dev/"+feed.url,{signal:controller.signal,cache:"no-store"});}catch{response=null;}
      if(!response||!response.ok)response=await fetch("https://corsproxy.io/?url="+encodeURIComponent(feed.url),{signal:controller.signal,cache:"no-store"});
      if(!response.ok)throw new Error("No respondió el feed de "+feed.category+".");
      const xmlText=await response.text();
      const xml=new DOMParser().parseFromString(xmlText,"application/xml");
      if(xml.querySelector("parsererror"))throw new Error("No se pudo interpretar el feed de "+feed.category+".");
      return Array.from(xml.querySelectorAll("item")).map(node=>{
        const rawLink=node.querySelector("link")?.textContent?.trim()||"";
        let articleLink=rawLink;
        try{const parsedLink=new URL(rawLink);articleLink=parsedLink.searchParams.get("url")||rawLink;}catch{}
        const sourceNode=node.getElementsByTagNameNS("*","Source")[0];
        return {
          title:node.querySelector("title")?.textContent?.trim()||"",
          link:articleLink,
          source:sourceNode?.textContent?.trim()||"Medio de comunicación",
          published:node.querySelector("pubDate")?.textContent?.trim()||"",
          category:feed.category
        };
      }).filter(item=>item.title&&item.link).slice(0,8);
    };
    const load=async()=>{
      try{
        setLoading(true);setError("");
        const results=await Promise.allSettled(feedUrls.map(readFeed));
        const loaded=results.flatMap(result=>result.status==="fulfilled"?result.value:[]);
        const failures=results.filter(result=>result.status==="rejected").length;
        const unique=new Map<string,GoogleNewsItem>();
        loaded.forEach(item=>{if(!unique.has(item.link))unique.set(item.link,item);});
        setItems(Array.from(unique.values()).sort((a,b)=>{
          const da=new Date(a.published).getTime(),db=new Date(b.published).getTime();
          return (Number.isNaN(db)?0:db)-(Number.isNaN(da)?0:da);
        }));
        if(!loaded.length)setError("No se pudieron cargar los feeds de noticias.");
        else if(failures)setError("Algunas categorías no respondieron; se muestran las noticias de las fuentes disponibles.");
      }catch(err){
        if(!controller.signal.aborted){setItems([]);setError(err instanceof Error?err.message:"No se pudieron cargar las noticias.");}
      }finally{if(!controller.signal.aborted)setLoading(false);}
    };
    void load();
    return ()=>controller.abort();
  },[refreshKey]);
  const formatDate=(value:string)=>{const date=new Date(value);return Number.isNaN(date.getTime())?"Fecha no informada":date.toLocaleDateString("es-AR",{day:"2-digit",month:"short",year:"numeric"});};
  return <>
    <section className="methodology-hero"><span className="section-index">ACTUALIDAD · ARGENTINA</span><h2>Argentina, política y economía.</h2><p>Las tres coberturas aparecen juntas, con titulares recientes de medios argentinos y enlaces a las publicaciones originales.</p></section>
    <Panel title="Noticias de Argentina" tag="ACTUALIDAD NACIONAL · RSS">
      <div className="news-feed-toolbar"><span>{loading?"Buscando publicaciones…":items.length?items.length+" publicaciones":"Sin publicaciones cargadas"}</span><div><button type="button" className="text-action" onClick={()=>setRefreshKey(value=>value+1)} disabled={loading}>Actualizar ↻</button>{feedUrls.map(feed=><a key={feed.category} href={feed.url} target="_blank" rel="noreferrer"> {feed.category} ↗</a>)}</div></div>
      {loading&&<div className="news-feed-empty">Cargando noticias de Argentina, política y economía…</div>}
      {!loading&&items.length>0&&<div className="news-feed-list">{feeds.map(feed=>{
        const categoryItems=items.filter(item=>item.category===feed.category);
        return <section className="news-category-section" key={feed.category}><h3>{feed.category}</h3>{categoryItems.length?categoryItems.map((item,index)=><article className="news-feed-item" key={item.link+index}><div><span className="news-feed-source">{item.source}</span><span className="news-feed-date">{formatDate(item.published)}</span></div><a href={item.link} target="_blank" rel="noreferrer">{item.title} ↗</a></article>):<p className="news-feed-empty">No se recibieron titulares en esta categoría.</p>}</section>;
      })}</div>}
      {!loading&&error&&<div className="news-feed-empty"><b>{items.length?"Carga parcial de noticias.":"No se pudieron cargar las noticias automáticamente."}</b><p>{error} También podés abrir cada búsqueda directamente en Bing News.</p></div>}
      <p className="method-note">Las noticias se consultan desde tres búsquedas RSS de Bing News: actualidad argentina, política y economía. Se muestran en una sola pantalla y se ordenan dentro de cada categoría; la carga automática depende de Bing y de servicios externos de lectura. Si falla una categoría, las demás pueden seguir apareciendo.</p>
    </Panel>
    <Panel title="Fuentes institucionales" tag="DOCUMENTACIÓN PRIMARIA">
      <div className="source-row"><div><b>Cámara Nacional Electoral</b><small>Convocatorias, escrutinios, normativa y comunicados institucionales.</small></div><a href="https://www.electoral.gov.ar/" target="_blank" rel="noreferrer">Abrir sitio ↗</a></div>
      <div className="source-row"><div><b>Ministerio del Interior</b><small>Información institucional sobre elecciones y calendario nacional.</small></div><a href="https://www.argentina.gob.ar/interior" target="_blank" rel="noreferrer">Abrir sitio ↗</a></div>
      <div className="source-row"><div><b>Honorable Congreso de la Nación</b><small>Actividad parlamentaria, sesiones, leyes y autoridades.</small></div><a href="https://www.congreso.gob.ar/" target="_blank" rel="noreferrer">Abrir sitio ↗</a></div>
    </Panel>
  </>;
}

function SourcesMethodologyModule() {
  const validated=legislative2025Districts.filter(d=>d.actaStatus==="transcribed-primary-source-validated").length;
  const review=legislative2025Districts.filter(d=>d.actaStatus==="transcribed-primary-source-review-required").length;
  const pending=legislative2025Districts.filter(d=>d.actaStatus==="published-pending-transcription").length;
  return <>
    <section className="methodology-hero"><span className="section-index">TRANSPARENCIA · FUENTES</span><h2>De dónde sale cada dato y cómo se calcula.</h2><p>Los resultados oficiales, las transcripciones en revisión y las síntesis secundarias se identifican por separado. Una simulación nunca se presenta como un resultado real.</p></section>
    <Panel title="Estado de la transcripción 2025" tag="ACTAS DE LA CNE"><div className="coverage-summary"><div><strong>{validated}</strong><span>Validados</span></div><div><strong>{review}</strong><span>En revisión</span></div><div><strong>{pending}</strong><span>Pendientes</span></div></div><p className="body-copy">Las 24 actas distritales están publicadas. La transcripción de resultados se mantiene separada de las cifras secundarias no cotejadas.</p><a className="source-link" href="https://www.electoral.gov.ar/nuevo/paginas/btn/actas2025.php" target="_blank" rel="noreferrer">Actas definitivas 2025 · CNE ↗</a></Panel>
    <Panel title="Fuentes oficiales nacionales" tag="DOCUMENTACIÓN PRIMARIA"><div className="source-row"><div><b>Elecciones generales 2023</b><small>Actas de escrutinio definitivo por distrito.</small></div><a href="https://www.electoral.gob.ar/nuevo/paginas/btn/actas_esc_generales2023.php" target="_blank" rel="noreferrer">Consultar ↗</a></div><div className="source-row"><div><b>Balotaje 2023</b><small>Actas de escrutinio definitivo de segunda vuelta.</small></div><a href="https://www.electoral.gob.ar/nuevo/paginas/btn/actas_esc_segvta2023.php" target="_blank" rel="noreferrer">Consultar ↗</a></div><div className="source-row"><div><b>Código Electoral Nacional</b><small>Reglas de convocatoria, reparto de bancas y umbrales.</small></div><a href="https://www.argentina.gob.ar/interior/observatorioelectoral/normativa-electoral/normativa-electoral-nacional/codigo-electoral" target="_blank" rel="noreferrer">Consultar ↗</a></div></Panel>
    <Panel title="Fuentes secundarias" tag="USO CON ETIQUETA"><p className="body-copy">Cuando todavía no existe una transcripción estructurada en esta plataforma, se utiliza la síntesis de Wikipedia como referencia secundaria. Se enlaza la página original y no se la etiqueta como acta oficial.</p><div className="source-row"><div><b>Legislativas 2025</b><small>Totales nacionales agrupados por alianzas.</small></div><a href={legislative2025NationalDeputies.sourceUrl} target="_blank" rel="noreferrer">Consultar ↗</a></div><div className="source-row"><div><b>Presidenciales y legislativas 2023</b><small>Resultados nacionales y tablas distritales secundarias.</small></div><a href={legislative2023National.sourceUrl} target="_blank" rel="noreferrer">Consultar ↗</a></div></Panel>
    <Panel title="Reglas de cálculo" tag="METODOLOGÍA"><div className="validation-rules"><div><b>Diputados</b><p>Sistema D’Hondt por distrito, con el umbral legal del 3% del padrón.</p></div><div><b>Senado</b><p>En cada distrito que renueva, dos bancas para la lista más votada y una para la segunda.</p></div><div><b>Presidencia</b><p>Primera vuelta con los umbrales constitucionales de 45%, o 40% con más de 10 puntos de diferencia.</p></div></div></Panel>
    <Panel title="Cartografía" tag="ATRIBUCIÓN"><p className="body-copy">La geometría provincial del mapa está basada en los datos geográficos de amCharts. Se conserva la licencia y la atribución requerida por el proveedor.</p><a className="source-link" href="https://amcharts.com/svg-maps/argentina/" target="_blank" rel="noreferrer">Fuente cartográfica y atribución ↗</a></Panel>
  </>;
}

function PoliticalMapExplorer({setActive}:{setActive:(s:string)=>void}) {
  const [year,setYear]=useState<"2025"|"2023">("2025");
  const [stage,setStage]=useState<"runoff"|"firstRound"|"paso">("runoff");
  const [category,setCategory]=useState<"Diputados nacionales"|"Senadores nacionales">("Diputados nacionales");
  const [selected,setSelected]=useState("Buenos Aires");
  const selected2023=presidentialDistrictResults2023.find(d=>d.jurisdiction===selected);
  const selected2025=legislative2025DistrictResults.find(d=>d.jurisdiction===selected);
  const selectedCategory=selected2025?.categories.find(c=>c.category===category);
  const selectedWinner=selected2023?(stage==="runoff"?(selected2023.runoff.milei>selected2023.runoff.massa?"La Libertad Avanza":"Unión por la Patria"):(()=>{const f=selected2023.firstRound;return [{name:"Unión por la Patria",votes:f.massa},{name:"La Libertad Avanza",votes:f.milei},{name:"Juntos por el Cambio",votes:f.bullrich},{name:"Hacemos por Nuestro País",votes:f.schiaretti},{name:"Frente de Izquierda",votes:f.bregman}].sort((a,b)=>b.votes-a.votes)[0].name;})()):"";
  return <>
    <section className="methodology-hero"><span className="section-index">MAPA ELECTORAL · ARGENTINA</span><h2>Qué fuerza ganó en cada provincia.</h2><p>Mapa geográfico con límites provinciales. Elegí año y categoría; seleccioná una provincia para consultar la fuerza más votada y los votos disponibles.</p></section>
    <div className="results-year-switch"><button className={year==="2025"?"active":""} onClick={()=>setYear("2025")}>2025 · Legislativas</button><button className={year==="2023"?"active":""} onClick={()=>setYear("2023")}>2023 · Presidenciales</button></div>
    {year==="2025"?<div className="results-stage-switch chamber-switch"><button className={category==="Diputados nacionales"?"active":""} onClick={()=>setCategory("Diputados nacionales")}>Diputados</button><button className={category==="Senadores nacionales"?"active":""} onClick={()=>setCategory("Senadores nacionales")}>Senado</button></div>:<div className="results-stage-switch"><button className={stage==="runoff"?"active":""} onClick={()=>setStage("runoff")}>Balotaje</button><button className={stage==="firstRound"?"active":""} onClick={()=>setStage("firstRound")}>Primera vuelta</button><button className={stage==="paso"?"active":""} onClick={()=>setStage("paso")}>PASO</button></div>}
    <Panel title="Mapa de Argentina por fuerza ganadora" tag={year==="2025"?category+" · 2025":stage==="runoff"?"Balotaje 2023":stage==="firstRound"?"Primera vuelta 2023":"PASO 2023"}>
      {year==="2023"&&stage==="paso"?<p className="sim-warning">El desglose provincial de PASO no está estructurado todavía. Se muestra el resultado nacional en Resultados históricos; no se colorean provincias sin datos comprobables.</p>:null}
      <ArgentinaResultsMap year={year} stage={stage} category={category} selected={selected} setSelected={setSelected}/>
      <div className="map-select-row"><label className="field-label" htmlFor="political-map-district">Provincia o CABA</label><select id="political-map-district" className="text-input" value={selected} onChange={event=>setSelected(event.target.value)}>{jurisdictions.map(j=><option key={j.name}>{j.name}</option>)}</select></div>
      {year==="2023"&&selected2023&&stage!=="paso"?<Panel title={selected} tag="RESULTADO PRESIDENCIAL"><div className="metric-grid"><Metric value={fmt(stage==="runoff"?selected2023.runoff.emitted:selected2023.firstRound.emitted)} label="Votos emitidos"/><Metric value={fmt(stage==="runoff"?selected2023.runoff.participation:selected2023.firstRound.participation)+"%"} label="Participación"/></div><p className="body-copy">Fuerza más votada: <b>{selectedWinner}</b></p></Panel>:null}
      {year==="2025"&&selectedCategory?<Panel title={selected} tag={category}><div className="metric-grid"><Metric value={fmt(selectedCategory.emitted)} label="Votos emitidos"/><Metric value={fmt(selectedCategory.affirmative)} label="Votos afirmativos"/></div><DataTable heads={["Fuerza","Votos"]} rows={selectedCategory.partyVotes.slice().sort((a,b)=>b.votes-a.votes).slice(0,5).map(p=>[p.name,fmt(p.votes)])}/></Panel>:null}
      <p className="results-footnote">La cartografía muestra los límites provinciales y no es un cartograma. Los resultados 2023 por distrito provienen de una síntesis secundaria pendiente de cotejo; los resultados 2025 usan las transcripciones disponibles y marcan por separado los datos no verificados.</p>
    </Panel>
    <div className="home-hero-actions"><button className="primary-button" onClick={()=>setActive("Resultados históricos")}>Ver resultados completos →</button></div>
  </>;
}

function calculateDistrictSeats(partyVotes:{name:string;votes:number}[],seats:number,threshold:number) {
  if(!partyVotes.length||seats<=0)return [];
  const eligible=partyVotes.filter(p=>p.votes>=threshold);
  const quotients=eligible.flatMap(p=>Array.from({length:seats},(_,index)=>({name:p.name,value:p.votes/(index+1)}))).sort((a,b)=>b.value-a.value).slice(0,seats);
  return eligible.map(p=>({name:p.name,seats:quotients.filter(q=>q.name===p.name).length})).filter(p=>p.seats>0).sort((a,b)=>b.seats-a.seats);
}
function LegislativeResultsExplorer({initialCategory="Diputados nacionales",selected,setSelected}:{initialCategory?:"Diputados nacionales"|"Senadores nacionales";selected:string;setSelected:(s:string)=>void}) {
  const [category,setCategory]=useState(initialCategory);
  const district=legislative2025Districts.find(d=>d.jurisdiction===selected);
  const result=legislative2025DistrictResults.find(d=>d.jurisdiction===selected);
  const unverified=legislative2025UnverifiedFigures.find(d=>d.jurisdiction===selected);
  const officialCategory=result?.categories.find(c=>c.category===category);
  const secondaryCategory=unverified?.categories.find(c=>c.category===category);
  const partyVotes=officialCategory?.partyVotes||secondaryCategory?.partyVotes||[];
  const partyVotesComplete=officialCategory?true:secondaryCategory?.partyVotesComplete===true;
  const affirmative=officialCategory?.affirmative??secondaryCategory?.affirmative??null;
  const emitted=officialCategory?.emitted??secondaryCategory?.emitted??null;
  const seats=category==="Diputados nacionales"?(district?.deputies||0):(district?.senators||0);
  const allocation=category==="Senadores nacionales"&&partyVotesComplete&&seats>0?partyVotes.slice().sort((a,b)=>b.votes-a.votes).slice(0,2).map((p,index)=>({name:p.name,seats:index===0?2:1})):category==="Diputados nacionales"&&partyVotesComplete&&seats>0&&!!result?.registeredVoters?calculateDistrictSeats(partyVotes,seats,result.registeredVoters*0.03): [];
  const status=category==="Senadores nacionales"&&!district?.senators?"No hubo elección de Senado en 2025":result?.status==="transcribed-primary-source-validated"?"Acta transcripta y conciliada":result?.status==="transcribed-primary-source-review-required"?"Transcripción en revisión":unverified?"Datos secundarios · no cotejados con CNE":"Acta publicada · transcripción pendiente";
  return <Panel title="Resultados por distrito · 2025" tag="DESPLEGÁ UNA PROVINCIA">
    <div className="district-results-controls"><div><label className="field-label" htmlFor="results-2025-district">Distrito</label><select id="results-2025-district" className="text-input" value={selected} onChange={event=>setSelected(event.target.value)}>{jurisdictions.map(j=><option key={j.name} value={j.name}>{j.name}</option>)}</select></div><div><label className="field-label" htmlFor="results-2025-category">Categoría</label><select id="results-2025-category" className="text-input" value={category} onChange={event=>setCategory(event.target.value as "Diputados nacionales"|"Senadores nacionales")}><option>Diputados nacionales</option><option>Senadores nacionales</option></select></div></div>
    <div className="district-detail-head"><h3>{selected}</h3><span className="status-chip">{status}</span></div>
    {!partyVotes.length?<div className="sim-warning">{category==="Senadores nacionales"&&!district?.senators?"Este distrito no renovó senadores nacionales en 2025.":"Todavía no hay un desglose estructurado de votos para esta categoría. El acta definitiva está disponible en el enlace de fuente."}</div>:<>
      <div className="metric-grid"><Metric value={emitted===null?"s/d":fmt(emitted)} label="Votos emitidos"/><Metric value={affirmative===null?"s/d":fmt(affirmative)} label="Votos afirmativos"/><Metric value={result?.voters===null||!result?.voters?"s/d":fmt(result.voters)} label="Votantes"/><Metric value={result?.participationPct===null||!result?.participationPct?"s/d":fmt(result.participationPct)+"%"} label="Participación"/></div>
      <div className="party-results"><div className="party-results-heading"><b>Votos por fuerza</b><span>{partyVotes.length} listas cargadas</span></div>
        {partyVotes.slice().sort((a,b)=>b.votes-a.votes).map((party,index)=><div className="party-result-row" key={party.name}><span className="party-rank">{index+1}</span><span className="party-result-name">{party.name}</span><strong>{fmt(party.votes)}</strong><small>{affirmative?fmt(party.votes/affirmative*100)+"%":"s/d"}</small></div>)}
      </div>
      <h4 className="sim-result-heading">Bancas obtenidas en 2025 · {seats}</h4>
      {allocation.length?<DataTable heads={["Fuerza","Bancas"]} rows={allocation.map(item=>[item.name,String(item.seats)])}/>:<p className="sim-warning">{category==="Senadores nacionales"?(seats===0?"Este distrito no renovó senadores nacionales en 2025.":"No hay datos completos para asignar las bancas de Senado con seguridad."):(!result?.registeredVoters?"Falta el padrón distrital para aplicar el umbral legal del 3%; no se calcula el reparto.":"No se calculan bancas a partir de un desglose parcial o no conciliado.")}</p>}
      {officialCategory&&<p className="method-note">Blancos: {fmt(officialCategory.blank)} · Nulos: {fmt(officialCategory.nullVotes)}. Los porcentajes se calculan sobre votos afirmativos. {result?.note}</p>}
      {secondaryCategory&&<p className="sim-warning">{unverified?.sourceNote}</p>}
    </>}
    {district?.sourceUrl&&<a className="source-link" href={district.sourceUrl} target="_blank" rel="noreferrer">Abrir acta definitiva del distrito ↗</a>}
  </Panel>;
}

type ParliamentMember = { slug:string; nombre:string; camara:"Diputados"|"Senadores"; provincia:string; bloque:string; mandato:string; url:string; verificado?:boolean };
type ParliamentApiPage = { total:number; pagina:number; limite:number; datos:ParliamentMember[] };
function CongressModule() {
  const [chamber,setChamber]=useState<"Diputados"|"Senadores">("Diputados");
  const [query,setQuery]=useState("");
  const [district,setDistrict]=useState("Todos");
  const [block,setBlock]=useState("Todos");
  const [roster,setRoster]=useState<ParliamentMember[]>([]);
  const [loading,setLoading]=useState(true);
  const [loadError,setLoadError]=useState("");
  const current=chamber==="Diputados"?congressSnapshot.deputies:congressSnapshot.senate;
  const assigned=current.blocks.reduce((sum,item)=>sum+item.seats,0);
  const seatPalette=["#6c4c99","#009fe3","#ff682c","#ffd700","#d6d015","#294593","#255fcf","#6fb53e","#5aace0","#98142b","#f7c6df","#28ab5f","#478477","#bd9250","#8993a2","#4f83a1","#b56d60","#6d8797","#a76c56","#5d806b","#8a789b"];
  const blockCategory=(name:string)=>{
    const value=name.toLocaleLowerCase("es-AR");
    if(value.includes("libertad avanza"))return "Oficialismo";
    if(value==="pro"||value.includes("producción y trabajo")||value.includes("frente pro"))return "Aliados";
    if(value.includes("unión por la patria")||value.includes("justicialista")||value.includes("frente de izquierda")||value.includes("pts -")||value.includes("izquierda socialista")||value.includes("partido obrero"))return "Oposición";
    return "Dialoguistas y bloques provinciales";
  };
  const blockGroups=["Oficialismo","Aliados","Dialoguistas y bloques provinciales","Oposición"].map(name=>({
    name,
    blocks:current.blocks.map((item,index)=>({...item,color:seatPalette[index%seatPalette.length]})).filter(item=>blockCategory(item.name)===name)
  })).filter(group=>group.blocks.length);
  const ideologicalOrder=[
    "Partido Obrero - Frente de Izquierda y de Trabajadores Unidad",
    "Izquierda Socialista - Frente de Izquierda Unidad",
    "PTS - Frente de Izquierda y de Trabajadores Unidad",
    "Unión por la Patria",
    "Por Santa Cruz",
    "La Neuquinidad",
    "Defendamos Córdoba",
    "Adelante Buenos Aires",
    "Coherencia",
    "Primero San Luis",
    "Elijo Catamarca",
    "Independencia",
    "Argentina Federal",
    "Encuentro Federal",
    "Coalición Cívica",
    "UCR - Unión Cívica Radical",
    "Provincias Unidas",
    "Producción y Trabajo",
    "Frente Pro",
    "PRO",
    "La Libertad Avanza",
    "Justicialista",
    "Convicción Federal",
    "Frente Cívico por Santiago",
    "Movere Santa Cruz",
    "Movimiento por Misiones",
    "Despierta Chubut",
    "Justicia Social Federal",
    "Primero los Salteños"
  ];
  const seatSequence=[...current.blocks].sort((a,b)=>{
    const ai=ideologicalOrder.indexOf(a.name),bi=ideologicalOrder.indexOf(b.name);
    return (ai<0?ideologicalOrder.length:ai)-(bi<0?ideologicalOrder.length:bi)||a.name.localeCompare(b.name,"es");
  }).flatMap(item=>{
    const index=current.blocks.findIndex(block=>block.name===item.name);
    return Array.from({length:item.seats},()=>({name:item.name,color:seatPalette[index%seatPalette.length]}));
  });
  const seatRows=chamber==="Diputados"?[28,34,40,46,52,57]:[12,16,20,24];
  const seatRadii=chamber==="Diputados"?[65,98,131,164,197,230]:[95,140,185,230];
  const seatPositions=seatRows.flatMap((capacity,row)=>Array.from({length:capacity},(_,col)=>{const radius=seatRadii[row];const angle=Math.PI+(Math.PI*(col+0.5)/capacity);return {x:250+radius*Math.cos(angle),y:270+radius*Math.sin(angle)};})).sort((a,b)=>a.x-b.x||b.y-a.y);
  useEffect(()=>{
    let mounted=true;
    const load=async()=>{
      try{
        setLoading(true);setLoadError("");
        const pages=await Promise.all([1,2,3,4].map(async pagina=>{
          const response=await fetch("https://dipudata.com/api/legisladores?pagina="+pagina+"&limite=100");
          if(!response.ok)throw new Error("No se pudo consultar el directorio parlamentario.");
          return await response.json() as ParliamentApiPage;
        }));
        const all=pages.flatMap(page=>page.datos||[]);
        const unique=Array.from(new Map(all.map(person=>[person.camara+":"+person.slug,person])).values());
        if(mounted){setRoster(unique);if(unique.length===0)setLoadError("La fuente no devolvió integrantes.");}
      }catch(error){if(mounted)setLoadError(error instanceof Error?error.message:"No se pudo cargar el directorio.");}
      finally{if(mounted)setLoading(false);}
    };
    void load();
    return ()=>{mounted=false;};
  },[]);
  const chamberRoster=roster.filter(person=>person.camara===chamber);
  const districts=[...new Set(chamberRoster.map(person=>person.provincia))].sort((a,b)=>a.localeCompare(b,"es"));
  const blocks=[...new Set(chamberRoster.map(person=>person.bloque))].sort((a,b)=>a.localeCompare(b,"es"));
  const filtered=chamberRoster.filter(person=>(person.nombre+" "+person.provincia+" "+person.bloque).toLocaleLowerCase("es-AR").includes(query.toLocaleLowerCase("es-AR"))&&(district==="Todos"||person.provincia===district)&&(block==="Todos"||person.bloque===block));
  return <>
    <div className="congress-switch" role="tablist" aria-label="Seleccionar cámara">
      <button type="button" role="tab" aria-selected={chamber==="Diputados"} className={chamber==="Diputados"?"active":""} onClick={()=>{setChamber("Diputados");setQuery("");setDistrict("Todos");setBlock("Todos");}}>Diputados</button>
      <button type="button" role="tab" aria-selected={chamber==="Senadores"} className={chamber==="Senadores"?"active":""} onClick={()=>{setChamber("Senadores");setQuery("");setDistrict("Todos");setBlock("Todos");}}>Senado</button>
    </div>
    <div className="metric-grid"><Metric value={String(current.seats)} label="Bancas totales"/><Metric value={String(current.quorum)} label="Quórum reglamentario"/><Metric value={String(current.blocks.length)} label="Bloques registrados"/><Metric value={String(assigned)} label="Bancas distribuidas"/></div>
    <Panel title={chamber+" · composición por bloques"} tag={"CORTE "+congressSnapshot.asOf}>
      <p className="body-copy">Distribución institucional según los listados de cada Cámara. El bloque parlamentario es la pertenencia política actual para el trabajo legislativo y puede diferir del partido o alianza por el que la persona fue electa.</p>
      <div className="congress-seat-visual">
        <svg viewBox="0 0 500 305" role="img" aria-label={"Gráfico semicircular de las "+current.seats+" bancas de "+chamber+", coloreadas por bloque político"}>
          <path d="M20 270 A230 230 0 0 1 480 270" fill="none" stroke="#e5edf2" strokeWidth="2"/>
          {seatSequence.map((seat,index)=>{const point=seatPositions[index];return point?<circle key={seat.name+"-"+index} cx={point.x} cy={point.y} r={chamber==="Diputados"?3.7:5.2} fill={seat.color} stroke="#fff" strokeWidth="1"><title>{seat.name} · banca {index+1}</title></circle>:null;})}
          <text x="250" y="263" textAnchor="middle" fill="#244d68" fontSize="12" fontWeight="700">{chamber==="Diputados"?"CÁMARA DE DIPUTADOS":"SENADO DE LA NACIÓN"}</text>
          <text x="250" y="291" textAnchor="middle" fill="#72869a" fontSize="10">{current.seats} bancas · un punto por banca</text>
        </svg>
        <p>Gráfico esquemático: cada punto representa una banca y su color identifica el bloque parlamentario. No representa la ubicación física de cada legislador en el recinto.</p>
      </div>
      <div className="congress-block-groups">{blockGroups.map(group=><section className="congress-block-group" key={group.name}><div className="congress-block-group-heading"><b>{group.name}</b><span>{group.blocks.reduce((sum,item)=>sum+item.seats,0)} bancas</span></div><div className="congress-block-list">{group.blocks.map(item=><div className="congress-block" key={item.name}><div className="congress-block-heading"><b><i className="force-color" style={{background:item.color,display:"inline-block",marginRight:8}}/>{item.name}</b><span>{item.seats} {item.seats===1?"banca":"bancas"} · {(item.seats/current.seats*100).toLocaleString("es-AR",{maximumFractionDigits:1})}%</span></div><div className="congress-track"><i style={{width:(item.seats/current.seats*100)+"%",background:item.color}}/></div></div>)}</div></section>)}</div>
      <p className="method-note">Las categorías generales son una agrupación orientativa para facilitar la lectura; no constituyen interbloques formales ni anticipan acuerdos de votación. Los datos oficiales se mantienen desglosados por bloque.</p>
      <p className="method-note">Control de integridad: {assigned} de {current.seats} bancas distribuidas en el resumen ({assigned===current.seats?"suma conciliada":"la suma requiere revisión"}).</p>
      <div className="source-row"><div><b>{current.sourceLabel}</b><small>Fuente institucional de la composición por bloque.</small></div><a href={current.sourceUrl} target="_blank" rel="noreferrer">Consultar fuente oficial ↗</a></div>
    </Panel>
    <Panel title={"Directorio nominal · "+(chamber==="Diputados"?"Diputados":"Senadores")} tag={loading?"CARGANDO":String(filtered.length)+" INTEGRANTES"}>
      <p className="body-copy">Listado individual con distrito, bloque político vigente y período de mandato. La base está compilada desde los padrones y datos abiertos oficiales de ambas Cámaras; se indica su fecha de actualización y se enlaza cada ficha.</p>
      <div className="two-column">
        <div><label className="field-label" htmlFor="member-search">Buscar por nombre, distrito o fuerza</label><input id="member-search" className="text-input" value={query} onChange={event=>setQuery(event.target.value)} placeholder="Nombre, provincia o bloque…"/></div>
        <div><label className="field-label" htmlFor="member-district">Distrito</label><select id="member-district" className="text-input" value={district} onChange={event=>setDistrict(event.target.value)}><option>Todos</option>{districts.map(value=><option key={value}>{value}</option>)}</select></div>
        <div><label className="field-label" htmlFor="member-block">Bloque político</label><select id="member-block" className="text-input" value={block} onChange={event=>setBlock(event.target.value)}><option>Todos</option>{blocks.map(value=><option key={value}>{value}</option>)}</select></div>
      </div>
      {loading&&<p className="method-note">Consultando el padrón de 329 integrantes…</p>}
      {!loading&&loadError&&<div className="empty-state"><h3>No se pudo cargar el directorio completo</h3><p>{loadError} La composición por bloques sigue disponible arriba; podés consultar las nóminas oficiales.</p><div className="source-row"><a href="https://datos.hcdn.gob.ar/dataset/bloques-interbloques-e-integracion" target="_blank" rel="noreferrer">Datos abiertos de Diputados ↗</a><a href="https://www.senado.gob.ar/senadores/listados/listaSenadoRes" target="_blank" rel="noreferrer">Nómina oficial del Senado ↗</a></div></div>}
      {!loading&&!loadError&&<><div className="table-scroll"><table><thead><tr><th>Legislador/a</th><th>Distrito</th><th>Bloque político actual</th><th>Mandato</th><th>Ficha</th></tr></thead><tbody>{filtered.map(person=><tr key={person.camara+person.slug}><td><b>{person.nombre}</b></td><td>{person.provincia}</td><td>{person.bloque}</td><td>{person.mandato}</td><td><a href={person.url} target="_blank" rel="noreferrer">Ver ficha ↗</a></td></tr>)}</tbody></table></div>{filtered.length===0&&<p className="method-note">No hay integrantes que coincidan con esos filtros.</p>}</>}
      <p className="method-note">Directorio de DipuData, actualización declarada: 01/11/2026. La compilación identifica como fuentes primarias el padrón de Diputados y el padrón de Senadores, además de los datos abiertos de bloques de la HCDN. Verificar cambios posteriores en los portales oficiales. <a href="https://dipudata.com/datos" target="_blank" rel="noreferrer">Metodología y licencia CC BY 4.0 ↗</a>.</p>
      <div className="source-row"><div><b>Nómina oficial de Diputados</b><small>Listado de bloques e integrantes de la HCDN.</small></div><a href="https://datos.hcdn.gob.ar/dataset/bloques-interbloques-e-integracion" target="_blank" rel="noreferrer">Consultar datos abiertos ↗</a></div>
      <div className="source-row"><div><b>Nómina oficial del Senado</b><small>Listado de senadores en ejercicio y bloques.</small></div><a href="https://www.senado.gob.ar/senadores/listados/agrupados-por-bloques" target="_blank" rel="noreferrer">Consultar Senado ↗</a></div>
    </Panel>
    <div className="two-column">
      <Panel title="Cómo se integra el Congreso" tag="CONSTITUCIÓN NACIONAL"><div className="congress-facts"><div><b>Diputados</b><strong>257</strong><span>Representación según población. Mandatos de 4 años y renovación por mitades cada 2 años.</span></div><div><b>Senado</b><strong>72</strong><span>3 representantes por cada provincia y por CABA. Mandatos de 6 años y renovación por tercios cada 2 años.</span></div></div><p className="method-note">El quórum es la mayoría absoluta del total de miembros: 129 diputados y 37 senadores.</p></Panel>
      <Panel title="Elecciones legislativas 2025" tag="RENOVACIÓN PARCIAL"><div className="metric-grid"><Metric value="127" label="Bancas de Diputados renovadas"/><Metric value="24" label="Bancas de Senado renovadas"/></div><p className="body-copy">En 2025 se renovaron 127 bancas de Diputados en los 24 distritos y 24 bancas del Senado en 8 distritos. Resultados electorales y composición parlamentaria son conjuntos distintos.</p><a className="source-link" href="https://www.argentina.gob.ar/normativa/nacional/decreto-335-2025-412945/texto" target="_blank" rel="noreferrer">Decreto 335/2025 · distribución de cargos ↗</a></Panel>
    </div>
    <Panel title="Actividad parlamentaria y documentación" tag="PORTALES OFICIALES">
      <div className="source-row"><div><b>Diputados · votaciones nominales 2026</b><small>Estadísticas por legislador, bloque y distrito.</small></div><a href="https://votaciones.hcdn.gob.ar/estadisticas/2026" target="_blank" rel="noreferrer">Consultar votaciones ↗</a></div>
      <div className="source-row"><div><b>Diputados · datos abiertos</b><small>Bloques, interbloques e integración de la Cámara.</small></div><a href="https://datos.hcdn.gob.ar/dataset/bloques-interbloques-integracion" target="_blank" rel="noreferrer">Consultar datos abiertos ↗</a></div>
      <div className="source-row"><div><b>Senado · sesiones y votaciones</b><small>Versiones taquigráficas, sesiones y actividad parlamentaria.</small></div><a href="https://www.senado.gob.ar/" target="_blank" rel="noreferrer">Portal oficial del Senado ↗</a></div>
    </Panel>
    <p className="method-note">Actualización de bloques: {congressSnapshot.asOf}. Nómina individual con fecha de corte declarada 01/11/2026. La pertenencia a un bloque puede cambiar durante el mandato y no equivale necesariamente a la alianza electoral de origen.</p>
  </>;
}