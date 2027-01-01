/* Espacio por edad y sistema: referencias identificadas por genética;
   los criterios de planificación no se presentan como estándares oficiales. */
(function (root) {
  'use strict';
  const HYL = 'https://www.hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/Brown%20Alt/BRN%20ALT%20COM%20ENG.pdf';
  const HYL_CAGE = 'https://www.hyline.com/filesimages/Hy-Line-Products/Hy-Line-Product-PDFs/Brown/BRN%20STD%20ENG.pdf';
  const HDX = 'https://layinghens.hendrix-genetics.com/documents/980/Commercial_Management_guide_cage_EN_vs7.pdf';
  const ALT = 'https://layinghens.hendrix-genetics.com/documents/827/Management_Guide_Alternative_Housing_Systems_L0240-vs5.pdf';
  const HOT = 'https://layinghens.hendrix-genetics.com/documents/2034/Management_Guide_Hot_and_Tropical_Climate_EN_4.pdf';
  const HAR = 'https://www.babolnatetra.com/wp-content/uploads/2021/02/harco-cc-management-guide-eng.pdf';
  const names = {hyline:'Hy-Line Brown', dekalb:'DEKALB Brown', harco:'HARCO Negra'};
  const sources = {
    hyl:{name:'Hy-Line Brown, sistemas alternativos, p. 8',url:HYL+'#page=8'},
    hylCage:{name:'Hy-Line Brown, estándares 2025, p. 7',url:HYL_CAGE+'#page=7'},
    hdx:{name:'Hendrix Genetics, guía de manejo comercial, p. 16, 23 y 42',url:HDX},
    hdxAlt:{name:'Hendrix Genetics, guía de sistemas alternativos, densidad en postura',url:ALT},
    hot:{name:'Hendrix Genetics, guía para climas cálidos, pp. 36, 43 y 60',url:HOT},
    har:{name:'Bábolna Tetra HARCO, tabla 3 y producción',url:HAR},
    hylEarly:{name:'Planificación temprana (referencia Hendrix; no dato específico Hy-Line)',url:HDX},
    hylEstimate:{name:'Estimación de planificación a partir de referencias Hendrix y Hy-Line',url:HYL+'#page=8'},
    hotPlan:{name:'Objetivo de planificación en calor (referencia Hendrix, no estándar propio de la línea)',url:HOT}
  };
  const floor = (start, density, phase, source, reference) => ({start,density,phase,source,reference,system:'piso'});
  const cage = (start, cm2, phase, source, reference) => ({start,density:10000/cm2,cm2,phase,source,reference,system:'jaula'});
  function defaults(line) {
    return {crianza:'piso',postura:'piso',clima:'normal',traslado:line==='harco'?19:18,margen:0,areaCria:null,areaPostura:null};
  }
  function clean(line, input) {
    const d=defaults(line), c=input && typeof input==='object'?input:{};
    const bounded=(x,min,max,otherwise)=>Number.isFinite(Number(x)) && x!==null && x!=='' ? Math.max(min,Math.min(max,Number(x))):otherwise;
    const positive=x=>x!==null && x!=='' && Number.isFinite(Number(x)) && Number(x)>0?Number(x):null;
    return {crianza:c.crianza==='jaula'?'jaula':'piso',postura:c.postura==='jaula'?'jaula':'piso',clima:c.clima==='calor'?'calor':'normal',
      traslado:Math.round(bounded(c.traslado,15,19,d.traslado)),margen:bounded(c.margen,0,100,0),areaCria:positive(c.areaCria),areaPostura:positive(c.areaPostura)};
  }
  function plan(line, config) {
    line=names[line]?line:'hyline';
    const c=clean(line,config), hot=c.clima==='calor', end=(c.traslado-1)*7;
    let rearing;
    if(c.crianza==='piso') {
      if(line==='harco') rearing=[
        floor(0,20,'Cría','har','20–24 aves/m²'),floor(42,10,'Recría','har','10–12 aves/m²')
      ];
      else if(line==='dekalb') rearing=[
        floor(0,30,'Recepción y cría',hot?'hot':'hdx','30 aves/m²'),
        floor(14,20,'Inicio',hot?'hot':'hdx','20 aves/m²'),
        floor(35,hot?12:15,'Crecimiento',hot?'hot':'hdx',hot?'12 aves/m²':'15 aves/m²'),
        floor(70,hot?8:10,'Desarrollo',hot?'hot':'hdx',hot?'8 aves/m²':'10 aves/m²')
      ];
      else rearing=[
        floor(0,30,'Recepción y cría','hylEarly','30 aves/m² (referencia general)'),
        floor(14,20,'Inicio','hylEarly','20 aves/m² (referencia general)'),
        floor(35,15,'Crecimiento','hylEarly','15 aves/m² (referencia general)'),
        floor(70,15,'Desarrollo','hylEstimate','15 aves/m² (estimación; no tabla Hy-Line)'),
        floor(98,15,'Pre-traslado','hyl','15 aves/m² en semana 15'),
        floor(105,14,'Pre-traslado','hyl','14 aves/m² en semana 16'),
        floor(112,13,'Pre-traslado','hyl','13 aves/m² en semana 17'),
        floor(119,12,'Pre-traslado','hyl','12 aves/m² en semana 18')
      ];
    } else {
      if(line==='hyline') rearing=[
        cage(0,200,'Cría','hylCage','100–200 cm²/ave'),cage(21,310,'Recría','hylCage','310 cm²/ave')
      ];
      else if(line==='harco') rearing=[
        cage(0,200,'Cría','har','125–200 cm²/ave'),cage(42,400,'Recría','har','250–400 cm²/ave')
      ];
      else rearing=[
        cage(0,125,'Recepción y cría',hot?'hot':'hdx','125 cm²/ave'),
        cage(21,hot?250:220,'Inicio',hot?'hot':'hdx',hot?'250 cm²/ave':'220 cm²/ave'),
        cage(35,hot?300:220,'Crecimiento',hot?'hot':'hdx',hot?'300 cm²/ave':'220 cm²/ave'),
        cage(70,hot?400:350,'Desarrollo',hot?'hot':'hdx',hot?'400 cm²/ave':'350 cm²/ave')
      ];
    }
    // Alojamiento definitivo: the transfer date determines the housing, not the feeding phase.
    let production;
    if(c.postura==='jaula') {
      if(line==='hyline') production=cage(end,750,'Alojamiento definitivo','hylCage','490–750 cm²/ave; objetivo 750');
      else if(line==='harco') production=cage(end,750,'Alojamiento definitivo','har','750 cm²/ave como objetivo de mayor espacio');
      else production=cage(end,750,'Alojamiento definitivo','hdx','750 cm²/ave (jaula enriquecida, objetivo de planificación)');
    } else {
      if(line==='hyline') production=floor(end,hot?6:7,'Alojamiento definitivo',hot?'hotPlan':'hyl','Hy-Line: 7–9 aves/m²; '+(hot?'plan cálido: 6':'objetivo: 7'));
      else if(line==='harco') production=floor(end,hot?6:7,'Alojamiento definitivo',hot?'hotPlan':'har','HARCO: 7–8 aves/m²; '+(hot?'plan cálido: 6':'objetivo: 7'));
      else production=floor(end,hot?6:7,'Alojamiento definitivo',hot?'hot':'hdxAlt',hot?'6 aves/m² (clima cálido)':'7 aves/m² (piso sin slats; criterio de planificación)');
    }
    return [...rearing.filter(r=>r.start<end),production].sort((a,b)=>a.start-b.start).map((r,i,a)=>({...r,
      end:i<a.length-1?a[i+1].start-1:null,
      stage:r.start===end?'postura':'crianza',
      targetDensity:r.density/(1+c.margen/100)
    }));
  }
  const dayNum = iso => Date.parse(iso+'T00:00:00Z')/86400000;
  const dateAt = (iso,offset) => new Date(Date.parse(iso+'T00:00:00Z')+offset*86400000).toISOString().slice(0,10);
  const ageDays=(birth,today)=>Math.max(0,Math.round(dayNum(today)-dayNum(birth)));
  const roundUp=n=>Math.max(0,Math.ceil((n-1e-9)*100)/100);
  function calc(line, config, live, days) {
    const c=clean(line,config), rows=plan(line,c);
    const count=Math.max(0,Math.floor(Number(live)||0));
    const age=Math.max(0,Math.floor(Number(days)||0));
    const index=rows.findIndex(row=>row.end===null||age<=row.end);
    const active=rows[index], actual=active.stage==='crianza'?c.areaCria:c.areaPostura;
    const minimum=count/active.targetDensity;
    const capacity=actual===null?null:Math.floor(actual*active.targetDensity+1e-9);
    const required=rows.map(row=>roundUp(count/row.targetDensity));
    const nextIndex=rows.findIndex((row,i)=>i>index&&(row.stage!==active.stage||row.system!==active.system||row.targetDensity<active.targetDensity-1e-9));
    return {config:c,rows,live:count,age,index,active,actual,minimum:roundUp(minimum),capacity,actualDensity:actual===null?null:count/actual,
      shortfall:actual===null?null:roundUp(Math.max(0,minimum-actual)),over:capacity!==null && count>capacity,
      required,nextIndex,next:nextIndex===-1?null:rows[nextIndex]};
  }
  const api={defaults,clean,plan,calc,ageDays,dateAt,sources,names};
  if(typeof module!=='undefined' && module.exports) module.exports=api;
  if(!root || !root.document) return;
  root.PonedorasEspacio=api;

  const el=id=>document.getElementById(id);
  const fmt=(n,d=2)=>n===null?'—':Number(n).toLocaleString('es-PE',{minimumFractionDigits:0,maximumFractionDigits:d});
  const dateFmt=iso=>iso.split('-').reverse().join('/');
  let currentLoteId=null;
  function lot() { return typeof getLoteActivo==='function'?getLoteActivo():null; }
  function setValues(c) {
    for(const [key,id] of Object.entries({crianza:'esp-crianza',postura:'esp-postura',clima:'esp-clima',traslado:'esp-traslado',margen:'esp-margen',areaCria:'esp-area-cria',areaPostura:'esp-area-postura'})) el(id).value=c[key]??'';
  }
  function readValues(line) {
    return clean(line,{crianza:el('esp-crianza').value,postura:el('esp-postura').value,clima:el('esp-clima').value,
      traslado:el('esp-traslado').value,margen:el('esp-margen').value,areaCria:el('esp-area-cria').value,areaPostura:el('esp-area-postura').value});
  }
  function systemName(s) { return s==='jaula'?'Jaula':'Piso'; }
  function weekLabel(r) {
    const first=Math.floor(r.start/7)+1;
    return r.end===null?'Desde sem. '+first:(Math.floor(r.end/7)+1===first?'Sem. '+first:'Sem. '+first+'–'+(Math.floor(r.end/7)+1));
  }
  function render(useDraft=false) {
    const lote=lot(), ready=!!(lote&&lote.fechaInicio&&Number.isFinite(dayNum(lote.fechaInicio)));
    el('esp-sin-lote').hidden=ready;
    el('esp-con-lote').hidden=!ready;
    el('esp-resumen').hidden=!ready;
    if(!ready){currentLoteId=null;return;}
    const line=names[lote.linea]?lote.linea:'hyline';
    const saved=clean(line,lote.espacio);
    if(!useDraft||currentLoteId!==lote.id) {
      setValues(saved);
      currentLoteId=lote.id;
      el('esp-guardado').textContent='';
    }
    const config=useDraft?readValues(line):saved;
    const today=getFechaLocalHoy();
    const days=ageDays(lote.fechaInicio,today);
    const live=Math.max(0,Number(lote.avesIniciales)-Number(lote.avesMuertas||0));
    const x=calc(line,config,live,days), r=x.active;
    const isFuture=dayNum(lote.fechaInicio)>dayNum(today);
    el('esp-lote').textContent=lote.nombre+' · '+names[line];
    el('esp-edad').textContent=isFuture?'Fecha de inicio futura · Proyección al recibir el lote':('Semana '+(Math.floor(days/7)+1)+' · '+days+' días · '+fmt(live,0)+' aves vivas');
    el('esp-fase').textContent=r.phase+' · '+systemName(r.system);
    el('esp-objetivo').textContent=fmt(x.active.targetDensity)+' aves/m²';
    el('esp-necesaria').textContent=fmt(x.minimum)+' m²';
    el('esp-densidad').textContent=x.actualDensity===null?'—':fmt(x.actualDensity)+' aves/m²';
    el('esp-capacidad').textContent=x.capacity===null?'—':fmt(x.capacity,0)+' aves';
    el('esp-disponible').textContent=x.actual===null?'—':fmt(x.actual)+' m²';
    el('esp-falta').textContent=x.shortfall===null?'—':fmt(x.shortfall)+' m²';
    el('esp-referencia').textContent=r.reference+(config.margen?' · Incluye '+fmt(config.margen)+'% adicional de superficie.':'');
    el('esp-referencia-fuente').textContent=sources[r.source].name;
    el('esp-referencia-fuente').href=sources[r.source].url;
    el('esp-estado').className='esp-status '+(x.actual===null?'neutral':x.over?'bad':'good');
    el('esp-estado').textContent=x.actual===null?'Registra el área útil disponible para comparar con el objetivo.':
      x.over?'Por encima del objetivo: necesitas '+fmt(x.shortfall)+' m² adicionales o reducir la cantidad de aves.':
      'El área registrada cumple el objetivo de densidad. Revisa también ventilación, equipos, cama y bienestar.';
    const next=x.next;
    if(next){
      const fecha=dateAt(lote.fechaInicio,next.start);
      const change=next.stage!==r.stage||next.system!==r.system;
      el('esp-proximo').textContent=(change?'Alojamiento definitivo':'Próxima ampliación')+' · '+dateFmt(fecha)+' ('+Math.max(0,dayNum(fecha)-dayNum(today))+' días)';
      el('esp-proximo-area').textContent=fmt(x.required[x.nextIndex])+' m² de '+(next.system==='piso'?'piso útil':'superficie de jaula');
      if(change)el('esp-proximo-detalle').textContent='Área total prevista en el alojamiento definitivo, no suma a la de crianza.';
      else el('esp-proximo-detalle').textContent=x.actual===null?'Aumento sobre el objetivo actual: '+fmt(roundUp(Math.max(0,x.live/next.targetDensity-x.live/r.targetDensity)))+' m².':'Área adicional a habilitar sobre la registrada: '+fmt(roundUp(Math.max(0,x.live/next.targetDensity-x.actual)))+' m².';
    } else {
      el('esp-proximo').textContent='Alojamiento definitivo';
      el('esp-proximo-area').textContent='Sin próxima ampliación programada';
      el('esp-proximo-detalle').textContent='Reevalúa si cambia el ambiente, la cantidad de aves o el sistema.';
    }
    const body=el('esp-plan-body');
    body.replaceChildren();
    x.rows.forEach((row,i)=>{
      const tr=document.createElement('tr');
      if(i===x.index){tr.className='esp-current';tr.setAttribute('aria-current','true');}
      const rng=dateFmt(dateAt(lote.fechaInicio,row.start))+(row.end===null?' en adelante':' – '+dateFmt(dateAt(lote.fechaInicio,row.end)));
      const vals=[weekLabel(row)+(i===x.index?' · Actual':''),row.phase+' / '+systemName(row.system),rng,fmt(row.targetDensity),fmt(x.required[i]),row.reference];
      vals.forEach((val,j)=>{
        const td=document.createElement('td');td.textContent=val;
        if(j===5){td.appendChild(document.createElement('br'));const link=document.createElement('a');link.href=sources[row.source].url;link.textContent=sources[row.source].name;link.target='_blank';link.rel='noopener noreferrer';td.appendChild(link);}
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
    el('esp-clima-nota').textContent=config.clima==='calor'?
      (line==='dekalb'?'Se usa la guía Hendrix para clima cálido en las etapas aplicables. En jaulas de postura se mantiene el objetivo conservador de 750 cm².':
      'En piso definitivo se usa 6 aves/m² como referencia general de planificación en calor; no es un valor oficial específico de esta línea. En crianza, aumenta el margen si la ventilación y el comportamiento lo requieren.'):
      'Objetivo base: se elige el extremo de mayor espacio cuando la guía ofrece un rango. El margen adicional es una decisión de manejo.';
    // An indicator on the summary is based on the saved settings, not on an unsaved edit.
    const sx=calc(line,saved,live,days);
    el('esp-resumen-txt').textContent='Espacio objetivo: '+fmt(sx.minimum)+' m² ('+systemName(sx.active.system)+')'+
      (sx.actual===null?' · Falta registrar área':sx.over?' · Faltan '+fmt(sx.shortfall)+' m²':' · Área suficiente según objetivo');
    el('esp-resumen').classList.toggle('esp-risk',sx.over);
  }
  api.render=render;
  function save(){
    const lote=lot();if(!lote)return;
    const form=el('esp-config');
    if(!form.reportValidity())return;
    lote.espacio=readValues(lote.linea);
    guardarAppData();
    render();
    el('esp-guardado').textContent='Configuración guardada para este lote.';
  }
  function init() {
    const form=el('esp-config');
    if(!form)return;
    form.addEventListener('input',()=>{render(true);el('esp-guardado').textContent='Cambios sin guardar';});
    form.addEventListener('submit',event=>{event.preventDefault();save();});
  }
  // The existing inline script initializes lot data before DOMContentLoaded.
  document.addEventListener('DOMContentLoaded',()=>{init();render();});
})(typeof window!=='undefined'?window:null);
