/* NEXUS portfolio — UI, local assistant, accessible application windows. */
(() => {
  'use strict';
  const data = window.DGQ_DATA;
  const $ = (q, root=document) => root.querySelector(q);
  const $$ = (q, root=document) => [...root.querySelectorAll(q)];
  const esc = (v='') => String(v).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const icon = name => '<svg aria-hidden="true"><use href="#i-'+name+'"/></svg>';
  const modules = {
    profile:{title:'Identidad',icon:'user',path:'DGQ / IDENTITY',msg:'Has accedido al perfil de David. Aquí puedes conocer su historia, motivaciones e intereses.'},
    projects:{title:'Explorador de proyectos',icon:'projects',path:'DGQ / WORKSPACE',msg:'Explorador listo. Hay '+data.projects.length+' proyectos registrados; puedes filtrarlos y consultar su código.'},
    skills:{title:'Tecnologías',icon:'skills',path:'DGQ / TECH CORE',msg:'Inventario técnico cargado. Consulta los lenguajes, frameworks, bases de datos y herramientas de David.'},
    education:{title:'Formación académica',icon:'education',path:'DGQ / ACADEMY',msg:'Registro académico disponible. Incluye estudios, cursos y credenciales.'},
    experience:{title:'Experiencia profesional',icon:'experience',path:'DGQ / MISSION LOG',msg:'Historial de experiencia disponible: NTT Data y Tecnobit.'},
    contact:{title:'Canales de contacto',icon:'contact',path:'DGQ / COMMS',msg:'Canales de comunicación activos. Puedes consultar GitHub, LinkedIn y correo electrónico.'},
    terminal:{title:'Terminal NEXUS',icon:'terminal',path:'DGQ / LOCAL SHELL',msg:'Consola conectada. Escribe help para conocer los comandos disponibles.'}
  };
  const skillCount = data.skills.reduce((n,g)=>n+g.items.length,0);
  $('#project-count').textContent=String(data.projects.length).padStart(2,'0');
  $('#skill-count').textContent=String(skillCount).padStart(2,'0');
  $('#year').textContent=new Date().getFullYear();
  function store(key,value){try{localStorage.setItem(key,value);}catch(e){/* private browsing */}}
  function load(key){try{return localStorage.getItem(key);}catch(e){return null;}}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const boot=$('#boot');
  let bootTimer=null,bootDone=false;
  function endBoot(){
    if(bootDone)return;bootDone=true;clearInterval(bootTimer);$('#boot-progress').style.width='100%';
    boot.classList.add('done');try{sessionStorage.setItem('dgq-boot','yes');}catch(e){}
    setTimeout(()=>boot.hidden=true,reduced?0:360);
  }
  $('#skip-boot').addEventListener('click',endBoot);
  let alreadyBooted=false;try{alreadyBooted=sessionStorage.getItem('dgq-boot')==='yes';}catch(e){}
  if(reduced||alreadyBooted){boot.hidden=true;bootDone=true;}
  else {
    let count=0;const messages=['Activando núcleo holográfico...','Conectando el espacio 3D...','Cargando archivos del portfolio...','Módulos en línea.'];
    bootTimer=setInterval(()=>{count+=10;$('#boot-progress').style.width=count+'%';$('#boot-percent').textContent=String(count).padStart(2,'0')+'%';$('#boot-text').textContent=messages[Math.min(3,Math.floor(count/28))];if(count>=100)endBoot();},130);
  }
  function updateClock(){$('#clock').textContent=new Intl.DateTimeFormat('es-ES',{timeZone:'Europe/Madrid',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());}
  updateClock();setInterval(updateClock,15000);
  function setTheme(theme){
    const t=theme==='light'?'light':'dark';
    document.documentElement.dataset.theme=t;store('dgq-lab-theme',t);
    $('#theme').innerHTML=icon(t==='light'?'moon':'sun');
    $('#theme').setAttribute('aria-label',t==='light'?'Activar tema oscuro':'Activar tema claro');
  }
  setTheme(load('dgq-lab-theme')||'dark');
  function toggleTheme(){setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark');}
  $('#theme').addEventListener('click',toggleTheme);
  let speaking=false,toastTimer;
  function toast(message){
    clearTimeout(toastTimer);$('#toast').innerHTML=icon('logo')+'<span><strong>NEXUS</strong> · '+esc(message)+'</span>';$('#toast').hidden=false;
    toastTimer=setTimeout(()=>$('#toast').hidden=true,3200);
  }
  function announce(message,notify=true){
    $('#assistant-message').textContent=message;
    if(notify)toast(message);
    if(speaking&&'speechSynthesis' in window){
      try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(message);u.lang='es-ES';u.rate=1;u.pitch=.95;speechSynthesis.speak(u);}catch(e){}
    }
  }
  function toggleVoice(){
    if(!('speechSynthesis' in window)){toast('Este navegador no dispone de síntesis de voz.');return;}
    speaking=!speaking;$('#voice').setAttribute('aria-pressed',String(speaking));$('#voice').innerHTML=icon(speaking?'volume':'muted');$('#voice').title=speaking?'Desactivar voz de NEXUS':'Activar voz de NEXUS';$('#voice').setAttribute('aria-label',$('#voice').title);
    if(!speaking){speechSynthesis.cancel();toast('Voz desactivada.');}else announce('Voz activada. NEXUS a tu servicio.');
  }
  $('#voice').addEventListener('click',toggleVoice);

  const workspace=$('#workspace');
  const windows=new Map();
  let active=null,zCounter=10;
  const heading=(code,title,desc,counter='')=>'<div class="window-heading"><div><span class="eyebrow"><span class="tiny-line"></span>'+esc(code)+'</span><h2 tabindex="-1">'+esc(title)+'</h2><p>'+esc(desc)+'</p></div>'+(counter?'<span class="window-counter">'+esc(counter)+'</span>':'')+'</div>';
  const link=(url,txt,ic='external')=>'<a class="secondary-button" href="'+esc(url)+'"'+(url.startsWith('mailto:')?'':' target="_blank" rel="noopener noreferrer"')+'>'+icon(ic)+esc(txt)+'</a>';
  const chip=(text,type='')=>'<span class="chip '+type+'">'+esc(text)+'</span>';
  function profile(){
    return heading('ARCHIVO / 001','Sobre mí',data.role)
      +'<div class="profile-panel"><div class="profile-image"><img src="'+esc(data.photo)+'" alt="'+esc(data.name)+'"><div>'+esc(data.name)+'<br>'+esc(data.location)+'</div></div><div class="prose">'+data.about.map(p=>'<p>'+esc(p)+'</p>').join('')+'</div></div>';
  }
  const filters=['Todos',...new Set(data.projects.map(p=>p.category))];
  function projectCard(p,i){
    return '<article class="project" data-tag="'+esc(p.category)+'" data-search="'+esc([p.title,p.description,p.category,...p.tags].join(' ').toLowerCase())+'"><div class="project-cover"><img src="'+esc(p.image)+'" alt="'+esc(p.imageAlt)+'" loading="eager">'+chip(p.status,'status '+(p.status.toLowerCase().includes('desarrollo')?'progress':''))+'</div><div class="project-info"><div class="project-title-row"><h3>'+esc(p.title)+'</h3><span class="project-index">0'+(i+1)+' / '+esc(p.category)+'</span></div><p>'+esc(p.description)+'</p><div class="tags">'+p.tags.map(t=>chip(t)).join('')+'</div><div class="project-actions"><button class="secondary-button" data-preview="'+i+'">'+icon('image')+' Vista previa</button>'+link(p.url,'Código')+'</div></div></article>';
  }
  function projects(){
    return heading('MÓDULO / 01','Proyectos destacados','Explora las aplicaciones desarrolladas durante mi formación.','ARCHIVOS / '+String(data.projects.length).padStart(2,'0'))
      +'<div class="filterbar" aria-label="Filtros de proyectos">'+filters.map((f,i)=>'<button class="filter'+(i===0?' selected':'')+'" data-filter="'+esc(f)+'" aria-pressed="'+(i===0?'true':'false')+'">'+esc(f)+'</button>').join('')+'<label class="search">'+icon('search')+'<input type="search" aria-label="Buscar proyectos" placeholder="Buscar..."></label></div><div class="project-grid">'+data.projects.map(projectCard).join('')+'<p class="empty" hidden>No hay proyectos que coincidan con tu búsqueda.</p></div>';
  }
  function skills(){
    return heading('MÓDULO / 02','Stack tecnológico','Lenguajes, frameworks, herramientas y nivel de conocimiento.','STACK / '+skillCount)
      +'<div class="skill-categories">'+data.skills.map(g=>'<section class="skill-category-box"><h3>'+esc(g.category)+'<small>'+String(g.items.length).padStart(2,'0')+'</small></h3><div class="skill-items">'+g.items.map(s=>'<article class="skill-item"><strong>'+esc(s.name)+'</strong><span class="'+(s.level==='Básico'?'basic':'')+'">'+esc(s.level)+'</span></article>').join('')+'</div></section>').join('')+'</div>';
  }
  function entry(e){
    return '<article class="timeline-entry"><div class="timeline-meta"><span>'+esc(e.date)+'</span>'+(e.duration?chip(e.duration):'')+(e.badge?chip(e.badge,'status '+(e.badge.includes('Honor')?'honor':'')):'')+'</div><h3>'+esc(e.title)+'</h3><p class="company">'+esc(e.company)+'</p>'+(e.description?'<p>'+esc(e.description)+'</p>':'')+(e.responsibilities.length?'<ul>'+e.responsibilities.map(r=>'<li>'+esc(r)+'</li>').join('')+'</ul>':'')+(e.url?link(e.url,'Verificar credencial'):'')+'</article>';
  }
  function education(){
    return heading('MÓDULO / 03','Formación académica','Estudios, cursos y acreditaciones obtenidas.','REGISTROS / '+String(data.education.length).padStart(2,'0'))
      +'<h3 class="timeline-section-title">01 / ESTUDIOS</h3><div class="timeline-list">'+data.education.slice(0,3).map(entry).join('')+'</div><h3 class="timeline-section-title">02 / CURSOS Y CERTIFICACIONES</h3><div class="timeline-list">'+data.education.slice(3).map(entry).join('')+'</div>';
  }
  function experience(){
    return heading('MÓDULO / 05','Experiencia profesional','Prácticas y periodos formativos.','REGISTROS / '+String(data.experience.length).padStart(2,'0'))+'<div class="timeline-list">'+data.experience.map(entry).join('')+'</div>';
  }
  function contact(){
    return heading('MÓDULO / 06','Establecer contacto','Estoy abierto a nuevas oportunidades profesionales.','COMMS / ACTIVO')
      +'<div class="contact-list">'+data.contact.map((c,i)=>'<article class="contact-entry"><span class="contact-symbol">'+(i===0?'GH':i===1?'in':icon('contact'))+'</span><div><h3>'+esc(c.title)+'</h3><p>'+esc(c.description)+'</p></div><div class="actions">'+link(c.url,i===2?'Enviar email':'Visitar perfil',i===2?'contact':'external')+(i===2?'<button class="secondary-button subtle" data-copy="'+esc(c.description)+'">'+icon('copy')+' Copiar</button>':'')+'</div></article>').join('')+'</div><div class="location-card"><strong>'+esc(data.location)+'</strong>Estudiante de DAM · Disponible para nuevas oportunidades.</div>';
  }
  function preview(i){
    const p=data.projects[i];
    return heading('ARCHIVO / VISTA PREVIA',p.title,'Vista previa de la imagen del proyecto. El código y su documentación están en el repositorio.')
      +'<img class="preview-image" src="'+esc(p.image)+'" alt="'+esc(p.imageAlt)+'"><div class="preview-meta">'+chip(p.status,'status '+(p.status.includes('desarrollo')?'progress':''))+link(p.url,'Abrir repositorio')+'</div><p class="preview-description">'+esc(p.description)+'</p><div class="tags">'+p.tags.map(t=>chip(t)).join('')+'</div>'+(p.title==='Mini-Rogue'?'<p class="preview-description">Imagen conceptual ilustrativa, no es una captura del juego.</p>':'');
  }
  const terminalHistory=[];
  const terminalLines=[{type:'out',text:'NEXUS LOCAL SHELL [v2.0]'}, {type:'out',text:'Bienvenido al portfolio de '+data.name+'.\nAsistente local basado en comandos (sin servicios de IA externos).\nEscribe help para listar los comandos o ask para hacer una consulta.'}];
  function terminal(){
    return '<div class="terminal-head"><strong>NEXUS // CONSOLE</strong><span>CONEXIÓN LOCAL / SEGURA</span></div><div class="terminal-output" role="log" aria-live="polite" aria-label="Salida del terminal"></div><form class="terminal-form"><label for="terminal-input">visitante@nexus:~$</label><input id="terminal-input" type="text" autocomplete="off" spellcheck="false" aria-label="Comando de terminal" placeholder="help"><button type="submit">EJECUTAR ↵</button></form><div class="terminal-quick" aria-label="Comandos rápidos">'+['help','whoami','projects','skills','open projects','ask experiencia','clear'].map(c=>'<button type="button" data-command="'+c+'">'+c+'</button>').join('')+'</div>';
  }
  const renderers={profile,projects,skills,education,experience,contact,terminal};
  function renderTerminal(){
    const win=windows.get('terminal');if(!win)return;const out=$('.terminal-output',win);
    out.replaceChildren(...terminalLines.map(l=>{const p=document.createElement('p');p.className=l.type;p.textContent=l.type==='command'?'visitante@nexus:~$ '+l.text:l.text;return p;}));
    out.scrollTop=out.scrollHeight;
  }
  const aliases={perfil:'profile','sobre-mi':'profile',profile:'profile',proyectos:'projects',projects:'projects',habilidades:'skills',tecnologias:'skills',stack:'skills',skills:'skills',formacion:'education',education:'education',experiencia:'experience',experience:'experience',contacto:'contact',contact:'contact',terminal:'terminal'};
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
  const skillText=()=>data.skills.map(g=>g.category+': '+g.items.map(s=>s.name+' ('+s.level+')').join(', ')).join('\n');
  const projectText=()=>data.projects.map(p=>p.title+' — '+p.status+'\n  '+p.description+'\n  '+p.tags.join(', ')).join('\n');
  const educationText=()=>data.education.map(e=>e.title+' · '+e.company+' · '+e.date+(e.badge?' ('+e.badge+')':'')).join('\n');
  const experienceText=()=>data.experience.map(e=>e.company+' — '+e.title+' ('+e.duration+', '+e.date+')').join('\n');
  const contactText=()=>data.contact.map(c=>c.title+': '+(c.title==='Email'?c.description:c.url)).join('\n');
  const helpText='COMANDOS DISPONIBLES\nhelp                        Mostrar ayuda\nwhoami                      Perfil de David\nprojects / ls               Lista de proyectos\nskills                      Tecnologías\neducation                   Estudios y certificaciones\nexperience                  Experiencia profesional\ncontact / github            Canales de contacto\nopen <módulo>               Abrir una estación\nask <consulta>              Consultar datos del portfolio\ntheme                       Cambiar iluminación\nvoice                       Activar/desactivar voz\nstatus / date               Estado o fecha\nhome                        Volver al laboratorio\nclear                       Limpiar consola\n\nMódulos: profile, projects, skills, education, experience, contact, terminal.';
  function answer(q){
    const n=normalize(q);
    if(/reaction|yolo|opencv|barber|biblioteca|rogue/.test(n)){const p=data.projects.find(p=>n.includes(normalize(p.title))||n.includes(normalize(p.title).split(/[- ]/)[0])||p.tags.some(t=>normalize(t).includes('yolo')&&n.includes('yolo'))||p.tags.some(t=>normalize(t)==='opencv'&&n.includes('opencv')));if(p)return p.title+' — '+p.description+'\nTecnologías: '+p.tags.join(', ')+'\n'+p.url;}
    if(/experiencia|practica|tecnobit|ntt|trabaj/.test(n))return experienceText();
    if(/estudi|formacion|certific|dam|smr|matricula/.test(n))return educationText();
    if(/tecnolog|lenguaj|habilidad|stack|programa|java|kotlin|spring|sql/.test(n))return skillText();
    if(/contact|email|correo|linkedin|github/.test(n))return contactText();
    if(/proyecto|app|juego|desarroll/.test(n))return projectText();
    if(/quien|david|perfil|sobre|historia/.test(n))return data.name+'\n'+data.summary;
    return 'Puedo responder consultas sobre los datos del portfolio: proyectos, tecnologías, formación, experiencia y contacto. Prueba «ask proyectos» o «ask Reaction Lights».';
  }
  function runCommand(raw){
    const input=raw.trim();if(!input)return;terminalHistory.push(input);
    terminalLines.push({type:'command',text:input});
    const [cmd,...args]=normalize(input).split(/\s+/);let response='',type='out',after=null;
    switch(cmd){
      case 'help': case 'ayuda': response=helpText;break;
      case 'whoami': case 'perfil': response=data.name+'\n'+data.summary;break;
      case 'projects':case 'proyectos':case 'ls':response=projectText();break;
      case 'skills':case 'stack':case 'habilidades':response=skillText();break;
      case 'education':case 'formacion':response=educationText();break;
      case 'experience':case 'experiencia':response=experienceText();break;
      case 'contact':case 'contacto':response=contactText();break;
      case 'github':response=data.contact.find(c=>c.title==='GitHub').url;break;
      case 'ask':case 'pregunta':response=args.length?answer(args.join(' ')):'Uso: ask <consulta>. Ejemplo: ask proyectos';break;
      case 'open':case 'abrir':{const id=aliases[args.join('-')]||aliases[args[0]];if(id){response='Abriendo '+modules[id].title+'...';after=()=>openWindow(id);}else{type='error';response='Módulo desconocido. Usa help para consultar los módulos.';}break;}
      case 'theme':case 'tema':toggleTheme();response='Iluminación: '+(document.documentElement.dataset.theme==='light'?'clara':'oscura');break;
      case 'voice':case 'voz':toggleVoice();response=speaking?'Voz activada.':'Voz desactivada.';break;
      case 'status':response='Estado: operativo\n'+data.projects.length+' proyectos · '+skillCount+' tecnologías\n6 estaciones disponibles · NEXUS activo\nSin conexión a un servidor de IA.';break;
      case 'date':case 'fecha':response=new Intl.DateTimeFormat('es-ES',{dateStyle:'full',timeStyle:'short',timeZone:'Europe/Madrid'}).format(new Date());break;
      case 'home':case 'inicio':response='Volviendo al laboratorio.';after=()=>hideAll();break;
      case 'clear':case 'cls':terminalLines.length=0;break;
      default:type='error';response='Comando no encontrado: '+input+'. Escribe help.';
    }
    if(response)terminalLines.push({type,text:response});
    renderTerminal();if(after)after();
  }

  function buildWindow(id){
    const isPreview=id.startsWith('preview:');const i=isPreview?Number(id.slice(8)):-1;
    const def=isPreview?{title:data.projects[i].title,icon:'image',path:'DGQ / PREVIEW'}:modules[id];if(!def)return;
    const win=document.createElement('article');win.className='app-window'+(id==='terminal'?' terminal-window':isPreview?' preview-window':'');win.dataset.window=id;win.setAttribute('role','dialog');win.setAttribute('aria-label',def.title);
    win.innerHTML='<header class="window-bar"><span class="window-icon">'+icon(def.icon)+'</span><span class="window-title">'+esc(def.title)+'</span><span class="window-path">'+esc(def.path)+'</span><div class="window-controls"><button class="window-control" data-action="minimize" title="Minimizar" aria-label="Minimizar">'+icon('min')+'</button><button class="window-control" data-action="maximize" title="Maximizar" aria-label="Maximizar">'+icon('max')+'</button><button class="window-control" data-action="close" title="Cerrar" aria-label="Cerrar">'+icon('close')+'</button></div></header><div class="window-content'+(id==='terminal'?' terminal-content':'')+'">'+(isPreview?preview(i):renderers[id]())+'</div>';
    workspace.append(win);windows.set(id,win);
    win.addEventListener('pointerdown',()=>raise(id,false));
    win.addEventListener('click',e=>{
      const btn=e.target.closest('button');
      if(!btn)return;
      if(btn.dataset.action==='close')closeWindow(id);
      if(btn.dataset.action==='minimize')minimize(id);
      if(btn.dataset.action==='maximize')maximize(win,btn);
      if(btn.dataset.preview!==undefined)openWindow('preview:'+btn.dataset.preview);
      if(btn.dataset.copy)copyText(btn.dataset.copy);
      if(btn.dataset.command){runCommand(btn.dataset.command);if(active==='terminal')$('.terminal-form input',win).focus();}
    });
    attachDrag(win);
    if(id==='projects'){
      let category='Todos';const search=$('input[type=search]',win);
      const filter=()=>{const q=normalize(search.value);let n=0;$$('.project',win).forEach(p=>{p.hidden=!(category==='Todos'||p.dataset.tag===category)||!normalize(p.dataset.search).includes(q);if(!p.hidden)n++;});$('.empty',win).hidden=n>0;};
      $$('.filter',win).forEach(btn=>btn.addEventListener('click',()=>{category=btn.dataset.filter;$$('.filter',win).forEach(b=>{b.classList.toggle('selected',b===btn);b.setAttribute('aria-pressed',String(b===btn));});filter();}));
      search.addEventListener('input',filter);
    }
    if(id==='terminal'){
      renderTerminal();const form=$('.terminal-form',win),input=$('input',form);let hi=terminalHistory.length;
      form.addEventListener('submit',e=>{e.preventDefault();runCommand(input.value);input.value='';hi=terminalHistory.length;});
      input.addEventListener('keydown',e=>{if(e.key==='ArrowUp'){e.preventDefault();hi=Math.max(0,hi-1);input.value=terminalHistory[hi]||'';}if(e.key==='ArrowDown'){e.preventDefault();hi=Math.min(terminalHistory.length,hi+1);input.value=terminalHistory[hi]||'';}});
    }
    return win;
  }
  async function copyText(value){
    try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);}else{const t=document.createElement('textarea');t.value=value;t.style.position='fixed';t.style.opacity='0';document.body.append(t);t.select();const ok=document.execCommand('copy');t.remove();if(!ok)throw Error('copy');}toast('Dirección copiada al portapapeles.');}
    catch(e){toast('No se pudo copiar automáticamente. Selecciona la dirección para copiarla.');}
  }
  function maximize(win,btn){
    const on=win.classList.toggle('maximized');btn.title=on?'Restaurar tamaño':'Maximizar';btn.setAttribute('aria-label',btn.title);
  }
  function attachDrag(win){
    const bar=$('.window-bar',win);let d=null;
    bar.addEventListener('pointerdown',e=>{if(e.target.closest('button')||e.button!==0||win.classList.contains('maximized')||innerWidth<=570)return;const r=win.getBoundingClientRect(),p=workspace.getBoundingClientRect();d={x:e.clientX,y:e.clientY,left:r.left-p.left,top:r.top-p.top};bar.setPointerCapture(e.pointerId);win.style.transform='none';win.style.left=d.left+'px';win.style.top=d.top+'px';});
    bar.addEventListener('pointermove',e=>{if(!d)return;win.style.left=Math.max(0,Math.min(workspace.clientWidth-win.offsetWidth,d.left+e.clientX-d.x))+'px';win.style.top=Math.max(0,Math.min(workspace.clientHeight-48,d.top+e.clientY-d.y))+'px';});
    bar.addEventListener('pointerup',()=>d=null);bar.addEventListener('pointercancel',()=>d=null);
  }
  function raise(id,focus=true){
    const win=windows.get(id);if(!win||win.hidden)return;
    active=id;win.style.zIndex=String(++zCounter);
    if(focus){const target=id==='terminal'?$('input',win):$('h2',win);(target||$('.window-control',win))?.focus({preventScroll:true});}
    refresh();
  }
  function refresh(){
    const visible=[...windows.entries()].filter(([id,w])=>!w.hidden);
    if(!visible.length){active=null;workspace.hidden=true;window.NexusScene?.setFocus(null);}
    else{workspace.hidden=false;if(!active||!windows.has(active)||windows.get(active).hidden)active=visible.sort((a,b)=>Number(b[1].style.zIndex)-Number(a[1].style.zIndex))[0][0];window.NexusScene?.setFocus(active.startsWith('preview:')?'projects':active);}
    $$('.dock-button').forEach(b=>{const id=b.dataset.open;b.classList.toggle('open',windows.has(id));b.classList.toggle('active',active===id||(id==='projects'&&active?.startsWith('preview:')));b.setAttribute('aria-pressed',String(active===id));});
  }
  function openWindow(id,fromDock=false){
    if(!modules[id]&&!id.startsWith('preview:'))return;
    if(fromDock&&active===id&&windows.has(id)&&!windows.get(id).hidden){minimize(id);return;}
    const win=windows.get(id)||buildWindow(id);if(!win)return;
    workspace.hidden=false;win.hidden=false;raise(id);
    if(modules[id])announce(modules[id].msg,false);
  }
  function restoreFocus(){
    const top=active&&windows.get(active);if(top){raise(active,true);}else{$('.dock-button[data-open="projects"]')?.focus({preventScroll:true});}
  }
  function closeWindow(id){const win=windows.get(id);if(!win)return;win.remove();windows.delete(id);if(active===id)active=null;refresh();restoreFocus();}
  function minimize(id){const win=windows.get(id);if(!win)return;win.hidden=true;if(active===id)active=null;refresh();restoreFocus();}
  function hideAll(){windows.forEach(w=>w.hidden=true);active=null;refresh();window.NexusScene?.reset();restoreFocus();}
  document.addEventListener('click',e=>{const button=e.target.closest('[data-open]');if(!button)return;openWindow(button.dataset.open,button.classList.contains('dock-button'));});
  window.addEventListener('nexus:open',e=>openWindow(e.detail));
  window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!bootDone)endBoot();else if(active)closeWindow(active);}});
  window.addEventListener('resize',()=>{windows.forEach(w=>{if(w.classList.contains('maximized')||w.style.transform!=='none'||innerWidth<=570)return;w.style.left=Math.min(Math.max(0,parseFloat(w.style.left)||0),Math.max(0,workspace.clientWidth-w.offsetWidth))+'px';w.style.top=Math.min(Math.max(0,parseFloat(w.style.top)||0),Math.max(0,workspace.clientHeight-48))+'px';});});
  // Direct links to modules are supported without a router or server.
  let hash='';try{hash=normalize(decodeURIComponent(location.hash.slice(1)));}catch(e){/* ignore malformed fragment */}if(aliases[hash]){endBoot();openWindow(aliases[hash]);}
})();
