import { NextResponse } from "next/server";

const queries: Record<string,string> = {
  "Política nacional": "política Argentina OR Gobierno nacional OR Casa Rosada when:7d",
  "Elecciones 2027": "elecciones Argentina 2027 OR elecciones provinciales Argentina when:30d",
  "Congreso": "Congreso Argentina OR Diputados OR Senado Argentina when:7d",
};

function decodeXml(value:string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1")
    .replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi,(_,n)=>String.fromCodePoint(parseInt(n,16)))
    .replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">")
    .replace(/&quot;/g,'"').replace(/&apos;|&#39;/g,"'");
}

function tag(item:string,name:string) {
  const match=item.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+name+">","i"));
  return match?decodeXml(match[1].trim()):"";
}

export async function GET(request:Request) {
  const {searchParams}=new URL(request.url);
  const topic=searchParams.get("topic")||"Política nacional";
  const query=queries[topic]||queries["Política nacional"];
  const feed=new URL("https://news.google.com/rss/search");
  feed.searchParams.set("q",query);
  feed.searchParams.set("hl","es-419");
  feed.searchParams.set("gl","AR");
  feed.searchParams.set("ceid","AR:es-419");
  try {
    const response=await fetch(feed.toString(),{
      headers:{"User-Agent":"Mozilla/5.0 (compatible; EleccionesArgentina2027/1.0)","Accept":"application/rss+xml, application/xml, text/xml"},
      next:{revalidate:300},
    });
    if(!response.ok) return NextResponse.json({error:"Google News respondió con estado "+response.status,items:[]},{status:502});
    const xml=await response.text();
    const items=Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)).slice(0,15).map(match=>{
      const raw=match[1];
      const sourceMatch=raw.match(/<source(?:\s[^>]*)?>([\s\S]*?)<\/source>/i);
      return {
        title:tag(raw,"title"),
        link:tag(raw,"link"),
        source:sourceMatch?decodeXml(sourceMatch[1].trim()):"Medio de comunicación",
        published:tag(raw,"pubDate"),
      };
    }).filter(item=>item.title&&item.link);
    return NextResponse.json({items,updatedAt:new Date().toISOString()},{headers:{"Cache-Control":"s-maxage=300, stale-while-revalidate=600"}});
  } catch {
    return NextResponse.json({error:"No se pudo consultar Google News en este momento.",items:[]},{status:502});
  }
}
