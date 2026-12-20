/* Amar Nijer Civil App - project save prototype (browser localStorage).
   Schema v1, key "amarCivilProjects":
   { version:1,
     projects:[{id,name,created}],
     calculations:[{id,projectId,type,title,note,created,page,
                    inputs:[{label,value}], results:[text], summaryText}] }
   Android version will store the same shape permanently in Room. */
(function(){
  'use strict';
  var KEY='amarCivilProjects';
  function load(){
    try{
      var raw=localStorage.getItem(KEY);
      if(!raw)return{version:1,projects:[],calculations:[]};
      var d=JSON.parse(raw);
      if(!d||!Array.isArray(d.projects)||!Array.isArray(d.calculations))
        return{version:1,projects:[],calculations:[]};
      d.version=1;return d;
    }catch(e){return{version:1,projects:[],calculations:[]};}
  }
  function save(d){localStorage.setItem(KEY,JSON.stringify(d));}
  function uid(){return 'id-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);}
  function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){
    return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  function fmtDate(iso){
    var d=new Date(iso);if(isNaN(d))return'';
    return d.toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})+
      ', '+d.toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});
  }
  window.AmarProjects={KEY:KEY,load:load,save:save,uid:uid,esc:esc,fmtDate:fmtDate};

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
    var p=location.pathname.split('/').pop()||'';
    return p.replace(/\.html$/,'')||'calculator';
  }
  function pageTitle(){
    return cleanText(document.title.replace(/\s*-\s*Amar Nijer Civil App\s*$/,''));
  }

  /* ---------- modal UI (calculator pages only) ---------- */
  var CALC_PAGES=['footing','column','beam','slab','wall','paint','tiles','ceiling','partition','quick'];
  if(CALC_PAGES.indexOf(pageType())===-1)return;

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
    +'.amar-msg a{color:#1E40AF;font-weight:600}';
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
    titleEl.value=pageTitle();
    noteEl.value='';newName.value='';msg.innerHTML='';
    modal.hidden=false;
    (sel.value==='__new__'?newName:titleEl).focus();
  }
  function close(){modal.hidden=true;}
  btn.addEventListener('click',open);
  modal.querySelector('#amarCancel').addEventListener('click',close);
  modal.addEventListener('click',function(e){if(e.target===modal)close();});
  document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal.hidden)close();});

  modal.querySelector('#amarDoSave').addEventListener('click',function(){
    var d=load(),projectId=sel.value;
    if(projectId==='__new__'){
      var name=cleanText(newName.value);
      if(!name){msg.textContent='Give the new project a name first.';newName.focus();return;}
      var proj={id:uid(),name:name,created:new Date().toISOString()};
      d.projects.push(proj);projectId=proj.id;
    }
    var calc={
      id:uid(),projectId:projectId,type:pageType(),
      title:cleanText(titleEl.value)||pageTitle(),
      note:noteEl.value.trim(),
      created:new Date().toISOString(),
      page:location.pathname.split('/').pop()+(location.hash||''),
      inputs:captureInputs(),
      results:captureResults(),
      summaryText:captureSummary()
    };
    d.calculations.push(calc);
    try{save(d);}catch(e){
      msg.textContent='Could not save: browser storage is full or blocked. Export a backup from Projects and clear old data.';
      return;
    }
    msg.innerHTML='Saved. <a href="projects.html">Open Projects</a> or keep calculating.';
    btn.textContent='Saved ✓';
    setTimeout(function(){btn.textContent='Save to Project';},2200);
    refreshProjects();sel.value=projectId;syncNew();
  });
})();
