export const revalidate = 1800;

type NewsItem = { title:string; url:string; source:string; publishedAt:string; query:string };

function decodeXml(value:string) {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1")
    .replace(/<[^>]+>/g,"")
    .replace(/&amp;/g,"&")
    .replace(/&quot;/g,'"')
    .replace(/&#39;|&apos;/g,"'")
    .replace(/&lt;/g,"<")
    .replace(/&gt;/g,">")
    .trim();
}

function tag(item:string,name:string) {
  const match=item.match(new RegExp("<"+name+"(?:\\s[^>]*)?>([\\s\\S]*?)</"+name+">","i"));
  return match?decodeXml(match[1]):"";
}

export async function GET() {
  const searches=[
    "elecciones Argentina 2027",
    "calendario elecciones provinciales 2027 Argentina",
    "reforma electoral Argentina 2027",
    "encuestas presidenciales Argentina 2027"
  ];
  const feeds=await Promise.all(searches.map(async query=>{
    const url="https://news.google.com/rss/search?q="+encodeURIComponent(query)+"&hl=es-419&gl=AR&ceid=AR:es-419";
    try{
      const response=await fetch(url,{headers:{"User-Agent":"EleccionesArgentina2027/1.0 (public electoral information project)"},next:{revalidate:1800}});
      if(!response.ok)return [];
      const xml=await response.text();
      return Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)).map(match=>{
        const item=match[1];
        const sourceMatch=item.match(/<source(?:\s[^>]*)?>([\s\S]*?)<\/source>/i);
        return {
          title:tag(item,"title"),
          url:tag(item,"link"),
          source:sourceMatch?decodeXml(sourceMatch[1]):"Fuente periodística",
          publishedAt:tag(item,"pubDate"),
          query
        } satisfies NewsItem;
      }).filter(item=>item.title&&item.url);
    }catch{return [];}
  }));
  const unique=new Map<string,NewsItem>();
  for(const item of feeds.flat())if(!unique.has(item.url))unique.set(item.url,item);
  const items=Array.from(unique.values()).sort((a,b)=>new Date(b.publishedAt).getTime()-new Date(a.publishedAt).getTime()).slice(0,30);
  return Response.json({items,updatedAt:new Date().toISOString(),provider:"Google News RSS",queries:searches});
}
