/* Amar Nijer Civil App - project save prototype (browser localStorage).
   Schema v1, key "amarCivilProjects":
   { version:1,
     projects:[{id,name,created}],
     calculations:[{id,projectId,type,title,note,created,page,
                    inputs:[{label,value}], steelHints:[{label,diameterMm}], drawings:[{title,svg}], results:[text], summaryText}] }
   Android version will store the same shape permanently in Room. */
(function(){
  'use strict';
  var KEY='amarCivilProjects';
  var memoryData=null;
  var storageBlocked=false;
  function emptyData(){return{version:1,projects:[],calculations:[]};}
  function load(){
    if(memoryData)return memoryData;
    try{
      var raw=window.localStorage.getItem(KEY);
      if(!raw)return emptyData();
      var d=JSON.parse(raw);
      if(!d||Object.prototype.toString.call(d.projects)!=='[object Array]'||Object.prototype.toString.call(d.calculations)!=='[object Array]')
        return emptyData();
      d.version=1;return d;
    }catch(e){
      storageBlocked=true;
      if(!memoryData)memoryData=emptyData();
      return memoryData;
    }
  }
  /* Returns true only if written to localStorage. If storage is blocked,
     keeps data in memory for this page and returns false so the UI can warn. */
  function save(d){
    try{
      window.localStorage.setItem(KEY,JSON.stringify(d));
      return true;
    }catch(e){
      storageBlocked=true;memoryData=d;
      return false;
    }
  }
  function uid(){return 'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function fmtDate(iso){
    var d=new Date(iso);if(isNaN(d.getTime()))return'';
    var months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    var hh=d.getHours(),mm=d.getMinutes();
    return d.getDate()+' '+months[d.getMonth()]+' '+d.getFullYear()+', '+(hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm;
  }
  window.AmarProjects={KEY:KEY,load:load,save:save,isStorageBlocked:function(){return storageBlocked;},uid:uid,esc:esc,fmtDate:fmtDate,snapshotHash:snapshotHash,captureSteelHints:captureSteelHints,captureDrawings:captureDrawings};

  /* ---------- capture current calculator ---------- */
  function visible(el){
    if(!el)return false;
    var n=el;
    while(n&&n!==document.body){
      if(n.hidden)return false;
      var cs=getComputedStyle(n);
      if(cs.display==='none'||cs.visibility==='hidden')return false;
      n=n.parentElement;
    }
    return true;
  }
  function cleanText(t){return String(t||'').replace(/\s+/g,' ').trim();}
  function labelFor(el){
    var lab=el.closest?el.closest('label'):null;
    if(lab){
      var clone=lab.cloneNode(true);
      clone.querySelectorAll('input,select,textarea,button').forEach(function(x){x.remove();});
      var t=cleanText(clone.textContent);
      if(t)return t;
    }
    if(el.id){
      var byFor=document.querySelector('label[for="'+el.id+'"]');
      if(byFor)return cleanText(byFor.textContent);
    }
    var prev=el.previousElementSibling;
    while(prev){
      var pt=cleanText(prev.textContent);
      if(pt&&pt.length<80)return pt;
      prev=prev.previousElementSibling;
    }
    return el.id||el.name||'Input';
  }
  function groupLabelFor(btn){
    var n=btn.parentElement;
    while(n&&n!==document.body){
      var sib=n.previousElementSibling;
      while(sib){
        if(/^H[1-4]$/.test(sib.tagName))return cleanText(sib.textContent).replace(/^\d+\s*/,'');
        var h=sib.querySelector?sib.querySelector('h2,h3'):null;
        if(h)return cleanText(h.textContent).replace(/^\d+\s*/,'');
        sib=sib.previousElementSibling;
      }
      n=n.parentElement;
    }
    return 'Choice';
  }
  function captureInputs(){
    var out=[],seen={};
    document.querySelectorAll('input,select,textarea').forEach(function(el){
      if(el.closest('#amarSaveModal'))return;
      if(el.type==='hidden'||el.type==='button'||el.type==='submit')return;
      if(!visible(el))return;
      var value;
      if(el.tagName==='SELECT'){
        var opt=el.options[el.selectedIndex];
        value=opt?cleanText(opt.textContent):el.value;
      }else if(el.type==='checkbox'||el.type==='radio'){
        value=el.checked?'On':'Off';
      }else{
        value=cleanText(el.value);
      }
      var label=labelFor(el);
      var key=label+'|'+value;
      if(seen[key])return;seen[key]=1;
      out.push({label:label,value:value});
    });
    /* selected chips / toggles (thickness, faces, type, finish, unit...) */
    document.querySelectorAll('button[aria-pressed="true"]').forEach(function(btn){
      if(btn.closest('#amarSaveModal'))return;
      if(!visible(btn))return;
      var label=groupLabelFor(btn),value=cleanText(btn.textContent);
      if(!value)return;
      var key=label+'|'+value;
      if(seen[key])return;seen[key]=1;
      out.push({label:label,value:value});
    });
    return out;
  }
  /* Structured steel diameter hints for report summary grouping.
     Generic: dia/diameter fields and selected diameter chips only. */
  function captureSteelHints(){
    var out=[],seen={};
    function add(label,dia){
      dia=parseFloat(dia);
      if(!isFinite(dia)||dia<=0)return;
      var key=label+'|'+dia;
      if(seen[key])return;seen[key]=1;
      out.push({label:label,diameterMm:dia});
    }
    document.querySelectorAll('input,select').forEach(function(el){
      if(el.closest('#amarSaveModal')||!visible(el))return;
      var label=labelFor(el);
      if(!/\bdia(?:meter)?\b/i.test(label))return;
      var value=el.tagName==='SELECT'
        ?(el.options[el.selectedIndex]?el.options[el.selectedIndex].textContent:el.value)
        :el.value;
      var m=String(value||'').match(/([\d.]+)/);
      if(m)add(label,m[1]);
    });
    document.querySelectorAll('button[aria-pressed="true"]').forEach(function(btn){
      if(btn.closest('#amarSaveModal')||!visible(btn))return;
      var m=cleanText(btn.textContent).match(/^([\d.]+)\s*mm$/i);
      if(!m)return;
      var wrap=btn.closest('[aria-label]');
      var label=wrap?wrap.getAttribute('aria-label'):'';
      if(/dia|diameter|steel/i.test(label)||btn.closest('#diaChips'))
        add(label||'Bar diameter',m[1]);
    });
    return out;
  }

  /* ---------- capture element diagram SVG(s) ---------- */
  var DRAWING_MAX_EACH=80000,DRAWING_MAX_TOTAL=160000,DRAWING_MAX_COUNT=3;
  function sanitizeSvgClone(svg){
    var clone=svg.cloneNode(true);
    var banned={SCRIPT:1,FOREIGNOBJECT:1,IFRAME:1,OBJECT:1,EMBED:1,LINK:1,META:1,IMAGE:1,USE:1,ANIMATE:1,SET:1,A:1};
    function clean(node){
      var children=Array.prototype.slice.call(node.childNodes||[]);
      children.forEach(function(child){
        if(child.nodeType===8){child.remove();return;}
        if(child.nodeType!==1)return;
        var tag=String(child.tagName||'').toUpperCase();
        if(banned[tag]){child.remove();return;}
        var attrs=Array.prototype.slice.call(child.attributes||[]);
        attrs.forEach(function(attr){
          var name=String(attr.name||'').toLowerCase();
          var val=String(attr.value||'');
          if(name.indexOf('on')===0||name==='href'||name==='xlink:href'||name==='id'||
             ((name==='style'||name==='fill'||name==='stroke')&&/url\s*\(|expression|javascript:/i.test(val)))
            child.removeAttribute(attr.name);
        });
        clean(child);
      });
    }
    clean(clone);
    var attrs=Array.prototype.slice.call(clone.attributes||[]);
    attrs.forEach(function(attr){
      var name=String(attr.name||'').toLowerCase();
      if(name.indexOf('on')===0||name==='id'||name==='style'||name==='class')
        clone.removeAttribute(attr.name);
    });
    clone.setAttribute('xmlns','http://www.w3.org/2000/svg');
    if(!clone.getAttribute('viewBox')){
      var w=parseFloat(clone.getAttribute('width'))||720;
      var h=parseFloat(clone.getAttribute('height'))||340;
      clone.setAttribute('viewBox','0 0 '+w+' '+h);
    }
    clone.removeAttribute('width');clone.removeAttribute('height');
    clone.setAttribute('preserveAspectRatio','xMidYMid meet');
    clone.setAttribute('role','img');
    return clone;
  }
  function captureDrawings(){
    var out=[],total=0;
    var nodes=document.querySelectorAll('.diagram svg, svg#svg');
    Array.prototype.forEach.call(nodes,function(svg){
      if(out.length>=DRAWING_MAX_COUNT||!visible(svg))return;
      if(!cleanText(svg.textContent)&&!svg.querySelector('path,rect,circle,line,polyline,polygon'))return;
      var title=cleanText(svg.getAttribute('aria-label')||'');
      if(!title){
        var wrap=svg.closest?svg.closest('.diagram'):null;
        var head=wrap&&wrap.previousElementSibling;
        title=head?cleanText(head.textContent):'';
      }
      if(!title)title=pageTitle()+' diagram';
      var markup;
      try{markup=new XMLSerializer().serializeToString(sanitizeSvgClone(svg));}
      catch(e){markup=sanitizeSvgClone(svg).outerHTML||'';}
      if(!markup||markup.length>DRAWING_MAX_EACH||total+markup.length>DRAWING_MAX_TOTAL)return;
      total+=markup.length;
      out.push({title:title,svg:markup});
    });
    return out;
  }
  /* fields in capture order, with element refs, for edit-restore matching */
  function fieldElements(){
    var out=[];
    document.querySelectorAll('input,select,textarea').forEach(function(el){
      if(el.closest('#amarSaveModal'))return;
      if(el.type==='hidden'||el.type==='button'||el.type==='submit')return;
      if(!visible(el))return;
      out.push({el:el,label:labelFor(el)});
    });
    return out;
  }
  function hashOf(str){
    var h=5381;for(var i=0;i<str.length;i++)h=((h<<5)+h+str.charCodeAt(i))>>>0;
    return h.toString(36);
  }
  function snapshotHash(projectId,title,inputs,results){
    return hashOf(JSON.stringify([projectId,title,inputs,results]));
  }
  function boxText(el){
    var clone=el.cloneNode(true);
    clone.querySelectorAll('.calc-toggle,button').forEach(function(x){x.remove();});
    /* walk text nodes; block elements and <br> become line breaks, so hidden
       .calc-steps steps are captured even though collapsed on screen */
    var out=[];
    (function walk(node){
      node.childNodes.forEach(function(n){
        if(n.nodeType===3){out.push(n.textContent);}
        else if(n.nodeType===1){
          if(n.tagName==='BR'){out.push('\n');return;}
          var block=/^(DIV|P|LI|TR|H[1-6])$/.test(n.tagName);
          if(block)out.push('\n');
          walk(n);
          if(block)out.push('\n');
        }
      });
    })(clone);
    return out.join('').split('\n').map(cleanText).filter(Boolean).join('\n');
  }
  function captureResults(){
    var out=[];
    document.querySelectorAll('.secres').forEach(function(el){
      if(!visible(el))return;
      var t=boxText(el);
      if(t)out.push(t);
    });
    return out;
  }
  function captureSummary(){
    var parts=[];
    var res=document.getElementById('results');
    if(res&&visible(res)){var t=boxText(res);if(t)parts.push(t);}
    var steps=document.getElementById('steps');
    if(steps){var s=boxText(steps);if(s)parts.push(s);}
    var note=document.getElementById('summaryNote');
    if(note&&cleanText(note.textContent))parts.push(cleanText(note.textContent));
    return parts.join('\n');
  }
  function pageType(){
    var p=String((window.location&&location.pathname)||'').split('/').pop()||'';
    return p.replace(/\.html$/,'')||'calculator';
  }
  function pageTitle(){
    return cleanText(document.title.replace(/\s*-\s*Amar Nijer Civil App\s*$/,''));
  }

  /* ---------- modal UI (calculator pages only) ---------- */
  var CALC_PAGES=['footing','column','beam','slab','wall','paint','tiles','ceiling','partition','quick'];
  if(CALC_PAGES.indexOf(pageType())===-1)return;
  if(!document.body||!document.head)return;
  try{

  var css=''
    +'#amarSaveBtn{position:fixed;right:14px;bottom:14px;z-index:900;min-height:52px;padding:12px 18px;'
    +'background:#1E40AF;color:#fff;border:1.5px solid #1C1917;border-radius:4px;'
    +'font-family:"IBM Plex Sans",system-ui,sans-serif;font-size:15px;font-weight:600;cursor:pointer;'
    +'box-shadow:3px 3px 0 #1C1917}'
    +'#amarSaveBtn:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #1C1917}'
    +'#amarSaveModal{position:fixed;inset:0;z-index:1000;background:rgba(28,25,23,.55);'
    +'display:flex;align-items:flex-end;justify-content:center;padding:0}'
    +'#amarSaveModal[hidden]{display:none!important}'
    +'.amar-sheet{background:#FAF7F0;border:1.5px solid #1C1917;box-shadow:4px 4px 0 #1C1917;'
    +'width:100%;max-width:560px;max-height:92vh;overflow:auto;padding:18px 16px 22px;'
    +'font-family:"IBM Plex Sans",system-ui,sans-serif;color:#1C1917}'
    +'@media(min-width:640px){#amarSaveModal{align-items:center;padding:16px}}'
    +'.amar-sheet h2{font-size:13px;letter-spacing:.12em;margin:0 0 4px;border-bottom:1.5px solid #1C1917;padding-bottom:6px}'
    +'.amar-sheet .amar-sub{font-size:13px;color:#57534E;margin:6px 0 14px;line-height:1.5}'
    +'.amar-sheet label{display:block;font-size:12px;color:#57534E;letter-spacing:.04em;margin-top:12px}'
    +'.amar-sheet input,.amar-sheet select,.amar-sheet textarea{width:100%;margin-top:5px;padding:11px 10px;'
    +'font-size:16px;font-family:"IBM Plex Mono",monospace;color:#1C1917;background:#fff;'
    +'border:1.5px solid #1C1917;border-radius:3px;min-height:48px;box-sizing:border-box}'
    +'.amar-sheet textarea{min-height:76px;font-family:"IBM Plex Sans",system-ui,sans-serif}'
    +'.amar-actions{display:flex;gap:10px;margin-top:18px}'
    +'.amar-actions button{flex:1;min-height:52px;border:1.5px solid #1C1917;border-radius:4px;'
    +'font-size:15px;font-weight:600;cursor:pointer;box-shadow:2px 2px 0 #1C1917;background:#fff;color:#1C1917}'
    +'.amar-actions .amar-primary{background:#1E40AF;color:#fff}'
    +'.amar-msg{margin-top:12px;font-size:14px;line-height:1.5}'
    +'.amar-msg a{color:#1E40AF;font-weight:600}'
    +'.amar-actions button[disabled]{opacity:.55;cursor:wait}'
    +'#amarEditBanner{position:fixed;left:14px;bottom:14px;z-index:900;max-width:min(78vw,430px);'
    +'background:#FEF08A;color:#1C1917;border:1.5px solid #1C1917;box-shadow:3px 3px 0 #1C1917;'
    +'padding:10px 12px;font-family:"IBM Plex Sans",system-ui,sans-serif;font-size:13.5px;line-height:1.5}'
    +'#amarEditBanner button{margin-left:8px;border:1.5px solid #1C1917;background:#fff;'
    +'font-weight:600;cursor:pointer;padding:4px 10px;min-height:36px}';
  var style=document.createElement('style');style.textContent=css;document.head.appendChild(style);

  var btn=document.createElement('button');
  btn.id='amarSaveBtn';btn.type='button';btn.textContent='Save to Project';
  document.body.appendChild(btn);

  var modal=document.createElement('div');
  modal.id='amarSaveModal';modal.hidden=true;
  modal.innerHTML=''
    +'<div class="amar-sheet" role="dialog" aria-modal="true" aria-label="Save calculation to project">'
    +'<h2>SAVE TO PROJECT</h2>'
    +'<p class="amar-sub">This calculation, its inputs, full calculation steps and your note '
    +'will be saved in this browser. Export a JSON backup from Projects to keep it safe.</p>'
    +'<label>Project<select id="amarProjectSelect"></select></label>'
    +'<label id="amarNewProjectWrap" hidden>New project name'
    +'<input id="amarNewProject" type="text" placeholder="e.g. 3-storey building, Ashulia"></label>'
    +'<label>Calculation title<input id="amarTitle" type="text"></label>'
    +'<label>Your note (grid / location / reminder)'
    +'<textarea id="amarNote" placeholder="e.g. Grid B-3 footing, check depth later"></textarea></label>'
    +'<div class="amar-actions"><button type="button" id="amarCancel">Cancel</button>'
    +'<button type="button" id="amarDoSave" class="amar-primary">Save calculation</button></div>'
    +'<div class="amar-msg" id="amarMsg"></div>'
    +'</div>';
  document.body.appendChild(modal);

  var sel=modal.querySelector('#amarProjectSelect');
  var newWrap=modal.querySelector('#amarNewProjectWrap');
  var newName=modal.querySelector('#amarNewProject');
  var titleEl=modal.querySelector('#amarTitle');
  var noteEl=modal.querySelector('#amarNote');
  var msg=modal.querySelector('#amarMsg');
  var doSaveBtn=modal.querySelector('#amarDoSave');
  var editCtx=null,saveInFlight=false,copyConfirmedFor=null,lastSavedHash=null;
  try{editCtx=JSON.parse(sessionStorage.getItem('amarEditCalc')||'null');}catch(e){editCtx=null;}
  if(editCtx&&editCtx.pageBase!==pageType())editCtx=null;

  function refreshProjects(){
    var d=load();
    sel.innerHTML='';
    d.projects.forEach(function(p){
      var o=document.createElement('option');o.value=p.id;o.textContent=p.name;sel.appendChild(o);
    });
    var o=document.createElement('option');o.value='__new__';o.textContent='+ New project';sel.appendChild(o);
    if(!d.projects.length)sel.value='__new__';
    syncNew();
  }
  function syncNew(){newWrap.hidden=sel.value!=='__new__';}
  sel.addEventListener('change',syncNew);

  function open(){
    refreshProjects();
    copyConfirmedFor=null;doSaveBtn.disabled=false;
    doSaveBtn.textContent=editCtx?'Update calculation':'Save calculation';
    if(editCtx){
      sel.value=editCtx.projectId;syncNew();
      titleEl.value=editCtx.title||pageTitle();
      noteEl.value=editCtx.note||'';
      msg.innerHTML='Editing a saved calculation. Saving updates it in place, no duplicate is created.';
    }else{
      titleEl.value=pageTitle();noteEl.value='';msg.innerHTML='';
    }
    newName.value='';
    modal.hidden=false;
    (sel.value==='__new__'?newName:titleEl).focus();
  }
  function close(){modal.hidden=true;}
  btn.addEventListener('click',open);
  modal.querySelector('#amarCancel').addEventListener('click',close);
  modal.addEventListener('click',function(e){if(e.target===modal)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)close();});

  doSaveBtn.addEventListener('click',function(){
    if(saveInFlight)return;
    var inputs=captureInputs(),results=captureResults(),steelHints=captureSteelHints(),drawings=captureDrawings();
    var title=cleanText(titleEl.value)||pageTitle();
    var d=load(),projectId=sel.value;
    if(projectId==='__new__'){
      var name=cleanText(newName.value);
      if(!name){msg.textContent='Give the new project a name first.';newName.focus();return;}
      var proj={id:uid(),name:name,created:new Date().toISOString()};
      d.projects.push(proj);projectId=proj.id;
    }
    var hash=snapshotHash(projectId,title,inputs,results);
    /* duplicate guard: identical snapshot already saved in this project */
    if(!editCtx&&copyConfirmedFor!==hash){
      var dup=d.calculations.some(function(c){
        return c.projectId===projectId&&
          snapshotHash(c.projectId,c.title,c.inputs||[],c.results||[])===hash;
      });
      if(dup||lastSavedHash===hash){
        copyConfirmedFor=hash;
        doSaveBtn.textContent='Save as copy anyway';
        msg.innerHTML='Already saved: an identical calculation (same project, title, '
          +'inputs and results) exists. Change something, or tap '
          +'<b>Save as copy anyway</b> if you really want a second copy.';
        return;
      }
    }
    saveInFlight=true;doSaveBtn.disabled=true;
    doSaveBtn.textContent=editCtx?'Updating…':'Saving…';
    var now=new Date().toISOString();
    if(editCtx){
      var existing=null;for(var ci=0;ci<d.calculations.length;ci++){if(d.calculations[ci].id===editCtx.calcId){existing=d.calculations[ci];break;}}
      if(existing){
        existing.projectId=projectId;existing.title=title;
        existing.note=noteEl.value.trim();existing.type=pageType();
        existing.page=location.pathname.split('/').pop()+(location.hash||'');
        existing.inputs=inputs;existing.steelHints=steelHints;existing.drawings=drawings;existing.results=results;
        existing.summaryText=captureSummary();existing.updated=now;
      }else{editCtx=null;}
    }
    if(!editCtx){
      d.calculations.push({
        id:uid(),projectId:projectId,type:pageType(),title:title,
        note:noteEl.value.trim(),created:now,
        page:location.pathname.split('/').pop()+(location.hash||''),
        inputs:inputs,steelHints:steelHints,drawings:drawings,results:results,summaryText:captureSummary()
      });
    }
    var savedOk=false;
    try{savedOk=save(d);}catch(e){savedOk=false;}
    if(!savedOk){
      saveInFlight=false;doSaveBtn.disabled=false;
      doSaveBtn.textContent='Try save again';
      msg.innerHTML='<b>Browser storage is blocked in this view.</b> This calculation is held only in this page memory and will NOT appear in Projects. Open this calculator in Chrome, redo/save there, and use the same browser for Projects and export.';
      lastSavedHash=hash;
      return;
    }
    lastSavedHash=hash;copyConfirmedFor=null;
    var wasEdit=!!editCtx;
    if(editCtx){
      try{sessionStorage.removeItem('amarEditCalc');}catch(e){}
      editCtx=null;
      var banner=document.getElementById('amarEditBanner');
      if(banner)banner.remove();
      btn.textContent='Save to Project';
    }
    saveInFlight=false;doSaveBtn.disabled=false;
    close();
    btn.textContent=wasEdit?'Updated ✓':'Saved ✓';
    setTimeout(function(){btn.textContent='Save to Project';},2200);
  });

  /* ---------- edit restore ---------- */
  function restoreForEdit(){
    if(!editCtx)return;
    var saved=editCtx.inputs||[];
    /* chips first: they show/hide fields and unit toggle converts values;
       saved field values are then written in the saved unit system */
    var chipInputs=saved.filter(function(x){
      return document.querySelectorAll('button[aria-pressed]').length&&
        Array.prototype.some.call(document.querySelectorAll('button[aria-pressed]'),function(b){
          return visible(b)&&groupLabelFor(b)===x.label&&cleanText(b.textContent)===x.value;
        });
    });
    chipInputs.forEach(function(x){
      Array.prototype.forEach.call(document.querySelectorAll('button[aria-pressed]'),function(b){
        if(visible(b)&&groupLabelFor(b)===x.label&&cleanText(b.textContent)===x.value
           &&b.getAttribute('aria-pressed')!=='true')b.click();
      });
    });
    /* fields matched by label + occurrence order among same-label fields */
    var fields=fieldElements(),used={};
    saved.forEach(function(x){
      var idx=used[x.label]||0;
      var matches=fields.filter(function(f){return f.label===x.label;});
      var f=matches[idx];
      if(!f)return;
      used[x.label]=idx+1;
      var el=f.el;
      if(el.tagName==='SELECT'){
        for(var i=0;i<el.options.length;i++){
          if(cleanText(el.options[i].textContent)===x.value||el.options[i].value===x.value){
            el.selectedIndex=i;break;
          }
        }
      }else if(el.type==='checkbox'||el.type==='radio'){
        el.checked=(x.value==='On');
      }else{
        el.value=x.value;
      }
      el.dispatchEvent(new Event('input',{bubbles:true}));
      el.dispatchEvent(new Event('change',{bubbles:true}));
    });
    btn.textContent='Update saved calculation';
    var banner=document.createElement('div');
    banner.id='amarEditBanner';
    banner.innerHTML='Editing saved calculation <b>'+esc(editCtx.title||'')+'</b>. '
      +'Values restored as saved; some chip choices may need checking. '
      +'Saving updates it, no duplicate.'
      +'<button type="button" id="amarEditCancel">Cancel edit</button>';
    document.body.appendChild(banner);
    banner.querySelector('#amarEditCancel').addEventListener('click',function(){
      try{sessionStorage.removeItem('amarEditCalc');}catch(e){}
      editCtx=null;banner.remove();btn.textContent='Save to Project';
    });
  }
  if(editCtx){
    if(document.readyState==='loading')
      document.addEventListener('DOMContentLoaded',function(){setTimeout(restoreForEdit,250);});
    else setTimeout(restoreForEdit,250);
  }
  }catch(e){
    /* Save-button/modal injection failed; AmarProjects export above still
       works, and the calculator page itself must keep working. */
  }
})();
