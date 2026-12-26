(function (global) {
  'use strict';
  const AT = (global.AstralTarot = global.AstralTarot || {});
  const HISTORY_KEY = 'astral_tarot_history_v1';
  const SETTINGS_KEY = 'astral_tarot_settings_v1';
  const DEFAULT_SETTINGS = { theme:'parchment', includeReversed:true, soundEnabled:true, aiProvider:'gemini', aiApiKey:'', aiEndpoint:'https://api.openai.com/v1/chat/completions', aiModel:'gemini-2.5-flash' };
  let client = null, user = null, cloudHistory = [], cloudReady = false;
  function safeParse(raw, fallback) { try { return raw ? JSON.parse(raw) : fallback; } catch(e) { return fallback; } }
  function localHistory() { const v=safeParse(localStorage.getItem(HISTORY_KEY),[]); return Array.isArray(v)?v:[]; }
  function writeLocal(list) { try { localStorage.setItem(HISTORY_KEY,JSON.stringify(list.slice(0,40))); } catch(e) {} }
  function getSettings() { return Object.assign({},DEFAULT_SETTINGS,safeParse(localStorage.getItem(SETTINGS_KEY),{})); }
  function saveSettings(partial) { const next=Object.assign({},getSettings(),partial); try { localStorage.setItem(SETTINGS_KEY,JSON.stringify(next)); } catch(e) {} return next; }
  function activeHistory() { return user && cloudReady ? cloudHistory.slice() : localHistory(); }
  async function saveCloud(reading) {
    if (!client || !user) return;
    const now=new Date().toISOString();
    const {error}=await client.from('tarot_records').upsert({id:String(reading.id),user_id:user.id,record:reading,created_at:new Date(reading.createdAt || Date.now()).toISOString(),updated_at:now},{onConflict:'id'});
    if(error) throw error;
    const i=cloudHistory.findIndex(x=>String(x.id)===String(reading.id));
    if(i>=0) cloudHistory[i]=reading; else cloudHistory.unshift(reading);
  }
  async function loadCloud() {
    if(!client || !user) { cloudReady=false; cloudHistory=[]; return []; }
    const {data,error}=await client.from('tarot_records').select('id,record,created_at,updated_at').eq('user_id',user.id).order('created_at',{ascending:false});
    if(error) throw error;
    cloudHistory=(data||[]).map(row=>row.record).filter(Boolean);
    cloudReady=true; return cloudHistory.slice();
  }
  AT.Storage = {
    initCloud: async function(supabaseClient) {
      client=supabaseClient;
      const {data,error}=await client.auth.getSession(); if(error) throw error;
      user=data.session ? data.session.user : null;
      if(user) await loadCloud();
      client.auth.onAuthStateChange(function(_event,session){
        user=session ? session.user : null;
        if(user) { setTimeout(function(){loadCloud().then(function(){document.dispatchEvent(new CustomEvent('tarot-cloud-ready'));}).catch(function(e){console.error('Tarot cloud load failed',e);});},0); }
        else { cloudReady=false; cloudHistory=[]; document.dispatchEvent(new CustomEvent('tarot-cloud-ready')); }
      });
      return user;
    },
    getUser: function(){return user;},
    getClient: function(){return client;},
    getHistory: function(){return activeHistory();},
    getLocalHistory: function(){return localHistory();},
    refreshCloud: loadCloud,
    importLocalToCloud: async function(){
      if(!user) throw new Error('請先登入');
      const local=localHistory(); if(!local.length) return 0;
      const existing=new Set(cloudHistory.map(x=>String(x.id)));
      const rows=local.filter(x=>!existing.has(String(x.id))).map(x=>({id:String(x.id),user_id:user.id,record:x,created_at:new Date(x.createdAt||Date.now()).toISOString(),updated_at:new Date().toISOString()}));
      if(rows.length){ const {error}=await client.from('tarot_records').upsert(rows,{onConflict:'id'}); if(error) throw error; }
      await loadCloud(); return rows.length;
    },
    getSettings:getSettings, saveSettings:saveSettings,
    saveReading:function(reading){ const list=localHistory(); const i=list.findIndex(x=>String(x.id)===String(reading.id)); if(i>=0)list[i]=reading;else list.unshift(reading); writeLocal(list); if(user) saveCloud(reading).catch(e=>{console.error(e);document.dispatchEvent(new CustomEvent('tarot-cloud-error',{detail:e.message}));}); return activeHistory(); },
    updateNote:function(id,note){ const local=localHistory(); const target=local.find(x=>String(x.id)===String(id)); if(target){target.userNote=note;target.noteUpdatedAt=Date.now();writeLocal(local);} const cloud=cloudHistory.find(x=>String(x.id)===String(id)); if(cloud){cloud.userNote=note;cloud.noteUpdatedAt=Date.now();saveCloud(cloud).catch(e=>console.error(e));} return target||cloud; },
    deleteReading:function(id){ const local=localHistory().filter(x=>String(x.id)!==String(id));writeLocal(local); if(user){client.from('tarot_records').delete().eq('user_id',user.id).eq('id',String(id)).then(({error})=>{if(error)console.error(error);});cloudHistory=cloudHistory.filter(x=>String(x.id)!==String(id));} return activeHistory(); },
    clearHistory:function(){ if(user){const ids=cloudHistory.map(x=>String(x.id)); if(ids.length)client.from('tarot_records').delete().eq('user_id',user.id).in('id',ids).then(({error})=>{if(error)console.error(error);});cloudHistory=[];}else{try{localStorage.removeItem(HISTORY_KEY);}catch(e){}} return []; }
  };
})(window);
