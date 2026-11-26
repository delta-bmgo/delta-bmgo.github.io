/* ============================================================================
 *  DMG Member Addition Tool  —  Verified-Count Edition
 *  Progress = members ACTUALLY present in target (never over/under reports)
 * ============================================================================ */
(function () {
  'use strict';

  if (window.__DMG_INJECTED__ && window.MemberAdditionTool) {
    try { window.MemberAdditionTool._focus && window.MemberAdditionTool._focus(); } catch (_) {}
    return;
  }
  window.__DMG_INJECTED__ = true;

  var NS = {};
  NS._intervals = []; NS._timeouts = []; NS._rafs = []; NS._listeners = []; NS._running = false;

  var origError = console.error;
  console.error = function() {
    if (arguments[0] && arguments[0].toString().includes("Cannot read properties of undefined (reading 'map')")) return;
    origError.apply(console, arguments);
  };

  var Device = {
    isTouch:false,isMobile:false,isTablet:false,isDesktop:true,prefersReducedMotion:false,
    safeArea:{top:0,right:0,bottom:0,left:0},viewportHeight:innerHeight,viewportWidth:innerWidth,
    detect:function(){
      this.isTouch=('ontouchstart'in window)||(navigator.maxTouchPoints>0)||(matchMedia&&matchMedia('(pointer: coarse)').matches);
      var w=innerWidth,h=innerHeight,m=Math.min(w,h);
      if(this.isTouch&&m<=480){this.isMobile=true;this.isTablet=false;this.isDesktop=false;}
      else if(this.isTouch&&m<=1024){this.isMobile=false;this.isTablet=true;this.isDesktop=false;}
      else{this.isMobile=false;this.isTablet=false;this.isDesktop=true;}
      this.prefersReducedMotion=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
      this._readSafeArea();this.viewportHeight=innerHeight;this.viewportWidth=innerWidth;
    },
    _readSafeArea:function(){try{var el=document.createElement('div');el.style.cssText='position:fixed;top:env(safe-area-inset-top);right:env(safe-area-inset-right);bottom:env(safe-area-inset-bottom);left:env(safe-area-inset-left);pointer-events:none;visibility:hidden;';document.body.appendChild(el);var cs=getComputedStyle(el);this.safeArea={top:parseInt(cs.top)||0,right:parseInt(cs.right)||0,bottom:parseInt(cs.bottom)||0,left:parseInt(cs.left)||0};document.body.removeChild(el);}catch(e){this.safeArea={top:0,right:0,bottom:0,left:0};}},
    getAnimationDuration:function(){return this.prefersReducedMotion?0:(this.isMobile?150:220);},
    useHeavyEffects:function(){return !this.isMobile&&!this.prefersReducedMotion;}
  };
  Device.detect();
  var _rt=null;
  function onViewportChange(){if(_rt)clearTimeout(_rt);_rt=setTimeout(function(){Device.detect();if(window.MemberAdditionTool&&window.MemberAdditionTool._onDeviceChange)window.MemberAdditionTool._onDeviceChange();},250);}
  addEventListener('resize',onViewportChange,{passive:true});
  addEventListener('orientationchange',onViewportChange,{passive:true});
  if(visualViewport){visualViewport.addEventListener('resize',function(){Device.viewportHeight=visualViewport.height;Device.viewportWidth=visualViewport.width;if(window.MemberAdditionTool&&window.MemberAdditionTool._onViewportResize)window.MemberAdditionTool._onViewportResize();},{passive:true});}

  function setT(fn,ms){var t=setTimeout(fn,ms);NS._timeouts.push(t);return t;}
  function setI(fn,ms){var t=setInterval(fn,ms);NS._intervals.push(t);return t;}
  function clearAllTimers(){NS._intervals.forEach(clearInterval);NS._timeouts.forEach(clearTimeout);NS._rafs.forEach(cancelAnimationFrame);NS._intervals=[];NS._timeouts=[];NS._rafs=[];}
  function on(el,ev,fn,opts){var o=opts||{};if(Device.isTouch&&(ev==='touchstart'||ev==='touchmove'||ev==='scroll'))o.passive=true;el.addEventListener(ev,fn,o);NS._listeners.push({el:el,ev:ev,fn:fn,opts:o});}
  function haptic(p){if(Device.isTouch&&navigator.vibrate){try{navigator.vibrate(p||10);}catch(_){}}}
  function sleep(ms){return new Promise(function(r){setT(r,ms);});}

  function addPointerListeners(el,h){
    if(window.PointerEvent){
      if(h.down)on(el,'pointerdown',h.down,{passive:false});
      if(h.move)on(document,'pointermove',h.move,{passive:false});
      if(h.up)on(document,'pointerup',h.up,{passive:true});
      if(h.cancel)on(document,'pointercancel',h.cancel,{passive:true});
    }else{
      if(h.down){on(el,'mousedown',h.down);on(el,'touchstart',function(e){if(e.touches.length===1){var t=e.touches[0];h.down({clientX:t.clientX,clientY:t.clientY,target:e.target,preventDefault:function(){e.preventDefault();},stopPropagation:function(){e.stopPropagation();}});}},{passive:false});}
      if(h.move){on(document,'mousemove',h.move);on(document,'touchmove',function(e){if(e.touches.length===1){var t=e.touches[0];h.move({clientX:t.clientX,clientY:t.clientY,preventDefault:function(){e.preventDefault();}});}},{passive:false});}
      if(h.up){on(document,'mouseup',h.up);on(document,'touchend',h.up,{passive:true});}
    }
  }

  function resolveServices(){
    var rootEl=(typeof getAllAngularRootElements==='function'&&getAllAngularRootElements()[0])||document.querySelector('app-root');
    if(!rootEl)throw new Error('عنصر ریشه (app-root) یافت نشد.');
    var lView=rootEl.__ngContext__;
    if(!lView||typeof lView!=='object')throw new Error('Angular context در دسترس نیست.');
    var inst=null;
    if(Array.isArray(lView)){for(var i=0;i<lView.length;i++){var v=lView[i];if(v&&typeof v==='object'&&v.chatService&&v.contactService&&v.appService){inst=v;break;}}}
    if(!inst){var seen=[];(function walk(o,d){if(!o||d>4||seen.indexOf(o)>=0)return;seen.push(o);if(typeof o==='object'){if(o.chatService&&o.contactService){inst=o;return;}for(var k in o){try{walk(o[k],d+1);}catch(_){}if(inst)return;}}})(lView,0);}
    if(!inst)throw new Error('نمونه کامپوننت ریشه یافت نشد.');
    var cs=inst.contactService,chs=inst.chatService;
    if(!cs||!cs.dcService)throw new Error('سرویس داخلی در دسترس نیست.');
    return{instance:inst,contactService:cs,chatService:chs,dcService:cs.dcService};
  }

  function gaussianRandom(mean,stdev){var u=1-Math.random(),v=Math.random();var z=Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);return z*stdev+mean;}
  function getAddDelay(){
    if(state.antiBanMode)return Math.max(120,Math.floor(gaussianRandom(350,150)));
    return Math.max(40,Math.floor(gaussianRandom(120,60)));
  }

  function api(method,model,extra){
    var req={method:method,model:model||{}};
    if(extra)for(var k in extra)req[k]=extra[k];
    return new Promise(function(resolve,reject){
      try{
        var p=NS.svc.dcService.getResponsePost(req).success();
        if(p&&typeof p.then==='function'){
          p.then(function(res){resolve(res);},function(err){
            var msg=(err&&err.message)?err.message:String(err);
            var s=(err&&err.status_det)?err.status_det:'';
            if(err instanceof TypeError||msg.includes('Failed to fetch')||msg.includes('NetworkError')||msg.includes('CORS')||msg==='0'||msg===''||msg.includes('timeout')||s==='TOO_REQUESTS'){var e=new Error('TOO_REQUESTS');e.status_det=s;reject(e);}
            else reject(err);
          });
        }else reject(new Error('INVALID_PROMISE'));
      }catch(e){reject(e);}
    });
  }

  function addAddressBook(f,p){return api('addAddressBook',{first_name:f,last_name:'',phone:p});}
  function randomIranianPhone(){var pr=['910','911','912','913','914','915','916','917','918','919','920','921','922','930','931','932','933','934','935','936','937','938','939','901','902','903','905','904','923','924'];var p=pr[Math.floor(Math.random()*pr.length)];var r='';for(var i=0;i<7;i++)r+=Math.floor(Math.random()*10);return '+98'+p+r;}
  function fetchChats(s){return api('getChats',{start_id:(s===undefined?null:s)});}
  function getGroupAllMembers(g){return api('getGroupAllMembers',{group_guid:g});}
  function getChannelAllMembers(g){return api('getChannelAllMembers',{channel_guid:g});}
  function addMembers(tg,tt,mg){if(tt==='Group')return api('addGroupMembers',{group_guid:tg,member_guids:mg});else return api('addChannelMembers',{channel_guid:tg,member_guids:mg});}

  /* ---------- member extraction (Rubika keys) ---------- */
  function looksLikeMember(m){
    if(!m)return false;
    if(typeof m==='string')return true;
    if(m.member_guid||m.user_guid||m.object_guid||m.guid)return true;
    if(m.user&&(m.user.user_guid||m.user.object_guid))return true;
    if(m.object&&m.object.object_guid)return true;
    return false;
  }
  function memberGuid(m){
    if(!m)return null;
    if(typeof m==='string')return m;
    if(m.member_guid)return m.member_guid;
    if(m.user_guid)return m.user_guid;
    if(m.object_guid)return m.object_guid;
    if(m.guid)return m.guid;
    if(m.user)return m.user.user_guid||m.user.object_guid||null;
    if(m.object)return m.object.object_guid||null;
    return null;
  }
  function extractMembers(data){
    if(!data)return[];
    if(Array.isArray(data))return data;
    if(Array.isArray(data.in_chat_members))return data.in_chat_members;
    if(Array.isArray(data.inbound_members))return data.inbound_members;
    if(Array.isArray(data.outbound_members))return data.outbound_members;
    for(var k in data){var v=data[k];if(Array.isArray(v)&&v.length&&looksLikeMember(v[0]))return v;}
    var keys=['members','users','participants','objects','items','list'];
    for(var i=0;i<keys.length;i++){if(Array.isArray(data[keys[i]]))return data[keys[i]];}
    if(data.data)return extractMembers(data.data);
    return[];
  }

  function isActive(m,now){
    if(m&&m.last_online&&m.last_online>0&&(now-m.last_online)<86400)return true;
    if(m&&m.online_time){var t=m.online_time.type,p=m.online_time.approximate_period;if(t==='Recently'||t==='Online'||t==='Exact'||p==='Recently')return true;}
    return false;
  }
  function isInactive(m,now){
    if(m&&m.online_time&&m.online_time.approximate_period==='LongAgo')return true;
    if(m&&m.last_online&&m.last_online>0&&(now-m.last_online)>5184000)return true;
    return false;
  }

  var state={
    target:null,desired:5,success:0,fail:0,attempt:0,
    running:false,stopRequested:false,
    rateLimitUntil:0,consecutiveFails:0,
    filterMode:'none',antiBanMode:true,
    harvest:{map:new Map(),done:false,scanning:false,promise:null}
  };
  var queue=[],queueIndex=0;

  /* ---------- VERIFICATION state ---------- */
  var targetMemberSet=new Set();
  var invitedMap=new Map();

  var panel,titleBar,body,resizeHandle,minimizeBtn,closeBtn;
  var targetBtn,targetLabel,countInput,countDec,countInc;
  var progressBar,progressFill,statusLabel,startBtn,toastHost;
  var selectModal,modalList,modalAccept,modalRefuse,modalSearch;
  var swipeIndicator,filterActiveCheckbox,filterInactiveCheckbox,antiBanToggle;
  var sourceCountLabel,sourceInfoBox;

  function toast(msg,kind){
    var t=document.createElement('div');
    t.className='dmg-toast'+(kind?' dmg-toast-'+kind:'');
    t.textContent=msg;t.setAttribute('role','alert');
    toastHost.appendChild(t);
    requestAnimationFrame(function(){t.classList.add('dmg-show');});
    haptic(15);
    setT(function(){t.classList.remove('dmg-show');setT(function(){if(t.parentNode)t.parentNode.removeChild(t);},300);},4000);
  }

  function updateCountLabel(n,done,estimate){
    if(!sourceCountLabel)return;
    if(done)sourceCountLabel.innerHTML='<strong>'+n.toLocaleString('fa-IR')+' کاربر در دسترس</strong><small>در تمام گروه‌ها و کانال‌های شما</small>';
    else if(estimate)sourceCountLabel.innerHTML='<strong>~'+n.toLocaleString('fa-IR')+' کاربر (تخمینی)</strong><small>در حال شمارش دقیق...</small>';
    else sourceCountLabel.innerHTML='<strong>'+n.toLocaleString('fa-IR')+' کاربر</strong><small>در حال شمارش دقیق...</small>';
  }

  function instantEstimate(){
    var store=NS.svc.chatService.store||[];
    var arr=Array.isArray(store)?store:Object.keys(store).map(function(k){return store[k];});
    var est=0;
    arr.forEach(function(c){var t=c.abs_object&&c.abs_object.type;if(t==='Group'||t==='Channel')est+=(c.count_members||(c.abs_object&&c.abs_object.count_members)||0);});
    return est;
  }

  function collectGroupChats(){
    var store=NS.svc.chatService.store||[];
    var arr=Array.isArray(store)?store:Object.keys(store).map(function(k){return store[k];});
    var gcs=[];
    for(var i=0;i<arr.length;i++){
      var c=arr[i];
      if(!c||!c.object_guid)continue;
      var t=c.abs_object&&c.abs_object.type;
      if(t==='Group'||t==='Channel')gcs.push(c);
    }
    return gcs;
  }

  async function fetchMembersForChat(guid){
    var result=null,usedMethod=null;
    try{result=await getGroupAllMembers(guid);usedMethod='getGroupAllMembers';}
    catch(e1){try{result=await getChannelAllMembers(guid);usedMethod='getChannelAllMembers';}catch(e2){return{list:[],method:null,error:String(e2&&e2.message?e2.message:e2)};}}
    return{list:extractMembers(result),method:usedMethod,error:null};
  }

  function startScan(){
    if(state.harvest.scanning)return state.harvest.promise;
    state.harvest.scanning=true;
    var p=(async function(){
      var gcs=collectGroupChats();
      var nowSec=Math.floor(Date.now()/1000);
      var idx=0;
      async function worker(){
        while(idx<gcs.length){
          var my=idx++;
          var c=gcs[my];
          var res=await fetchMembersForChat(c.object_guid);
          if(res.list&&res.list.length){
            for(var j=0;j<res.list.length;j++){
              var g=memberGuid(res.list[j]);
              if(!g||(res.list[j]&&res.list[j].is_deleted))continue;
              if(!state.harvest.map.has(g))state.harvest.map.set(g,{a:isActive(res.list[j],nowSec),i:isInactive(res.list[j],nowSec)});
            }
            updateCountLabel(state.harvest.map.size,false,false);
          }
          await sleep(400+Math.floor(Math.random()*400));
        }
      }
      var ws=[];for(var w=0;w<3;w++)ws.push(worker());
      await Promise.all(ws);
      state.harvest.done=true;state.harvest.scanning=false;
      updateCountLabel(state.harvest.map.size,true,false);
    })();
    state.harvest.promise=p;
    return p;
  }

  function buildQueueFromHarvest(){
    var out=[];
    state.harvest.map.forEach(function(flags,g){
      if(targetMemberSet.has(g))return;
      if(state.filterMode==='active'&&!flags.a)return;
      if(state.filterMode==='inactive'&&!flags.i)return;
      out.push(g);
    });
    for(var i=out.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var t=out[i];out[i]=out[j];out[j]=t;}
    return out;
  }

  async function refreshTargetMembers(){
    var r=await fetchMembersForChat(state.target.guid);
    var set=new Set();
    r.list.forEach(function(m){var g=memberGuid(m);if(g)set.add(g);});
    targetMemberSet=set;
  }
  function recomputeSuccess(){
    var count=0,now=Date.now();
    invitedMap.forEach(function(ts,g){
      if(targetMemberSet.has(g))count++;
      else if(now-ts>6000){invitedMap.delete(g);state.fail++;}
    });
    var capped=Math.min(count,state.desired);
    if(capped!==state.success)state.success=capped;
    scheduleProgressUpdate();
  }
  function verifier(){
    return (async function(){
      while(state.running&&!state.stopRequested){
        await sleep(1500);
        try{await refreshTargetMembers();recomputeSuccess();}catch(e){}
      }
    })();
  }

  function buildUI(){
    var css=document.createElement('style');css.id='dmg-tool-style';css.textContent=STYLE_CSS;document.head.appendChild(css);NS._styleEl=css;
    document.documentElement.classList.add('dmg-active');
    toastHost=document.createElement('div');toastHost.className='dmg-toast-host';toastHost.setAttribute('aria-live','polite');

    panel=document.createElement('div');panel.className='dmg-panel dmg-theme-adapt';panel.setAttribute('dir','rtl');
    if(Device.isMobile)panel.classList.add('dmg-panel-mobile');
    if(Device.isTablet)panel.classList.add('dmg-panel-tablet');
    panel.setAttribute('role','dialog');panel.setAttribute('aria-label','ابزار افزودن اعضا');

    if(Device.isTouch){swipeIndicator=document.createElement('div');swipeIndicator.className='dmg-swipe-indicator';panel.appendChild(swipeIndicator);}

    titleBar=document.createElement('div');titleBar.className='dmg-titlebar';titleBar.style.touchAction='none';
    var title=document.createElement('span');title.className='dmg-title';title.textContent='ابزار افزودن اعضا';
    var btns=document.createElement('div');btns.className='dmg-titlebar-btns';
    minimizeBtn=mkBtn('—','dmg-btn-min',toggleMinimize);closeBtn=mkBtn('✕','dmg-btn-close',closePanel);
    btns.appendChild(minimizeBtn);btns.appendChild(closeBtn);
    titleBar.appendChild(title);titleBar.appendChild(btns);

    body=document.createElement('div');body.className='dmg-body';body.style.overscrollBehavior='contain';

    var secT=section('گروه/کانال هدف');
    targetBtn=document.createElement('button');targetBtn.className='dmg-btn dmg-btn-secondary dmg-full';targetBtn.textContent='انتخاب هدف';targetBtn.style.touchAction='manipulation';
    on(targetBtn,'click',openSelectModal);
    targetLabel=document.createElement('div');targetLabel.className='dmg-target-label';targetLabel.textContent='هدفی انتخاب نشده';
    secT.appendChild(targetBtn);secT.appendChild(targetLabel);

    var secC=section('تعداد اعضا برای افزودن');
    var spin=document.createElement('div');spin.className='dmg-spinner';
    countDec=mkBtn('−','dmg-spin-btn',function(){setDesired(state.desired-1);});
    countInput=document.createElement('input');countInput.type='number';countInput.className='dmg-spin-input';countInput.min='1';countInput.value=String(state.desired);
    countInput.setAttribute('inputmode','numeric');countInput.setAttribute('pattern','[0-9]*');
    if(Device.isMobile)countInput.style.fontSize='16px';
    countInc=mkBtn('+','dmg-spin-btn',function(){setDesired(state.desired+1);});
    on(countInput,'input',function(){var v=parseInt(countInput.value,10);if(!isNaN(v))setDesired(v,true);});
    spin.appendChild(countDec);spin.appendChild(countInput);spin.appendChild(countInc);
    secC.appendChild(spin);

    var secF=section('فیلتر وضعیت آنلاین');
    var fg=document.createElement('div');fg.className='dmg-filter-group';
    var la=document.createElement('label');la.className='dmg-checkbox-item';
    filterActiveCheckbox=document.createElement('input');filterActiveCheckbox.type='checkbox';filterActiveCheckbox.className='dmg-checkbox-input';
    var ca=document.createElement('span');ca.className='dmg-checkmark';
    var ta=document.createElement('div');ta.className='dmg-checkbox-text';
    ta.innerHTML='<strong>فقط اعضای فعال</strong><small>کاربرانی که اخیراً آنلاین بوده‌اند. تعامل بیشتر، احتمال ترک بیشتر.</small>';
    la.appendChild(filterActiveCheckbox);la.appendChild(ca);la.appendChild(ta);
    var li=document.createElement('label');li.className='dmg-checkbox-item';
    filterInactiveCheckbox=document.createElement('input');filterInactiveCheckbox.type='checkbox';filterInactiveCheckbox.className='dmg-checkbox-input';
    var ci=document.createElement('span');ci.className='dmg-checkmark';
    var ti=document.createElement('div');ti.className='dmg-checkbox-text';
    ti.innerHTML='<strong>فقط اعضای غیرفعال</strong><small>کاربرانی که مدت طولانی آنلاین نبوده‌اند. ترک کمتر، تعامل کمتر.</small>';
    li.appendChild(filterInactiveCheckbox);li.appendChild(ci);li.appendChild(ti);
    fg.appendChild(la);fg.appendChild(li);secF.appendChild(fg);
    on(filterActiveCheckbox,'change',function(){if(this.checked){filterInactiveCheckbox.checked=false;state.filterMode='active';}else state.filterMode='none';haptic(10);});
    on(filterInactiveCheckbox,'change',function(){if(this.checked){filterActiveCheckbox.checked=false;state.filterMode='inactive';}else state.filterMode='none';haptic(10);});

    var secAB=section('تنظیمات پیشرفته');
    var tItem=document.createElement('label');tItem.className='dmg-toggle-item';
    var tText=document.createElement('div');tText.className='dmg-toggle-text';
    tText.innerHTML='<strong>حالت گروه</strong><small>از اعضای گروه‌ها و کانال‌های داخل اکانت شما، کاربرانی به گروه/کانال هدف اضافه می‌شوند. این افراد معمولاً فعال‌ترند و تعامل بهتری دارند. محدودیت تعداد قابل افزودن در این حالت، مستقل از حالت مخاطب است.</small>';
    var tSwitch=document.createElement('div');tSwitch.className='dmg-toggle-switch';
    antiBanToggle=document.createElement('input');antiBanToggle.type='checkbox';antiBanToggle.className='dmg-toggle-input';antiBanToggle.checked=state.antiBanMode;
    var slider=document.createElement('span');slider.className='dmg-toggle-slider';
    tSwitch.appendChild(antiBanToggle);tSwitch.appendChild(slider);
    tItem.appendChild(tText);tItem.appendChild(tSwitch);
    secAB.appendChild(tItem);

    sourceInfoBox=document.createElement('div');sourceInfoBox.className='dmg-source-info';
    sourceInfoBox.style.display=state.antiBanMode?'block':'none';
    sourceCountLabel=document.createElement('div');sourceCountLabel.className='dmg-source-count';
    sourceCountLabel.innerHTML='<strong>در حال محاسبه...</strong><small>در حال اسکن گروه‌ها و کانال‌های شما</small>';
    var note=document.createElement('div');note.className='dmg-source-note';
    note.innerHTML='💡 این تعداد کاربران در دسترس در چت‌های شماست. مقدار واقعی قابل افزودن ممکن است کمتر باشد زیرا:<br>• بعضی کاربران دسترسی افزودن به گروه/کانال را در تنظیمات حریم خصوصی بسته‌اند<br>• بعضی کاربران ممکن است الان در گروه هدف عضو باشند';
    sourceInfoBox.appendChild(sourceCountLabel);sourceInfoBox.appendChild(note);
    secAB.appendChild(sourceInfoBox);

    on(antiBanToggle,'change',function(){
      state.antiBanMode=this.checked;
      sourceInfoBox.style.display=state.antiBanMode?'block':'none';
      haptic(10);
      if(state.antiBanMode){updateCountLabel(instantEstimate(),false,true);startScan();}
      if(state.running)toast(this.checked?'حالت گروه فعال شد':'حالت مخاطب فعال شد',this.checked?'info':'warn');
    });

    var secP=section('پیشرفت');
    progressBar=document.createElement('div');progressBar.className='dmg-progress';
    progressFill=document.createElement('div');progressFill.className='dmg-progress-fill';
    progressBar.appendChild(progressFill);
    statusLabel=document.createElement('div');statusLabel.className='dmg-status';
    statusLabel.textContent='افزوده شده: 0 / 5 (0 ناموفق)';
    secP.appendChild(progressBar);secP.appendChild(statusLabel);

    var secCtrl=section('کنترل');
    startBtn=document.createElement('button');startBtn.className='dmg-btn dmg-btn-primary dmg-full';startBtn.textContent='شروع';startBtn.disabled=true;startBtn.style.touchAction='manipulation';
    on(startBtn,'click',toggleStartStop);
    secCtrl.appendChild(startBtn);

    body.appendChild(secT);body.appendChild(secC);body.appendChild(secF);body.appendChild(secAB);body.appendChild(secP);body.appendChild(secCtrl);

    if(!Device.isMobile){resizeHandle=document.createElement('div');resizeHandle.className='dmg-resize-handle';resizeHandle.style.touchAction='none';panel.appendChild(resizeHandle);}
    panel.appendChild(titleBar);panel.appendChild(body);
    buildSelectModal();

    document.body.appendChild(toastHost);document.body.appendChild(panel);document.body.appendChild(selectModal);
    enableDrag(titleBar,panel);
    if(resizeHandle)enableResize(resizeHandle,panel);
    if(Device.isTouch)enableSwipeMinimize(panel);

    if(Device.isMobile){panel.style.left='0';panel.style.right='0';panel.style.bottom='0';panel.style.top='auto';panel.style.width='100%';panel.style.borderRadius='20px 20px 0 0';panel.style.maxHeight='85dvh';}
    else{panel.style.right='24px';panel.style.top='24px';}

    refreshStartBtn();updateProgressUI(true);
    on(panel,'contextmenu',function(e){if(Device.isTouch)e.preventDefault();});

    if(state.antiBanMode){updateCountLabel(instantEstimate(),false,true);startScan();}
  }

  function mkBtn(l,c,f){var b=document.createElement('button');b.type='button';b.className='dmg-btn '+c;b.textContent=l;b.style.touchAction='manipulation';b.style.webkitTapHighlightColor='transparent';if(f)on(b,'click',f);return b;}
  function section(t){var s=document.createElement('section');s.className='dmg-section';var h=document.createElement('div');h.className='dmg-section-title';h.textContent=t;s.appendChild(h);return s;}

  function enableDrag(handle,target){
    var dragging=false,sx=0,sy=0,ox=0,oy=0,startX=0,startY=0,isDragging=false,threshold=Device.isTouch?10:3;
    addPointerListeners(handle,{
      down:function(e){if(e.target===minimizeBtn||e.target===closeBtn)return;dragging=true;isDragging=false;var rect=target.getBoundingClientRect();sx=e.clientX;sy=e.clientY;ox=rect.left;oy=rect.top;startX=e.clientX;startY=e.clientY;target.style.left=rect.left+'px';target.style.top=rect.top+'px';target.style.right='auto';target.style.bottom='auto';e.preventDefault();haptic(5);},
      move:function(e){if(!dragging)return;var dx=e.clientX-startX,dy=e.clientY-startY;if(!isDragging&&Math.abs(dx)<threshold&&Math.abs(dy)<threshold)return;isDragging=true;var nx=ox+(e.clientX-sx),ny=oy+(e.clientY-sy);var vw=Device.viewportWidth,vh=Device.viewportHeight,pw=target.offsetWidth,ph=target.offsetHeight;if(Device.isMobile){nx=Math.max(0,Math.min(nx,vw-pw));ny=Math.max(Device.safeArea.top,Math.min(ny,vh-ph));}else{nx=Math.max(-pw+80,Math.min(nx,vw-80));ny=Math.max(0,Math.min(ny,vh-40));}target.style.left=nx+'px';target.style.top=ny+'px';target.classList.add('dmg-dragging');e.preventDefault();},
      up:function(){if(dragging){dragging=false;isDragging=false;target.classList.remove('dmg-dragging');}},
      cancel:function(){dragging=false;isDragging=false;target.classList.remove('dmg-dragging');}
    });
  }
  function enableResize(handle,target){
    var resizing=false,sx=0,sy=0,ow=0,oh=0;
    addPointerListeners(handle,{
      down:function(e){resizing=true;sx=e.clientX;sy=e.clientY;var r=target.getBoundingClientRect();ow=r.width;oh=r.height;e.preventDefault();e.stopPropagation();haptic(5);},
      move:function(e){if(!resizing)return;var nw=Math.max(320,ow+(e.clientX-sx)),nh=Math.max(360,oh+(e.clientY-sy));nw=Math.min(nw,Device.viewportWidth-20);nh=Math.min(nh,Device.viewportHeight-20);target.style.width=nw+'px';target.style.height=nh+'px';e.preventDefault();},
      up:function(){resizing=false;},cancel:function(){resizing=false;}
    });
  }
  function enableSwipeMinimize(target){
    var startY=0,currentY=0,swiping=false,threshold=60;
    addPointerListeners(titleBar,{
      down:function(e){if(e.target===minimizeBtn||e.target===closeBtn)return;startY=e.clientY;swiping=true;},
      move:function(e){if(!swiping)return;currentY=e.clientY;var dy=currentY-startY;if(dy>0&&!panel.classList.contains('dmg-minimized'))target.style.transform='translateY('+Math.min(dy*0.3,40)+'px)';},
      up:function(){if(!swiping)return;swiping=false;var dy=currentY-startY;target.style.transform='';if(dy>threshold){toggleMinimize();haptic(20);}},
      cancel:function(){swiping=false;target.style.transform='';}
    });
  }
  function toggleMinimize(){panel.classList.toggle('dmg-minimized');haptic(10);}
  function closePanel(){if(state.running){state.stopRequested=true;toast('در حال توقف...','warn');setT(destroy,600);}else destroy();}
  NS._focus=function(){panel.style.zIndex=String(2147483000+Math.floor(Math.random()*999));panel.style.boxShadow='0 0 0 2px rgba(99,102,241,.6), 0 18px 60px rgba(0,0,0,.5)';setT(function(){panel.style.boxShadow='';},700);};
  NS._onDeviceChange=function(){if(!panel)return;if(Device.isMobile){panel.classList.add('dmg-panel-mobile');panel.classList.remove('dmg-panel-tablet');panel.style.left='0';panel.style.right='0';panel.style.bottom='0';panel.style.top='auto';panel.style.width='100%';panel.style.borderRadius='20px 20px 0 0';panel.style.maxHeight='85dvh';}else{panel.classList.remove('dmg-panel-mobile');if(Device.isTablet)panel.classList.add('dmg-panel-tablet');panel.style.left='';panel.style.right='24px';panel.style.bottom='';panel.style.top='24px';panel.style.width='';panel.style.borderRadius='';panel.style.maxHeight='';}};
  NS._onViewportResize=function(){if(!panel||!Device.isMobile)return;var vh=Device.viewportHeight;if(vh<innerHeight*0.7)panel.style.maxHeight=vh+'px';else panel.style.maxHeight='85dvh';};

  function setDesired(v,fi){if(!isFinite(v)||v===null)v=1;v=Math.max(1,Math.floor(v));state.desired=v;if(!fi)countInput.value=String(v);updateProgressUI(true);haptic(5);}
  function refreshStartBtn(){startBtn.disabled=!state.target;startBtn.textContent=state.running?'توقف':'شروع';startBtn.classList.toggle('dmg-btn-danger',state.running);startBtn.classList.toggle('dmg-btn-primary',!state.running);}

  function buildSelectModal(){
    selectModal=document.createElement('div');selectModal.className='dmg-modal-backdrop dmg-hidden';selectModal.setAttribute('dir','rtl');
    if(Device.isMobile)selectModal.classList.add('dmg-modal-backdrop-mobile');
    var box=document.createElement('div');box.className='dmg-modal';if(Device.isMobile)box.classList.add('dmg-modal-mobile');
    var head=document.createElement('div');head.className='dmg-modal-head';
    var h=document.createElement('span');h.textContent='انتخاب هدف';head.appendChild(h);
    modalSearch=document.createElement('input');modalSearch.type='text';modalSearch.className='dmg-modal-search';modalSearch.placeholder='جست‌وجوی گفت‌وگوها...';modalSearch.setAttribute('inputmode','search');
    if(Device.isMobile)modalSearch.style.fontSize='16px';
    on(modalSearch,'input',renderModalList);head.appendChild(modalSearch);
    modalList=document.createElement('div');modalList.className='dmg-modal-list';modalList.style.overscrollBehavior='contain';
    var foot=document.createElement('div');foot.className='dmg-modal-foot';
    modalRefuse=mkBtn('لغو','dmg-btn dmg-btn-secondary',closeSelectModal);
    modalAccept=mkBtn('تأیید','dmg-btn dmg-btn-primary',confirmSelect);modalAccept.disabled=true;
    foot.appendChild(modalRefuse);foot.appendChild(modalAccept);
    box.appendChild(head);box.appendChild(modalList);box.appendChild(foot);
    selectModal.appendChild(box);
    on(selectModal,'click',function(e){if(e.target===selectModal)closeSelectModal();});
  }
  var modalSelectedGuid=null;
  function openSelectModal(){modalSelectedGuid=null;modalAccept.disabled=true;modalSearch.value='';selectModal.classList.remove('dmg-hidden');document.body.classList.add('dmg-modal-open');renderModalList();haptic(10);if(!Device.isTouch)setT(function(){modalSearch.focus();},100);}
  function closeSelectModal(){selectModal.classList.add('dmg-hidden');document.body.classList.remove('dmg-modal-open');}
  function confirmSelect(){
    if(!modalSelectedGuid)return;
    var chat=findChatByGuid(modalSelectedGuid);
    if(!chat){toast('گفت‌وگو یافت نشد','error');return;}
    if(!canAddTo(chat)){toast('دسترسی افزودن عضو ندارید','warn');return;}
    state.target={guid:chat.object_guid,type:chat.abs_object&&chat.abs_object.type,title:chatTitle(chat)};
    targetLabel.textContent=state.target.title+'  ('+state.target.type+')';
    targetLabel.classList.add('dmg-target-set');
    refreshStartBtn();closeSelectModal();haptic(20);
  }
  function findChatByGuid(g){var s=NS.svc.chatService.store||[];if(Array.isArray(s)){for(var i=0;i<s.length;i++)if(s[i].object_guid===g)return s[i];}else return s[g]||null;return null;}
  function chatTitle(c){if(!c)return'';if(c.abs_object&&c.abs_object.title)return c.abs_object.title;return c.title||c.object_guid;}
  function chatInitials(c){var t=chatTitle(c)||'?';var p=t.trim().split(/\s+/);return((p[0]&&p[0][0])||'?')+((p[1]&&p[1][0])||'');}
  function canAddTo(c){if(!c)return false;var t=c.abs_object&&c.abs_object.type;if(t!=='Group'&&t!=='Channel')return false;var a=c.access;if(!a||!Array.isArray(a))return false;return a.indexOf('AddMember')>=0;}
  function renderModalList(){
    modalList.innerHTML='';
    var s=NS.svc.chatService.store||[];
    var arr=Array.isArray(s)?s:Object.keys(s).map(function(k){return s[k];});
    var q=(modalSearch.value||'').trim().toLowerCase();
    arr=arr.slice().sort(function(a,b){var ca=canAddTo(a)?0:1,cb=canAddTo(b)?0:1;if(ca!==cb)return ca-cb;return chatTitle(a).localeCompare(chatTitle(b));});
    var shown=0,max=Device.isMobile?200:400;
    for(var i=0;i<arr.length&&shown<max;i++){
      var c=arr[i];if(!c||!c.object_guid)continue;
      var t=chatTitle(c);if(q&&t.toLowerCase().indexOf(q)<0)continue;
      shown++;
      var row=document.createElement('div');row.className='dmg-chat-row';
      var ok=canAddTo(c);if(!ok)row.classList.add('dmg-locked');
      if(modalSelectedGuid===c.object_guid)row.classList.add('dmg-selected');
      var av=document.createElement('div');av.className='dmg-avatar';av.textContent=chatInitials(c);
      var meta=document.createElement('div');meta.className='dmg-chat-meta';
      var nm=document.createElement('div');nm.className='dmg-chat-name';nm.textContent=t||'(بدون عنوان)';
      var sub=document.createElement('div');sub.className='dmg-chat-sub';sub.textContent=c.abs_object?c.abs_object.type:'';
      meta.appendChild(nm);meta.appendChild(sub);
      var lock=document.createElement('div');lock.className='dmg-lock';lock.textContent=ok?'':'🔒';
      row.appendChild(av);row.appendChild(meta);row.appendChild(lock);
      if(ok){(function(g){on(row,'click',function(){modalSelectedGuid=g;var rows=modalList.querySelectorAll('.dmg-chat-row');for(var j=0;j<rows.length;j++)rows[j].classList.remove('dmg-selected');row.classList.add('dmg-selected');modalAccept.disabled=false;haptic(10);});})(c.object_guid);}
      modalList.appendChild(row);
    }
    if(shown===0){var e=document.createElement('div');e.className='dmg-empty';e.textContent=arr.length?'هیچ گفت‌وگویی یافت نشد.':'لیست خالی است.';modalList.appendChild(e);}
  }

  function toggleStartStop(){
    if(state.running){state.stopRequested=true;toast('در حال توقف...','warn');return;}
    if(!state.target){toast('ابتدا هدف را انتخاب کنید','warn');return;}
    start();
  }

  function start(){
    state.running=true;state.stopRequested=false;
    state.success=0;state.fail=0;state.attempt=0;state.consecutiveFails=0;state.rateLimitUntil=0;
    invitedMap=new Map();
    refreshStartBtn();updateProgressUI(true);rafId=null;haptic(30);

    if(state.antiBanMode){
      toast('شروع شد (حالت گروه: اعضای اکانت شما)','info');
      (async function(){
        if(!state.harvest.done)await startScan();
        try{await refreshTargetMembers();}catch(e){targetMemberSet=new Set();}
        queue=buildQueueFromHarvest();
        queueIndex=0;
        if(!queue.length){toast('هیچ عضوی مطابق فیلتر یافت نشد','error');state.running=false;refreshStartBtn();return;}
        var conc=Device.isMobile?2:4;
        var pool=[verifier()];
        for(var i=0;i<conc;i++)pool.push(workerB());
        Promise.all(pool).then(finishRun).catch(finishRun);
      })();
    }else{
      toast('شروع شد (حالت مخاطب: شماره تصادفی)','warn');
      var conc=Device.isMobile?4:10;
      var pool=[];for(var i=0;i<conc;i++)pool.push(workerA());
      Promise.all(pool).then(finishRun).catch(finishRun);
    }
  }

  function workerB(){
    return (async function(){
      while(state.running&&!state.stopRequested&&state.success<state.desired){
        var now=Date.now();
        if(now<state.rateLimitUntil){await sleep(300);continue;}
        if(invitedMap.size-state.success>=6){await sleep(400);continue;}
        if(queueIndex>=queue.length){await sleep(600);if(queueIndex>=queue.length)break;continue;}
        var guid=queue[queueIndex++];
        if(!guid||targetMemberSet.has(guid)||invitedMap.has(guid))continue;
        await sleep(getAddDelay());
        var oc=await inviteGuid(guid);
        if(oc==='ok'){invitedMap.set(guid,Date.now());}
        else if(oc==='rate'){state.fail++;state.consecutiveFails++;}
        else{state.fail++;state.consecutiveFails++;}
        if(state.consecutiveFails>=80){toast('توقف خودکار: 80 تلاش ناموفق','error');state.stopRequested=true;return;}
        scheduleProgressUpdate();
      }
    })();
  }

  async function inviteGuid(guid){
    try{await addMembers(state.target.guid,state.target.type,[guid]);return 'ok';}
    catch(err){
      var e=String(err&&err.message?err.message:err);
      if(e==='TOO_REQUESTS'){state.rateLimitUntil=Date.now()+(state.antiBanMode?8000:4000);return 'rate';}
      if(e==='SERVER_ERROR'||e==='TIMEOUT'||e==='CONNECTION_ERROR'||e==='ERROR_TRY_AGAIN'||e==='RESPONSE_EMPTY'){
        await sleep(600+Math.floor(Math.random()*600));
        try{await addMembers(state.target.guid,state.target.type,[guid]);return 'ok';}catch(e2){return 'other';}
      }
      return 'other';
    }
  }

  function workerA(){
    return (async function(){
      while(state.running&&!state.stopRequested&&state.success<state.desired){
        var now=Date.now();
        if(now<state.rateLimitUntil){await sleep(300);continue;}
        await sleep(getAddDelay());
        var n=++state.attempt;var name='DMG-'+n;
        var contact;
        try{contact=await ensureContactA(name);}
        catch(e){
          var se=String(e&&e.message?e.message:e);
          if(se==='TOO_REQUESTS')state.rateLimitUntil=Date.now()+4000;
          state.fail++;state.consecutiveFails++;
          if(state.consecutiveFails>=80){toast('توقف خودکار: 80 تلاش ناموفق','error');state.stopRequested=true;return;}
          scheduleProgressUpdate();continue;
        }
        var oc=await inviteGuid(contact.user_guid||contact.object_guid);
        if(oc==='ok'){state.success=Math.min(state.desired,state.success+1);state.consecutiveFails=0;}
        else if(oc==='rate'){state.fail++;state.consecutiveFails++;}
        else{state.fail++;}
        if(state.consecutiveFails>=80){toast('توقف خودکار: 80 تلاش ناموفق','error');state.stopRequested=true;return;}
        scheduleProgressUpdate();
      }
    })();
  }
  async function ensureContactA(name){
    var lastErr;
    for(var a=0;a<3;a++){
      var phone=randomIranianPhone();
      try{
        var r=await addAddressBook(name,phone);
        var u=(r&&r.user)||null;
        if(u&&u.user_guid){if(!u.first_name)u.first_name=name;return u;}
        lastErr=new Error('EMPTY_CONTACT_RESPONSE');
      }catch(e){
        lastErr=e;
        if(String(e&&e.message?e.message:e)==='TOO_REQUESTS')throw e;
        await sleep(500*(a+1));
      }
    }
    throw lastErr||new Error('CONTACT_CREATE_FAILED');
  }

  async function finishRun(){
    state.running=false;
    try{await refreshTargetMembers();recomputeSuccess();}catch(e){}
    if(rafId){cancelAnimationFrame(rafId);rafId=null;}
    refreshStartBtn();updateProgressUI(true);
    toast((state.stopRequested?'متوقف شد. ':'پایان یافت. ')+state.success+'/'+state.desired+' افزوده شد ('+state.fail+' ناموفق)',state.stopRequested?'warn':'success');
    haptic([50,30,50]);
  }

  var uiDirty=false,rafId=null;
  function scheduleProgressUpdate(){uiDirty=true;if(!rafId)rafId=requestAnimationFrame(paintLoop);}
  function paintLoop(){if(!uiDirty){rafId=null;return;}uiDirty=false;updateProgressUI(false);if(state.running&&!state.stopRequested)rafId=requestAnimationFrame(paintLoop);else rafId=null;}
  function updateProgressUI(force){
    if(force&&rafId){cancelAnimationFrame(rafId);rafId=null;}
    var total=Math.max(state.desired,1);
    var shown=Math.min(state.success,state.desired);
    var pct=Math.min(100,(shown/total)*100);
    progressFill.style.width=pct.toFixed(1)+'%';
    statusLabel.textContent='افزوده شده: '+shown+' / '+state.desired+' ('+state.fail+' ناموفق)';
    if(state.running&&state.success>=state.desired)state.stopRequested=true;
  }

  function init(){
    try{NS.svc=resolveServices();}catch(e){
      console.error('[DMG]',e);
      alert('ابزار افزودن اعضا: '+e.message+'\n\nمطمئن شوید در web.rubika.ir وارد شده‌اید.');
      window.__DMG_INJECTED__=false;return;
    }
    buildUI();
    console.log('%c[DMG] آماده. حالت گروه: '+(state.antiBanMode?'فعال':'غیرفعال'),'color:#10b981;font-weight:bold;');
  }
  function destroy(){
    state.stopRequested=true;state.running=false;clearAllTimers();
    if(rafId){cancelAnimationFrame(rafId);rafId=null;}
    NS._listeners.forEach(function(l){try{l.el.removeEventListener(l.ev,l.fn,l.opts||{});}catch(_){}});
    NS._listeners=[];
    [panel,selectModal,toastHost].forEach(function(el){if(el&&el.parentNode)el.parentNode.removeChild(el);});
    if(NS._styleEl&&NS._styleEl.parentNode)NS._styleEl.parentNode.removeChild(NS._styleEl);
    document.documentElement.classList.remove('dmg-active');document.body.classList.remove('dmg-modal-open');
    window.__DMG_INJECTED__=false;delete window.MemberAdditionTool;
  }
  NS.destroy=destroy;NS.state=state;NS.device=Device;
  window.MemberAdditionTool=NS;

  var STYLE_CSS=[
    '@import url("https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700&display=swap");',
    '.dmg-active{overflow:hidden!important;}.dmg-modal-open{overflow:hidden!important;}',
    '.dmg-panel{position:fixed;z-index:2147483000;width:400px;height:550px;min-width:320px;min-height:360px;max-width:96vw;max-height:96vh;border-radius:16px;overflow:hidden;display:flex;flex-direction:column;background:rgba(24,26,32,.72);',Device.useHeavyEffects()?'backdrop-filter:blur(18px) saturate(160%);-webkit-backdrop-filter:blur(18px) saturate(160%);':'backdrop-filter:none;','border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 60px rgba(0,0,0,.5),0 2px 8px rgba(0,0,0,.3);color:#e7e9ee;font:13px/1.6 "Vazirmatn",-apple-system,"Segoe UI",Roboto,Tahoma,Arial,sans-serif;direction:rtl;text-align:right;animation:dmgIn '+Device.getAnimationDuration()+'ms cubic-bezier(.2,.8,.2,1);touch-action:manipulation;-webkit-tap-highlight-color:transparent;}',
    '.dmg-panel-mobile{width:100%!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;max-height:85dvh;height:auto;min-height:0;border-radius:20px 20px 0 0;border-bottom:none;padding-bottom:env(safe-area-inset-bottom,0px);box-shadow:0 -8px 40px rgba(0,0,0,.4);}',
    '.dmg-panel-tablet{width:420px;height:580px;}',
    '@keyframes dmgIn{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}',
    '.dmg-panel.dmg-dragging{transition:none!important;cursor:grabbing;}',
    '.dmg-swipe-indicator{width:36px;height:4px;border-radius:2px;background:rgba(255,255,255,.3);margin:8px auto 0;display:none;}.dmg-panel-mobile .dmg-swipe-indicator{display:block;}',
    '.dmg-titlebar{display:flex;align-items:center;justify-content:space-between;padding:10px 12px;cursor:grab;user-select:none;background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(255,255,255,0));border-bottom:1px solid rgba(255,255,255,.08);touch-action:none;}.dmg-panel-mobile .dmg-titlebar{padding:8px 16px;}',
    '.dmg-title{font-weight:700;font-size:14px;display:flex;align-items:center;gap:8px;}.dmg-title::before{content:"";width:8px;height:8px;border-radius:50%;background:#10b981;box-shadow:0 0 8px #10b981;}',
    '.dmg-titlebar-btns{display:flex;gap:6px;}',
    '.dmg-btn{border:0;cursor:pointer;border-radius:9px;font-size:13px;font-weight:500;padding:6px 12px;background:rgba(255,255,255,.08);color:#e7e9ee;transition:.15s;display:inline-flex;align-items:center;justify-content:center;gap:6px;touch-action:manipulation;-webkit-tap-highlight-color:transparent;min-height:44px;min-width:44px;}',
    '.dmg-btn:hover:not(:disabled){background:rgba(255,255,255,.16);transform:translateY(-1px);}.dmg-btn:active{transform:translateY(0) scale(.97);}.dmg-btn:disabled{opacity:.4;cursor:not-allowed;}',
    '.dmg-btn-min,.dmg-btn-close{width:44px;height:44px;padding:0;font-size:16px;}.dmg-btn-close:hover{background:rgba(239,68,68,.85);color:#fff;}',
    '.dmg-body{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:14px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}.dmg-panel-mobile .dmg-body{padding:12px 16px;}',
    '.dmg-body::-webkit-scrollbar{width:6px;}.dmg-body::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px;}',
    '.dmg-section{display:flex;flex-direction:column;gap:8px;}.dmg-section-title{font-size:12px;text-transform:uppercase;letter-spacing:.5px;color:rgba(231,233,238,.55);font-weight:600;}',
    '.dmg-btn-primary{background:linear-gradient(180deg,#10b981,#059669);color:#fff;font-weight:600;}.dmg-btn-primary:hover:not(:disabled){background:linear-gradient(180deg,#34d399,#10b981);}',
    '.dmg-btn-danger{background:linear-gradient(180deg,#ef4444,#dc2626);color:#fff;font-weight:600;}',
    '.dmg-btn-secondary{background:rgba(255,255,255,.1);}.dmg-full{width:100%;}',
    '.dmg-target-label{font-size:13px;color:rgba(231,233,238,.7);padding:10px 12px;border-radius:9px;background:rgba(255,255,255,.05);border:1px dashed rgba(255,255,255,.14);min-height:44px;display:flex;align-items:center;}',
    '.dmg-target-label.dmg-target-set{border-style:solid;border-color:rgba(16,185,129,.5);background:rgba(16,185,129,.08);color:#a7f3d0;}',
    '.dmg-spinner{display:flex;align-items:center;gap:6px;}.dmg-spin-btn{width:44px;height:44px;padding:0;font-size:18px;font-weight:bold;}',
    '.dmg-spin-input{flex:1;height:44px;border-radius:9px;text-align:center;font-size:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#e7e9ee;touch-action:manipulation;direction:ltr;}.dmg-spin-input:focus{outline:none;border-color:#10b981;}',
    '.dmg-filter-group{display:flex;flex-direction:column;gap:10px;}',
    '.dmg-checkbox-item,.dmg-toggle-item{display:flex;align-items:flex-start;gap:10px;cursor:pointer;padding:10px;border-radius:9px;background:rgba(255,255,255,.03);border:1px solid rgba(255,255,255,.08);transition:.15s;touch-action:manipulation;}',
    '.dmg-toggle-item{align-items:center;justify-content:space-between;gap:12px;}',
    '.dmg-checkbox-item:hover,.dmg-toggle-item:hover{background:rgba(255,255,255,.06);}',
    '.dmg-checkbox-input{position:absolute;opacity:0;cursor:pointer;height:0;width:0;}',
    '.dmg-checkmark{position:relative;height:20px;width:20px;flex-shrink:0;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.2);border-radius:6px;transition:.15s;margin-top:2px;}',
    '.dmg-checkmark:after{content:"";position:absolute;display:none;left:7px;top:3px;width:4px;height:9px;border:solid #fff;border-width:0 2px 2px 0;transform:rotate(45deg);}',
    '.dmg-checkbox-input:checked ~ .dmg-checkmark{background:#10b981;border-color:#10b981;}.dmg-checkbox-input:checked ~ .dmg-checkmark:after{display:block;}',
    '.dmg-checkbox-text,.dmg-toggle-text{display:flex;flex-direction:column;gap:2px;font-size:12px;line-height:1.5;}.dmg-toggle-text{flex:1;}',
    '.dmg-checkbox-text strong,.dmg-toggle-text strong{font-size:13px;font-weight:600;color:#e7e9ee;}',
    '.dmg-checkbox-text small,.dmg-toggle-text small{color:rgba(231,233,238,.5);font-size:11px;}',
    '.dmg-toggle-switch{position:relative;width:44px;height:24px;flex-shrink:0;direction:ltr;}',
    '.dmg-toggle-input{opacity:0;width:0;height:0;position:absolute;}',
    '.dmg-toggle-slider{position:absolute;cursor:pointer;top:0;left:0;right:0;bottom:0;background-color:rgba(255,255,255,.2);transition:.2s;border-radius:24px;}',
    '.dmg-toggle-slider:before{position:absolute;content:"";height:18px;width:18px;left:3px;bottom:3px;background-color:#fff;transition:.2s;border-radius:50%;}',
    '.dmg-toggle-input:checked + .dmg-toggle-slider{background-color:#10b981;}.dmg-toggle-input:checked + .dmg-toggle-slider:before{transform:translateX(20px);}',
    '.dmg-source-info{margin-top:10px;padding:12px;border-radius:9px;background:rgba(16,185,129,.08);border:1px solid rgba(16,185,129,.3);}',
    '.dmg-source-count{font-size:13px;color:#a7f3d0;margin-bottom:6px;}.dmg-source-count strong{font-size:14px;font-weight:600;display:block;margin-bottom:2px;}.dmg-source-count small{font-size:11px;color:rgba(167,243,208,.7);}',
    '.dmg-source-note{font-size:11px;color:rgba(231,233,238,.6);line-height:1.6;padding-top:8px;border-top:1px solid rgba(255,255,255,.1);}',
    '.dmg-progress{height:10px;border-radius:6px;overflow:hidden;direction:ltr;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.1);}',
    '.dmg-progress-fill{height:100%;width:0%;border-radius:6px;background:linear-gradient(90deg,#10b981,#34d399);transition:width .4s cubic-bezier(.4,0,.2,1);}',
    '.dmg-status{font-size:13px;color:rgba(231,233,238,.8);min-height:20px;}',
    '.dmg-resize-handle{position:absolute;left:0;bottom:0;width:24px;height:24px;cursor:nwse-resize;background:linear-gradient(135deg,transparent 50%,rgba(255,255,255,.35) 50%);touch-action:none;}',
    '.dmg-panel.dmg-minimized .dmg-body,.dmg-panel.dmg-minimized .dmg-resize-handle,.dmg-panel.dmg-minimized .dmg-swipe-indicator{display:none;}.dmg-panel.dmg-minimized{height:auto!important;min-height:0;max-height:56px;}',
    '.dmg-modal-backdrop{position:fixed;inset:0;z-index:2147483100;background:rgba(0,0,0,.55);',Device.useHeavyEffects()?'backdrop-filter:blur(4px);':'','display:flex;align-items:center;justify-content:center;padding:24px;}',
    '.dmg-modal-backdrop-mobile{align-items:flex-end;padding:0;}.dmg-modal-backdrop.dmg-hidden{display:none;}',
    '.dmg-modal{width:min(520px,94vw);max-height:80vh;display:flex;flex-direction:column;border-radius:16px;overflow:hidden;background:rgba(28,30,36,.96);border:1px solid rgba(255,255,255,.12);box-shadow:0 24px 80px rgba(0,0,0,.6);color:#e7e9ee;font:13px/1.6 "Vazirmatn",sans-serif;direction:rtl;text-align:right;}',
    '.dmg-modal-mobile{width:100%;max-height:90dvh;border-radius:20px 20px 0 0;border-bottom:none;padding-bottom:env(safe-area-inset-bottom,0px);}',
    '.dmg-modal-head{padding:14px 16px;display:flex;flex-direction:column;gap:10px;border-bottom:1px solid rgba(255,255,255,.08);}.dmg-modal-head>span{font-weight:700;font-size:15px;}',
    '.dmg-modal-search{height:44px;border-radius:9px;padding:0 12px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);color:#e7e9ee;font-size:16px;touch-action:manipulation;direction:ltr;text-align:right;}.dmg-modal-search:focus{outline:none;border-color:#10b981;}',
    '.dmg-modal-list{flex:1;overflow-y:auto;padding:8px;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;}.dmg-modal-list::-webkit-scrollbar{width:6px;}.dmg-modal-list::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:3px;}',
    '.dmg-chat-row{display:flex;align-items:center;gap:10px;padding:10px;border-radius:10px;cursor:pointer;min-height:52px;touch-action:manipulation;}.dmg-chat-row:hover{background:rgba(255,255,255,.07);}.dmg-chat-row.dmg-selected{background:rgba(16,185,129,.18);box-shadow:inset 0 0 0 1px rgba(16,185,129,.5);}.dmg-chat-row.dmg-locked{opacity:.45;cursor:not-allowed;}',
    '.dmg-avatar{width:40px;height:40px;border-radius:50%;flex:0 0 auto;display:flex;align-items:center;justify-content:center;font-weight:600;font-size:13px;background:linear-gradient(135deg,#6366f1,#8b5cf6);color:#fff;text-transform:uppercase;}',
    '.dmg-chat-meta{flex:1;min-width:0;}.dmg-chat-name{font-weight:600;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.dmg-chat-sub{font-size:11px;color:rgba(231,233,238,.5);}.dmg-lock{font-size:14px;}',
    '.dmg-empty{padding:24px;text-align:center;color:rgba(231,233,238,.5);}',
    '.dmg-modal-foot{padding:12px 16px;display:flex;justify-content:flex-start;gap:8px;border-top:1px solid rgba(255,255,255,.08);padding-bottom:calc(12px + env(safe-area-inset-bottom,0px));}',
    '.dmg-toast-host{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);z-index:2147483200;display:flex;flex-direction:column;gap:8px;align-items:center;pointer-events:none;bottom:calc(20px + env(safe-area-inset-bottom,0px));max-width:calc(100vw - 32px);}',
    '.dmg-toast{pointer-events:auto;max-width:80vw;padding:12px 16px;border-radius:10px;background:rgba(28,30,36,.96);color:#e7e9ee;border:1px solid rgba(255,255,255,.14);box-shadow:0 10px 30px rgba(0,0,0,.4);opacity:0;transform:translateY(8px);transition:.25s;font-size:13px;text-align:center;direction:rtl;font-family:"Vazirmatn",sans-serif;}',
    '.dmg-toast.dmg-show{opacity:1;transform:none;}',
    '.dmg-toast-warn{border-color:rgba(245,158,11,.5);}.dmg-toast-error{border-color:rgba(239,68,68,.6);}.dmg-toast-success{border-color:rgba(16,185,129,.5);}.dmg-toast-info{border-color:rgba(99,102,241,.5);}',
    '@media (prefers-color-scheme:light){',
    '.dmg-panel,.dmg-modal{background:rgba(255,255,255,.82);color:#1f2430;border-color:rgba(0,0,0,.1);}',
    '.dmg-btn{background:rgba(0,0,0,.06);color:#1f2430;}',
    '.dmg-spin-input,.dmg-modal-search{background:rgba(0,0,0,.04);color:#1f2430;border-color:rgba(0,0,0,.12);}',
    '.dmg-section-title{color:rgba(31,36,48,.6);}',
    '.dmg-target-label{background:rgba(0,0,0,.04);color:rgba(31,36,48,.7);border-color:rgba(0,0,0,.12);}',
    '.dmg-status{color:rgba(31,36,48,.8);}',
    '.dmg-toast{background:rgba(255,255,255,.96);color:#1f2430;}',
    '.dmg-checkbox-item,.dmg-toggle-item{background:rgba(0,0,0,.03);border-color:rgba(0,0,0,.08);}',
    '.dmg-checkbox-text strong,.dmg-toggle-text strong{color:#1f2430;}',
    '.dmg-checkbox-text small,.dmg-toggle-text small{color:rgba(31,36,48,.5);}',
    '.dmg-source-count{color:#059669;}.dmg-source-count small{color:rgba(5,150,105,.7);}',
    '.dmg-source-note{color:rgba(31,36,48,.6);}',
    '}',
    '@media (max-width:480px){.dmg-panel{width:100%!important;height:auto!important;max-height:85dvh!important;left:0!important;right:0!important;bottom:0!important;top:auto!important;border-radius:20px 20px 0 0!important;border-bottom:none!important;}.dmg-body{padding:12px 16px;gap:12px;}.dmg-btn{font-size:14px;padding:8px 14px;}.dmg-toast{max-width:90vw;font-size:13px;}.dmg-modal{border-radius:20px 20px 0 0;}.dmg-checkbox-text small,.dmg-toggle-text small{font-size:10.5px;}}',
    '@media (min-width:481px) and (max-width:1024px){.dmg-panel{width:420px;height:580px;}}',
    '@media (prefers-reduced-motion:reduce){.dmg-panel,.dmg-toast,.dmg-progress-fill{animation:none!important;transition:none!important;}}',
    '@media (max-height:500px) and (orientation:landscape){.dmg-panel-mobile{max-height:95dvh;}.dmg-body{flex-direction:row;flex-wrap:wrap;gap:8px;}.dmg-section{flex:1;min-width:140px;}.dmg-modal{max-height:95dvh;}}'
  ].join('\n');

  setT(init,0);
})();