(() => {
  'use strict';
  const clean = s => String(s || '').replace(/^\s*(?:[-*•–—]|\d+[.)])\s*/, '').trim();
  const unique = arr => [...new Map(arr.filter(Boolean).map(x => [String(x).toLocaleLowerCase('tr-TR'), x])).values()];
  const parseList = value => unique(String(value || '').split(/\r?\n|;/).map(clean));
  const parseRefs = value => String(value || '').split(/\r?\n/).map(x=>x.trim()).filter(Boolean).map(line => {
    const p=line.split('|').map(x=>x.trim());
    if(p.length===1 && /^https?:\/\//i.test(p[0])) return {title:p[0],publisher:'',url:p[0],date:''};
    return {title:p[0]||'',publisher:p[1]||'',url:p[2]||'',date:p[3]||''};
  }).filter(x=>x.url||x.title);
  const toJS = v => v && typeof v.toJS === 'function' ? v.toJS() : (Array.isArray(v)?v:[]);
  const mergeList = (data, listNames, bulkName) => {
    const bulk=parseList(data.get(bulkName)); if(!bulk.length) return data;
    const existingName=listNames.find(n=>data.has(n)) || listNames[0];
    return data.set(existingName, unique([...toJS(data.get(existingName)),...bulk]));
  };
  const init=()=>{
    if(!window.CMS || window.__PA_V29__) return;
    window.__PA_V29__=true;
    CMS.registerEventListener({name:'preSave',handler:({entry})=>{
      let d=entry.get('data');
      d=mergeList(d,['actors','main_actors'],'actors_bulk');
      d=mergeList(d,['concepts','key_concepts'],'concepts_bulk');
      d=mergeList(d,['tags','topics','thematic_tags'],'tags_bulk');
      d=mergeList(d,['related_countries','countries'],'related_countries_bulk');
      d=mergeList(d,['related_publications','related_slugs'],'related_publications_bulk');
      const refs=parseRefs(d.get('references_bulk'));
      if(refs.length){const n=['references','sources'].find(x=>d.has(x))||'references';d=d.set(n,[...toJS(d.get(n)),...refs].filter((x,i,a)=>a.findIndex(y=>(y.url||y.title)===(x.url||x.title))===i));}
      return entry.set('data',d);
    }});
  };
  const t=setInterval(()=>{init();if(window.__PA_V29__)clearInterval(t)},100);
  if(location.pathname.startsWith('/admin')) document.documentElement.classList.add('pa-admin-v29');
})();