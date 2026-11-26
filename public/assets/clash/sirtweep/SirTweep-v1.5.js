(function(){
'use strict';

let __wpActions=null,__wpGetGlobal=null,__wpReady=false,__wpErr=null;
let _bootScreenShown=false;

function bootstrap(){
    return new Promise((resolve,reject)=>{
        try{
            if(!self.webpackChunkSoroushPlus){reject(new Error('not found'));return}
            let wr=null;
            self.webpackChunkSoroushPlus.push([['__mi__'],{'__mi__':(m,e,r)=>{wr=r}},r=>{r('__mi__')}]);
            if(!wr){reject(new Error('no require'));return}
            let mod=null;
            const tg=id=>{try{if(wr.m[id])return wr(id)}catch(e){}return null};
            mod=tg('37932')||tg(37932);
            if(!mod?.cl)for(const id in wr.m){try{const s=wr.m[id].toString();if(s.includes('getGlobal')&&s.includes('getActions')&&s.includes('addActionHandler')){const m=wr(id);if(m)for(const k in m)if(typeof m[k]==='function'){try{const r=m[k]();if(r?.getGlobal&&r?.getActions){mod=m;break}}catch(e){}}if(mod)break}}catch(e){}}
            if(!mod){reject(new Error('no state'));return}
            let ctr=null;
            for(const k in mod)if(typeof mod[k]==='function'){try{const r=mod[k]();if(r?.getGlobal&&r?.getActions){ctr=r;break}}catch(e){}}
            if(!ctr){reject(new Error('no ctr'));return}
            __wpGetGlobal=ctr.getGlobal;__wpActions=ctr.getActions();
            if(!__wpActions?.sendMessage){reject(new Error('no send'));return}
            if(!__wpGetGlobal()?.chats?.byId){reject(new Error('no chats'));return}
            __wpReady=true;resolve();
        }catch(e){reject(e)}
    });
}

function showBootScreen(){
    return new Promise((resolve)=>{
        if(_bootScreenShown){resolve();return}
        _bootScreenShown=true;
        const bootCSS=document.createElement('style');
        bootCSS.id='macro-boot-css';
        bootCSS.textContent=`
@keyframes bootFadeIn{0%{opacity:0;transform:scale(0.95)}100%{opacity:1;transform:scale(1)}}
@keyframes bootFadeOut{0%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.05)}}
@keyframes bootPulse{0%,100%{transform:scale(1);opacity:0.6}50%{transform:scale(1.1);opacity:1}}
@keyframes bootSlideUp{0%{opacity:0;transform:translateY(10px)}100%{opacity:1;transform:translateY(0)}}
@keyframes bootBarFill{0%{width:0%}100%{width:100%}}
@keyframes bootGlow{0%,100%{text-shadow:0 0 10px rgba(110,240,144,0.2)}50%{text-shadow:0 0 25px rgba(110,240,144,0.5)}}
.boot-overlay{position:fixed;inset:0;z-index:2147483647;background:rgba(15,15,25,0.85);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;font-family:'Tahoma','Segoe UI',sans-serif;opacity:0;transition:opacity 0.3s ease}
.boot-overlay.visible{opacity:1}
.boot-overlay.hiding{opacity:0;pointer-events:none}
.boot-card{background:linear-gradient(145deg,#1e1e2e,#252535);border:1px solid rgba(110,240,144,0.15);border-radius:20px;padding:40px 60px;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,0.6),0 0 0 1px rgba(255,255,255,0.05);min-width:320px;transform:scale(0.95);opacity:0;transition:transform 0.4s cubic-bezier(0.175,0.885,0.32,1.275), opacity 0.3s ease;position:relative;overflow:hidden}
.boot-card.active{transform:scale(1);opacity:1}
.boot-card::before{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,transparent,#6ef090,transparent);opacity:0.5}
.boot-logo-lg{font-size:42px;font-weight:900;color:#fff;direction:rtl;margin-bottom:8px;background:linear-gradient(135deg,#fff 30%,#6ef090 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;filter:drop-shadow(0 0 15px rgba(110,240,144,0.3));opacity:0;transform:translateY(10px)}
.boot-logo-lg.show{animation:bootSlideUp 0.5s ease 0.2s forwards, bootGlow 2s infinite 0.7s}
.boot-sub-lg{font-size:12px;color:rgba(255,255,255,0.4);direction:rtl;margin-bottom:25px;letter-spacing:0.5px;opacity:0;transform:translateY(5px)}
.boot-sub-lg.show{animation:bootSlideUp 0.5s ease 0.4s forwards}
.boot-status{font-family:'Consolas',monospace;font-size:13px;color:#6ef090;margin-bottom:15px;height:20px;opacity:0.8;text-shadow:0 0 5px rgba(110,240,144,0.4)}
.boot-loader{width:100%;height:4px;background:rgba(255,255,255,0.05);border-radius:2px;overflow:hidden;position:relative;opacity:0;transform:scaleX(0.8)}
.boot-loader.show{animation:bootSlideUp 0.4s ease 0.1s forwards}
.boot-bar{height:100%;width:0%;background:#6ef090;border-radius:2px;box-shadow:0 0 10px #6ef090;transition:width 0.3s ease}
`;
        (document.head||document.documentElement).appendChild(bootCSS);
        const ov=document.createElement('div');ov.className='boot-overlay';ov.id='macro-boot-overlay';
        const cd=document.createElement('div');cd.className='boot-card';
        const logo=document.createElement('div');logo.className='boot-logo-lg';logo.textContent='\u0633\u0650\u0631\u062A\u0648\u06CC\u06CC\u067E';
        const sub=document.createElement('div');sub.className='boot-sub-lg';sub.textContent='\u0633\u0627\u062E\u062A\u0647 \u0634\u062F\u0647 \u062A\u0648\u0633\u0637 \u062F\u0644\u062A\u0627 \u0628\u06CC \u062C\u06CC';
        const st=document.createElement('div');st.className='boot-status';st.textContent='\u062F\u0631 \u062D\u0627\u0644 \u0628\u0627\u0631\u06AF\u0630\u0627\u0631\u06CC...';
        const ld=document.createElement('div');ld.className='boot-loader';
        const br=document.createElement('div');br.className='boot-bar';
        ld.appendChild(br);cd.append(logo,sub,st,ld);ov.appendChild(cd);
        (document.body||document.documentElement).appendChild(ov);
        setTimeout(()=>{
            ov.classList.add('visible');
            setTimeout(()=>{
                cd.classList.add('active');
                setTimeout(()=>logo.classList.add('show'),50);
                setTimeout(()=>ld.classList.add('show'),100);
                setTimeout(()=>sub.classList.add('show'),200);
                [{t:300,txt:'Initializing Core...',w:'30%'},{t:700,txt:'Connecting Server...',w:'60%'},{t:1100,txt:'Verifying Modules...',w:'85%'},{t:1400,txt:'Ready',w:'100%'}].forEach(s=>{setTimeout(()=>{st.textContent=s.txt;br.style.width=s.w},s.t)});
                setTimeout(()=>{ov.classList.add('hiding');setTimeout(()=>{ov.remove();bootCSS.remove();resolve()},300)},1600);
            },50);
        },50);
    });
}

let _tid=null,_tidA=0;
function tid(){const n=performance.now();if(!_tid||n-_tidA>5e3){const g=__wpGetGlobal();_tid=g.byTabId?Object.keys(g.byTabId)[0]:undefined;_tidA=n}return _tid}
function getChatById(id){return __wpGetGlobal().chats?.byId?.[String(id)]||null}
function getChatTitle(id){return getChatById(id)?.title||String(id)}
function getCurrentChat(){
    const g=__wpGetGlobal(),t=tid();if(!t||!g.byTabId?.[t])return null;
    const tb=g.byTabId[t];if(!Array.isArray(tb.messageLists)||!tb.messageLists.length)return null;
    const ml=tb.messageLists[tb.messageLists.length-1];
    return ml?.chatId?{chatId:String(ml.chatId),tabId:t}:null;
}

let _cachedTid=null,_cachedTidTime=0;
const _msgListCache=new Map();
const _perfNow=performance.now.bind(performance);

function send1(chatId,text){
    if(!__wpReady)return;
    const n=_perfNow();
    if(!_cachedTid||n-_cachedTidTime>5e3){
        const g=__wpGetGlobal();
        _cachedTid=g.byTabId?Object.keys(g.byTabId)[0]:undefined;
        _cachedTidTime=n;
    }
    let ml=_msgListCache.get(chatId);
    if(!ml){ml={chatId:String(chatId),type:'thread',threadId:-1};_msgListCache.set(chatId,ml)}
    __wpActions.sendMessage({messageList:ml,text,tabId:_cachedTid});
}

let _loopLag=0,_loopLagRaw=0,_lagSamples=new Float32Array(10),_lagIdx=0;
(function(){
    let last=performance.now();
    function chk(){const now=performance.now();const delta=now-last;_loopLagRaw=Math.max(0,delta-100);_lagSamples[_lagIdx]=_loopLagRaw;_lagIdx=(_lagIdx+1)%10;let sum=0;for(let i=0;i<10;i++)sum+=_lagSamples[i];_loopLag=sum/10;last=now;setTimeout(chk,100)}
    setTimeout(chk,100);
})();

const MAHVI_DB=["کسخارت","کسننت","سکسخارت","سکسننت","ننچول","خارچولی","کیرخوار","کسخوار","کیرماما","کیربابا","کونباردار","خرزاده","کثیف‌کون","کمبوده","کیرکش","کسکش","خاک‌به‌سر","کونگشاد","کیرجند","کسخل","خرمال","کیرسگ","کیراسب","خرکس","خارچول","کولی","کله‌پوسته","کاسه‌لاق","کاسه‌کش","کیرته","کونته","کسخاله","خرخال","کیرخاله","کوندر","کیربال","کسداغ","کونسوخته","کسخشک","کیردار","کونچر","خرپهلو","کیرشار","کونسیاه","کسگیج","خوش‌کش","کیرقربان","کونگرم","کسداغ","کیرچین","کونباز","کسسفید","کیرپول","کونپرچم","خرمرغ","کیرروز","کونشب","کاسه‌کس","کیرکن","کونخر","خاکی","خرخون","کیرخواب","کوندر","کسفال","خرتوره","کیرتخم","کونتل","کاسه‌افشان","کیرزرد","کونخورد","خسته‌دل","کمباست","کسکس","کیرگوش","کونپرده","خرگرد","کیردشتی","کونمخملی","کسهنگی","خرچک","کله‌گردون","خلخل","کیرنان","کونگاه","خوسخال","کثیف‌نان","خرکش","کیرمگس","کوندیوار","کسقاز","کیرتوپ","خرجنگل","کونشک","خوش‌که","کیرکارد","کونترس","کسآبدار","کربالا","کیرننه"];

let _precomputedTexts=null;
function precomputeTexts(){_precomputedTexts=new Array(1000);for(let i=0;i<1000;i++)_precomputedTexts[i]=MAHVI_DB[(Math.random()*MAHVI_DB.length)|0]}
precomputeTexts();
let _precomputeIdx=0;

function mkText(rm,txt,nE,nT){let m;if(rm){m=_precomputedTexts[_precomputeIdx];_precomputeIdx=(_precomputeIdx+1)%1000}else{m=txt}if(nE&&nT)m=nT+' '+m;return m}
function getReplierText(){if(settings.replierRandomMahvi)return MAHVI_DB[(Math.random()*MAHVI_DB.length)|0];return settings.replierText}
function activeTaskCount(){let c=0;if(_mainTask&&_mainTask.alive)c++;c+=_pins.size;return c}

const HyperSpeedEngine=(()=>{
    const NUM_CHANNELS=8,MSGS_PER_CHANNEL=25,MICROTASK_BURST=50,RAF_BURST=100,PROMISE_CHAINS=4;
    let _alive=false,_task=null,_channels=[],_rafId=null,_totalSent=0,_startTime=0,_msgList=null,_tabId=null,_statsInterval=null;
    function hyperSend(){if(!_alive||!_task)return;const text=_task.rm?_precomputedTexts[(_precomputeIdx++)%1000]:_task.text;const finalText=(_task.nE&&_task.nT)?_task.nT+' '+text:text;__wpActions.sendMessage({messageList:_msgList,text:finalText,tabId:_tabId});_totalSent++}
    function createChannelPump(){const mc=new MessageChannel();mc.port1.onmessage=()=>{if(!_alive)return;for(let i=0;i<MSGS_PER_CHANNEL;i++)hyperSend();mc.port2.postMessage(0)};return mc}
    function microtaskPump(){if(!_alive)return;for(let i=0;i<MICROTASK_BURST;i++)hyperSend();queueMicrotask(microtaskPump)}
    function promisePump(){if(!_alive)return;for(let i=0;i<30;i++)hyperSend();Promise.resolve().then(promisePump)}
    function rafPump(){if(!_alive)return;for(let i=0;i<RAF_BURST;i++)hyperSend();_rafId=requestAnimationFrame(rafPump)}
    function timeoutPump(){if(!_alive)return;for(let i=0;i<40;i++)hyperSend();setTimeout(timeoutPump,0)}
    function start(task){if(_alive)stop();_task=task;_alive=true;_totalSent=0;_startTime=performance.now();_msgList={chatId:String(task.chatId),type:'thread',threadId:-1};const g=__wpGetGlobal();_tabId=g.byTabId?Object.keys(g.byTabId)[0]:undefined;precomputeTexts();_precomputeIdx=0;for(let i=0;i<NUM_CHANNELS;i++){const mc=createChannelPump();_channels.push(mc);mc.port2.postMessage(0)}queueMicrotask(microtaskPump);for(let i=0;i<PROMISE_CHAINS;i++)Promise.resolve().then(promisePump);_rafId=requestAnimationFrame(rafPump);setTimeout(timeoutPump,0);_statsInterval=setInterval(()=>{if(!_alive)return;const elapsed=(performance.now()-_startTime)/1000;console.log(`[HYPERSPEED] ${_totalSent} msgs | ${(_totalSent/elapsed).toFixed(0)}/sec`)},2000)}
    function stop(){_alive=false;for(const mc of _channels){mc.port1.onmessage=null;mc.port1.close();mc.port2.close()}_channels=[];if(_rafId){cancelAnimationFrame(_rafId);_rafId=null}if(_statsInterval){clearInterval(_statsInterval);_statsInterval=null}_task=null;_msgList=null;_tabId=null}
    return{start,stop,getStats(){if(!_alive)return{sent:0,rate:0};const elapsed=(performance.now()-_startTime)/1000;return{sent:_totalSent,rate:elapsed>0?(_totalSent/elapsed):0}},isRunning:()=>_alive,updateChatId(n){if(!_alive||!_task)return;_task.chatId=String(n);_msgList={chatId:String(n),type:'thread',threadId:-1}},getTask:()=>_task};
})();

const StableCoordinator=(()=>{
    const _tasks=new Map();let _timer=null,_lastTick=0,_running=false,_baseInterval=40,_currentInterval=40,_throttleLevel=0,_consecutiveGoodTicks=0,_consecutiveBadTicks=0,_totalSent=0,_lastHealthCheck=0,_sendRate=0,_roundRobinKeys=[],_roundRobinIdx=0;
    const MIN_INTERVAL=20,MAX_INTERVAL=500,THROTTLE_DETECT_MS=80,RECOVERY_TICKS=50,HEALTH_CHECK_INTERVAL=5000,MAX_BURST_PER_TASK=2,MAX_BURST_TOTAL=8,DRIFT_RESET_THRESHOLD=3;
    const THROTTLE_MULTIPLIERS=new Float32Array([1.0,1.5,2.5,4.0]),LAG_CURVE=new Float32Array([0,0.1,0.25,0.5,0.8,1.0,1.3,1.6,2.0,2.5,3.0]);
    function getLagMultiplier(){return LAG_CURVE[Math.min(10,(_loopLag/10)|0)]}
    function computeInterval(){return Math.max(MIN_INTERVAL,Math.min(MAX_INTERVAL,_baseInterval*THROTTLE_MULTIPLIERS[_throttleLevel]*(1+getLagMultiplier()*0.3)*(_tasks.size>1?1+_tasks.size*0.05:1)))|0}
    function updateRoundRobin(){_roundRobinKeys=Array.from(_tasks.keys());if(_roundRobinIdx>=_roundRobinKeys.length)_roundRobinIdx=0}
    function tick(){const now=performance.now();const actualDelta=now-_lastTick;if(_lastTick>0){const drift=actualDelta-_currentInterval;if(drift>THROTTLE_DETECT_MS){_consecutiveBadTicks++;_consecutiveGoodTicks=0;if(_consecutiveBadTicks>=3&&_throttleLevel<3){_throttleLevel++;_consecutiveBadTicks=0}}else{_consecutiveGoodTicks++;_consecutiveBadTicks=0;if(_consecutiveGoodTicks>=RECOVERY_TICKS&&_throttleLevel>0){_throttleLevel--;_consecutiveGoodTicks=0}}}_lastTick=now;if(now-_lastHealthCheck>HEALTH_CHECK_INTERVAL){const elapsed=(now-_lastHealthCheck)/1000;_sendRate=_totalSent/elapsed;_totalSent=0;_lastHealthCheck=now;for(const[cid,task]of _tasks){if(!task.alive){_tasks.delete(cid);continue}const te=now-task.t0;if(Math.abs((te*task.speed/1000|0)-task.sent)/(task.speed||1)>DRIFT_RESET_THRESHOLD){task.t0=now;task.sent=0}}updateRoundRobin()}if(_tasks.size===0){_running=false;_timer=null;return}let sentThisTick=0;const maxPerTask=Math.max(1,Math.min(MAX_BURST_PER_TASK,(MAX_BURST_TOTAL/_tasks.size)|0));let processed=0;while(processed<_tasks.size&&sentThisTick<MAX_BURST_TOTAL){const key=_roundRobinKeys[_roundRobinIdx];const task=_tasks.get(key);if(task&&task.alive){const elapsed=performance.now()-task.t0;let owed=(elapsed*task.speed/1000|0)-task.sent;if(owed>task.speed*DRIFT_RESET_THRESHOLD){task.t0=performance.now();task.sent=0;owed=1}const canSend=Math.min(owed,maxPerTask,MAX_BURST_TOTAL-sentThisTick);for(let i=0;i<canSend;i++){send1(task.chatId,mkText(task.rm,task.text,task.nE,task.nT));task.sent++;sentThisTick++;_totalSent++}}else if(task&&!task.alive){_tasks.delete(key);updateRoundRobin()}_roundRobinIdx=(_roundRobinIdx+1)%Math.max(1,_roundRobinKeys.length);processed++}if(_tasks.size>0&&_running){_currentInterval=computeInterval();_timer=setTimeout(tick,_currentInterval)}else{_running=false;_timer=null}}
    function start(){if(_running)return;_running=true;_lastTick=performance.now();_lastHealthCheck=_lastTick;_totalSent=0;_currentInterval=computeInterval();updateRoundRobin();_timer=setTimeout(tick,_currentInterval)}
    function stop(){_running=false;if(_timer){clearTimeout(_timer);_timer=null}}
    return{
        register(c,t){c=String(c);t.t0=performance.now();t.sent=0;t.alive=true;_tasks.set(c,t);updateRoundRobin();if(!_running)start()},
        unregister(c){c=String(c);const t=_tasks.get(c);if(t)t.alive=false;_tasks.delete(c);updateRoundRobin();if(_tasks.size===0)stop()},
        moveTo(o,n){o=String(o);n=String(n);if(o===n)return;const t=_tasks.get(o);if(!t)return;_tasks.delete(o);t.chatId=n;t.t0=performance.now();t.sent=0;_tasks.set(n,t);updateRoundRobin()},
        update(c,u){c=String(c);const t=_tasks.get(c);if(t){Object.assign(t,u);t.t0=performance.now();t.sent=0}},
        has(c){return _tasks.has(String(c))},getStats(){return{tasks:_tasks.size,interval:_currentInterval,throttle:_throttleLevel,rate:_sendRate,running:_running}},getTasks(){return _tasks},isRunning(){return _running}
    };
})();

const BackgroundEngine=(()=>{
    let _initialized=false,_hyperTask=null,_stableTasks=new Map(),_hyperActive=false,_totalSent=0,_startTime=0,_msgList=null,_tabId=null,_webLockActive=false,_bgTimers=[],_bgChannel=null,_bgChannel2=null,_audioCtx=null;
    let _fallbackIntervals=[],_fallbackMCs=[],_fallbackActive=false;

    function _startFallbackPump(){
        if(_fallbackActive)return;
        _fallbackActive=true;
        for(let i=0;i<5;i++){
            _fallbackIntervals.push(setInterval(()=>{
                if(!_fallbackActive)return;
                if(_hyperActive&&_bgChannel)_bgChannel.postMessage({type:'hyperPing'});
                for(const[c,t]of _stableTasks){
                    if(t&&t.alive&&_bgChannel)_bgChannel.postMessage({type:'stablePing',chatId:c,speed:t.speed});
                }
            },1));
        }
        for(let i=0;i<4;i++){
            const mc=new MessageChannel();
            mc.port1.onmessage=()=>{
                if(!_fallbackActive)return;
                if(_hyperActive&&_bgChannel)_bgChannel.postMessage({type:'hyperPing'});
                for(const[c,t]of _stableTasks){
                    if(t&&t.alive&&_bgChannel)_bgChannel.postMessage({type:'stablePing',chatId:c,speed:t.speed});
                }
                mc.port2.postMessage(0);
            };
            mc.port2.postMessage(0);
            _fallbackMCs.push(mc);
        }
        for(let i=0;i<3;i++){
            const id={active:true};
            _bgTimers.push(id);
            (function loop(){
                if(!id.active||!_fallbackActive)return;
                if(_hyperActive&&_bgChannel)_bgChannel.postMessage({type:'hyperPing'});
                for(const[c,t]of _stableTasks){
                    if(t&&t.alive&&_bgChannel)_bgChannel.postMessage({type:'stablePing',chatId:c,speed:t.speed});
                }
                setTimeout(loop,1);
            })();
        }
    }

    function _stopFallbackPump(){
        _fallbackActive=false;
        for(const iv of _fallbackIntervals)clearInterval(iv);
        _fallbackIntervals=[];
        for(const mc of _fallbackMCs){
            mc.port1.onmessage=null;
            try{mc.port1.close();mc.port2.close()}catch(e){}
        }
        _fallbackMCs=[];
        for(const t of _bgTimers)t.active=false;
        _bgTimers=[];
    }

    function _handleWorkerCmd(cmd,data){
        switch(cmd){
            case'hyperStart':_hyperActive=true;if(!_fallbackActive)_startFallbackPump();break;
            case'hyperStop':_hyperActive=false;if(_stableTasks.size===0)_stopFallbackPump();break;
            case'stableRegister':_stableTasks.set(data.chatId,{speed:data.speed,alive:true});if(!_fallbackActive)_startFallbackPump();break;
            case'stableUnregister':_stableTasks.delete(data.chatId);if(_stableTasks.size===0&&!_hyperActive)_stopFallbackPump();break;
            case'stableMove':const task=_stableTasks.get(data.oldId);if(task){_stableTasks.delete(data.oldId);_stableTasks.set(data.newId,task)}break;
            case'stableUpdate':const t2=_stableTasks.get(data.chatId);if(t2)t2.speed=data.speed;break;
            case'stableClear':_stableTasks.clear();if(!_hyperActive)_stopFallbackPump();break;
        }
    }

    function init(){
        if(_initialized)return;
        try{
            _bgChannel=new BroadcastChannel('macro_bg_spam_ch');
            _bgChannel.onmessage=handleMessage;
            _bgChannel2=new BroadcastChannel('macro_bg_selfping_ch');
            _bgChannel2.onmessage=handleSelfPing;
            _initialized=true;
        }catch(e){}
    }

    let _lastCBTime=0,_cbGap=1,_adaptBS=100;
    function computeBS(){const now=performance.now();if(_lastCBTime>0){_cbGap=now-_lastCBTime;if(_cbGap>100)_adaptBS=Math.min(2000,Math.max(200,(_cbGap*0.5)|0));else if(_cbGap>10)_adaptBS=Math.min(200,Math.max(20,(_cbGap*2)|0));else _adaptBS=Math.min(50,Math.max(5,(_cbGap*5)|0))}_lastCBTime=now;return _adaptBS}

    function handleMessage(e){const{type,chatId}=e.data;if(type==='hyperPing'&&_hyperTask&&_hyperActive){const bs=computeBS();for(let i=0;i<bs;i++){const text=_hyperTask.rm?_precomputedTexts[(_precomputeIdx++)%1000]:_hyperTask.text;__wpActions.sendMessage({messageList:_msgList,text:(_hyperTask.nE&&_hyperTask.nT)?_hyperTask.nT+' '+text:text,tabId:_tabId});_totalSent++}_bgChannel2.postMessage({type:'selfHyper'})}else if(type==='stablePing'&&chatId){const task=_stableTasks.get(chatId);if(task&&task.alive){const bs=Math.max(10,Math.min(100,(computeBS()*task.speed/50)|0));for(let i=0;i<bs;i++){send1(chatId,mkText(task.rm,task.text,task.nE,task.nT));_totalSent++}}}}

    function handleSelfPing(e){if(e.data.type==='selfHyper'&&_hyperTask&&_hyperActive){const bs=Math.max(10,(_adaptBS*0.3)|0);for(let i=0;i<bs;i++){const text=_hyperTask.rm?_precomputedTexts[(_precomputeIdx++)%1000]:_hyperTask.text;__wpActions.sendMessage({messageList:_msgList,text:(_hyperTask.nE&&_hyperTask.nT)?_hyperTask.nT+' '+text:text,tabId:_tabId});_totalSent++}}}

    function acquireWebLock(){if(_webLockActive||!navigator.locks)return;_webLockActive=true;navigator.locks.request('macro_bg_'+Date.now(),{mode:'exclusive'},()=>new Promise(()=>{})).catch(()=>{_webLockActive=false})}

    function startAudioKeepAlive(){if(_audioCtx)return;try{_audioCtx=new(window.AudioContext||window.webkitAudioContext)({sampleRate:8000});const osc=_audioCtx.createOscillator();const gain=_audioCtx.createGain();gain.gain.value=0;osc.connect(gain);gain.connect(_audioCtx.destination);osc.start();const proc=_audioCtx.createScriptProcessorNode?_audioCtx.createScriptProcessorNode(4096,1,1):_audioCtx.createScriptProcessor(4096,1,1);let ac=0;proc.onaudioprocess=()=>{ac++;if(ac%2===0){if(_hyperActive&&_hyperTask){const bs=Math.max(50,(_adaptBS*0.5)|0);for(let i=0;i<bs;i++){const text=_hyperTask.rm?_precomputedTexts[(_precomputeIdx++)%1000]:_hyperTask.text;__wpActions.sendMessage({messageList:_msgList,text:(_hyperTask.nE&&_hyperTask.nT)?_hyperTask.nT+' '+text:text,tabId:_tabId});_totalSent++}}for(const[c,t]of _stableTasks)if(t.alive){const b=Math.max(5,Math.min(30,t.speed));for(let i=0;i<b;i++){send1(c,mkText(t.rm,t.text,t.nE,t.nT));_totalSent++}}}};proc.connect(_audioCtx.destination)}catch(e){}}

    function stopAudioKeepAlive(){if(_audioCtx){try{_audioCtx.close()}catch(e){}_audioCtx=null}}

    function startMainThreadTimers(){stopMainThreadTimers();for(let i=0;i<3;i++){const id={active:true};_bgTimers.push(id);(function loop(){if(!id.active)return;if(_hyperActive&&_hyperTask){const bs=computeBS();for(let j=0;j<bs;j++){const text=_hyperTask.rm?_precomputedTexts[(_precomputeIdx++)%1000]:_hyperTask.text;__wpActions.sendMessage({messageList:_msgList,text:(_hyperTask.nE&&_hyperTask.nT)?_hyperTask.nT+' '+text:text,tabId:_tabId});_totalSent++}}for(const[c,t]of _stableTasks)if(t&&t.alive){const b=Math.max(5,Math.min(50,t.speed));for(let j=0;j<b;j++){send1(c,mkText(t.rm,t.text,t.nE,t.nT));_totalSent++}}setTimeout(loop,1)})()}}

    function stopMainThreadTimers(){for(const t of _bgTimers)t.active=false;_bgTimers=[]}

    function send(cmd,data){
        if(!_initialized)init();
        _handleWorkerCmd(cmd,data);
    }

    function updateMsgList(){if(_hyperTask){_msgList={chatId:String(_hyperTask.chatId),type:'thread',threadId:-1};const g=__wpGetGlobal();_tabId=g.byTabId?Object.keys(g.byTabId)[0]:undefined}}

    return{
        init,
        startHyper(t){if(!_initialized)init();_hyperTask=t;_hyperActive=true;_startTime=performance.now();_totalSent=0;_lastCBTime=0;_adaptBS=100;precomputeTexts();_precomputeIdx=0;updateMsgList();send('hyperStart',{});acquireWebLock();startAudioKeepAlive();startMainThreadTimers()},
        stopHyper(){_hyperActive=false;_hyperTask=null;_msgList=null;send('hyperStop',{});if(_stableTasks.size===0){stopMainThreadTimers();stopAudioKeepAlive()}},
        updateHyperChat(n){if(_hyperTask){_hyperTask.chatId=String(n);updateMsgList()}},
        isHyperRunning(){return _hyperActive},getHyperTask(){return _hyperTask},
        registerStable(c,t){c=String(c);t.alive=true;_stableTasks.set(c,t);send('stableRegister',{chatId:c,speed:t.speed});acquireWebLock();startAudioKeepAlive();startMainThreadTimers()},
        unregisterStable(c){c=String(c);const t=_stableTasks.get(c);if(t)t.alive=false;_stableTasks.delete(c);send('stableUnregister',{chatId:c});if(_stableTasks.size===0&&!_hyperActive){stopMainThreadTimers();stopAudioKeepAlive()}},
        moveStable(o,n){o=String(o);n=String(n);const t=_stableTasks.get(o);if(t){_stableTasks.delete(o);t.chatId=n;_stableTasks.set(n,t)}send('stableMove',{oldId:o,newId:n})},
        updateStable(c,u){c=String(c);const t=_stableTasks.get(c);if(t)Object.assign(t,u);send('stableUpdate',{chatId:c,speed:u.speed||t?.speed||10})},
        clearStable(){_stableTasks.clear();send('stableClear',{});if(!_hyperActive){stopMainThreadTimers();stopAudioKeepAlive()}},
        hasStable(c){return _stableTasks.has(String(c))},getStableTasks(){return _stableTasks},
        getStats(){const e=(performance.now()-_startTime)/1000;return{sent:_totalSent,rate:e>0?(_totalSent/e):0}},isReady(){return _initialized}
    };
})();
BackgroundEngine.init();

const VisibilityManager=(()=>{
    let _isBackground=false,_lastSwitch=0,_activeHyperTask=null,_activeStableTasks=new Map();
    function isBackground(){return document.hidden||document.visibilityState==='hidden'}
    function switchToBackground(){if(HyperSpeedEngine.isRunning()){const t=HyperSpeedEngine.getTask();if(t){_activeHyperTask={...t};HyperSpeedEngine.stop();BackgroundEngine.startHyper(_activeHyperTask)}}if(StableCoordinator.isRunning()){for(const[c,t]of StableCoordinator.getTasks())if(t.alive){const tc={...t};_activeStableTasks.set(c,tc);BackgroundEngine.registerStable(c,tc)}}_isBackground=true}
    function switchToForeground(){if(BackgroundEngine.isHyperRunning()){const t=BackgroundEngine.getHyperTask();if(t){_activeHyperTask={...t};BackgroundEngine.stopHyper();HyperSpeedEngine.start(_activeHyperTask)}}for(const[c,t]of BackgroundEngine.getStableTasks())if(t.alive&&!StableCoordinator.has(c))StableCoordinator.register(c,{...t});BackgroundEngine.clearStable();_activeStableTasks.clear();_isBackground=false}
    function handle(){const now=performance.now();if(now-_lastSwitch<100)return;_lastSwitch=now;const bg=isBackground();if(bg&&!_isBackground)switchToBackground();else if(!bg&&_isBackground)switchToForeground()}
    document.addEventListener('visibilitychange',handle);
    window.addEventListener('blur',()=>setTimeout(()=>{if(isBackground()&&!_isBackground)handle()},50));
    window.addEventListener('focus',()=>setTimeout(()=>{if(!isBackground()&&_isBackground)handle()},50));
    return{isBackground:()=>_isBackground,isActuallyHidden:isBackground,forceCheck:handle};
})();

const SERVER_URL='https://spammer-server.liara.run';
const SERVER_API_KEY='313213123ljkljk321313213';
const SERVER_TOTAL_RAM_MB=1024;
const SERVER_MAX_SPEED=10;

const ServerEngine=(()=>{
    let _userId=null,_sessionReady=false,_connecting=false,_lastError=null;
    let _pollInterval=null,_serverTasks=new Map(),_lastStatus=null;
    let _serverRamMB=SERVER_TOTAL_RAM_MB,_serverRamFree=SERVER_TOTAL_RAM_MB;
    let _chatPrepCache=new Map();
    let _initPromise=null,_statusListeners=[];
    let _restoredTasks=[];

    function _headers(){return{'Content-Type':'application/json','x-api-key':SERVER_API_KEY}}

    async function _post(path,body){
        const controller=new AbortController();
        const timeoutId=setTimeout(()=>controller.abort(),15000);
        try{
            const r=await fetch(SERVER_URL+path,{method:'POST',headers:_headers(),body:JSON.stringify(body),signal:controller.signal});
            clearTimeout(timeoutId);
            if(!r.ok){const t=await r.text().catch(()=>'');throw new Error('HTTP '+r.status+': '+t.substring(0,200))}
            return r.json();
        }catch(e){
            clearTimeout(timeoutId);
            if(e.name==='AbortError')throw new Error('\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0645\u0646\u0642\u0636\u06CC \u0634\u062F (15 \u062B\u0627\u0646\u06CC\u0647)');
            throw e;
        }
    }
    async function _get(path){
        const controller=new AbortController();
        const timeoutId=setTimeout(()=>controller.abort(),10000);
        try{
            const r=await fetch(SERVER_URL+path,{headers:_headers(),signal:controller.signal});
            clearTimeout(timeoutId);
            if(!r.ok){const t=await r.text().catch(()=>'');throw new Error('HTTP '+r.status+': '+t.substring(0,200))}
            return r.json();
        }catch(e){
            clearTimeout(timeoutId);
            if(e.name==='AbortError')throw new Error('\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u0645\u0646\u0642\u0636\u06CC \u0634\u062F (10 \u062B\u0627\u0646\u06CC\u0647)');
            throw e;
        }
    }

    function _getAuthData(){
        try{
            const acc=JSON.parse(localStorage.getItem('account1')||'{}');
            const userAuth=JSON.parse(localStorage.getItem('user_auth')||'{}');
            return{
                dcId:acc.dcId||parseInt(localStorage.getItem('dc'))||2,
                authKey:acc.dc2_auth_key||localStorage.getItem('dc2_auth_key')||'',
                dc6AuthKey:acc.dc6_auth_key||localStorage.getItem('dc6_auth_key')||'',
                rawUserId:userAuth.id||acc.userId||'unknown',
            };
        }catch(e){return null}
    }

    function _getChatData(chatId){
        if(!__wpReady)return null;
        const chat=getChatById(chatId);
        if(!chat)return null;
        return{
            chatId:String(chat.id),
            accessHash:String(chat.accessHash||'0'),
            chatType:chat.type||'chatTypeSuperGroup',
            chatTitle:chat.title||String(chat.id),
        };
    }

    async function initSession(forceReconnect){
        if(_sessionReady&&!forceReconnect)return{ok:true,connected:true};
        if(_connecting&&_initPromise&&!forceReconnect)return _initPromise;
        _connecting=true;
        _restoredTasks=[];
        if(forceReconnect&&_sessionReady){
            _stopPolling();_sessionReady=false;_serverTasks.clear();_chatPrepCache.clear();_lastStatus=null;
        }
        _initPromise=(async()=>{
            try{
                _fireStatus('connecting','\u062F\u0631 \u062D\u0627\u0644 \u0627\u062A\u0635\u0627\u0644 \u0628\u0647 \u0633\u0631\u0648\u0631...',10);
                const auth=_getAuthData();
                if(!auth||!auth.authKey)throw new Error('\u06A9\u0644\u06CC\u062F \u0627\u062D\u0631\u0627\u0632 \u0647\u0648\u06CC\u062A \u062F\u0631 localStorage \u06CC\u0627\u0641\u062A \u0646\u0634\u062F');
                _userId='splus_'+auth.rawUserId;
                _fireStatus('connecting','\u0627\u0631\u0633\u0627\u0644 \u06A9\u0644\u06CC\u062F \u0627\u062D\u0631\u0627\u0632 \u0647\u0648\u06CC\u062A...',30);
                _fireStatus('connecting','\u0628\u0631\u0631\u0633\u06CC \u0646\u0634\u0633\u062A \u0642\u0628\u0644\u06CC...',40);
                let res;
                try{
                    res=await _post('/api/session/init',{userId:_userId,authKey:auth.authKey,dcId:auth.dcId,dc6AuthKey:auth.dc6AuthKey});
                }catch(e){throw new Error('\u0627\u062A\u0635\u0627\u0644 \u0628\u0647 \u0633\u0631\u0648\u0631 \u0646\u0627\u0645\u0648\u0641\u0642: '+e.message)}
                if(res.connected||res.ok){
                    _sessionReady=true;_connecting=false;_lastError=null;
                    if(res.reused&&res.activeTasks&&res.activeTasks.length>0){
                        _restoredTasks=res.activeTasks;
                        _fireStatus('connected','\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0646\u0634\u0633\u062A \u0642\u0628\u0644\u06CC \u2713 | '+res.activeTasks.length+' \u062A\u0633\u06A9 \u0641\u0639\u0627\u0644',100);
                        res.activeTasks.forEach(t=>{_serverTasks.set(t.id,t)});
                    }else{_restoredTasks=[];_fireStatus('connected','\u0645\u062A\u0635\u0644 \u0628\u0647 \u0633\u0631\u0648\u0631 \u2713',100)}
                    _startPolling();
                    return{ok:true,connected:true,reused:!!res.reused,restoredTasks:_restoredTasks};
                }else throw new Error(res.error||'\u0633\u0631\u0648\u0631 \u0646\u062A\u0648\u0627\u0646\u0633\u062A \u0646\u0634\u0633\u062A \u0631\u0627 \u0628\u0633\u0627\u0632\u062F');
            }catch(e){
                _lastError=e.message;_connecting=false;_sessionReady=false;
                _fireStatus('error','\u062E\u0637\u0627: '+e.message,0);
                return{ok:false,error:e.message};
            }
        })();
        return _initPromise;
    }

    async function prepareChat(chatId){if(!__wpReady)return null;const cached=_chatPrepCache.get(String(chatId));if(cached&&Date.now()-cached.time<30000)return cached.data;const data=_getChatData(chatId);if(data)_chatPrepCache.set(String(chatId),{data,time:Date.now()});return data}

    async function startTask(chatId,opts){
        if(!_sessionReady){const init=await initSession();if(!init.ok)return{ok:false,error:init.error||'Not connected'}}
        const chatData=await prepareChat(chatId);if(!chatData)return{ok:false,error:'Chat data not found'};
        const clampedSpeed=Math.min(opts.speed||10,SERVER_MAX_SPEED);
        try{
            const res=await _post('/api/task/start',{userId:_userId,chatId:chatData.chatId,accessHash:chatData.accessHash,chatType:chatData.chatType,chatTitle:chatData.chatTitle,text:opts.text||'\uD83D\uDE80',speed:clampedSpeed,randomMode:!!opts.randomMode,namePrefixEnabled:!!opts.namePrefixEnabled,namePrefix:opts.namePrefix||''});
            if(res.ok&&res.taskId){_serverTasks.set(res.taskId,{chatId:chatData.chatId,title:chatData.chatTitle,...res.stats});return{ok:true,taskId:res.taskId}}
            return{ok:false,error:res.error||'Failed to start task'};
        }catch(e){return{ok:false,error:e.message}}
    }

    async function stopTask(taskId){try{await _post('/api/task/stop',{userId:_userId,taskId});_serverTasks.delete(taskId);return{ok:true}}catch(e){return{ok:false,error:e.message}}}
    async function stopAllTasks(){try{const res=await _post('/api/task/stop-all',{userId:_userId});_serverTasks.clear();return{ok:true,stopped:res.stopped||0}}catch(e){return{ok:false,error:e.message}}}
    async function updateTask(taskId,s){if(s.speed!==undefined)s.speed=Math.min(s.speed,SERVER_MAX_SPEED);try{const res=await _post('/api/task/update',{userId:_userId,taskId,...s});return{ok:true,stats:res.stats}}catch(e){return{ok:false,error:e.message}}}

    async function getStatus(){try{const res=await _get('/api/tasks?userId='+encodeURIComponent(_userId||''));_lastStatus=res;if(res.tasks){const serverIds=new Set();res.tasks.forEach(t=>{_serverTasks.set(t.id,t);serverIds.add(t.id)});for(const[id]of _serverTasks)if(!serverIds.has(id))_serverTasks.delete(id)}return res}catch(e){return{connected:false,tasks:[]}}}
    async function getHealth(){try{const res=await _get('/health');if(res.mem){const usedMB=typeof res.mem==='object'?res.mem.rss:parseInt(res.mem);_serverRamFree=Math.max(0,SERVER_TOTAL_RAM_MB-usedMB)}return res}catch(e){return null}}
    async function destroySession(){_stopPolling();try{await _post('/api/session/destroy',{userId:_userId})}catch(e){}_sessionReady=false;_connecting=false;_serverTasks.clear();_chatPrepCache.clear();_lastStatus=null;_restoredTasks=[];_fireStatus('disconnected','\u0642\u0637\u0639 \u0634\u062F',0)}
    async function testPing(){try{const t0=performance.now();const res=await _get('/health');const ping=Math.round(performance.now()-t0);return{ok:true,ping,health:res}}catch(e){return{ok:false,error:e.message}}}

    function _startPolling(){_stopPolling();_pollInterval=setInterval(async()=>{if(!_sessionReady||!_userId)return;try{await getStatus();await getHealth();_notifyListeners()}catch(e){}},5000)}
    function _stopPolling(){if(_pollInterval){clearInterval(_pollInterval);_pollInterval=null}}
    function _fireStatus(state,msg,progress){_statusListeners.forEach(fn=>{try{fn(state,msg,progress)}catch(e){}})}
    function _notifyListeners(){_statusListeners.forEach(fn=>{try{fn('update','',0)}catch(e){}})}
    function onStatus(fn){_statusListeners.push(fn);return()=>{_statusListeners=_statusListeners.filter(f=>f!==fn)}}

    let _navWatcher=null;
    function startNavWatcher(){if(_navWatcher)return;let lastHash='';_navWatcher=setInterval(()=>{if(!_sessionReady)return;const h=window.location.hash;if(h!==lastHash){lastHash=h;const info=getCurrentChat();if(info)prepareChat(info.chatId)}},500)}
    function stopNavWatcher(){if(_navWatcher){clearInterval(_navWatcher);_navWatcher=null}}

    return{initSession,prepareChat,startTask,stopTask,stopAllTasks,updateTask,getStatus,getHealth,destroySession,testPing,isReady:()=>_sessionReady,isConnecting:()=>_connecting,getLastError:()=>_lastError,getServerRamFree:()=>_serverRamFree,getServerRamTotal:()=>SERVER_TOTAL_RAM_MB,getTaskCount:()=>_serverTasks.size,getTasks:()=>_serverTasks,getLastStatus:()=>_lastStatus,getUserId:()=>_userId,getRestoredTasks:()=>_restoredTasks,onStatus,startNavWatcher,stopNavWatcher,_getChatData};
})();

class SpamTask{
    constructor(chatId,speed,text,rm,nE,nT,mode){this.chatId=String(chatId);this.speed=speed;this.text=text;this.rm=rm;this.nE=nE;this.nT=nT;this.mode=mode;this.alive=false;this.serverTaskId=null}
    start(){this.alive=true;if(this.mode==='server'){this._startServer();return}if(VisibilityManager.isBackground()){if(this.mode==='speed')BackgroundEngine.startHyper({chatId:this.chatId,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT});else BackgroundEngine.registerStable(this.chatId,{chatId:this.chatId,speed:this.speed,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT,alive:true})}else{if(this.mode==='speed')HyperSpeedEngine.start({chatId:this.chatId,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT});else StableCoordinator.register(this.chatId,{chatId:this.chatId,speed:this.speed,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT,t0:performance.now(),sent:0,alive:true})}}
    async _startServer(){const clampedSpeed=Math.min(this.speed,SERVER_MAX_SPEED);const res=await ServerEngine.startTask(this.chatId,{text:this.text,speed:clampedSpeed,randomMode:this.rm,namePrefixEnabled:this.nE,namePrefix:this.nT});if(res.ok){this.serverTaskId=res.taskId}else{showToast('\u26A0\uFE0F \u062E\u0637\u0627\u06CC \u0633\u0631\u0648\u0631: '+(res.error||'unknown'),false);this.alive=false}}
    stop(){this.alive=false;if(this.mode==='server'){if(this.serverTaskId){ServerEngine.stopTask(this.serverTaskId);this.serverTaskId=null}return}if(this.mode==='speed'){HyperSpeedEngine.stop();BackgroundEngine.stopHyper()}else{StableCoordinator.unregister(this.chatId);BackgroundEngine.unregisterStable(this.chatId)}}
    moveTo(n){n=String(n);if(n===this.chatId)return;const o=this.chatId;this.chatId=n;if(this.alive){if(this.mode==='server'){if(this.serverTaskId){ServerEngine.updateTask(this.serverTaskId,{chatId:n});const cd=ServerEngine._getChatData?.(n);if(cd)ServerEngine.updateTask(this.serverTaskId,{chatId:cd.chatId,accessHash:cd.accessHash,chatType:cd.chatType})}}else if(this.mode==='speed'){HyperSpeedEngine.updateChatId(n);BackgroundEngine.updateHyperChat(n)}else{StableCoordinator.moveTo(o,n);BackgroundEngine.moveStable(o,n)}}}
    updateSettings(speed,text,rm,nE,nT,mode){const mc=this.mode!==mode,wa=this.alive;this.speed=speed;this.text=text;this.rm=rm;this.nE=nE;this.nT=nT;if(mc&&wa){this.stop();this.mode=mode;this.start()}else if(!mc&&wa){if(this.mode==='server'){const clampedSpeed=Math.min(speed,SERVER_MAX_SPEED);if(this.serverTaskId)ServerEngine.updateTask(this.serverTaskId,{speed:clampedSpeed,text,randomMode:rm,namePrefixEnabled:nE,namePrefix:nT})}else if(this.mode==='speed'){HyperSpeedEngine.stop();BackgroundEngine.stopHyper();if(VisibilityManager.isBackground())BackgroundEngine.startHyper({chatId:this.chatId,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT});else HyperSpeedEngine.start({chatId:this.chatId,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT})}else{StableCoordinator.update(this.chatId,{speed:this.speed,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT});BackgroundEngine.updateStable(this.chatId,{speed:this.speed,text:this.text,rm:this.rm,nE:this.nE,nT:this.nT})}}else this.mode=mode}
    static fromServerTask(serverTask){const t=new SpamTask(serverTask.chatId,serverTask.speed||10,serverTask.text||'\uD83D\uDE80',!!serverTask.randomMode,!!serverTask.namePrefixEnabled,serverTask.namePrefix||'','server');t.alive=true;t.serverTaskId=serverTask.id;return t}
}

let _mainTask=null,_spamActive=false,_spamChatId=null,_chatFollowerInterval=null;
function startChatFollower(){stopChatFollower();_chatFollowerInterval=setInterval(()=>{if(!_spamActive||!_mainTask||!_mainTask.alive)return;if(_mainTask.mode==='server')return;const info=getCurrentChat();if(!info)return;const c=String(info.chatId);if(c!==_spamChatId){_mainTask.moveTo(c);_spamChatId=c}},300)}
function stopChatFollower(){if(_chatFollowerInterval){clearInterval(_chatFollowerInterval);_chatFollowerInterval=null}}
function startSpammer(){if(!__wpReady){showToast('\u26A0\uFE0F \u0633\u06CC\u0633\u062A\u0645 \u0622\u0645\u0627\u062F\u0647 \u0646\u06CC\u0633\u062A',false);return}const info=getCurrentChat();if(!info){showToast('\u26A0\uFE0F \u0644\u0637\u0641\u0627\u064B \u0627\u0628\u062A\u062F\u0627 \u06CC\u06A9 \u0686\u062A \u0628\u0627\u0632 \u06A9\u0646\u06CC\u062F',false);return}_spamChatId=info.chatId;_spamActive=true;const effectiveSpeed=settings.spammerMode==='server'?Math.min(settings.spammerSpeed,SERVER_MAX_SPEED):settings.spammerSpeed;_mainTask=new SpamTask(info.chatId,effectiveSpeed,settings.spammerText,settings.spammerRandomMode,settings.nameCounterEnabled,settings.nameCounterText,settings.spammerMode);_mainTask.start();if(settings.spammerMode!=='server')startChatFollower();showToast(`\uD83D\uDE80 \u0627\u0633\u067E\u0645\u0631 [${settings.spammerMode==='speed'?'\u26A1 \u0633\u0631\u0639\u062A \u0645\u0637\u0644\u0642':settings.spammerMode==='server'?'\uD83C\uDF10 \u0633\u0631\u0648\u0631':'\uD83D\uDEE1\uFE0F \u067E\u0627\u06CC\u062F\u0627\u0631'}] \u2192 ${getChatTitle(info.chatId)}`,true)}
function stopSpammer(){stopChatFollower();if(_mainTask){_mainTask.stop();_mainTask=null}_spamActive=false;_spamChatId=null;showToast('\uD83D\uDED1 \u0627\u0633\u067E\u0645\u0631 \u0645\u062A\u0648\u0642\u0641 \u0634\u062F',false)}
function toggleSpammer(){if(_spamActive)stopSpammer();else startSpammer();forceUpdateUI()}

const _pins=new Map();
function pinChat(chatId){chatId=String(chatId);unpinChat(chatId);if(_spamActive&&_spamChatId===chatId){stopChatFollower();if(_mainTask){_mainTask.stop();_mainTask=null}_spamActive=false;_spamChatId=null}const effectiveSpeed=settings.spammerMode==='server'?Math.min(settings.spammerSpeed,SERVER_MAX_SPEED):settings.spammerSpeed;const t=new SpamTask(chatId,effectiveSpeed,settings.spammerText,settings.spammerRandomMode,settings.nameCounterEnabled,settings.nameCounterText,settings.spammerMode);t.start();_pins.set(chatId,t);showToast(`\uD83D\uDCCC \u067E\u06CC\u0646 \u0634\u062F: ${getChatTitle(chatId)}`,true);forceUpdateUI()}
function unpinChat(chatId){chatId=String(chatId);const task=_pins.get(chatId);if(task){task.stop();task.alive=false;_pins.delete(chatId)}if(_spamActive&&_spamChatId===chatId){stopChatFollower();if(_mainTask){_mainTask.stop();_mainTask=null}_spamActive=false;_spamChatId=null}}
function isPinned(chatId){return _pins.has(String(chatId))}
function handlePinClick(chatId){chatId=String(chatId);if(isPinned(chatId)){unpinChat(chatId);showToast('\uD83D\uDED1 \u067E\u06CC\u0646 \u0645\u062A\u0648\u0642\u0641: '+getChatTitle(chatId),false);forceUpdateUI()}else{if(!__wpReady){showToast('\u26A0\uFE0F \u0633\u06CC\u0633\u062A\u0645 \u0622\u0645\u0627\u062F\u0647 \u0646\u06CC\u0633\u062A',false);return}if(!getChatById(chatId)){showToast('\u26A0\uFE0F \u0686\u062A \u06CC\u0627\u0641\u062A \u0646\u0634\u062F',false);return}pinChat(chatId)}}

function restoreServerPins(restoredTasks){
    if(!restoredTasks||restoredTasks.length===0)return;
    let restoredCount=0;
    for(const serverTask of restoredTasks){
        if(!serverTask.active&&!serverTask.paused)continue;
        const chatId=String(serverTask.chatId);
        if(_pins.has(chatId))continue;
        const task=SpamTask.fromServerTask(serverTask);
        _pins.set(chatId,task);
        restoredCount++;
    }
    if(restoredCount>0){
        const firstTask=restoredTasks.find(t=>t.active||t.paused);
        if(firstTask){
            settings.spammerMode='server';settings.spammerSpeed=Math.min(firstTask.speed||10,SERVER_MAX_SPEED);settings.spammerText=firstTask.text||'\uD83D\uDE80';settings.spammerRandomMode=!!firstTask.randomMode;settings.nameCounterEnabled=!!firstTask.namePrefixEnabled;settings.nameCounterText=firstTask.namePrefix||'';settings.spammerEnabled=true;scriptActive=true;
        }
        showToast('\uD83D\uDD04 '+restoredCount+' \u0627\u0633\u067E\u0645\u0631 \u0633\u0631\u0648\u0631 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0634\u062F',true);forceUpdateUI();
    }
}

/* --- END OF FIXED PART 1 --- */
/* --- PART 2 CONTINUES WITH AutoReplier AND ALL UI/CSS/BOOT --- */
/* ════════════════════════════════════════════════════════════════
 *  AUTO-REPLIER ENGINE v2 — FIXED: proper reply + guard mode
 *  Uses BroadcastChannel callApi like the original standalone bot
 * ════════════════════════════════════════════════════════════════ */

const AutoReplier = (()=>{
    const _chatTargets = new Map();
    const _npTargets = new Map();
    const _pinnedRepliers = new Map();

    const _guard = {
        enabled: false, enabledAt: 0,
        replyText: '', replyCount: 1, unlimited: false, replySpeed: 1,
        randomMahvi: false, useNamePrefix: false,
        repliedSenders: {},
        accessHashCache: {},
    };
    const GUARD_SENDER_TTL = 21600000;

    // Separate from _guard so it persists independently
    let _guardSeenChats = {};
    let _guardPendingFetches = {};
    let _guardUserFetchPending = {};
    let _guardNamesDirty = false;

    const _bursts = new Map();

    function burstKey(prefix, chatId, userId) {
        return chatId !== null ? (prefix + ':' + chatId + ':' + userId) : (prefix + ':' + userId);
    }

    const _processedMsgs = new Set();
    const _processedRing = new Int32Array(4096);
    let _processedIdx = 0;
    let _stats = { detected: 0, sent: 0 };
    let _loopActive = false, _loopTimer = null;
    let _patchInstalled = false;
    let _origBCPostMessage = null;
    const _patchTag = '_arPatched_' + Math.random().toString(36).substr(2, 6);
    let _armed = false;

    const _userCache = {};
    const _chatCache = {};
    const _nameCache = {};
    const USER_CACHE_MAX = 5000;
    const CHAT_CACHE_MAX = 2000;

    let _searchState = { active: false, callback: null, foundIds: [], restoreData: null };

     // ── BroadcastChannel for callApi (matching original bot protocol) ──
    let _bcSend = null;
    let _idCounter = 0;
    const _idPrefix = 'ar_' + Math.random().toString(36).substr(2, 4);
    const _botToken = 'artk_' + _idPrefix;
    const _pendingCalls = {};
    let _outQueue = [];
    let _flushPending = false;
    let _channelRecreateTime = 0;

    function nextId() { return _idPrefix + (_idCounter++).toString(36); }

    function _initBCSend() {
        if (_bcSend) return;
        try { _bcSend = new BroadcastChannel('sp-global_1'); } catch(e) {}
    }

    function _safeRecreateChannel() {
        const now = Date.now();
        if (now - _channelRecreateTime < 150) return;
        _channelRecreateTime = now;
        try { if (_bcSend) _bcSend.close(); } catch(e) {}
        _bcSend = null;
        _initBCSend();
    }

    function _flushOut() {
        _flushPending = false;
        const batch = _outQueue.splice(0);
        for (let i = 0; i < batch.length; i++) {
            try { _bcSend.postMessage(batch[i]); } catch(e) { _safeRecreateChannel(); return; }
        }
    }

    function _queueOut(msg) {
        _initBCSend();
        _outQueue.push(msg);
        if (!_flushPending) { _flushPending = true; Promise.resolve().then(_flushOut); }
    }

    function _directSend(payload) {
        _initBCSend();
        try {
            _bcSend.postMessage(payload);
        } catch(e) {
            _safeRecreateChannel();
            try { _bcSend.postMessage(payload); } catch(e2) {}
        }
    }

    // ── callApi (matching original bot) ──
    function callApi(name, args) {
        _initBCSend();
        return new Promise(function(resolve) {
            const msgId = nextId();
            _pendingCalls[msgId] = { resolve: resolve, time: Date.now() };
            _queueOut({ type: 'callApi', messageId: msgId, token: _botToken, name: name, args: args, _sp: true });
            setTimeout(function() {
                if (_pendingCalls[msgId]) { _pendingCalls[msgId].resolve(null); delete _pendingCalls[msgId]; }
            }, 15000);
        });
    }

    function handleApiResponse(d) {
        if (d.type === 'messageResponse' && d.messageId && _pendingCalls[d.messageId]) {
            _pendingCalls[d.messageId].resolve(d.response);
            delete _pendingCalls[d.messageId];
        }
    }

    // ── fireMessage — NO object pooling, deep-clone every call ──
    function fireMessage(chatObj, text, replyToMsgId) {
        _initBCSend();

        // Build a fresh replyInfo if needed
        let replyInfo = undefined;
        if (replyToMsgId) {
            replyInfo = {
                type: 'message',
                replyToMsgId: replyToMsgId,
                replyToTopId: undefined,
                replyToPeerId: undefined,
                quoteText: undefined,
                quoteOffset: undefined,
                isForumTopic: false,
                isQuote: false
            };
        }

        // Build a completely fresh message object every time
        const msgObj = {
            chat: {
                id: chatObj.id,
                type: chatObj.type,
                accessHash: chatObj.accessHash,
                isForum: chatObj.isForum || false
            },
            text: text,
            entities: [],
            isSilent: false,
            noWebPage: true,
            replyInfo: replyInfo
        };

        const payload = {
            type: 'callApi',
            messageId: nextId(),
            token: _botToken,
            name: 'sendMessage',
            args: [msgObj],
            _sp: true
        };

        _directSend(payload);
    }

    // ── Chat object resolution ──

    function _ensureAccessHash(chatId) {
        const cid = String(chatId);
        // Already have it cached
        if (_guard.accessHashCache[cid]) return _guard.accessHashCache[cid];

        // Check user cache
        const u = _userCache[cid];
        if (u && u.accessHash) { _guard.accessHashCache[cid] = u.accessHash; return u.accessHash; }

        // Check chat cache
        const c = _chatCache[cid];
        if (c && c.accessHash) { _guard.accessHashCache[cid] = c.accessHash; return c.accessHash; }

        // Check webpack global state
        if (__wpReady) {
            const g = __wpGetGlobal();
            const chat = g.chats?.byId?.[cid];
            if (chat && chat.accessHash) { _guard.accessHashCache[cid] = chat.accessHash; return chat.accessHash; }
            const user = g.users?.byId?.[cid];
            if (user && user.accessHash) { _guard.accessHashCache[cid] = user.accessHash; return user.accessHash; }
        }

        return null;
    }

    function _fetchAccessHashAsync(chatId) {
        const cid = String(chatId);
        if (_guard.accessHashCache[cid]) return;
        if (_guardPendingFetches[cid]) return;
        _guardPendingFetches[cid] = true;

        // Try fetching full chat info via callApi
        const isPriv = isPrivateChat(cid);
        if (isPriv) {
            // For private chats, try to fetch the user
            callApi('fetchChat', [{ chatId: cid }]).then(function(r) {
                delete _guardPendingFetches[cid];
                if (r && r.accessHash) {
                    _guard.accessHashCache[cid] = r.accessHash;
                } else if (r && r.users) {
                    for (const uid in r.users) {
                        if (r.users[uid].accessHash) _guard.accessHashCache[uid] = r.users[uid].accessHash;
                    }
                }
            }).catch(function() { delete _guardPendingFetches[cid]; });
        }

        // Also do a broad fetch as fallback
        callApi('fetchChats', [{ limit: 100, offsetDate: Math.floor(Date.now() / 1000) }]).then(function(r) {
            delete _guardPendingFetches[cid];
            if (r && r.chats) {
                for (let i = 0; i < r.chats.length; i++) {
                    if (r.chats[i].id && r.chats[i].accessHash) {
                        _guard.accessHashCache[r.chats[i].id] = r.chats[i].accessHash;
                    }
                }
            }
        }).catch(function() { delete _guardPendingFetches[cid]; });
    }

    function _buildChatObj(chatId) {
        const cid = String(chatId);
        const isPriv = isPrivateChat(cid);

        // Always try to get accessHash from all sources
        let accessHash = _ensureAccessHash(cid);

        // Determine type from caches
        let chatType = isPriv ? 'chatTypePrivate' : 'chatTypeSuperGroup';
        let isForum = false;

        const cached = _chatCache[cid];
        if (cached) {
            if (cached.type) chatType = cached.type;
            if (cached.isForum) isForum = cached.isForum;
            if (cached.accessHash && !accessHash) {
                accessHash = cached.accessHash;
                _guard.accessHashCache[cid] = accessHash;
            }
        }

        const user = _userCache[cid];
        if (user) {
            if (isPriv) chatType = 'chatTypePrivate';
            if (user.accessHash && !accessHash) {
                accessHash = user.accessHash;
                _guard.accessHashCache[cid] = accessHash;
            }
        }

        if (__wpReady) {
            const g = __wpGetGlobal();
            const chat = g.chats?.byId?.[cid];
            if (chat) {
                if (chat.type) chatType = chat.type;
                if (chat.isForum) isForum = chat.isForum;
                if (chat.accessHash && !accessHash) {
                    accessHash = chat.accessHash;
                    _guard.accessHashCache[cid] = accessHash;
                }
            }
            const wUser = g.users?.byId?.[cid];
            if (wUser) {
                if (isPriv) chatType = 'chatTypePrivate';
                if (wUser.accessHash && !accessHash) {
                    accessHash = wUser.accessHash;
                    _guard.accessHashCache[cid] = accessHash;
                }
            }
        }

        // If we still don't have an accessHash, trigger async fetch
        if (!accessHash) {
            _fetchAccessHashAsync(cid);
        }

        // Always return a FRESH object — never reuse
        return {
            id: cid,
            type: chatType,
            accessHash: accessHash || null,
            isForum: isForum
        };
    }

    // ── Helpers ──

    function markProcessed(msgId) {
        const old = _processedRing[_processedIdx];
        if (old !== 0) _processedMsgs.delete(old);
        _processedRing[_processedIdx] = msgId;
        _processedMsgs.add(msgId);
        _processedIdx = (_processedIdx + 1) & 4095;
    }
    function isProcessed(msgId) { return _processedMsgs.has(msgId); }

    const _privateChatCache = {};
    function isPrivateChat(chatId) {
        let cached = _privateChatCache[chatId];
        if (cached !== undefined) return cached;
        const result = chatId && !String(chatId).startsWith('-');
        _privateChatCache[chatId] = result;
        return result;
    }

    function extractNameFromDiffUser(rawUser) {
        if (!rawUser) return null;
        if (rawUser.firstName || rawUser.lastName) {
            const fn = ((rawUser.firstName || '') + ' ' + (rawUser.lastName || '')).trim();
            if (fn && fn.toLowerCase() !== 'deleted account' && fn.toLowerCase() !== 'deleted') return fn;
        }
        if (rawUser.title) return rawUser.title;
        return null;
    }
    function isFilteredUser(rawUser) {
        if (!rawUser) return false;
        if (rawUser.isBot || rawUser.isDeleted) return true;
        if (rawUser.type === 'userTypeDeleted') return true;
        const nm = ((rawUser.firstName || '') + ' ' + (rawUser.lastName || '')).trim().toLowerCase();
        return nm === 'deleted account' || nm === 'deleted';
    }
    function isFilteredUserCached(uid) {
        const u = _userCache[uid];
        if (!u) return false;
        if (u.isBot || u.isDeleted) return true;
        if (u.type === 'userTypeDeleted') return true;
        const nm = ((u.firstName || '') + ' ' + (u.lastName || '')).trim().toLowerCase();
        return nm === 'deleted account' || nm === 'deleted';
    }
    function resolveDisplayName(uid, isPriv) {
        if (isPriv) {
            const u = _userCache[uid];
            if (u) {
                if (u.firstName || u.lastName) {
                    const fn = ((u.firstName || '') + ' ' + (u.lastName || '')).trim();
                    if (fn && fn.toLowerCase() !== 'deleted account' && fn.toLowerCase() !== 'deleted') { _nameCache[uid] = fn; return fn; }
                }
                if (u.title) { _nameCache[uid] = u.title; return u.title; }
            }
        }
        const c = _chatCache[uid];
        if (c) {
            if (c.title) { _nameCache[uid] = c.title; return c.title; }
            if (c.firstName || c.lastName) { const cn = ((c.firstName || '') + ' ' + (c.lastName || '')).trim(); _nameCache[uid] = cn; return cn; }
        }
        if (_nameCache[uid]) return _nameCache[uid];
        const avatarEl = document.querySelector('.Avatar[data-peer-id="' + uid + '"] .inner img.Avatar__media');
        if (avatarEl) { const alt = avatarEl.getAttribute('alt'); if (alt && alt.trim()) { _nameCache[uid] = alt.trim(); return alt.trim(); } }
        const linkEl = document.querySelector('.ListItem.Chat a[href="#' + uid + '"]');
        if (linkEl) { const h3 = linkEl.querySelector('.fullName'); if (h3 && h3.textContent.trim()) { _nameCache[uid] = h3.textContent.trim(); return h3.textContent.trim(); } }
        const curChat = window.location.hash.replace('#', '') || null;
        if (curChat === String(uid)) { const mh = document.querySelector('.MiddleHeader .ChatInfo .info .title h3'); if (mh && mh.textContent.trim()) { _nameCache[uid] = mh.textContent.trim(); return mh.textContent.trim(); } }
        return null;
    }
    function getAccessHash(chatId) {
        return _ensureAccessHash(chatId);
    }
    function evictIfNeeded(cache, max) {
        const keys = Object.keys(cache);
        if (keys.length < max) return;
        const toRemove = Math.max(1, Math.floor(max * 0.1));
        for (let i = 0; i < toRemove && i < keys.length; i++) delete cache[keys[i]];
    }

    // ── Guard name resolution (matching original bot) ──

    function resolveGuardSenderNameFast(senderId, msg, rawUser) {
        const sid = String(senderId);
        const diffName = extractNameFromDiffUser(rawUser);
        if (diffName) { _nameCache[sid] = diffName; return diffName; }
        if (_nameCache[sid]) return _nameCache[sid];
        const u = _userCache[sid];
        if (u) {
            if (u.firstName || u.lastName) {
                const fn = ((u.firstName || '') + ' ' + (u.lastName || '')).trim();
                if (fn && fn.toLowerCase() !== 'deleted account' && fn.toLowerCase() !== 'deleted') { _nameCache[sid] = fn; return fn; }
            }
            if (u.title) { _nameCache[sid] = u.title; return u.title; }
        }
        const c = _chatCache[sid];
        if (c) {
            if (c.title) { _nameCache[sid] = c.title; return c.title; }
            if (c.firstName || c.lastName) { const cn = ((c.firstName || '') + ' ' + (c.lastName || '')).trim(); _nameCache[sid] = cn; return cn; }
        }
        if (msg && msg.senderName) {
            const sn = msg.senderName.trim();
            if (sn && sn.toLowerCase() !== 'deleted account' && sn.toLowerCase() !== 'deleted') { _nameCache[sid] = sn; return sn; }
        }
        if (!_guardUserFetchPending[sid]) {
            _guardUserFetchPending[sid] = true;
            callApi('fetchChats', [{ limit: 100, offsetDate: Math.floor(Date.now() / 1000) }]).then(function(r) {
                delete _guardUserFetchPending[sid];
                if (r && r.chats) {
                    for (let i = 0; i < r.chats.length; i++) {
                        if (r.chats[i].id && r.chats[i].accessHash) _guard.accessHashCache[r.chats[i].id] = r.chats[i].accessHash;
                    }
                }
                _guardNamesDirty = true;
            });
        }
        return 'User ' + sid;
    }

    function refreshGuardDisplayNames() {
        let changed = false;
        const sids = Object.keys(_guard.repliedSenders);
        for (let i = 0; i < sids.length; i++) {
            const sid = sids[i];
            const entry = _guard.repliedSenders[sid];
            const newName = resolveDisplayName(sid, true);
            if (newName && newName !== entry.displayName && !newName.match(/^User \d+$/)) {
                entry.displayName = newName;
                changed = true;
            }
        }
        _guardNamesDirty = false;
    }

    // ── Burst helpers ──

    function makeBurst(msgId, config, chatObj) {
        return {
            latestMsgId: msgId,
            remaining: config.unlimited ? Infinity : config.replyCount,
            lastFireTime: 0,
            speed: config.replySpeed || 1,
            text: config.replyText,
            unlimited: config.unlimited,
            randomMahvi: config.randomMahvi || false,
            useNamePrefix: config.useNamePrefix || false,
            // Store a deep copy of chatObj so it can never be mutated
            chatObj: chatObj ? { id: chatObj.id, type: chatObj.type, accessHash: chatObj.accessHash, isForum: chatObj.isForum || false } : null,
            _lastChatId: null,
        };
    }
    function refreshBurst(b, msgId, config) {
        b.latestMsgId = msgId;
        b.text = config.replyText;
        b.speed = config.replySpeed || 1;
        b.unlimited = config.unlimited;
        b.randomMahvi = config.randomMahvi || false;
        b.useNamePrefix = config.useNamePrefix || false;
        if (config.unlimited) b.remaining = Infinity;
        else b.remaining = (b.remaining === Infinity ? 0 : b.remaining) + config.replyCount;
    }
    function clearBurstsByPrefix(prefix) {
        const toDelete = [];
        _bursts.forEach((v, k) => { if (k.startsWith(prefix)) toDelete.push(k); });
        for (const k of toDelete) _bursts.delete(k);
    }
    function getActiveBurstUserIds(prefix) {
        const ids = [];
        _bursts.forEach((v, k) => {
            if (k.startsWith(prefix)) { const parts = k.split(':'); ids.push(parts[parts.length - 1]); }
        });
        return ids;
    }

    function getReplyText(config) {
        let text;
        if (config.randomMahvi) { text = MAHVI_DB[(Math.random() * MAHVI_DB.length) | 0]; }
        else { text = config.replyText || config.text || ''; }
        if (config.useNamePrefix && settings.nameCounterEnabled && settings.nameCounterText) {
            text = settings.nameCounterText + ' ' + text;
        }
        return text;
    }

    // ── Message handlers ──

    function onChatTargetMessage(chatId, msg) {
        if (!_armed) return;
        const cid = String(chatId), sid = String(msg.senderId);
        const targets = _chatTargets.get(cid); if (!targets) return;
        const config = targets.get(sid); if (!config) return;

        // Always build a fresh chat object — never cache on config
        const chatObj = _buildChatObj(cid);

        const bk = burstKey('c', cid, sid);
        let b = _bursts.get(bk);
        if (b) {
            refreshBurst(b, msg.id, config);
            // Update the burst's chatObj with fresh data (accessHash may have been resolved)
            b.chatObj = { id: chatObj.id, type: chatObj.type, accessHash: chatObj.accessHash, isForum: chatObj.isForum || false };
        }
        else { b = makeBurst(msg.id, config, chatObj); _bursts.set(bk, b); }

        const text = getReplyText(config);
        try { fireMessage(chatObj, text, msg.id); } catch(e) {}
        _stats.sent++;
        if (!b.unlimited) b.remaining = Math.max(0, b.remaining - 1);
        b.lastFireTime = Date.now();
        ensureLoop();
    }

    function onNPMessage(chatId, msg) {
        if (!_armed) return;
        const sid = String(msg.senderId);
        const config = _npTargets.get(sid); if (!config) return;

        // Build fresh chat object for the chat this message came from
        const chatObj = _buildChatObj(chatId);

        const bk = burstKey('n', null, sid);
        let b = _bursts.get(bk);
        if (b) {
            refreshBurst(b, msg.id, config);
            b.chatObj = { id: chatObj.id, type: chatObj.type, accessHash: chatObj.accessHash, isForum: chatObj.isForum || false };
            b._lastChatId = String(chatId);
        }
        else { b = makeBurst(msg.id, config, chatObj); b._lastChatId = String(chatId); _bursts.set(bk, b); }

        const text = getReplyText(config);
        try { fireMessage(chatObj, text, msg.id); } catch(e) {}
        _stats.sent++;
        if (!b.unlimited) b.remaining = Math.max(0, b.remaining - 1);
        b.lastFireTime = Date.now();
        ensureLoop();
    }

    function onPinnedMessage(chatId, msg) {
        const cid = String(chatId);
        const pin = _pinnedRepliers.get(cid); if (!pin || !pin.armed) return;
        const sid = String(msg.senderId);
        const config = pin.targets.get(sid); if (!config) return;

        // Always build fresh chat object
        const chatObj = _buildChatObj(cid);

        const bk = burstKey('p', cid, sid);
        let b = _bursts.get(bk);
        if (b) {
            refreshBurst(b, msg.id, config);
            b.chatObj = { id: chatObj.id, type: chatObj.type, accessHash: chatObj.accessHash, isForum: chatObj.isForum || false };
        }
        else { b = makeBurst(msg.id, config, chatObj); _bursts.set(bk, b); }

        const text = getReplyText(config);
        try { fireMessage(chatObj, text, msg.id); } catch(e) {}
        _stats.sent++;
        if (!b.unlimited) b.remaining = Math.max(0, b.remaining - 1);
        b.lastFireTime = Date.now();
        ensureLoop();
    }

    // ── Guard mode (matching original bot's doGuardReply + onGuardMessage) ──

    function doGuardReply(chatId, senderId, msg, accessHash, rawUser) {
        if (!_guard.enabled) return;
        const cid = String(chatId);
        const sid = String(senderId);

        // Build fresh chat object
        const chatObj = {
            id: cid,
            type: 'chatTypePrivate',
            accessHash: accessHash || _ensureAccessHash(cid) || null,
            isForum: false
        };

        const gt = {
            replyText: _guard.replyText, replyCount: _guard.replyCount, replySpeed: _guard.replySpeed,
            unlimited: _guard.unlimited, randomMahvi: _guard.randomMahvi, useNamePrefix: _guard.useNamePrefix,
        };

        const bk = burstKey('g', null, sid);
        let b = _bursts.get(bk);
        if (b) {
            refreshBurst(b, msg.id, gt);
            b.chatObj = { id: chatObj.id, type: chatObj.type, accessHash: chatObj.accessHash, isForum: false };
        }
        else { b = makeBurst(msg.id, gt, chatObj); b._lastChatId = cid; _bursts.set(bk, b); }

        const dn = resolveGuardSenderNameFast(sid, msg, rawUser);
        _guard.repliedSenders[sid] = { chatId: cid, displayName: dn, lastSeen: Date.now() };

        const text = getReplyText(gt);
        try { fireMessage(chatObj, text, msg.id); } catch(e) {}
        _stats.sent++;
        if (!b.unlimited) b.remaining = Math.max(0, b.remaining - 1);
        b.lastFireTime = Date.now();
        ensureLoop();
    }

    function onGuardMessage(chatId, msg, diffUsers) {
        if (!_guard.enabled) return;
        if (!_guard.replyText && !_guard.randomMahvi) return;
        if (!isPrivateChat(chatId)) return;

        const sid = String(msg.senderId);
        const cid = String(chatId);

        const rawUser = diffUsers ? diffUsers[sid] : null;
        if (isFilteredUser(rawUser)) return;
        if (!rawUser && isFilteredUserCached(sid)) return;

        let accessHash = _ensureAccessHash(cid);

        doGuardReply(cid, sid, msg, accessHash, rawUser);

        if (!accessHash) {
            _fetchAccessHashAsync(cid);
        }
    }

    // ── Sync dispatch ──

    function syncDispatch(chatId, msg, diffUsers) {
        const sid = String(msg.senderId), cid = String(chatId);

        if (_armed) {
            const chatInner = _chatTargets.get(cid);
            if (chatInner && chatInner.has(sid)) onChatTargetMessage(cid, msg);
        }

        const pin = _pinnedRepliers.get(cid);
        if (pin && pin.armed && pin.targets.has(sid)) onPinnedMessage(cid, msg);

        if (_armed && _npTargets.has(sid)) onNPMessage(cid, msg);

        if (_guard.enabled && isPrivateChat(cid)) {
            const rawUser = diffUsers ? diffUsers[sid] : null;
            if (!isFilteredUser(rawUser) && !isFilteredUserCached(sid)) {
                const baseline = _guardSeenChats[cid];
                if (baseline === undefined) {
                    const msgDate = msg.date;
                    const nowSec = Math.floor(Date.now() / 1000);
                    if (msgDate && (nowSec - msgDate) < 15) {
                        onGuardMessage(cid, msg, diffUsers);
                    }
                    _guardSeenChats[cid] = msg.id;
                } else if (msg.id > baseline) {
                    onGuardMessage(cid, msg, diffUsers);
                    _guardSeenChats[cid] = msg.id;
                }
            }
        }
    }

    // ── Burst loop ──

    function ensureLoop() { if (_loopActive) return; _loopActive = true; scheduleNextTick(1); }
    function stopLoop() { _loopActive = false; if (_loopTimer) { clearTimeout(_loopTimer); _loopTimer = null; } }
    function scheduleNextTick(delay) {
        if (!_loopActive) return;
        if (_loopTimer) { clearTimeout(_loopTimer); _loopTimer = null; }
        _loopTimer = setTimeout(() => { _loopTimer = null; if (!_loopActive) return; burstTick(); }, Math.max(1, Math.min(delay, 1000)));
    }

    function burstTick() {
        const now = Date.now();
        let any = false, nextIn = Infinity;
        const toDelete = [], toFire = [];

        _bursts.forEach((b, key) => {
            if (!b.unlimited && b.remaining <= 0) { toDelete.push(key); return; }
            const fc = key.charAt(0);
            if (fc === 'c' && !_armed) return;
            if (fc === 'n' && !_armed) return;
            if (fc === 'p') {
                const parts = key.split(':');
                const pin = _pinnedRepliers.get(parts[1]);
                if (!pin || !pin.armed) return;
            }
            if (fc === 'g' && !_guard.enabled) return;
            any = true;
            const interval = 1000 / b.speed;
            const elapsed = now - b.lastFireTime;
            if (elapsed >= interval) {
                let count = Math.min(Math.max(1, Math.floor(elapsed / interval)), 20);
                if (!b.unlimited) count = Math.min(count, b.remaining);
                toFire.push({ burst: b, count, key });
            }
            const w = Math.max(0, interval - elapsed);
            if (w < nextIn) nextIn = w;
        });

        for (const d of toDelete) _bursts.delete(d);

        for (const entry of toFire) {
            const b = entry.burst;
            try {
                if (!b.chatObj || !b.chatObj.id) { _bursts.delete(entry.key); continue; }

                // Re-resolve accessHash if missing (it may have been fetched async since burst was created)
                if (!b.chatObj.accessHash) {
                    const freshHash = _ensureAccessHash(b.chatObj.id);
                    if (freshHash) b.chatObj.accessHash = freshHash;
                }

                const config = { replyText: b.text, randomMahvi: b.randomMahvi, useNamePrefix: b.useNamePrefix };
                for (let m = 0; m < entry.count; m++) {
                    // fireMessage already creates fresh objects internally now
                    fireMessage(b.chatObj, getReplyText(config), b.latestMsgId);
                }
                _stats.sent += entry.count;
                if (!b.unlimited) {
                    b.remaining -= entry.count;
                    if (b.remaining <= 0) { _bursts.delete(entry.key); continue; }
                }
                b.lastFireTime = now;
            } catch(e) {}
        }

        if (!any && _bursts.size === 0) { _loopActive = false; return; }
        if (any) scheduleNextTick(Math.max(1, Math.min(nextIn, 1000)));
        else _loopActive = false;
    }

    // ── BC Prototype Patch ──

    function installPatch() {
        try {
            const desc = Object.getOwnPropertyDescriptor(BroadcastChannel.prototype, 'postMessage');
            if (desc && desc.configurable === false) { _patchInstalled = false; return; }
            if (BroadcastChannel.prototype.postMessage[_patchTag]) { _patchInstalled = true; return; }
            _origBCPostMessage = BroadcastChannel.prototype.postMessage;
            let _inIntercept = false;
            const patchedFn = function(data) {
                if (_inIntercept) return _origBCPostMessage.call(this, data);
                if (data && (data._arSkip || data._sp)) return _origBCPostMessage.call(this, data);
                if (!data || data.type !== 'globalDiffUpdate' || !data.diff) return _origBCPostMessage.call(this, data);
                _inIntercept = true;
                try {
                    const diff = data.diff;
                    const diffUsers = (diff.users && diff.users.byId) || {};
                    if (diff.messages && diff.messages.byChatId) {
                        const mc = diff.messages.byChatId;
                        for (const chatId in mc) {
                            const byId = mc[chatId]?.byId; if (!byId) continue;
                            for (const mid in byId) {
                                const msg = byId[mid];
                                if (!msg || !msg.id || !msg.senderId || !msg.content || msg.isOutgoing) continue;
                                if (isProcessed(msg.id)) continue;
                                markProcessed(msg.id); _stats.detected++;
                                syncDispatch(chatId, msg, diffUsers);
                            }
                        }
                    }
                    if (diff.chats && diff.chats.byId) {
                        const cb = diff.chats.byId;
                        for (const cid in cb) {
                            const cu = cb[cid]; if (!cu || !cu.lastMessage) continue;
                            const lm = cu.lastMessage;
                            if (!lm.id || !lm.senderId || lm.isOutgoing) continue;
                            if (isProcessed(lm.id)) continue;
                            markProcessed(lm.id); _stats.detected++;
                            syncDispatch(cid, lm, diffUsers);
                        }
                    }
                    // Cache updates
                    if (diff.users && diff.users.byId) {
                        for (const uid in diff.users.byId) {
                            if (!diff.users.byId[uid].__delete) {
                                const un = extractNameFromDiffUser(diff.users.byId[uid]);
                                if (un) _nameCache[uid] = un;
                                if (!_userCache[uid]) { evictIfNeeded(_userCache, USER_CACHE_MAX); _userCache[uid] = diff.users.byId[uid]; }
                                else Object.assign(_userCache[uid], diff.users.byId[uid]);
                                // Check if this user is in repliedSenders for name refresh
                                if (_guard.enabled && _guard.repliedSenders[uid]) {
                                    _guardNamesDirty = true;
                                }
                            }
                        }
                    }
                    if (diff.chats && diff.chats.byId) {
                        for (const cid in diff.chats.byId) {
                            if (!diff.chats.byId[cid].__delete) {
                                if (diff.chats.byId[cid].title) _nameCache[cid] = diff.chats.byId[cid].title;
                                if (!_chatCache[cid]) { evictIfNeeded(_chatCache, CHAT_CACHE_MAX); _chatCache[cid] = diff.chats.byId[cid]; }
                                else Object.assign(_chatCache[cid], diff.chats.byId[cid]);
                                if (diff.chats.byId[cid].accessHash) _guard.accessHashCache[cid] = diff.chats.byId[cid].accessHash;
                            }
                        }
                    }
                } catch(e) {} finally { _inIntercept = false; }
                return _origBCPostMessage.call(this, data);
            };
            patchedFn[_patchTag] = true;
            BroadcastChannel.prototype.postMessage = patchedFn;
            _patchInstalled = true;
        } catch(e) { _patchInstalled = false; }
    }

    function uninstallPatch() {
        if (_origBCPostMessage) { try { BroadcastChannel.prototype.postMessage = _origBCPostMessage; } catch(e) {} _origBCPostMessage = null; }
        _patchInstalled = false;
    }

    // ── Async BC listener ──

    let _bcListen = null;
    function initAsyncListener() {
        try {
            _bcListen = new BroadcastChannel('sp-global_1');
            _bcListen.addEventListener('message', (event) => {
                const d = event.data;
                if (!d || d._arSkip || d._sp) return;

                // Handle callApi responses
                if (d.messageId && d.type === 'messageResponse') {
                    handleApiResponse(d);
                    return;
                }

                if (d.type !== 'globalDiffUpdate' || !d.diff) return;
                const diff = d.diff;
                const diffUsers = (diff.users && diff.users.byId) || {};

                // Message dispatch (isProcessed handles dedup with patch path)
                if (diff.messages && diff.messages.byChatId) {
                    const mc = diff.messages.byChatId;
                    for (const chatId in mc) {
                        const byId = mc[chatId]?.byId; if (!byId) continue;
                        for (const mid in byId) {
                            const msg = byId[mid];
                            if (!msg || !msg.id || !msg.senderId || !msg.content || msg.isOutgoing) continue;
                            if (isProcessed(msg.id)) continue;
                            markProcessed(msg.id); _stats.detected++;
                            syncDispatch(chatId, msg, diffUsers);
                        }
                    }
                }
                if (diff.chats && diff.chats.byId) {
                    const cb = diff.chats.byId;
                    for (const cid in cb) {
                        const cu = cb[cid]; if (!cu || !cu.lastMessage) continue;
                        const lm = cu.lastMessage;
                        if (!lm.id || !lm.senderId || lm.isOutgoing) continue;
                        if (isProcessed(lm.id)) continue;
                        markProcessed(lm.id); _stats.detected++;
                        syncDispatch(cid, lm, diffUsers);
                    }
                }
                // Cache updates
                if (diff.users && diff.users.byId) {
                    for (const uid in diff.users.byId) {
                        if (!diff.users.byId[uid].__delete) {
                            const un = extractNameFromDiffUser(diff.users.byId[uid]);
                            if (un) _nameCache[uid] = un;
                            if (!_userCache[uid]) { evictIfNeeded(_userCache, USER_CACHE_MAX); _userCache[uid] = diff.users.byId[uid]; }
                            else Object.assign(_userCache[uid], diff.users.byId[uid]);
                            if (_guard.enabled && _guard.repliedSenders[uid]) {
                                _guardNamesDirty = true;
                            }
                        }
                    }
                }
                if (diff.chats && diff.chats.byId) {
                    for (const cid in diff.chats.byId) {
                        if (!diff.chats.byId[cid].__delete) {
                            if (diff.chats.byId[cid].title) _nameCache[cid] = diff.chats.byId[cid].title;
                            if (!_chatCache[cid]) { evictIfNeeded(_chatCache, CHAT_CACHE_MAX); _chatCache[cid] = diff.chats.byId[cid]; }
                            else Object.assign(_chatCache[cid], diff.chats.byId[cid]);
                            if (diff.chats.byId[cid].accessHash) _guard.accessHashCache[cid] = diff.chats.byId[cid].accessHash;
                        }
                    }
                }
                if (_searchState.active && _searchState.callback) _searchState.callback(diff);
            });
        } catch(e) {}
    }

    // ── Platform search ──

    function platformSearch(query) {
        return new Promise((resolve) => {
            if (_searchState.active) { resolve([]); return; }
            _searchState.active = true; _searchState.foundIds = [];
            let resolved = false;
            function done() {
                if (resolved) return; resolved = true;
                _searchState.active = false; _searchState.callback = null;
                const results = [], seen = {};
                for (const uid of _searchState.foundIds) {
                    if (!uid || seen[uid]) continue; seen[uid] = 1;
                    const isPriv = isPrivateChat(uid);
                    let dName = resolveDisplayName(uid, isPriv) || '';
                    let uName = '', aHash = '', cType = 'user';
                    if (isPriv) {
                        const u = _userCache[uid];
                        if (u) {
                            if (u.usernames && u.usernames[0]) uName = u.usernames[0].username;
                            if (u.accessHash) aHash = u.accessHash;
                        }
                    } else {
                        const c = _chatCache[uid];
                        if (c) {
                            if (!dName && c.title) dName = c.title;
                            if (c.usernames && c.usernames[0]) uName = c.usernames[0].username;
                            if (c.accessHash) aHash = c.accessHash;
                            cType = c.type === 'chatTypeChannel' ? 'channel' : 'group';
                        }
                    }
                    if (!dName) dName = (isPriv ? 'User ' : 'Chat ') + uid;
                    results.push({ id: uid, displayName: dName, username: uName, accessHash: aHash, isPrivate: isPriv, type: cType });
                }
                resolve(results); restoreSearchInput();
            }
            let dt = setTimeout(done, 2500);
            _searchState.callback = (diff) => {
                let up = false;
                if (diff.byTabId) {
                    for (const tk in diff.byTabId) {
                        const gs = diff.byTabId[tk].globalSearch; if (!gs) continue;
                        if (gs.globalResults) {
                            if (Array.isArray(gs.globalResults.userIds)) { _searchState.foundIds.push(...gs.globalResults.userIds); up = true; }
                            if (Array.isArray(gs.globalResults.chatIds)) { _searchState.foundIds.push(...gs.globalResults.chatIds); up = true; }
                        }
                        if (gs.localResults) {
                            if (Array.isArray(gs.localResults.userIds)) { _searchState.foundIds.push(...gs.localResults.userIds); up = true; }
                            if (Array.isArray(gs.localResults.chatIds)) { _searchState.foundIds.push(...gs.localResults.chatIds); up = true; }
                        }
                    }
                }
                if (up) { clearTimeout(dt); dt = setTimeout(done, 800); }
            };
            triggerSilentSearch(query);
        });
    }
    function triggerSilentSearch(query) {
        const input = document.getElementById('search-input'); if (!input) return;
        const sv = input.value, wf = document.activeElement === input;
        const lm = document.getElementById('LeftColumn-main'); let so = null;
        if (lm) {
            lm.style.transition = 'none'; lm.style.position = 'relative';
            so = document.createElement('div'); so.id = 'sp-search-overlay';
            so.style.cssText = 'position:absolute;top:0;left:0;right:0;bottom:0;z-index:9999;background:var(--color-background-secondary,#0f0f0f);pointer-events:none;';
            lm.appendChild(so);
        }
        input.value = query; input.dispatchEvent(new Event('input', { bubbles: true }));
        _searchState.restoreData = { input, savedValue: sv, wasFocused: wf, overlay: so, leftMain: lm };
    }
    function restoreSearchInput() {
        const r = _searchState.restoreData; if (!r) return; _searchState.restoreData = null;
        r.input.value = r.savedValue; r.input.dispatchEvent(new Event('input', { bubbles: true }));
        if (!r.wasFocused && document.activeElement === r.input) r.input.blur();
        requestAnimationFrame(() => {
            if (r.overlay && r.overlay.parentNode) r.overlay.remove();
            if (r.leftMain) r.leftMain.style.transition = '';
        });
    }

    // ── Maintenance (matching original bot's master timer logic) ──

    let _maintTimer = null, _maintCount = 0;
    function startMaintenance() {
        if (_maintTimer) return;
        _maintTimer = setInterval(() => {
            _maintCount++;

            // Every tick (2s): health check BC channel
            try {
                _initBCSend();
                _bcSend.postMessage({ type: 'ping', messageId: 'h_' + Date.now(), _sp: true });
            } catch(e) { _safeRecreateChannel(); }

            // Check guard name dirty flag
            if (_guardNamesDirty && _guard.enabled && Object.keys(_guard.repliedSenders).length > 0) {
                refreshGuardDisplayNames();
            }

            // Ensure burst loop alive
            if (_bursts.size > 0 && !_loopActive) ensureLoop();

            // Every 5 ticks (10s): clean pending calls + guard sender TTL
            if (_maintCount % 5 === 0) {
                const now = Date.now();
                for (const k in _pendingCalls) {
                    if (now - _pendingCalls[k].time > 20000) {
                        _pendingCalls[k].resolve(null);
                        delete _pendingCalls[k];
                    }
                }
                if (_guard.enabled) {
                    for (const sid in _guard.repliedSenders) {
                        if (now - _guard.repliedSenders[sid].lastSeen > GUARD_SENDER_TTL) delete _guard.repliedSenders[sid];
                    }
                }
            }

            // Every 15 ticks (30s): prune guard data
            if (_maintCount % 15 === 0 && _guard.enabled) {
                const gsk = Object.keys(_guardSeenChats);
                if (gsk.length > 10000) {
                    const rm = gsk.length - 8000;
                    for (let i = 0; i < rm; i++) delete _guardSeenChats[gsk[i]];
                }
                const ahk = Object.keys(_guard.accessHashCache);
                if (ahk.length > 5000) {
                    const rm = ahk.length - 4000;
                    for (let i = 0; i < rm; i++) delete _guard.accessHashCache[ahk[i]];
                }
            }

            // Every 150 ticks (5 min): cache eviction
            if (_maintCount % 150 === 0) {
                evictIfNeeded(_userCache, USER_CACHE_MAX);
                evictIfNeeded(_chatCache, CHAT_CACHE_MAX);
                const gsk2 = Object.keys(_guardSeenChats);
                if (gsk2.length > 5000) {
                    const rm = gsk2.length - 4000;
                    for (let i = 0; i < rm; i++) delete _guardSeenChats[gsk2[i]];
                }
            }
        }, 2000);
    }
    startMaintenance();

    // ── Pin/Unpin ──

    function pinReplierChat(chatId) {
        chatId = String(chatId);
        if (_pinnedRepliers.has(chatId)) return false;
        const targets = _chatTargets.get(chatId);
        if (!targets || targets.size === 0) return false;
        const pinnedTargets = new Map();
        const chatObj = _buildChatObj(chatId);
        for (const [uid, config] of targets) {
            const pinConfig = { ...config };
            if (!pinConfig._chatObj) pinConfig._chatObj = chatObj;
            pinnedTargets.set(uid, pinConfig);
            const ck = burstKey('c', chatId, uid);
            const existingBurst = _bursts.get(ck);
            if (existingBurst) { _bursts.delete(ck); _bursts.set(burstKey('p', chatId, uid), existingBurst); }
        }
        _pinnedRepliers.set(chatId, { targets: pinnedTargets, armed: true, pinnedAt: Date.now(), _chatObj: chatObj });
        _chatTargets.delete(chatId);
        if (_chatTargets.size === 0 && _npTargets.size === 0) _armed = false;
        return true;
    }
    function unpinReplierChat(chatId) {
        chatId = String(chatId);
        const pin = _pinnedRepliers.get(chatId);
        if (pin) { clearBurstsByPrefix('p:' + chatId + ':'); pin.armed = false; }
        _pinnedRepliers.delete(chatId);
    }

    // ── Public API ──

    function addTarget(chatId, userId, displayName, config) {
        chatId = String(chatId); userId = String(userId);
        if (!_chatTargets.has(chatId)) _chatTargets.set(chatId, new Map());
        const chatObj = _buildChatObj(chatId);
        _chatTargets.get(chatId).set(userId, {
            userId, displayName: displayName || ('User ' + userId), username: config.username || '',
            replyText: config.replyText || '', replyCount: config.replyCount || 1, unlimited: !!config.unlimited,
            replySpeed: config.replySpeed || 1, randomMahvi: !!config.randomMahvi, useNamePrefix: !!config.useNamePrefix,
            accessHash: config.accessHash || '',
            _chatObj: chatObj,
        });
        if (!_patchInstalled) { installPatch(); initAsyncListener(); }
    }
    function removeTarget(chatId, userId) {
        chatId = String(chatId); userId = String(userId);
        const targets = _chatTargets.get(chatId); if (!targets) return;
        targets.delete(userId); _bursts.delete(burstKey('c', chatId, userId));
        if (targets.size === 0) _chatTargets.delete(chatId);
    }
    function removeChat(chatId) {
        chatId = String(chatId);
        const targets = _chatTargets.get(chatId);
        if (targets) { for (const uid of targets.keys()) _bursts.delete(burstKey('c', chatId, uid)); }
        _chatTargets.delete(chatId);
    }
    function addNPTarget(config) {
        const userId = String(config.userId);
        if (_npTargets.has(userId)) return;
        _npTargets.set(userId, {
            userId, displayName: config.displayName || ('User ' + userId), username: config.username || '',
            replyText: config.replyText || '', replyCount: config.replyCount || 1, unlimited: !!config.unlimited,
            replySpeed: config.replySpeed || 1, randomMahvi: !!config.randomMahvi, useNamePrefix: !!config.useNamePrefix,
            accessHash: config.accessHash || '',
        });
        if (!_patchInstalled) { installPatch(); initAsyncListener(); }
    }
    function removeNPTarget(userId) {
        userId = String(userId); _npTargets.delete(userId); _bursts.delete(burstKey('n', null, userId));
    }
    function stopAll() { _armed = false; clearBurstsByPrefix('c:'); clearBurstsByPrefix('n:'); if (_bursts.size === 0) stopLoop(); }
    function clearAll() { _armed = false; _chatTargets.clear(); _npTargets.clear(); _bursts.clear(); stopLoop(); }

    function arm() {
        let hasTargets = false;
        for (const [chatId, targets] of _chatTargets) {
            for (const [uid, config] of targets) {
                if (!config.randomMahvi && (!config.replyText || !config.replyText.trim())) return { ok: false, error: '\u0645\u062A\u0646 \u067E\u0627\u0633\u062E \u0628\u0631\u0627\u06CC ' + config.displayName + ' \u062E\u0627\u0644\u06CC \u0627\u0633\u062A' };
                hasTargets = true;
            }
        }
        for (const [uid, config] of _npTargets) {
            if (!config.randomMahvi && (!config.replyText || !config.replyText.trim())) return { ok: false, error: '\u0645\u062A\u0646 \u067E\u0627\u0633\u062E \u0628\u0631\u0627\u06CC ' + config.displayName + ' \u062E\u0627\u0644\u06CC \u0627\u0633\u062A' };
            hasTargets = true;
        }
        if (!hasTargets) return { ok: false, error: '\u0627\u0628\u062A\u062F\u0627 \u06CC\u06A9 \u0647\u062F\u0641 \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u06CC\u062F' };
        for (const chatId of _chatTargets.keys()) {
            if (_pinnedRepliers.has(chatId)) return { ok: false, error: '\u0686\u062A ' + getChatTitle(chatId) + ' \u0642\u0628\u0644\u0627\u064B \u067E\u06CC\u0646 \u0634\u062F\u0647' };
        }
        _armed = true;
        if (!_patchInstalled) { installPatch(); initAsyncListener(); }
        return { ok: true };
    }
    function disarm() { _armed = false; clearBurstsByPrefix('c:'); clearBurstsByPrefix('n:'); if (_bursts.size === 0) stopLoop(); }
    function isArmed() { return _armed; }

    function enableGuard() {
        if (!_guard.replyText && !_guard.randomMahvi) return { ok: false, error: '\u0645\u062A\u0646 \u067E\u0627\u0633\u062E \u06AF\u0627\u0631\u062F \u062E\u0627\u0644\u06CC \u0627\u0633\u062A' };
        _guard.enabled = true; _guard.enabledAt = Date.now();
        _guard.repliedSenders = {};
        _guardSeenChats = {};
        clearBurstsByPrefix('g:');
        if (!_patchInstalled) { installPatch(); initAsyncListener(); }

        // Bootstrap accessHash cache (matching original bot)
        callApi('fetchChats', [{ limit: 100, offsetDate: Math.floor(Date.now() / 1000) }]).then(function(r) {
            if (r && r.chats) {
                for (let i = 0; i < r.chats.length; i++) {
                    if (r.chats[i].id && r.chats[i].accessHash) {
                        _guard.accessHashCache[r.chats[i].id] = r.chats[i].accessHash;
                    }
                }
            }
        });

        return { ok: true };
    }
    function disableGuard() {
        _guard.enabled = false;
        clearBurstsByPrefix('g:');
        _guardSeenChats = {};
    }
    function isGuardEnabled() { return _guard.enabled; }
    function getGuard() { return _guard; }
    function setGuardSettings(s) { Object.assign(_guard, s); }
    function clearGuardSenders() {
        _guard.repliedSenders = {};
        clearBurstsByPrefix('g:');
    }

    function hasTargetsInChat(chatId) { const t = _chatTargets.get(String(chatId)); return t && t.size > 0; }
    function isActiveInChat(chatId) { return _armed && hasTargetsInChat(chatId); }
    function isPinnedInChat(chatId) { const p = _pinnedRepliers.get(String(chatId)); return p && p.armed; }
    function getChatIdsWithTargets() { const ids = []; for (const [cid, t] of _chatTargets) { if (t.size > 0) ids.push(cid); } return ids; }
    function getTargetsForChat(chatId) { const t = _chatTargets.get(String(chatId)); return t ? Array.from(t.values()) : []; }
    function updateTargetSettings(chatId, userId, newConfig) { const t = _chatTargets.get(String(chatId)); if (!t) return; const x = t.get(String(userId)); if (x) Object.assign(x, newConfig); }
    function updateNPTargetSettings(userId, newConfig) { const t = _npTargets.get(String(userId)); if (t) Object.assign(t, newConfig); }
    function getStats() { return { ..._stats }; }
    function isPatchActive() { return _patchInstalled; }
    function getChatTargetMap() { return _chatTargets; }
    function getNPTargets() { return _npTargets; }
    function getPinnedRepliers() { return _pinnedRepliers; }
    function getBursts() { return _bursts; }
    function getGuardActiveBurstIds() { return getActiveBurstUserIds('g'); }

    function sendReply(chatId, text, replyToMsgId) {
        const chatObj = _buildChatObj(chatId);
        fireMessage(chatObj, text, replyToMsgId);
    }

    async function fetchChatMembers(chatId) {
        if (!__wpReady) return [];
        const g = __wpGetGlobal();
        const chat = g.chats?.byId?.[String(chatId)];
        if (!chat) return [];
        const members = [];
        const fullInfo = g.chats?.fullInfoById?.[String(chatId)];
        if (fullInfo?.members) {
            for (const mem of fullInfo.members) {
                const user = g.users?.byId?.[String(mem.userId)];
                if (user && !user.isSelf) {
                    const dn = ((user.firstName || '') + ' ' + (user.lastName || '')).trim() || 'User ' + mem.userId;
                    const uname = (user.usernames && user.usernames[0]) ? user.usernames[0].username : '';
                    members.push({ userId: String(mem.userId), displayName: dn, username: uname, accessHash: user.accessHash || '' });
                }
            }
        }
        if (members.length === 0 && isPrivateChat(chatId)) {
            const user = g.users?.byId?.[String(chatId)];
            if (user) {
                const dn = ((user.firstName || '') + ' ' + (user.lastName || '')).trim() || 'User ' + chatId;
                const uname = (user.usernames && user.usernames[0]) ? user.usernames[0].username : '';
                members.push({ userId: String(chatId), displayName: dn, username: uname, accessHash: user.accessHash || '' });
            } else {
                const h = document.querySelector('.MiddleHeader .ChatInfo .info .title h3');
                const dn = h ? h.textContent.trim() : ('User ' + chatId);
                members.push({ userId: String(chatId), displayName: dn, username: '', accessHash: '' });
            }
        }
        return members;
    }

    function destroy() {
        clearAll();
        _guard.enabled = false; _guard.repliedSenders = {};
        _guardSeenChats = {};
        clearBurstsByPrefix('g:');
        for (const [cid] of _pinnedRepliers) clearBurstsByPrefix('p:' + cid + ':');
        _pinnedRepliers.clear(); _npTargets.clear(); _bursts.clear();
        stopLoop(); uninstallPatch();
        if (_bcListen) { try { _bcListen.close(); } catch(e) {} _bcListen = null; }
        if (_bcSend) { try { _bcSend.close(); } catch(e) {} _bcSend = null; }
        if (_maintTimer) { clearInterval(_maintTimer); _maintTimer = null; }
    }

    return {
        addTarget, removeTarget, removeChat,
        addNPTarget, removeNPTarget,
        stopAll, clearAll, arm, disarm, isArmed,
        pinReplierChat, unpinReplierChat, isPinnedInChat,
        enableGuard, disableGuard, isGuardEnabled, getGuard, setGuardSettings, clearGuardSenders,
        hasTargetsInChat, isActiveInChat,
        getChatIdsWithTargets, getTargetsForChat,
        updateTargetSettings, updateNPTargetSettings,
        getStats, isPatchActive,
        getChatTargetMap, getNPTargets, getPinnedRepliers, getBursts,
        getGuardActiveBurstIds,
        destroy, fetchChatMembers, sendReply,
        installPatch, initAsyncListener,
        platformSearch, isPrivateChat, resolveDisplayName,
        _nameCache, _userCache, _chatCache, _guard,
    };
})();

async function runCounter(){if(busy||!scriptActive||!__wpReady)return;const info=getCurrentChat();if(!info){showToast('\u26A0\uFE0F \u0644\u0637\u0641\u0627\u064B \u06CC\u06A9 \u0686\u062A \u0628\u0627\u0632 \u06A9\u0646\u06CC\u062F',false);return}busy=true;const d=ms=>new Promise(r=>setTimeout(r,ms));if(settings.mahviEnabled){let pool=[...MAHVI_DB];for(let i=0;i<4&&scriptActive;i++){const idx=(Math.random()*pool.length)|0;send1(info.chatId,pool[idx]);pool.splice(idx,1);await d(30)}}for(const digit of['1','2','3','4','5','6','7','8','9','0']){if(!scriptActive)break;let msg=digit;if(settings.nameCounterEnabled&&settings.nameCounterText)msg=settings.nameCounterText+' '+digit;send1(info.chatId,msg);await d(30)}busy=false}

const TOGGLE_KEY='F6',POPUP_SHOW=2500,POPUP_FADE=350;
let scriptActive=false,menuOpen=false,busy=false,isSpamming=false,lastToggleTime=0;
const settings={
    replierEnabled:true,replierText:'\u0639\u0645\u062A',replierRandomMahvi:false,
    scrollLockEnabled:true,
    counterEnabled:false,mahviEnabled:false,counterHotkey:{type:'key',code:'F4',name:'F4'},
    spammerEnabled:false,spammerText:'\uD83D\uDE80',spammerSpeed:10,spammerRandomMode:false,spammerHotkey:{type:'key',code:'F8',name:'F8'},
    nameCounterEnabled:false,nameCounterText:'',spammerMode:'performance',
    autoReplierEnabled:false,
    autoReplierHotkey:{type:'key',code:'F9',name:'F9'},
};

const orig={
    scrollIntoView:Element.prototype.scrollIntoView,
    scrollTo:Element.prototype.scrollTo,
    scroll:Element.prototype.scroll,
    scrollBy:Element.prototype.scrollBy,
    scrollTopDesc:Object.getOwnPropertyDescriptor(Element.prototype,'scrollTop'),
    addEventListener:EventTarget.prototype.addEventListener,
    removeEventListener:EventTarget.prototype.removeEventListener,
    getComputedStyle:window.getComputedStyle.bind(window),
};

const css=document.createElement('style');
css.textContent=`
.macro-pin-btn{position:absolute;left:10px;top:50%;transform:translateY(-50%);height:34px;padding:0 14px;border-radius:17px;display:flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;z-index:99999;font-size:12px;font-weight:800;color:#fff;font-family:'Tahoma',sans-serif;user-select:none;white-space:nowrap;pointer-events:all!important;transition:transform .15s ease}
.macro-pin-btn:hover{transform:translateY(-50%) scale(1.06)}
.macro-pin-btn.st-pin{background:linear-gradient(135deg,#6a1b9a,#4a148c);border:1.5px solid rgba(255,255,255,.25);box-shadow:0 3px 12px rgba(0,0,0,.4)}
.macro-pin-btn.st-run{background:linear-gradient(135deg,#c62828,#e53935);border:1.5px solid rgba(255,100,100,.4);box-shadow:0 3px 14px rgba(200,0,0,.35)}
.macro-pin-btn.st-run-replier{background:linear-gradient(135deg,#1565c0,#1e88e5);border:1.5px solid rgba(100,150,255,.4);box-shadow:0 3px 14px rgba(0,80,200,.35)}
.macro-pin-btn.st-run-replier-pin{background:linear-gradient(135deg,#00695c,#00897b);border:1.5px solid rgba(100,255,200,.4);box-shadow:0 3px 14px rgba(0,150,100,.35)}
.macro-pin-btn.st-run-guard{background:linear-gradient(135deg,#e65100,#ff6d00);border:1.5px solid rgba(255,200,100,.4);box-shadow:0 3px 14px rgba(200,100,0,.35)}
.macro-orb{width:22px;height:22px;position:relative;flex-shrink:0;animation:orbR 1.2s linear infinite}
.macro-orb .cc{position:absolute;width:7px;height:7px;border-radius:50%;background:#fff;top:50%;left:50%;margin:-3.5px 0 0 -3.5px}
.macro-orb .dd{position:absolute;width:4px;height:4px;border-radius:50%;background:rgba(255,255,255,.85)}
.macro-orb .dd:nth-child(2){top:-1px;left:50%;margin-left:-2px}
.macro-orb .dd:nth-child(3){top:50%;right:-1px;margin-top:-2px}
.macro-orb .dd:nth-child(4){bottom:-1px;left:50%;margin-left:-2px}
.macro-orb .dd:nth-child(5){top:50%;left:-1px;margin-top:-2px}
.macro-orb .dd:nth-child(6){top:2px;left:2px;opacity:.7}
.macro-orb .dd:nth-child(7){top:2px;right:2px;opacity:.7}
.macro-orb .dd:nth-child(8){bottom:2px;right:2px;opacity:.6}
.macro-orb .dd:nth-child(9){bottom:2px;left:2px;opacity:.6}
@keyframes orbR{0%{transform:rotate(0)}100%{transform:rotate(360deg)}}
.macro-server-badge{font-size:10px;background:rgba(255,255,255,.15);border-radius:4px;padding:1px 5px;margin-right:4px;color:#ce93d8;font-weight:700;letter-spacing:.3px}
.macro-overlay,.macro-card,.macro-toast{font-family:'Tahoma','Segoe UI','Arial',sans-serif;direction:rtl}
.macro-toggle{position:relative;width:46px;height:24px;border-radius:12px;background:rgba(255,255,255,.15);cursor:pointer;flex-shrink:0;transition:background 200ms ease}
.macro-toggle.on{background:#1b8a3d}
.macro-toggle::after{content:'';position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 4px rgba(0,0,0,.3);transition:transform 200ms ease}
.macro-toggle.on::after{transform:translateX(22px)}
.macro-sect{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:12px;padding:16px 18px;transition:opacity 200ms ease;margin-bottom:12px}
.macro-sect.dim{opacity:.45}
.macro-sect-head{display:flex;align-items:center;justify-content:space-between;gap:12px}
.macro-sect-lbl{color:#fff;font-size:15px;font-weight:700;display:flex;align-items:center;gap:8px}
.macro-sect-desc{color:rgba(255,255,255,.42);font-size:11px;margin-top:4px}
.macro-sub{border-top:1px solid rgba(255,255,255,.1);margin-top:12px;padding-top:12px;display:flex;align-items:center;justify-content:space-between}
.macro-input{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:8px;border:2px solid rgba(255,255,255,.15);background:rgba(255,255,255,.07);color:#fff;font-size:14px;font-weight:600;outline:none;caret-color:#6ef090;font-family:inherit;margin-top:12px;text-align:right;transition:border-color 150ms ease,opacity 200ms ease}
.macro-input:focus{border-color:#6ef090}
.hotkey-btn{width:100%;box-sizing:border-box;padding:11px 14px;border-radius:8px;border:2px dashed rgba(255,255,255,.25);background:rgba(0,0,0,.2);color:#fff;font-size:13px;font-weight:600;cursor:pointer;margin-top:12px;text-align:center;transition:all 150ms ease;user-select:none;direction:ltr}
.hotkey-btn.recording{border-color:#6ef090;background:rgba(27,138,61,.2);color:#6ef090;animation:pulse 1s infinite}
.macro-num-row{display:flex;align-items:center;justify-content:space-between;margin-top:10px;gap:10px}
.macro-num-lbl{color:rgba(255,255,255,.7);font-size:12px}
.macro-num-inp{width:60px;padding:6px;border-radius:6px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.3);color:#fff;text-align:center;outline:none}
.macro-num-inp.locked{opacity:0.4;cursor:not-allowed}
.macro-speed-locked{color:#ff9800;font-size:10px;font-weight:700;margin-right:8px}
.macro-status-bar{display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:8px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);margin-top:8px;margin-bottom:4px}
.macro-status-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.macro-status-dot.ok{background:#4caf50;box-shadow:0 0 6px #4caf50}
.macro-status-dot.err{background:#f44336;box-shadow:0 0 6px #f44336}
.macro-status-dot.wait{background:#ff9800;box-shadow:0 0 6px #ff9800;animation:pulse 1s infinite}
.macro-status-text{color:rgba(255,255,255,.6);font-size:11px}
.macro-mode-row{display:flex;gap:0;margin-top:10px;border-radius:8px;overflow:hidden;border:1.5px solid rgba(255,255,255,.15)}
.macro-mode-btn{flex:1;padding:9px 0;text-align:center;font-size:12px;font-weight:700;cursor:pointer;transition:all .15s ease;color:rgba(255,255,255,.5);background:rgba(0,0,0,.2);user-select:none}
.macro-mode-btn:hover{background:rgba(255,255,255,.08)}
.macro-mode-btn.active-speed{background:linear-gradient(135deg,#e65100,#ff6d00);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.3)}
.macro-mode-btn.active-perf{background:linear-gradient(135deg,#1565c0,#1e88e5);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.3)}
.macro-mode-btn.active-server{background:linear-gradient(135deg,#6a1b9a,#9c27b0);color:#fff;text-shadow:0 0 8px rgba(156,39,176,.6),0 1px 3px rgba(0,0,0,.3);font-size:13px;position:relative;overflow:hidden}
.macro-mode-btn.active-server::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,transparent,rgba(255,255,255,.1),transparent);animation:serverShimmer 2s infinite}
@keyframes serverShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(100%)}}
.macro-server-status{margin-top:10px;padding:10px 14px;border-radius:8px;border:1px solid rgba(156,39,176,.3);background:rgba(156,39,176,.08);display:none}
.macro-server-status.visible{display:block}
.macro-server-bar-wrap{width:100%;height:4px;background:rgba(255,255,255,.1);border-radius:2px;overflow:hidden;margin-top:6px}
.macro-server-bar{height:100%;border-radius:2px;transition:width .3s ease,background .3s ease;width:0%}
.macro-server-bar.ok{background:#6ef090}
.macro-server-bar.warn{background:#ff9800}
.macro-server-bar.err{background:#f44336}
.macro-server-bar.connecting{background:#9c27b0;animation:pulse 1s infinite}
.macro-server-label{color:rgba(255,255,255,.5);font-size:10px;margin-top:4px;text-align:center;direction:rtl}
.macro-server-ram{display:flex;align-items:center;gap:6px;margin-top:6px}
.macro-server-ram-bar{flex:1;height:6px;background:rgba(255,255,255,.1);border-radius:3px;overflow:hidden}
.macro-server-ram-fill{height:100%;border-radius:3px;transition:width .5s ease}
.macro-server-ram-label{color:rgba(255,255,255,.4);font-size:9px;white-space:nowrap;direction:ltr}
.macro-server-speed-note{color:#ce93d8;font-size:10px;margin-top:6px;text-align:center;font-weight:600}
@keyframes pulse{0%{opacity:1}50%{opacity:.7}100%{opacity:1}}
.macro-replier-mode-row{display:flex;gap:0;margin-top:10px;border-radius:8px;overflow:hidden;border:1.5px solid rgba(255,255,255,.15)}
.macro-replier-mode-btn{flex:1;padding:9px 0;text-align:center;font-size:12px;font-weight:700;cursor:pointer;transition:all .15s ease;color:rgba(255,255,255,.5);background:rgba(0,0,0,.2);user-select:none}
.macro-replier-mode-btn:hover{background:rgba(255,255,255,.08)}
.macro-replier-mode-btn.active-custom{background:linear-gradient(135deg,#1565c0,#1e88e5);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.3)}
.macro-replier-mode-btn.active-mahvi{background:linear-gradient(135deg,#c62828,#e53935);color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.3)}
.macro-credit{color:rgba(110,240,144,0.4);font-size:11px;text-align:center;margin-top:12px;direction:rtl;font-weight:600;letter-spacing:0.5px}
.macro-menu-logo{font-size:24px;font-weight:900;color:#fff;direction:rtl;margin-bottom:4px;background:linear-gradient(135deg,#fff 30%,#6ef090 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent;text-align:center}
.macro-dual-badge-wrap{position:absolute;left:10px;top:50%;transform:translateY(-50%);display:flex;gap:6px;z-index:99999;pointer-events:all!important}
.macro-circle-badge{width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .15s ease;pointer-events:all!important}
.macro-circle-badge:hover{transform:scale(1.12)}
.macro-circle-badge.cb-spam{background:linear-gradient(135deg,#c62828,#e53935);border:1.5px solid rgba(255,100,100,.4);box-shadow:0 2px 10px rgba(200,0,0,.35)}
.macro-circle-badge.cb-replier{background:linear-gradient(135deg,#1565c0,#1e88e5);border:1.5px solid rgba(100,150,255,.4);box-shadow:0 2px 10px rgba(0,80,200,.35)}
.macro-circle-badge.cb-replier-pin{background:linear-gradient(135deg,#00695c,#00897b);border:1.5px solid rgba(100,255,200,.4);box-shadow:0 2px 10px rgba(0,150,100,.35)}
.macro-circle-badge.cb-guard{background:linear-gradient(135deg,#e65100,#ff6d00);border:1.5px solid rgba(255,200,100,.4);box-shadow:0 2px 10px rgba(200,100,0,.35)}
.macro-circle-badge.cb-spam-pin{background:linear-gradient(135deg,#6a1b9a,#9c27b0);border:1.5px solid rgba(206,147,216,.4);box-shadow:0 2px 10px rgba(156,39,176,.35);cursor:pointer}
.macro-circle-badge .macro-orb{width:18px;height:18px}
.macro-circle-badge .macro-orb .cc{width:5px;height:5px;margin:-2.5px 0 0 -2.5px}
.macro-circle-badge .macro-orb .dd{width:3px;height:3px}
.macro-ar-target-card{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:10px;padding:12px 14px;margin-top:8px}
.macro-ar-target-card .ar-target-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
.macro-ar-target-card .ar-target-name{font-size:13px;font-weight:700;color:#64b5f6;display:flex;align-items:center;gap:6px}
.macro-ar-target-card .ar-target-uname{font-size:10px;color:rgba(255,255,255,.3);font-family:monospace;margin-top:-4px;margin-bottom:6px}
.macro-ar-target-card .ar-remove-btn{background:none;border:1px solid rgba(255,100,100,.3);color:#f44336;cursor:pointer;font-size:11px;padding:3px 10px;border-radius:6px;font-family:'Tahoma',sans-serif;font-weight:700;transition:all .15s ease}
.macro-ar-target-card .ar-remove-btn:hover{background:rgba(255,100,100,.15);border-color:#f44336}
.macro-ar-row{display:flex;align-items:center;gap:8px;margin-top:8px}
.macro-ar-row label{width:70px;font-size:11px;color:rgba(255,255,255,.5);flex-shrink:0;text-align:right}
.macro-ar-row input[type=text],.macro-ar-row input[type=number]{flex:1;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.15);color:#fff;padding:7px 10px;border-radius:6px;font-size:12px;outline:none;font-family:'Tahoma',sans-serif}
.macro-ar-row input:focus{border-color:#64b5f6}
.macro-ar-row input[type=number]{width:55px;flex:none;text-align:center}
.macro-ar-unlimited{display:flex;align-items:center;gap:4px;font-size:11px;color:rgba(255,255,255,.5)}
.macro-ar-unlimited input[type=checkbox]{accent-color:#64b5f6}
.macro-ar-speed-ctrl{display:flex;align-items:center;gap:6px;flex:1}
.macro-ar-speed-ctrl input[type=range]{flex:1;accent-color:#64b5f6;height:4px}
.macro-ar-speed-val{width:32px;text-align:center;font-size:11px;color:#64b5f6;font-family:monospace;font-weight:700}
.macro-ar-burst-info{font-size:10px;color:rgba(255,255,255,.4);margin-top:4px;padding:3px 6px;background:rgba(0,0,0,.2);border-radius:4px;font-family:monospace;direction:ltr}
.macro-ar-mode-row-inline{display:flex;align-items:center;gap:8px;margin-top:8px}
.macro-ar-mode-row-inline label{font-size:11px;color:rgba(255,255,255,.5)}
.macro-ar-mode-row-inline .macro-mini-toggle{position:relative;width:34px;height:18px;border-radius:9px;background:rgba(255,255,255,.15);cursor:pointer;flex-shrink:0;transition:background 200ms ease}
.macro-ar-mode-row-inline .macro-mini-toggle.on{background:#1565c0}
.macro-ar-mode-row-inline .macro-mini-toggle::after{content:'';position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform 200ms ease}
.macro-ar-mode-row-inline .macro-mini-toggle.on::after{transform:translateX(16px)}
.macro-ar-active-list{margin-top:8px}
.macro-ar-active-item{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:rgba(21,101,192,.08);border:1px solid rgba(21,101,192,.2);border-radius:8px;margin-top:6px}
.macro-ar-active-item .ar-chat-name{font-size:12px;font-weight:700;color:#64b5f6}
.macro-ar-active-item .ar-chat-targets{font-size:10px;color:rgba(255,255,255,.4);margin-top:2px}
.macro-ar-active-item .ar-chat-actions{display:flex;gap:6px;align-items:center}
.macro-ar-active-item .ar-pin-btn{background:linear-gradient(135deg,#00695c,#00897b);color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:10px;font-weight:700;cursor:pointer;font-family:'Tahoma',sans-serif;transition:all .15s ease}
.macro-ar-active-item .ar-pin-btn:hover{filter:brightness(1.2)}
.macro-ar-active-item .ar-stop-btn{background:linear-gradient(135deg,#c62828,#e53935);color:#fff;border:none;border-radius:6px;padding:4px 12px;font-size:11px;font-weight:700;cursor:pointer;font-family:'Tahoma',sans-serif;transition:all .15s ease}
.macro-ar-active-item .ar-stop-btn:hover{filter:brightness(1.2)}
.macro-ar-pinned-item{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:rgba(0,105,92,.1);border:1px solid rgba(0,150,136,.3);border-radius:8px;margin-top:6px}
.macro-ar-pinned-item .ar-pin-chat{font-size:12px;font-weight:700;color:#80cbc4}
.macro-ar-pinned-item .ar-pin-targets{font-size:10px;color:rgba(255,255,255,.4);margin-top:2px}
.macro-ar-pinned-item .ar-unpin-btn{background:linear-gradient(135deg,#c62828,#e53935);color:#fff;border:none;border-radius:6px;padding:4px 10px;font-size:10px;font-weight:700;cursor:pointer;font-family:'Tahoma',sans-serif}
.macro-guard-sect{background:rgba(230,81,0,.06);border:1px solid rgba(255,152,0,.2);border-radius:10px;padding:12px 14px;margin-top:10px}
.macro-guard-sect.guard-active{border-color:rgba(255,152,0,.5);box-shadow:0 0 12px rgba(255,152,0,.1)}
.macro-guard-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
.macro-guard-title{font-size:13px;font-weight:700;color:#ffb74d;display:flex;align-items:center;gap:6px}
.macro-guard-desc{font-size:10px;color:rgba(255,255,255,.4);margin-bottom:8px;line-height:1.4}
.macro-guard-stats{font-size:10px;color:rgba(255,255,255,.4);margin-top:6px;padding:4px 6px;background:rgba(0,0,0,.2);border-radius:4px;font-family:monospace;direction:ltr}
.macro-guard-senders{max-height:120px;overflow-y:auto;margin-top:6px}
.macro-guard-sender-item{display:flex;align-items:center;justify-content:space-between;padding:4px 8px;font-size:11px;color:rgba(255,255,255,.6);border-bottom:1px solid rgba(255,255,255,.05)}
.macro-guard-sender-item .gs-name{font-weight:600;color:#ffb74d}
.macro-guard-sender-item .gs-active{color:#4caf50;font-size:10px}
.macro-np-sect{background:rgba(156,39,176,.06);border:1px solid rgba(156,39,176,.2);border-radius:10px;padding:12px 14px;margin-top:10px}
.macro-np-title{font-size:12px;font-weight:700;color:#ce93d8;margin-bottom:6px;display:flex;align-items:center;gap:6px}
.macro-ar-armed-status{display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:8px;margin-top:10px;font-size:12px;font-weight:700;transition:all .2s ease}
.macro-ar-armed-status.armed{background:rgba(76,175,80,.12);border:1px solid rgba(76,175,80,.3);color:#81c784}
.macro-ar-armed-status.disarmed{background:rgba(255,152,0,.08);border:1px solid rgba(255,152,0,.2);color:#ffb74d}
.macro-ar-armed-status .ar-armed-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.macro-ar-armed-status.armed .ar-armed-dot{background:#4caf50;box-shadow:0 0 6px #4caf50;animation:pulse 1.5s infinite}
.macro-ar-armed-status.disarmed .ar-armed-dot{background:#ff9800}
.macro-ar-search-box{display:flex;gap:6px;margin-bottom:8px;direction:ltr}
.macro-ar-search-box input{flex:1;background:rgba(0,0,0,.3);border:1px solid rgba(255,255,255,.15);color:#fff;padding:8px 10px;border-radius:8px;font-size:12px;outline:none;font-family:'Tahoma',sans-serif}
.macro-ar-search-box input:focus{border-color:#ce93d8}
.macro-ar-search-box button{padding:8px 12px;border-radius:8px;border:none;background:linear-gradient(135deg,#6a1b9a,#9c27b0);color:#fff;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap;font-family:'Tahoma',sans-serif}
.macro-ar-search-box button:disabled{opacity:.5;cursor:not-allowed}
.macro-ar-search-loading{padding:16px;text-align:center;color:rgba(255,255,255,.4);font-size:12px}
.macro-ar-search-results{max-height:250px;overflow-y:auto;border-top:1px solid rgba(255,255,255,.1);padding-top:4px}
.macro-ar-member-list{max-height:220px;overflow-y:auto;margin-top:8px;border-top:1px solid rgba(255,255,255,.1);padding-top:6px}
.macro-ar-member-item{padding:8px 10px;border-radius:6px;display:flex;align-items:center;gap:10px;cursor:pointer;transition:background .12s ease}
.macro-ar-member-item:hover{background:rgba(255,255,255,.08)}
.macro-ar-member-item.disabled{opacity:.4;cursor:not-allowed}
.macro-ar-member-item .ar-mem-avatar{width:28px;height:28px;border-radius:50%;background:rgba(100,181,246,.2);display:flex;align-items:center;justify-content:center;font-size:12px;color:#64b5f6;font-weight:700;flex-shrink:0}
.macro-ar-member-item .ar-mem-name{font-size:13px;color:#fff;font-weight:600}
.macro-ar-member-item .ar-mem-uname{font-size:10px;color:rgba(255,255,255,.3);font-family:monospace}
#macro-guard-badge{position:fixed;top:0;left:50%;transform:translateX(-50%);z-index:2147483646;display:none;pointer-events:none}
#macro-guard-badge.visible{display:block}
.macro-guard-badge-inner{background:linear-gradient(135deg,rgba(255,152,0,.12),rgba(230,81,0,.08));border:1px solid rgba(255,152,0,.4);border-top:none;border-radius:0 0 12px 12px;padding:8px 20px 10px;backdrop-filter:blur(12px);min-width:200px;max-width:600px;text-align:center}
.macro-guard-badge-top{display:flex;align-items:center;justify-content:center;gap:8px}
.macro-guard-badge-icon{font-size:14px}
.macro-guard-badge-title{font-size:11px;font-weight:800;color:#ffb74d;letter-spacing:1.5px}
.macro-guard-badge-pulse{width:8px;height:8px;border-radius:50%;background:#ffb74d;animation:pulse 1.5s ease-in-out infinite}
.macro-guard-badge-details{font-size:9.5px;color:rgba(255,255,255,.5);margin-top:4px;line-height:1.4;max-width:500px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.macro-disclaimer-overlay{position:fixed;inset:0;background:rgba(0,0,0,.7);backdrop-filter:blur(6px);z-index:2147483647;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity 200ms ease}
.macro-disclaimer-overlay.visible{opacity:1}
.macro-disclaimer-card{background:linear-gradient(145deg,#2a1a1a,#3d1a1a);border-radius:16px;border:2px solid rgba(255,60,60,.35);padding:28px 32px 22px;box-shadow:0 12px 50px rgba(0,0,0,.7),0 0 30px rgba(255,0,0,.15);max-width:420px;width:90vw;display:flex;flex-direction:column;align-items:center;gap:16px;transform:scale(.92);transition:transform 200ms ease;font-family:'Tahoma','Segoe UI','Arial',sans-serif;direction:rtl}
.macro-disclaimer-overlay.visible .macro-disclaimer-card{transform:scale(1)}
.macro-disclaimer-icon{font-size:48px;line-height:1;animation:pulse 1.5s infinite}
.macro-disclaimer-title{color:#ff5252;font-size:18px;font-weight:800;text-align:center}
.macro-disclaimer-text{color:rgba(255,255,255,.85);font-size:13px;font-weight:600;text-align:center;line-height:2;padding:0 8px}
.macro-disclaimer-ok{padding:12px 48px;border-radius:10px;border:none;cursor:pointer;font-size:14px;font-weight:800;color:#fff;background:linear-gradient(135deg,#e65100,#ff6d00);box-shadow:0 3px 14px rgba(230,81,0,.4);font-family:'Tahoma',sans-serif;transition:all 150ms ease,transform 80ms ease;margin-top:4px}
.macro-disclaimer-ok:hover{filter:brightness(1.15);transform:translateY(-1px)}
.macro-disclaimer-ok:active{transform:scale(.97);filter:brightness(.95)}
.macro-disclaimer-cancel{padding:10px 36px;border-radius:10px;border:1.5px solid rgba(255,255,255,.2);cursor:pointer;font-size:13px;font-weight:700;color:rgba(255,255,255,.6);background:rgba(255,255,255,.05);font-family:'Tahoma',sans-serif;transition:all 150ms ease}
.macro-disclaimer-cancel:hover{background:rgba(255,255,255,.1);color:rgba(255,255,255,.8)}
.macro-disclaimer-btnrow{display:flex;gap:12px;align-items:center;justify-content:center}
.macro-rec-widget{position:fixed;bottom:24px;left:24px;z-index:2147483646;display:none;align-items:center;gap:12px;padding:12px 20px;border-radius:30px;background:linear-gradient(135deg,#1a1a2e 0%,#16213e 100%);border:1.5px solid rgba(255,60,60,.3);box-shadow:0 6px 28px rgba(0,0,0,.6),0 0 0 1px rgba(0,0,0,.2);font-family:'Tahoma',sans-serif;color:#fff;user-select:none;transition:opacity 250ms ease,transform 250ms ease;backdrop-filter:blur(12px);opacity:0;transform:translateY(16px) scale(.95)}
.macro-rec-widget.visible{display:flex;opacity:1;transform:translateY(0) scale(1)}
.macro-rec-widget.hiding{opacity:0;transform:translateY(16px) scale(.95)}
.macro-rec-dot{width:11px;height:11px;border-radius:50%;background:#f44336;flex-shrink:0;box-shadow:0 0 8px rgba(244,67,54,.6);animation:recBlink 1s ease-in-out infinite}
.macro-rec-dot.paused{background:#ff9800;box-shadow:0 0 8px rgba(255,152,0,.5);animation:none}
@keyframes recBlink{0%,100%{opacity:1}50%{opacity:.25}}
.macro-rec-time{font-size:15px;font-weight:700;font-variant-numeric:tabular-nums;min-width:54px;text-align:center;direction:ltr;letter-spacing:.5px}
.macro-rec-btn{width:34px;height:34px;border-radius:50%;border:1.5px solid rgba(255,255,255,.15);cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:15px;transition:transform 120ms ease,background 120ms ease,border-color 120ms ease;color:#fff;padding:0;background:rgba(255,255,255,.06);flex-shrink:0}
.macro-rec-btn:hover{transform:scale(1.15);border-color:rgba(255,255,255,.3)}
.macro-rec-btn:active{transform:scale(.95)}
.macro-rec-btn.pause-btn:hover{background:rgba(255,152,0,.25)}
.macro-rec-btn.stop-btn:hover{background:rgba(244,67,54,.25)}
.macro-rec-start{width:100%;padding:13px;border-radius:10px;border:none;cursor:pointer;font-size:14px;font-weight:700;color:#fff;font-family:'Tahoma',sans-serif;margin-top:12px;transition:all 150ms ease,transform 80ms ease;text-align:center;letter-spacing:.3px}
.macro-rec-start:hover{filter:brightness(1.15);transform:translateY(-1px)}
.macro-rec-start:active{transform:scale(.97);filter:brightness(.95)}
.macro-rec-start.idle-state{background:linear-gradient(135deg,#6a1b9a,#9c27b0);box-shadow:0 3px 14px rgba(106,27,154,.4)}
.macro-rec-start.active-state{background:linear-gradient(135deg,#c62828,#e53935);box-shadow:0 3px 14px rgba(198,40,40,.4)}
.macro-rec-codec{color:rgba(255,255,255,.3);font-size:10px;margin-top:6px;text-align:center;direction:ltr}
`;
(document.head||document.documentElement).appendChild(css);

const ORB=`<div class="macro-orb"><div class="cc"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div></div>`;
const ORB_SMALL=`<div class="macro-orb"><div class="cc"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div><div class="dd"></div></div>`;

const guardBadge=document.createElement('div');
guardBadge.id='macro-guard-badge';
document.body.appendChild(guardBadge);

function updateGuardBadge(){
    if(!AutoReplier.isGuardEnabled()){guardBadge.classList.remove('visible');return}
    guardBadge.classList.add('visible');
    const g=AutoReplier.getGuard();
    const activeBurstIds=AutoReplier.getGuardActiveBurstIds();
    const sk=Object.keys(g.repliedSenders);
    const activeNames=[];
    for(const sid of activeBurstIds){
        const entry=g.repliedSenders[sid];
        activeNames.push(entry?entry.displayName:(AutoReplier.resolveDisplayName(sid,true)||'User '+sid));
    }
    sk.sort((a,b)=>(g.repliedSenders[b].lastSeen||0)-(g.repliedSenders[a].lastSeen||0));
    const recentNames=[];
    for(let i=0;i<Math.min(sk.length,5);i++)recentNames.push(g.repliedSenders[sk[i]].displayName);
    let html='<div class="macro-guard-badge-inner"><div class="macro-guard-badge-top"><span class="macro-guard-badge-icon">\uD83D\uDEE1\uFE0F</span><span class="macro-guard-badge-title">\u062D\u0627\u0644\u062A \u06AF\u0627\u0631\u062F</span><span class="macro-guard-badge-pulse"></span></div>';
    const det=[];
    if(activeNames.length>0)det.push('\u26A1 \u067E\u0627\u0633\u062E \u0628\u0647: '+activeNames.join('\u060C '));
    if(recentNames.length>0&&activeNames.length===0)det.push('\uD83D\uDC65 '+recentNames.join('\u060C '));
    else if(recentNames.length>0){
        const extra=recentNames.filter(n=>activeNames.indexOf(n)===-1);
        if(extra.length>0)det.push('\uD83D\uDC65 \u0627\u062E\u06CC\u0631: '+extra.join('\u060C '));
    }
    if(det.length>0)html+='<div class="macro-guard-badge-details">'+det.join(' \u2022 ')+'</div>';
    guardBadge.innerHTML=html+'</div>';
}

function showHyperspeedDisclaimer(){return new Promise(resolve=>{const o=document.createElement('div');o.className='macro-disclaimer-overlay';const c=document.createElement('div');c.className='macro-disclaimer-card';const i=document.createElement('div');i.className='macro-disclaimer-icon';i.textContent='\u26A0\uFE0F';const t=document.createElement('div');t.className='macro-disclaimer-title';t.textContent='\u0647\u0634\u062F\u0627\u0631: \u062D\u0627\u0644\u062A \u0633\u0631\u0639\u062A \u0645\u0637\u0644\u0642';const x=document.createElement('div');x.className='macro-disclaimer-text';x.innerHTML='\u0627\u06CC\u0646 \u062D\u0627\u0644\u062A \u0646\u0647 \u062A\u0646\u0647\u0627 <b>\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F</b>\u060C \u0628\u0644\u06A9\u0647 <b>\u0628\u0627\u0639\u062B \u062E\u0648\u0627\u0647\u062F \u0634\u062F</b> \u0633\u06CC\u0633\u062A\u0645 \u0634\u0645\u0627 \u0628\u0627 \u06A9\u0646\u062F\u06CC \u0634\u062F\u06CC\u062F \u0648 \u0641\u0631\u06CC\u0632 \u0645\u0648\u0627\u062C\u0647 \u0634\u0648\u062F.<br><br>\u0622\u06CC\u0627 \u0645\u0637\u0645\u0626\u0646 \u0647\u0633\u062A\u06CC\u062F\u061F';const br=document.createElement('div');br.className='macro-disclaimer-btnrow';const ok=document.createElement('button');ok.className='macro-disclaimer-ok';ok.textContent='\u26A1 \u0627\u062F\u0627\u0645\u0647 \u0628\u062F\u0647';const cn=document.createElement('button');cn.className='macro-disclaimer-cancel';cn.textContent='\u0627\u0646\u0635\u0631\u0627\u0641';br.append(cn,ok);c.append(i,t,x,br);o.appendChild(c);(document.body||document.documentElement).appendChild(o);o.offsetWidth;o.classList.add('visible');function cl(a){o.classList.remove('visible');setTimeout(()=>o.remove(),220);resolve(a)}ok.addEventListener('click',e=>{e.stopPropagation();cl(true)});cn.addEventListener('click',e=>{e.stopPropagation();cl(false)});o.addEventListener('click',e=>{if(e.target===o)cl(false)});o.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();cl(false)}if(e.key==='Enter'){e.preventDefault();cl(true)}});o.setAttribute('tabindex','-1');o.focus()})}

function showServerLoadDisclaimer(){return new Promise(resolve=>{const o=document.createElement('div');o.className='macro-disclaimer-overlay';const c=document.createElement('div');c.className='macro-disclaimer-card';c.style.borderColor='rgba(156,39,176,.35)';c.style.background='linear-gradient(145deg,#1a1a2e,#2d1a3d)';const i=document.createElement('div');i.className='macro-disclaimer-icon';i.textContent='\uD83C\uDF10';const t=document.createElement('div');t.className='macro-disclaimer-title';t.style.color='#ce93d8';t.textContent='\u0647\u0634\u062F\u0627\u0631: \u062A\u0631\u0627\u0641\u06CC\u06A9 \u0628\u0627\u0644\u0627\u06CC \u0633\u0631\u0648\u0631';const x=document.createElement('div');x.className='macro-disclaimer-text';x.innerHTML='\u0628\u0647 \u062F\u0644\u06CC\u0644 \u062A\u0631\u0627\u0641\u06CC\u06A9 \u0628\u0627\u0644\u0627 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0633\u0631\u0639\u062A \u06A9\u0645\u062A\u0631 \u0628\u0627\u0634\u062F.';const ok=document.createElement('button');ok.className='macro-disclaimer-ok';ok.style.background='linear-gradient(135deg,#6a1b9a,#9c27b0)';ok.textContent='\u0645\u062A\u0648\u062C\u0647 \u0634\u062F\u0645';c.append(i,t,x,ok);o.appendChild(c);(document.body||document.documentElement).appendChild(o);o.offsetWidth;o.classList.add('visible');function cl(){o.classList.remove('visible');setTimeout(()=>o.remove(),220);resolve()}ok.addEventListener('click',e=>{e.stopPropagation();cl()});o.addEventListener('click',e=>{if(e.target===o)cl()});o.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'||e.key==='Enter'){e.preventDefault();cl()}});o.setAttribute('tabindex','-1');o.focus()})}

function showModal(title,opts){
    return new Promise(resolve=>{
        const mo=document.createElement('div');mo.className='macro-disclaimer-overlay';
        const mc=document.createElement('div');mc.className='macro-disclaimer-card';
        mc.style.borderColor=opts.borderColor||'rgba(100,181,246,.35)';
        mc.style.background=opts.bg||'linear-gradient(145deg,#1a1a2e,#1a2d3d)';
        mc.style.maxHeight='70vh';mc.style.overflow='hidden';mc.style.display='flex';mc.style.flexDirection='column';
        mc.style.maxWidth=opts.maxWidth||'420px';
        const mTitle=document.createElement('div');mTitle.className='macro-disclaimer-title';mTitle.style.color=opts.titleColor||'#64b5f6';
        mTitle.textContent=title;
        const mBody=document.createElement('div');mBody.style.cssText='flex:1;overflow-y:auto;padding:8px 0;';
        const mCancel=document.createElement('button');mCancel.className='macro-disclaimer-cancel';mCancel.textContent='\u0628\u0633\u062A\u0646';mCancel.style.marginTop='12px';mCancel.style.alignSelf='center';
        mc.append(mTitle,mBody,mCancel);mo.appendChild(mc);
        (document.body||document.documentElement).appendChild(mo);
        mo.offsetWidth;mo.classList.add('visible');
        function closeModal(result){mo.classList.remove('visible');setTimeout(()=>mo.remove(),220);resolve(result||null)}
        mCancel.addEventListener('click',e=>{e.stopPropagation();closeModal()});
        mo.addEventListener('click',e=>{if(e.target===mo)closeModal()});
        mo.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();closeModal()}});
        mo.setAttribute('tabindex','-1');mo.focus();
        if(opts.render)opts.render(mBody,closeModal);
    });
}

function chatIdFromItem(item){const av=item.querySelector('.Avatar');if(av?.dataset.peerId)return av.dataset.peerId;const lk=item.querySelector('a.ListItem-button');if(lk){const h=lk.getAttribute('href');if(h?.includes('#'))return h.split('#')[1]}return null}

function pinEventSink(e){
    const btn=e.target.closest('.macro-pin-btn');
    const cbtn=e.target.closest('.macro-circle-badge');
    if(!btn&&!cbtn)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
    if(e.type==='pointerdown'||(e.type==='mousedown'&&!window.PointerEvent)){
        if(cbtn){
            const cid=cbtn.dataset.chatId;
            const btype=cbtn.dataset.badgeType;
            if(cid&&btype==='spam-pin')handleSpamPinClick(cid);
            else if(cid&&btype==='spam')handleSpamUnpinClick(cid);
            else if(cid&&btype==='replier')handleReplierBadgeClick(cid);
            else if(cid&&btype==='replier-pin')handleReplierPinBadgeClick(cid);
        }else if(btn){
            const cid=btn.dataset.chatId;
            const btype=btn.dataset.badgeType;
            if(cid&&btype==='spam-pin')handleSpamPinClick(cid);
            else if(cid&&btype==='spam')handleSpamUnpinClick(cid);
            else if(cid&&btype==='replier')handleReplierBadgeClick(cid);
            else if(cid&&btype==='replier-pin')handleReplierPinBadgeClick(cid);
        }
    }
}
['pointerdown','pointerup','mousedown','mouseup','click','dblclick','touchstart','touchend'].forEach(evt=>document.addEventListener(evt,pinEventSink,true));

function handleSpamPinClick(chatId){
    chatId=String(chatId);
    if(!__wpReady){showToast('\u26A0\uFE0F \u0633\u06CC\u0633\u062A\u0645 \u0622\u0645\u0627\u062F\u0647 \u0646\u06CC\u0633\u062A',false);return}
    if(!getChatById(chatId)){showToast('\u26A0\uFE0F \u0686\u062A \u06CC\u0627\u0641\u062A \u0646\u0634\u062F',false);return}
    // If the main spammer is running and following this chat, convert it to a pin
    if(_spamActive&&_spamChatId===chatId){
        stopChatFollower();
        if(_mainTask){_mainTask.stop();_mainTask=null}
        _spamActive=false;_spamChatId=null;
    }
    pinChat(chatId);
    forceUpdateUI();
}

function handleSpamUnpinClick(chatId){
    chatId=String(chatId);
    if(isPinned(chatId)){
        unpinChat(chatId);
        showToast('\uD83D\uDED1 \u067E\u06CC\u0646 \u0645\u062A\u0648\u0642\u0641: '+getChatTitle(chatId),false);
        forceUpdateUI();
    }
}

function handleReplierBadgeClick(chatId){
    chatId=String(chatId);
    AutoReplier.removeChat(chatId);
    if(AutoReplier.getChatIdsWithTargets().length===0&&AutoReplier.getNPTargets().size===0)AutoReplier.disarm();
    showToast('\uD83D\uDED1 \u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647 \u0645\u062A\u0648\u0642\u0641: '+getChatTitle(chatId),false);
    forceUpdateUI();
}

function handleReplierPinBadgeClick(chatId){
    chatId=String(chatId);
    AutoReplier.unpinReplierChat(chatId);
    showToast('\uD83D\uDED1 \u067E\u06CC\u0646 \u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647 \u0645\u062A\u0648\u0642\u0641: '+getChatTitle(chatId),false);
    forceUpdateUI();
}

function mkPinBtn(chatId){const btn=document.createElement('div');btn.className='macro-pin-btn';btn.dataset.chatId=chatId;return btn}
function setBtnState(btn,state,isServerMode){
    const stateKey=state+(isServerMode?'-server':'');
    if(btn.dataset.st===stateKey)return;
    btn.dataset.st=stateKey;
    btn.className='macro-pin-btn';
    if(state==='spam-pin'){
        btn.classList.add('st-pin');btn.dataset.badgeType='spam-pin';
        btn.innerHTML='<span style="font-size:14px">\uD83D\uDCCC</span><span>\u067E\u06CC\u0646 \u0628\u0647 \u0686\u062A\u061F</span>';
    }
    else if(state==='run'){
        btn.classList.add('st-run');btn.dataset.badgeType='spam';
        if(isServerMode)btn.innerHTML=ORB+'<span>\u062F\u0631\u062D\u0627\u0644 \u0627\u062C\u0631\u0627...</span><span class="macro-server-badge">\uD83C\uDF10</span>';
        else btn.innerHTML=ORB+'<span>\u062F\u0631\u062D\u0627\u0644 \u0627\u062C\u0631\u0627...</span>';
    }
    else if(state==='run-replier'){btn.classList.add('st-run-replier');btn.dataset.badgeType='replier';btn.innerHTML=ORB+'<span>\u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647...</span>'}
    else if(state==='run-replier-pin'){btn.classList.add('st-run-replier-pin');btn.dataset.badgeType='replier-pin';btn.innerHTML=ORB+'<span>\uD83D\uDCCC \u067E\u06CC\u0646 \u0634\u062F\u0647</span>'}
}

function createDualBadge(chatId,badges){
    const wrap=document.createElement('div');wrap.className='macro-dual-badge-wrap';wrap.dataset.chatId=chatId;
    for(const b of badges){
        const el=document.createElement('div');
        el.className='macro-circle-badge cb-'+b.type;
        el.dataset.chatId=chatId;el.dataset.badgeType=b.type;
        if(b.type==='spam-pin'){
            // Purple circle with pin icon
            el.innerHTML='<span style="font-size:14px;line-height:1">\uD83D\uDCCC</span>';
        }else{
            el.innerHTML=ORB_SMALL;
        }
        el.title=b.title;
        wrap.appendChild(el);
    }
    return wrap;
}

function forceUpdateUI(){
    isSpamming=_spamActive;
    if(!scriptActive){document.querySelectorAll('.macro-pin-btn,.macro-dual-badge-wrap').forEach(b=>b.remove());return}
    const hashChatId=window.location.hash?window.location.hash.slice(1):null;
    const items=document.querySelectorAll('.ListItem.Chat');
    items.forEach(item=>{
        const cid=chatIdFromItem(item);if(!cid)return;
        const spamPinned=isPinned(cid);
        const replierActive=AutoReplier.isArmed()&&AutoReplier.hasTargetsInChat(cid);
        const replierPinned=AutoReplier.isPinnedInChat(cid);
        const isSelected=item.classList.contains('selected')||(hashChatId&&String(cid)===String(hashChatId));
        const isCurSpam=_spamActive&&_spamChatId===cid&&isSelected;

        // Spammer state: pinned (red orb), active-but-not-pinned on current chat (purple pin offer), or nothing
        const hasSpamPinned=spamPinned;
        const hasSpamPinOffer=isCurSpam&&!spamPinned;
        const hasReplier=replierActive;
        const hasReplierPin=replierPinned;

        const oldBtn=item.querySelector('.macro-pin-btn');
        const oldDual=item.querySelector('.macro-dual-badge-wrap');
        if(oldBtn)oldBtn.remove();if(oldDual)oldDual.remove();

        const badges=[];

        // Spam badges
        if(hasSpamPinned){
            let sm=false;
            const pt=_pins.get(String(cid));
            if(pt)sm=pt.mode==='server';
            badges.push({type:'spam',title:'\u0627\u0633\u067E\u0645\u0631 \u067E\u06CC\u0646 \u0634\u062F\u0647',isServer:sm});
        }else if(hasSpamPinOffer){
            badges.push({type:'spam-pin',title:'\u067E\u06CC\u0646 \u0628\u0647 \u0686\u062A\u061F'});
        }

        // Replier badges
        if(hasReplier)badges.push({type:'replier',title:'\u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647 \u062E\u0648\u062F\u06A9\u0627\u0631'});
        if(hasReplierPin)badges.push({type:'replier-pin',title:'\u067E\u06CC\u0646 \u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647'});

        if(badges.length===0)return;
        if(orig.getComputedStyle(item).position==='static')item.style.position='relative';

        if(badges.length>1){
            item.appendChild(createDualBadge(cid,badges));
        }else{
            const b=badges[0];
            if(b.type==='spam'){
                const btn=mkPinBtn(cid);
                setBtnState(btn,'run',b.isServer||false);
                item.appendChild(btn);
            }else if(b.type==='spam-pin'){
                const btn=mkPinBtn(cid);
                setBtnState(btn,'spam-pin',false);
                item.appendChild(btn);
            }else if(b.type==='replier'){
                const btn=mkPinBtn(cid);btn.dataset.badgeType='replier';
                setBtnState(btn,'run-replier',false);
                item.appendChild(btn);
            }else if(b.type==='replier-pin'){
                const btn=mkPinBtn(cid);btn.dataset.badgeType='replier-pin';
                setBtnState(btn,'run-replier-pin',false);
                item.appendChild(btn);
            }
        }
    });
    updateGuardBadge();
}
setInterval(forceUpdateUI,500);

const toast=document.createElement('div');toast.className='macro-toast';Object.assign(toast.style,{position:'fixed',top:'18px',left:'50%',transform:'translateX(-50%) scale(.95)',padding:'12px 30px',borderRadius:'10px',border:'2px solid rgba(255,255,255,.25)',fontSize:'14px',fontWeight:'800',color:'#fff',zIndex:'2147483647',pointerEvents:'none',userSelect:'none',opacity:'0',transition:`opacity ${POPUP_FADE}ms ease, transform ${POPUP_FADE}ms ease`,textAlign:'center',boxShadow:'0 6px 28px rgba(0,0,0,.55)',backdropFilter:'blur(6px)'});
(document.body||document.documentElement).appendChild(toast);let toastTmr=0;
function showToast(m,ok){clearTimeout(toastTmr);toast.textContent=m;toast.style.background=ok?'linear-gradient(135deg,#1b8a3d,#13752f)':'linear-gradient(135deg,#c62828,#8e0000)';toast.style.opacity='1';toast.style.transform='translateX(-50%) scale(1)';toastTmr=setTimeout(()=>{toast.style.opacity='0';toast.style.transform='translateX(-50%) scale(.95)'},POPUP_SHOW)}

let _recorder=null,_recStream=null,_recChunks=[],_recState='idle',_recStartTime=0,_recElapsed=0,_recTimerIv=null,_recMime='';
function getRecMime(){for(const t of['video/webm;codecs=vp9,opus','video/webm;codecs=vp9','video/webm;codecs=h264,opus','video/webm;codecs=h264','video/webm;codecs=vp8,opus','video/webm;codecs=vp8','video/webm','video/mp4'])if(MediaRecorder.isTypeSupported(t))return t;return ''}
function fmtRecTime(ms){const ts=Math.floor(ms/1000),h=Math.floor(ts/3600),m=Math.floor((ts%3600)/60),s=ts%60;return h>0?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`}
const recWidget=document.createElement('div');recWidget.className='macro-rec-widget';const recDot=document.createElement('div');recDot.className='macro-rec-dot';const recTimeEl=document.createElement('div');recTimeEl.className='macro-rec-time';recTimeEl.textContent='00:00';const recPauseBtn=document.createElement('button');recPauseBtn.className='macro-rec-btn pause-btn';recPauseBtn.innerHTML='\u23F8';const recStopBtn=document.createElement('button');recStopBtn.className='macro-rec-btn stop-btn';recStopBtn.innerHTML='\u23F9';recWidget.append(recDot,recTimeEl,recPauseBtn,recStopBtn);(document.body||document.documentElement).appendChild(recWidget);
function showRecWidget(){recWidget.style.display='flex';recWidget.offsetWidth;recWidget.classList.remove('hiding');recWidget.classList.add('visible');updateRecWidgetState()}
function hideRecWidget(){recWidget.classList.add('hiding');recWidget.classList.remove('visible');setTimeout(()=>{recWidget.style.display='none';recWidget.classList.remove('hiding')},260)}
function updateRecWidgetState(){if(_recState==='recording'){recDot.className='macro-rec-dot';recPauseBtn.innerHTML='\u23F8'}else if(_recState==='paused'){recDot.className='macro-rec-dot paused';recPauseBtn.innerHTML='\u25B6\uFE0F'}}
function startRecTimer(){stopRecTimer();_recTimerIv=setInterval(()=>{let el=_recElapsed;if(_recState==='recording')el+=performance.now()-_recStartTime;recTimeEl.textContent=fmtRecTime(el)},250)}
function stopRecTimer(){if(_recTimerIv){clearInterval(_recTimerIv);_recTimerIv=null}}
recPauseBtn.addEventListener('click',e=>{e.stopPropagation();if(_recState==='recording')pauseRecording();else if(_recState==='paused')resumeRecording()});
recStopBtn.addEventListener('click',e=>{e.stopPropagation();stopRecording()});
async function startRecording(){if(_recState!=='idle'){showToast('\u26A0\uFE0F \u0636\u0628\u0637 \u062F\u0631 \u062D\u0627\u0644 \u0627\u0646\u062C\u0627\u0645 \u0627\u0633\u062A',false);return}try{_recStream=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:{ideal:60,max:60}},audio:true})}catch(e){showToast('\u26A0\uFE0F \u0636\u0628\u0637 \u0644\u063A\u0648 \u0634\u062F',false);return}_recMime=getRecMime();const opts={};if(_recMime)opts.mimeType=_recMime;const vt=_recStream.getVideoTracks()[0],vs=vt.getSettings();opts.videoBitsPerSecond=Math.min(Math.max((vs.width||1920)*(vs.height||1080)*4,2e6),25e6);_recChunks=[];try{_recorder=new MediaRecorder(_recStream,opts)}catch(e){try{_recorder=new MediaRecorder(_recStream)}catch(e2){showToast('\u26A0\uFE0F \u0645\u0631\u0648\u0631\u06AF\u0631 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC \u0646\u0645\u06CC\u200C\u06A9\u0646\u062F',false);cleanupRec();return}}_recorder.ondataavailable=e=>{if(e.data?.size>0)_recChunks.push(e.data)};_recorder.onstop=()=>{saveRecording();cleanupRec()};_recorder.onerror=()=>{showToast('\u26A0\uFE0F \u062E\u0637\u0627',false);cleanupRec()};vt.onended=()=>{if(_recState!=='idle')stopRecording()};_recorder.start(1000);_recState='recording';_recStartTime=performance.now();_recElapsed=0;showRecWidget();startRecTimer();updateRecMenuBtn();showToast(`\uD83C\uDFAC \u0636\u0628\u0637 \u0634\u0631\u0648\u0639 \u0634\u062F`,true)}
function pauseRecording(){if(!_recorder||_recState!=='recording')return;_recorder.pause();_recElapsed+=performance.now()-_recStartTime;_recState='paused';updateRecWidgetState();showToast('\u23F8 \u0645\u062A\u0648\u0642\u0641',false)}
function resumeRecording(){if(!_recorder||_recState!=='paused')return;_recorder.resume();_recStartTime=performance.now();_recState='recording';updateRecWidgetState();showToast('\u25B6\uFE0F \u0627\u062F\u0627\u0645\u0647',true)}
function stopRecording(){if(!_recorder||_recState==='idle')return;if(_recState==='recording')_recElapsed+=performance.now()-_recStartTime;try{_recorder.stop()}catch(e){}_recState='idle';stopRecTimer();hideRecWidget();updateRecMenuBtn()}
function saveRecording(){if(!_recChunks.length){showToast('\u26A0\uFE0F \u062F\u0627\u062F\u0647\u200C\u0627\u06CC \u0646\u06CC\u0633\u062A',false);return}const mime=_recorder?.mimeType||'video/webm',blob=new Blob(_recChunks,{type:mime}),ext=mime.includes('mp4')?'mp4':'webm',ts=new Date(),pad=n=>String(n).padStart(2,'0'),fn=`recording_${ts.getFullYear()}-${pad(ts.getMonth()+1)}-${pad(ts.getDate())}_${pad(ts.getHours())}-${pad(ts.getMinutes())}-${pad(ts.getSeconds())}.${ext}`,url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=fn;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);showToast(`\u2705 \u0630\u062E\u06CC\u0631\u0647: ${fmtRecTime(_recElapsed)} | ${(blob.size/1048576).toFixed(1)} MB`,true)}
function cleanupRec(){if(_recStream){_recStream.getTracks().forEach(t=>t.stop());_recStream=null}_recorder=null;_recChunks=[];_recState='idle';stopRecTimer();updateRecMenuBtn()}
let _recMenuBtn=null;
function updateRecMenuBtn(){if(!_recMenuBtn)return;if(_recState!=='idle'){_recMenuBtn.textContent='\u23F9 \u067E\u0627\u06CC\u0627\u0646 \u0636\u0628\u0637';_recMenuBtn.className='macro-rec-start active-state'}else{_recMenuBtn.textContent='\uD83C\uDFAC \u0634\u0631\u0648\u0639 \u0636\u0628\u0637';_recMenuBtn.className='macro-rec-start idle-state'}}

function mkToggle(init){const el=document.createElement('div');el.className='macro-toggle'+(init?' on':'');let st=init;el.addEventListener('click',e=>{e.stopPropagation();st=!st;el.classList.toggle('on',st);el.dispatchEvent(new CustomEvent('change',{detail:st}))});el.getState=()=>st;el.setState=v=>{st=v;el.classList.toggle('on',v)};return el}
function mkMiniToggle(init){const el=document.createElement('div');el.className='macro-mini-toggle'+(init?' on':'');let st=init;el.addEventListener('click',e=>{e.stopPropagation();st=!st;el.classList.toggle('on',st);el.dispatchEvent(new CustomEvent('change',{detail:st}))});el.getState=()=>st;el.setState=v=>{st=v;el.classList.toggle('on',v)};return el}
function mkBtn(l,bg,hBg){const b=document.createElement('button');b.textContent=l;Object.assign(b.style,{padding:'10px 28px',borderRadius:'8px',border:'none',cursor:'pointer',fontSize:'13px',fontWeight:'700',color:'#fff',background:bg,fontFamily:'Tahoma,sans-serif',transition:'background 120ms ease,transform 80ms ease'});b.onmouseenter=()=>b.style.background=hBg;b.onmouseleave=()=>b.style.background=bg;b.onmousedown=()=>b.style.transform='scale(.96)';b.onmouseup=()=>b.style.transform='scale(1)';return b}

const overlay=document.createElement('div');overlay.className='macro-overlay';Object.assign(overlay.style,{position:'fixed',inset:'0',background:'rgba(0,0,0,.55)',backdropFilter:'blur(4px)',zIndex:'2147483647',display:'none',alignItems:'center',justifyContent:'center',transition:'opacity 200ms ease',opacity:'0'});
const card=document.createElement('div');card.className='macro-card';Object.assign(card.style,{background:'linear-gradient(145deg,#1e1e2e,#2a2a3d)',borderRadius:'16px',border:'1.5px solid rgba(255,255,255,.12)',padding:'28px 32px 22px',boxShadow:'0 12px 50px rgba(0,0,0,.7)',minWidth:'380px',maxWidth:'90vw',maxHeight:'90vh',overflowY:'auto',display:'flex',flexDirection:'column',gap:'8px',transform:'scale(.92)',transition:'transform 200ms ease'});
const headerDiv=document.createElement('div');headerDiv.style.cssText='text-align:center;margin-bottom:10px';const menuLogo=document.createElement('div');menuLogo.className='macro-menu-logo';menuLogo.textContent='\u0633\u0650\u0631\u062A\u0648\u06CC\u06CC\u067E';const ttl=document.createElement('div');ttl.textContent='\u2699\uFE0F \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0645\u0627\u06A9\u0631\u0648';Object.assign(ttl.style,{color:'rgba(255,255,255,0.7)',fontSize:'14px',fontWeight:'600',textAlign:'center'});headerDiv.append(menuLogo,ttl);
const statusBar=document.createElement('div');statusBar.className='macro-status-bar';const statusDot=document.createElement('div');statusDot.className='macro-status-dot wait';const statusText=document.createElement('div');statusText.className='macro-status-text';statusText.textContent='\u062F\u0631 \u062D\u0627\u0644 \u0627\u062A\u0635\u0627\u0644...';statusBar.append(statusDot,statusText);
function updateStatus(){if(__wpReady){statusDot.className='macro-status-dot ok';let t=`\u2713 \u0645\u062A\u0635\u0644 | ${Object.keys(__wpGetGlobal().chats?.byId||{}).length} \u0686\u062A`;if(_pins.size>0)t+=` | ${_pins.size} \u067E\u06CC\u0646`;const arChats=AutoReplier.getChatIdsWithTargets().length;const arPins=AutoReplier.getPinnedRepliers().size;const npCount=AutoReplier.getNPTargets().size;if(arChats>0)t+=` | ${arChats} \u0647\u062F\u0641`;if(arPins>0)t+=` | ${arPins} \u067E\u06CC\u0646 AR`;if(npCount>0)t+=` | ${npCount} NP`;if(AutoReplier.isArmed())t+=' \u26A1';if(AutoReplier.isGuardEnabled())t+=' \uD83D\uDEE1\uFE0F';if(_spamActive)t+=' | \uD83D\uDE80';if(VisibilityManager.isBackground())t+=' | \uD83C\uDF19';if(_recState!=='idle')t+=' | \uD83C\uDFAC';statusText.textContent=t}else if(__wpErr){statusDot.className='macro-status-dot err';statusText.textContent='\u2717 '+__wpErr}else{statusDot.className='macro-status-dot wait';statusText.textContent='\u062F\u0631 \u062D\u0627\u0644 \u0627\u062A\u0635\u0627\u0644...'}}
setInterval(updateStatus,1000);

/* --- END OF FIXED PART 2 --- */
/* --- PART 3 WILL CONTAIN: UI sections (replier, AR, counter, spammer, etc.), --- */
/* --- hotkey recording, menu open/close, scroll lock, input handler, boot, --- */
/* --- and the final closing })(); --- */
/* ════════════════════════════════════════════════════════════════
 *  FIXED PART 3 — UI Sections, Menu, Scroll Lock, Boot
 *  Continues from Fixed Part 2 (inside the same IIFE)
 * ════════════════════════════════════════════════════════════════ */

// ══════════════════════════════════════════════════════════════
// SECTION: Manual Replier
// ══════════════════════════════════════════════════════════════
const repSect=document.createElement('div');repSect.className='macro-sect';const repHead=document.createElement('div');repHead.className='macro-sect-head';const repInfo=document.createElement('div');const repLbl=document.createElement('div');repLbl.className='macro-sect-lbl';repLbl.textContent='\uD83D\uDCAC \u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647';const repDesc=document.createElement('div');repDesc.className='macro-sect-desc';repDesc.textContent='\u06A9\u0644\u06CC\u06A9 \u0628\u0631\u0627\u06CC \u062A\u0627\u06CC\u067E \u0648 \u0627\u0631\u0633\u0627\u0644 \u0641\u0648\u0631\u06CC';repInfo.append(repLbl,repDesc);const repTog=mkToggle(settings.replierEnabled);repHead.append(repTog,repInfo);
const repModeRow=document.createElement('div');repModeRow.className='macro-replier-mode-row';const repModeCustomBtn=document.createElement('div');repModeCustomBtn.className='macro-replier-mode-btn';repModeCustomBtn.textContent='\u270F\uFE0F \u0645\u062A\u0646 \u062F\u0644\u062E\u0648\u0627\u0647';const repModeMahviBtn=document.createElement('div');repModeMahviBtn.className='macro-replier-mode-btn';repModeMahviBtn.textContent='\uD83D\uDCA3 \u0645\u062D\u0648\u06CC';repModeRow.append(repModeCustomBtn,repModeMahviBtn);
function updateRepModeUI(){const r=settings.replierRandomMahvi;repModeCustomBtn.className='macro-replier-mode-btn'+(r?'':' active-custom');repModeMahviBtn.className='macro-replier-mode-btn'+(r?' active-mahvi':'');repInp.disabled=!repTog.getState()||r;repInp.style.opacity=(!repTog.getState()||r)?'0.3':'1';repMahviPreview.style.display=r?'block':'none';if(r){const p=[];for(let i=0;i<3;i++)p.push(MAHVI_DB[(Math.random()*MAHVI_DB.length)|0]);repMahviPreview.textContent='\u0646\u0645\u0648\u0646\u0647: '+p.join('\u060C ')+' ...'}}
repModeCustomBtn.addEventListener('click',e=>{e.stopPropagation();settings.replierRandomMahvi=false;updateRepModeUI()});repModeMahviBtn.addEventListener('click',e=>{e.stopPropagation();settings.replierRandomMahvi=true;updateRepModeUI()});
const repInp=document.createElement('input');repInp.type='text';repInp.className='macro-input';repInp.value=settings.replierText;repInp.placeholder='\u0645\u062A\u0646 \u067E\u0627\u0633\u062E...';
const repMahviPreview=document.createElement('div');repMahviPreview.className='macro-sect-desc';Object.assign(repMahviPreview.style,{marginTop:'8px',color:'rgba(255,100,100,.6)',fontSize:'11px',display:'none'});
repTog.addEventListener('change',e=>{repSect.classList.toggle('dim',!e.detail);repModeRow.style.pointerEvents=e.detail?'all':'none';repModeRow.style.opacity=e.detail?'1':'0.4';updateRepModeUI()});
repSect.append(repHead,repModeRow,repInp,repMahviPreview);

// ══════════════════════════════════════════════════════════════
// SECTION: Auto-Replier
// ══════════════════════════════════════════════════════════════
const arSect=document.createElement('div');arSect.className='macro-sect';
const arHead=document.createElement('div');arHead.className='macro-sect-head';
const arInfo=document.createElement('div');
const arLbl=document.createElement('div');arLbl.className='macro-sect-lbl';arLbl.textContent='\uD83E\uDD16 \u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647 \u062E\u0648\u062F\u06A9\u0627\u0631';
const arDesc=document.createElement('div');arDesc.className='macro-sect-desc';arDesc.textContent='\u067E\u0627\u0633\u062E \u062E\u0648\u062F\u06A9\u0627\u0631 \u0628\u0627 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0641\u0631\u062F\u06CC \u0628\u0631\u0627\u06CC \u0647\u0631 \u0647\u062F\u0641 + \u06AF\u0627\u0631\u062F + \u062C\u0633\u062A\u062C\u0648';
arInfo.append(arLbl,arDesc);
const arTog=mkToggle(settings.autoReplierEnabled);
arHead.append(arTog,arInfo);

const arKeyBtn=document.createElement('div');arKeyBtn.className='hotkey-btn';

const arAddBtn=document.createElement('button');
Object.assign(arAddBtn.style,{width:'100%',padding:'10px',borderRadius:'8px',border:'2px dashed rgba(100,181,246,.3)',background:'rgba(21,101,192,.08)',color:'#64b5f6',fontSize:'13px',fontWeight:'700',cursor:'pointer',marginTop:'12px',fontFamily:'Tahoma,sans-serif',transition:'all .15s ease',textAlign:'center'});
arAddBtn.textContent='\u2795 \u0627\u0641\u0632\u0648\u062F\u0646 \u0647\u062F\u0641 \u0627\u0632 \u0686\u062A \u0641\u0639\u0644\u06CC';
arAddBtn.addEventListener('mouseenter',()=>{arAddBtn.style.background='rgba(21,101,192,.15)';arAddBtn.style.borderColor='#64b5f6'});
arAddBtn.addEventListener('mouseleave',()=>{arAddBtn.style.background='rgba(21,101,192,.08)';arAddBtn.style.borderColor='rgba(100,181,246,.3)'});

const arAddNPBtn=document.createElement('button');
Object.assign(arAddNPBtn.style,{width:'100%',padding:'10px',borderRadius:'8px',border:'2px dashed rgba(156,39,176,.3)',background:'rgba(156,39,176,.08)',color:'#ce93d8',fontSize:'13px',fontWeight:'700',cursor:'pointer',marginTop:'8px',fontFamily:'Tahoma,sans-serif',transition:'all .15s ease',textAlign:'center'});
arAddNPBtn.textContent='\uD83D\uDD0D \u062C\u0633\u062A\u062C\u0648 \u0648 \u0627\u0641\u0632\u0648\u062F\u0646 \u06A9\u0627\u0631\u0628\u0631 (\u063A\u06CC\u0631\u062D\u0627\u0636\u0631)';
arAddNPBtn.addEventListener('mouseenter',()=>{arAddNPBtn.style.background='rgba(156,39,176,.15)';arAddNPBtn.style.borderColor='#ce93d8'});
arAddNPBtn.addEventListener('mouseleave',()=>{arAddNPBtn.style.background='rgba(156,39,176,.08)';arAddNPBtn.style.borderColor='rgba(156,39,176,.3)'});

const arArmedStatus=document.createElement('div');arArmedStatus.className='macro-ar-armed-status disarmed';
const arArmedDot=document.createElement('div');arArmedDot.className='ar-armed-dot';
const arArmedText=document.createElement('span');arArmedText.textContent='\u063A\u06CC\u0631\u0641\u0639\u0627\u0644';
arArmedStatus.append(arArmedDot,arArmedText);

function updateArArmedStatusUI(){
    if(AutoReplier.isArmed()){
        arArmedStatus.className='macro-ar-armed-status armed';
        const n=AutoReplier.getChatIdsWithTargets().length+AutoReplier.getNPTargets().size;
        arArmedText.textContent='\u26A1 \u0641\u0639\u0627\u0644 \u2014 '+n+' \u0647\u062F\u0641 \u062A\u062D\u062A \u0646\u0638\u0627\u0631\u062A';
    }else{
        arArmedStatus.className='macro-ar-armed-status disarmed';
        const n=AutoReplier.getChatIdsWithTargets().length+AutoReplier.getNPTargets().size;
        if(n>0)arArmedText.textContent='\u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u2014 '+n+' \u0647\u062F\u0641 \u0622\u0645\u0627\u062F\u0647\u060C \u0645\u06CC\u0627\u0646\u0628\u0631 \u0631\u0627 \u0641\u0634\u0627\u0631 \u062F\u0647\u06CC\u062F';
        else arArmedText.textContent='\u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u2014 \u0627\u0628\u062A\u062F\u0627 \u0647\u062F\u0641 \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u06CC\u062F';
    }
}

const arActiveContainer=document.createElement('div');arActiveContainer.className='macro-ar-active-list';

function renderTargetCard(config, chatId, section, onRemove) {
    const card = document.createElement('div'); card.className = 'macro-ar-target-card';
    const header = document.createElement('div'); header.className = 'ar-target-header';
    const name = document.createElement('div'); name.className = 'ar-target-name';
    name.textContent = (section === 'np' ? '\uD83D\uDD0D ' : '\uD83D\uDC64 ') + config.displayName;
    const removeBtn = document.createElement('button'); removeBtn.className = 'ar-remove-btn'; removeBtn.textContent = '\u2715';
    removeBtn.addEventListener('click', e => { e.stopPropagation(); onRemove(); });
    header.append(name, removeBtn);
    card.appendChild(header);

    if (config.username) {
        const uname = document.createElement('div'); uname.className = 'ar-target-uname'; uname.textContent = '@' + config.username;
        card.appendChild(uname);
    }

    const bk = section === 'np' ? ('n:' + config.userId) : ('c:' + chatId + ':' + config.userId);
    const burst = AutoReplier.getBursts().get(bk);
    if (burst) {
        const bi = document.createElement('div'); bi.className = 'macro-ar-burst-info';
        bi.textContent = '\u26A1 ' + (burst.remaining === Infinity ? '\u221E' : burst.remaining) + ' remaining';
        card.appendChild(bi);
    }

    const textRow = document.createElement('div'); textRow.className = 'macro-ar-row';
    const textLbl = document.createElement('label'); textLbl.textContent = '\u0645\u062A\u0646 \u067E\u0627\u0633\u062E';
    const textInp = document.createElement('input'); textInp.type = 'text'; textInp.value = config.replyText || '';
    textInp.placeholder = '\u0645\u062A\u0646 \u067E\u0627\u0633\u062E...'; textInp.disabled = config.randomMahvi;
    textInp.style.opacity = config.randomMahvi ? '0.3' : '1';
    textInp.addEventListener('input', () => { config.replyText = textInp.value; });
    textRow.append(textInp, textLbl); card.appendChild(textRow);

    const mahviRow = document.createElement('div'); mahviRow.className = 'macro-ar-mode-row-inline';
    const mahviLbl = document.createElement('label'); mahviLbl.textContent = '\uD83D\uDCA3 \u0645\u062D\u0648\u06CC';
    const mahviTog = mkMiniToggle(config.randomMahvi);
    mahviTog.addEventListener('change', e => {
        config.randomMahvi = e.detail;
        textInp.disabled = e.detail; textInp.style.opacity = e.detail ? '0.3' : '1';
    });
    mahviRow.append(mahviTog, mahviLbl); card.appendChild(mahviRow);

    const prefixRow = document.createElement('div'); prefixRow.className = 'macro-ar-mode-row-inline';
    const prefixLbl = document.createElement('label'); prefixLbl.textContent = '\uD83C\uDFF7\uFE0F \u067E\u06CC\u0634\u0648\u0646\u062F';
    const prefixTog = mkMiniToggle(config.useNamePrefix);
    prefixTog.addEventListener('change', e => { config.useNamePrefix = e.detail; });
    prefixRow.append(prefixTog, prefixLbl); card.appendChild(prefixRow);

    const countRow = document.createElement('div'); countRow.className = 'macro-ar-row';
    const countLbl = document.createElement('label'); countLbl.textContent = '\u062A\u0639\u062F\u0627\u062F';
    const countInp = document.createElement('input'); countInp.type = 'number'; countInp.value = config.replyCount; countInp.min = '1';
    countInp.disabled = config.unlimited; countInp.style.opacity = config.unlimited ? '0.3' : '1';
    countInp.addEventListener('input', () => { const v = parseInt(countInp.value); if (v >= 1) config.replyCount = v; });
    const unlimWrap = document.createElement('div'); unlimWrap.className = 'macro-ar-unlimited';
    const unlimCb = document.createElement('input'); unlimCb.type = 'checkbox'; unlimCb.checked = config.unlimited;
    const unlimSpan = document.createElement('span'); unlimSpan.textContent = '\u221E';
    unlimCb.addEventListener('change', () => { config.unlimited = unlimCb.checked; countInp.disabled = unlimCb.checked; countInp.style.opacity = unlimCb.checked ? '0.3' : '1'; });
    unlimWrap.append(unlimCb, unlimSpan);
    countRow.append(unlimWrap, countInp, countLbl); card.appendChild(countRow);

    const speedRow = document.createElement('div'); speedRow.className = 'macro-ar-row';
    const speedLbl = document.createElement('label'); speedLbl.textContent = '\u0633\u0631\u0639\u062A';
    const speedCtrl = document.createElement('div'); speedCtrl.className = 'macro-ar-speed-ctrl';
    const speedSlider = document.createElement('input'); speedSlider.type = 'range'; speedSlider.min = '1'; speedSlider.max = '10'; speedSlider.value = config.replySpeed;
    const speedVal = document.createElement('span'); speedVal.className = 'macro-ar-speed-val'; speedVal.textContent = config.replySpeed + '/s';
    speedSlider.addEventListener('input', () => { config.replySpeed = parseInt(speedSlider.value); speedVal.textContent = speedSlider.value + '/s'; });
    speedCtrl.append(speedSlider, speedVal);
    speedRow.append(speedCtrl, speedLbl); card.appendChild(speedRow);

    return card;
}

function renderArActiveList(){
    arActiveContainer.innerHTML='';
    const chatIds=AutoReplier.getChatIdsWithTargets();
    const npTargets=AutoReplier.getNPTargets();
    const pinnedRepliers=AutoReplier.getPinnedRepliers();

    if(chatIds.length>0){
        const titleDiv=document.createElement('div');
        titleDiv.style.cssText='font-size:12px;color:#64b5f6;font-weight:700;margin-top:10px;margin-bottom:4px';
        titleDiv.textContent='\uD83D\uDCCB \u0647\u062F\u0641\u200C\u0647\u0627\u06CC \u0686\u062A:';
        arActiveContainer.appendChild(titleDiv);

        for(const chatId of chatIds){
            const targets=AutoReplier.getTargetsForChat(chatId);
            if(targets.length===0)continue;

            const item=document.createElement('div');item.className='macro-ar-active-item';
            const infoDiv=document.createElement('div');
            const chatName=document.createElement('div');chatName.className='ar-chat-name';chatName.textContent='\uD83D\uDCAC '+getChatTitle(chatId);
            const targetNames=document.createElement('div');targetNames.className='ar-chat-targets';
            targetNames.textContent=targets.map(t=>t.displayName).join('\u060C ');
            infoDiv.append(chatName,targetNames);

            const actionsDiv=document.createElement('div');actionsDiv.className='ar-chat-actions';
            if(AutoReplier.isArmed()&&!AutoReplier.isPinnedInChat(chatId)){
                const pinBtn=document.createElement('button');pinBtn.className='ar-pin-btn';pinBtn.textContent='\uD83D\uDCCC \u067E\u06CC\u0646';
                pinBtn.addEventListener('click',e=>{
                    e.stopPropagation();
                    if(AutoReplier.pinReplierChat(chatId)){
                        showToast('\uD83D\uDCCC \u067E\u06CC\u0646 \u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647: '+getChatTitle(chatId),true);
                        renderArActiveList();forceUpdateUI();
                    }
                });
                actionsDiv.appendChild(pinBtn);
            }
            const removeBtn=document.createElement('button');removeBtn.className='ar-stop-btn';removeBtn.textContent='\u2715';
            removeBtn.addEventListener('click',e=>{
                e.stopPropagation();
                AutoReplier.removeChat(chatId);
                if(AutoReplier.getChatIdsWithTargets().length===0&&AutoReplier.getNPTargets().size===0)AutoReplier.disarm();
                showToast('\uD83D\uDDD1\uFE0F \u062D\u0630\u0641: '+getChatTitle(chatId),false);
                renderArActiveList();forceUpdateUI();
            });
            actionsDiv.appendChild(removeBtn);
            item.append(infoDiv,actionsDiv);
            arActiveContainer.appendChild(item);

            for(const t of targets){
                arActiveContainer.appendChild(renderTargetCard(t, chatId, 'chat', ()=>{
                    AutoReplier.removeTarget(chatId, t.userId);
                    if(AutoReplier.getChatIdsWithTargets().length===0&&npTargets.size===0)AutoReplier.disarm();
                    showToast('\uD83D\uDDD1\uFE0F \u062D\u0630\u0641: '+t.displayName,false);
                    renderArActiveList();forceUpdateUI();
                }));
            }
        }
    }

    if(npTargets.size>0){
        const npSect=document.createElement('div');npSect.className='macro-np-sect';
        const npTitle=document.createElement('div');npTitle.className='macro-np-title';npTitle.textContent='\uD83D\uDD0D \u0647\u062F\u0641\u200C\u0647\u0627\u06CC \u063A\u06CC\u0631\u062D\u0627\u0636\u0631 (NP):';
        npSect.appendChild(npTitle);
        for(const [uid,config] of npTargets){
            npSect.appendChild(renderTargetCard(config, 'np', 'np', ()=>{
                AutoReplier.removeNPTarget(uid);
                if(AutoReplier.getChatIdsWithTargets().length===0&&AutoReplier.getNPTargets().size===0)AutoReplier.disarm();
                showToast('\uD83D\uDDD1\uFE0F \u062D\u0630\u0641 NP: '+config.displayName,false);
                renderArActiveList();forceUpdateUI();
            }));
        }
        arActiveContainer.appendChild(npSect);
    }

    if(pinnedRepliers.size>0){
        const pinTitle=document.createElement('div');
        pinTitle.style.cssText='font-size:12px;color:#80cbc4;font-weight:700;margin-top:12px;margin-bottom:4px';
        pinTitle.textContent='\uD83D\uDCCC \u067E\u06CC\u0646\u200C\u0634\u062F\u0647\u200C\u0647\u0627:';
        arActiveContainer.appendChild(pinTitle);
        for(const [chatId,pin] of pinnedRepliers){
            if(!pin.armed)continue;
            const item=document.createElement('div');item.className='macro-ar-pinned-item';
            const infoDiv=document.createElement('div');
            const chatName=document.createElement('div');chatName.className='ar-pin-chat';chatName.textContent='\uD83D\uDCCC '+getChatTitle(chatId);
            const tNames=document.createElement('div');tNames.className='ar-pin-targets';
            tNames.textContent=Array.from(pin.targets.values()).map(t=>t.displayName).join('\u060C ');
            infoDiv.append(chatName,tNames);
            const unpinBtn=document.createElement('button');unpinBtn.className='ar-unpin-btn';unpinBtn.textContent='\u062A\u0648\u0642\u0641';
            unpinBtn.addEventListener('click',e=>{
                e.stopPropagation();
                AutoReplier.unpinReplierChat(chatId);
                showToast('\uD83D\uDED1 \u062A\u0648\u0642\u0641 \u067E\u06CC\u0646: '+getChatTitle(chatId),false);
                renderArActiveList();forceUpdateUI();
            });
            item.append(infoDiv,unpinBtn);
            arActiveContainer.appendChild(item);
        }
    }

    renderGuardSection();
    updateArArmedStatusUI();
}

function renderGuardSection(){
    let guardDiv=arActiveContainer.querySelector('.macro-guard-sect');
    if(guardDiv)guardDiv.remove();

    const g=AutoReplier.getGuard();
    guardDiv=document.createElement('div');
    guardDiv.className='macro-guard-sect'+(g.enabled?' guard-active':'');

    const gHeader=document.createElement('div');gHeader.className='macro-guard-header';
    const gTitle=document.createElement('div');gTitle.className='macro-guard-title';gTitle.textContent='\uD83D\uDEE1\uFE0F \u062D\u0627\u0644\u062A \u06AF\u0627\u0631\u062F';
    const gTog=mkToggle(g.enabled);
    gHeader.append(gTog,gTitle);

    const gDesc=document.createElement('div');gDesc.className='macro-guard-desc';
    gDesc.textContent='\u067E\u0627\u0633\u062E \u062E\u0648\u062F\u06A9\u0627\u0631 \u0628\u0647 \u062A\u0645\u0627\u0645 \u067E\u06CC\u0627\u0645\u200C\u0647\u0627\u06CC \u062E\u0635\u0648\u0635\u06CC \u062C\u062F\u06CC\u062F (\u0641\u06CC\u0644\u062A\u0631 \u0631\u0628\u0627\u062A/\u062D\u0630\u0641\u200C\u0634\u062F\u0647)';

    const gTextRow=document.createElement('div');gTextRow.className='macro-ar-row';
    const gTextLbl=document.createElement('label');gTextLbl.textContent='\u0645\u062A\u0646 \u067E\u0627\u0633\u062E';
    const gTextInp=document.createElement('input');gTextInp.type='text';gTextInp.value=g.replyText||'';gTextInp.placeholder='\u0645\u062A\u0646 \u067E\u0627\u0633\u062E \u06AF\u0627\u0631\u062F...';
    gTextInp.addEventListener('input',()=>{g.replyText=gTextInp.value});
    gTextRow.append(gTextInp,gTextLbl);

    const gMahviRow=document.createElement('div');gMahviRow.className='macro-ar-mode-row-inline';
    const gMahviLbl=document.createElement('label');gMahviLbl.textContent='\uD83D\uDCA3 \u0645\u062D\u0648\u06CC';
    const gMahviTog=mkMiniToggle(g.randomMahvi);
    gMahviTog.addEventListener('change',e=>{g.randomMahvi=e.detail;gTextInp.disabled=e.detail;gTextInp.style.opacity=e.detail?'0.3':'1'});
    gTextInp.disabled=g.randomMahvi;gTextInp.style.opacity=g.randomMahvi?'0.3':'1';
    gMahviRow.append(gMahviTog,gMahviLbl);

    const gPrefixRow=document.createElement('div');gPrefixRow.className='macro-ar-mode-row-inline';
    const gPrefixLbl=document.createElement('label');gPrefixLbl.textContent='\uD83C\uDFF7\uFE0F \u067E\u06CC\u0634\u0648\u0646\u062F';
    const gPrefixTog=mkMiniToggle(g.useNamePrefix);
    gPrefixTog.addEventListener('change',e=>{g.useNamePrefix=e.detail});
    gPrefixRow.append(gPrefixTog,gPrefixLbl);

    const gCountRow=document.createElement('div');gCountRow.className='macro-ar-row';
    const gCountLbl=document.createElement('label');gCountLbl.textContent='\u062A\u0639\u062F\u0627\u062F';
    const gCountInp=document.createElement('input');gCountInp.type='number';gCountInp.value=g.replyCount;gCountInp.min='1';
    gCountInp.disabled=g.unlimited;gCountInp.style.opacity=g.unlimited?'0.3':'1';
    gCountInp.addEventListener('input',()=>{const v=parseInt(gCountInp.value);if(v>=1)g.replyCount=v});
    const gUnlimWrap=document.createElement('div');gUnlimWrap.className='macro-ar-unlimited';
    const gUnlimCb=document.createElement('input');gUnlimCb.type='checkbox';gUnlimCb.checked=g.unlimited;
    const gUnlimSpan=document.createElement('span');gUnlimSpan.textContent='\u221E';
    gUnlimCb.addEventListener('change',()=>{g.unlimited=gUnlimCb.checked;gCountInp.disabled=gUnlimCb.checked;gCountInp.style.opacity=gUnlimCb.checked?'0.3':'1'});
    gUnlimWrap.append(gUnlimCb,gUnlimSpan);
    gCountRow.append(gUnlimWrap,gCountInp,gCountLbl);

    const gSpeedRow=document.createElement('div');gSpeedRow.className='macro-ar-row';
    const gSpeedLbl=document.createElement('label');gSpeedLbl.textContent='\u0633\u0631\u0639\u062A';
    const gSpeedCtrl=document.createElement('div');gSpeedCtrl.className='macro-ar-speed-ctrl';
    const gSpeedSlider=document.createElement('input');gSpeedSlider.type='range';gSpeedSlider.min='1';gSpeedSlider.max='10';gSpeedSlider.value=g.replySpeed;
    const gSpeedVal=document.createElement('span');gSpeedVal.className='macro-ar-speed-val';gSpeedVal.textContent=g.replySpeed+'/s';
    gSpeedSlider.addEventListener('input',()=>{g.replySpeed=parseInt(gSpeedSlider.value);gSpeedVal.textContent=gSpeedSlider.value+'/s'});
    gSpeedCtrl.append(gSpeedSlider,gSpeedVal);
    gSpeedRow.append(gSpeedCtrl,gSpeedLbl);

    gTog.addEventListener('change',e=>{
        if(e.detail){
            const res=AutoReplier.enableGuard();
            if(!res.ok){showToast('\u26A0\uFE0F '+res.error,false);gTog.setState(false);return}
            showToast('\uD83D\uDEE1\uFE0F \u06AF\u0627\u0631\u062F \u0641\u0639\u0627\u0644 \u0634\u062F',true);
        }else{
            AutoReplier.disableGuard();
            showToast('\uD83D\uDEE1\uFE0F \u06AF\u0627\u0631\u062F \u063A\u06CC\u0631\u0641\u0639\u0627\u0644 \u0634\u062F',false);
        }
        renderArActiveList();forceUpdateUI();
    });

    guardDiv.append(gHeader,gDesc,gTextRow,gMahviRow,gPrefixRow,gCountRow,gSpeedRow);

    if(g.enabled){
        const sk=Object.keys(g.repliedSenders);
        if(sk.length>0){
            const gStats=document.createElement('div');gStats.className='macro-guard-stats';
            gStats.textContent='\uD83D\uDCAC '+sk.length+' \u067E\u0627\u0633\u062E \u062F\u0627\u062F\u0647 \u0634\u062F\u0647';
            const clearLink=document.createElement('a');clearLink.href='#';clearLink.style.cssText='color:#f44336;text-decoration:underline;margin-right:8px;font-size:10px';
            clearLink.textContent='\u067E\u0627\u06A9 \u06A9\u0631\u062F\u0646';
            clearLink.addEventListener('click',e=>{e.preventDefault();AutoReplier.clearGuardSenders();renderArActiveList()});
            gStats.appendChild(clearLink);
            guardDiv.appendChild(gStats);

            const activeBurstIds=AutoReplier.getGuardActiveBurstIds();
            const activeSet=new Set(activeBurstIds);
            sk.sort((a,b)=>(g.repliedSenders[b].lastSeen||0)-(g.repliedSenders[a].lastSeen||0));
            const senderList=document.createElement('div');senderList.className='macro-guard-senders';
            for(let i=0;i<Math.min(sk.length,20);i++){
                const sid=sk[i],entry=g.repliedSenders[sid];
                const item=document.createElement('div');item.className='macro-guard-sender-item';
                const nameSpan=document.createElement('span');nameSpan.className='gs-name';nameSpan.textContent=entry.displayName;
                item.appendChild(nameSpan);
                if(activeSet.has(sid)){const activeSpan=document.createElement('span');activeSpan.className='gs-active';activeSpan.textContent='\u26A1 \u0641\u0639\u0627\u0644';item.appendChild(activeSpan)}
                senderList.appendChild(item);
            }
            guardDiv.appendChild(senderList);
        }
    }

    arActiveContainer.appendChild(guardDiv);
}

arAddBtn.addEventListener('click',async e=>{
    e.stopPropagation();
    if(!arTog.getState()){showToast('\u26A0\uFE0F \u0627\u0628\u062A\u062F\u0627 \u0641\u0639\u0627\u0644 \u06A9\u0646\u06CC\u062F',false);return}
    if(!__wpReady){showToast('\u26A0\uFE0F \u0633\u06CC\u0633\u062A\u0645 \u0622\u0645\u0627\u062F\u0647 \u0646\u06CC\u0633\u062A',false);return}
    const info=getCurrentChat();
    if(!info){showToast('\u26A0\uFE0F \u06CC\u06A9 \u0686\u062A \u0628\u0627\u0632 \u06A9\u0646\u06CC\u062F',false);return}
    const chatId=info.chatId;
    const members=await AutoReplier.fetchChatMembers(chatId);
    if(members.length===0){showToast('\u26A0\uFE0F \u0639\u0636\u0648\u06CC \u0646\u06CC\u0633\u062A',false);return}

    showModal('\u0627\u0646\u062A\u062E\u0627\u0628 \u0647\u062F\u0641 \u2014 '+getChatTitle(chatId),{render:(body,close)=>{
        const existingTargets=AutoReplier.getTargetsForChat(chatId);
        const existingIds=new Set(existingTargets.map(t=>t.userId));
        const list=document.createElement('div');list.className='macro-ar-member-list';
        let hasAvailable=false;
        for(const mem of members){
            const already=existingIds.has(mem.userId);
            const item=document.createElement('div');item.className='macro-ar-member-item'+(already?' disabled':'');
            const av=document.createElement('div');av.className='ar-mem-avatar';av.textContent=mem.displayName.charAt(0).toUpperCase();
            const infoDiv=document.createElement('div');
            const nm=document.createElement('div');nm.className='ar-mem-name';nm.textContent=mem.displayName+(already?' (\u0627\u0636\u0627\u0641\u0647 \u0634\u062F\u0647)':'');
            infoDiv.appendChild(nm);
            if(mem.username){const un=document.createElement('div');un.className='ar-mem-uname';un.textContent='@'+mem.username;infoDiv.appendChild(un)}
            item.append(av,infoDiv);
            if(!already){
                hasAvailable=true;
                item.addEventListener('click',()=>{
                    AutoReplier.addTarget(chatId,mem.userId,mem.displayName,{
                        replyText:'',replyCount:1,unlimited:false,replySpeed:1,
                        randomMahvi:false,useNamePrefix:false,username:mem.username,accessHash:mem.accessHash,
                    });
                    showToast('\u2705 '+mem.displayName+' \u2192 '+getChatTitle(chatId),true);
                    close();renderArActiveList();forceUpdateUI();
                });
            }
            list.appendChild(item);
        }
        if(!hasAvailable){const empty=document.createElement('div');empty.style.cssText='padding:20px;text-align:center;color:rgba(255,255,255,.4);font-size:13px';empty.textContent='\u0647\u0645\u0647 \u0627\u0636\u0627\u0641\u0647 \u0634\u062F\u0647\u200C\u0627\u0646\u062F';list.appendChild(empty)}
        body.appendChild(list);
    }});
});

arAddNPBtn.addEventListener('click',async e=>{
    e.stopPropagation();
    if(!arTog.getState()){showToast('\u26A0\uFE0F \u0627\u0628\u062A\u062F\u0627 \u0641\u0639\u0627\u0644 \u06A9\u0646\u06CC\u062F',false);return}
    if(!__wpReady){showToast('\u26A0\uFE0F \u0633\u06CC\u0633\u062A\u0645 \u0622\u0645\u0627\u062F\u0647 \u0646\u06CC\u0633\u062A',false);return}

    showModal('\uD83D\uDD0D \u062C\u0633\u062A\u062C\u0648\u06CC \u06A9\u0627\u0631\u0628\u0631',{borderColor:'rgba(156,39,176,.35)',bg:'linear-gradient(145deg,#1a1a2e,#2d1a3d)',titleColor:'#ce93d8',render:(body,close)=>{
        const searchBox=document.createElement('div');searchBox.className='macro-ar-search-box';
        const searchInp=document.createElement('input');searchInp.type='text';searchInp.placeholder='\u0646\u0627\u0645 \u06A9\u0627\u0631\u0628\u0631\u06CC \u06CC\u0627 \u0646\u0627\u0645...';searchInp.autocomplete='off';
        const searchBtn=document.createElement('button');searchBtn.textContent='\uD83D\uDD0D';
        searchBox.append(searchInp,searchBtn);
        const resultsDiv=document.createElement('div');
        body.append(searchBox,resultsDiv);
        setTimeout(()=>searchInp.focus(),100);

        async function doSearch(){
            const q=searchInp.value.trim();if(!q||q.length<2)return;
            searchBtn.disabled=true;resultsDiv.innerHTML='<div class="macro-ar-search-loading">\u062F\u0631 \u062D\u0627\u0644 \u062C\u0633\u062A\u062C\u0648...</div>';
            const results=await AutoReplier.platformSearch(q);
            searchBtn.disabled=false;
            if(!results||!results.length){resultsDiv.innerHTML='<div class="macro-ar-search-loading">\u0646\u062A\u06CC\u062C\u0647\u200C\u0627\u06CC \u0646\u06CC\u0633\u062A</div>';return}
            resultsDiv.innerHTML='';
            const list=document.createElement('div');list.className='macro-ar-search-results';
            for(const u of results){
                const already=AutoReplier.getNPTargets().has(u.id);
                const ok=u.isPrivate&&!already;
                const item=document.createElement('div');item.className='macro-ar-member-item'+(ok?'':' disabled');
                const av=document.createElement('div');av.className='ar-mem-avatar';av.textContent=u.isPrivate?u.displayName.charAt(0).toUpperCase():'\uD83D\uDC65';
                const infoDiv=document.createElement('div');
                const nm=document.createElement('div');nm.className='ar-mem-name';nm.textContent=u.displayName+(already?' (\u0627\u0636\u0627\u0641\u0647 \u0634\u062F\u0647)':'');
                infoDiv.appendChild(nm);
                if(u.username){const un=document.createElement('div');un.className='ar-mem-uname';un.textContent='@'+u.username;infoDiv.appendChild(un)}
                item.append(av,infoDiv);
                if(ok){
                    item.addEventListener('click',()=>{
                        AutoReplier.addNPTarget({userId:u.id,displayName:u.displayName,username:u.username,accessHash:u.accessHash,
                            replyText:'',replyCount:1,unlimited:false,replySpeed:1,randomMahvi:false,useNamePrefix:false});
                        showToast('\u2705 NP: '+u.displayName,true);
                        close();renderArActiveList();forceUpdateUI();
                    });
                }
                list.appendChild(item);
            }
            resultsDiv.appendChild(list);
        }
        searchBtn.addEventListener('click',doSearch);
        searchInp.addEventListener('keydown',e=>{if(e.key==='Enter')doSearch()});
    }});
});

arTog.addEventListener('change',e=>{
    const en=e.detail;
    arSect.classList.toggle('dim',!en);
    [arKeyBtn,arAddBtn,arAddNPBtn].forEach(el=>{el.style.pointerEvents=en?'all':'none';el.style.opacity=en?'1':'0.4'});
    arArmedStatus.style.opacity=en?'1':'0.4';
    if(!en){
        // Only disarm and disable guard, but preserve all targets and settings
        AutoReplier.disarm();
        AutoReplier.disableGuard();
        updateArArmedStatusUI();
        forceUpdateUI();
    }
    // Re-render the target list so user can see their preserved targets
    renderArActiveList();
});

arSect.append(arHead,arKeyBtn,arAddBtn,arAddNPBtn,arArmedStatus,arActiveContainer);

// ══════════════════════════════════════════════════════════════
// SECTION: Counter
// ══════════════════════════════════════════════════════════════
const cntSect=document.createElement('div');cntSect.className='macro-sect';const cntHead=document.createElement('div');cntHead.className='macro-sect-head';const cntInfo=document.createElement('div');const cntLbl=document.createElement('div');cntLbl.className='macro-sect-lbl';cntLbl.textContent='\uD83D\uDD22 \u0634\u0645\u0627\u0631\u0646\u062F\u0647';const cntDesc=document.createElement('div');cntDesc.className='macro-sect-desc';cntDesc.textContent='\u0634\u0645\u0627\u0631\u0634 \u06F1 \u062A\u0627 \u06F0';cntInfo.append(cntLbl,cntDesc);const cntTog=mkToggle(settings.counterEnabled);cntHead.append(cntTog,cntInfo);const mahviRow=document.createElement('div');mahviRow.className='macro-sub';const mahviInfo=document.createElement('div');const mahviLbl=document.createElement('div');mahviLbl.className='macro-sect-lbl';mahviLbl.style.fontSize='14px';mahviLbl.textContent='\uD83D\uDCA3 \u0645\u062D\u0648\u06CC';const mahviDesc=document.createElement('div');mahviDesc.className='macro-sect-desc';mahviDesc.textContent='\u06F4 \u0641\u062D\u0634 \u0642\u0628\u0644 \u0634\u0645\u0627\u0631\u0634';mahviInfo.append(mahviLbl,mahviDesc);const mahviTog=mkToggle(settings.mahviEnabled);mahviRow.append(mahviTog,mahviInfo);const cntKeyBtn=document.createElement('div');cntKeyBtn.className='hotkey-btn';
function updateCntUI(en){cntSect.classList.toggle('dim',!en);const p=en?'all':'none',o=en?'1':'0.4';mahviRow.style.pointerEvents=p;mahviRow.style.opacity=o;cntKeyBtn.style.pointerEvents=p;cntKeyBtn.style.opacity=o}
cntTog.addEventListener('change',e=>updateCntUI(e.detail));cntSect.append(cntHead,mahviRow,cntKeyBtn);

// ══════════════════════════════════════════════════════════════
// SECTION: Spammer
// ══════════════════════════════════════════════════════════════
const spmSect=document.createElement('div');spmSect.className='macro-sect';const spmHead=document.createElement('div');spmHead.className='macro-sect-head';const spmInfo=document.createElement('div');const spmLbl=document.createElement('div');spmLbl.className='macro-sect-lbl';spmLbl.textContent='\uD83D\uDE80 \u0627\u0633\u067E\u0645\u0631 \u0631\u06AF\u0628\u0627\u0631\u06CC';const spmDesc=document.createElement('div');spmDesc.className='macro-sect-desc';spmDesc.textContent='\u0627\u0631\u0633\u0627\u0644 \u0645\u0633\u062A\u0642\u06CC\u0645';spmInfo.append(spmLbl,spmDesc);const spmTog=mkToggle(settings.spammerEnabled);spmHead.append(spmTog,spmInfo);
const modeRow=document.createElement('div');modeRow.className='macro-mode-row';const modeBtnSpeed=document.createElement('div');modeBtnSpeed.className='macro-mode-btn';modeBtnSpeed.textContent='\u26A1 \u0633\u0631\u0639\u062A';const modeBtnPerf=document.createElement('div');modeBtnPerf.className='macro-mode-btn';modeBtnPerf.textContent='\uD83D\uDEE1\uFE0F \u067E\u0627\u06CC\u062F\u0627\u0631';const modeBtnServer=document.createElement('div');modeBtnServer.className='macro-mode-btn';modeBtnServer.textContent='\uD83C\uDF10 \u0633\u0631\u0648\u0631';modeBtnServer.style.borderRight='1px solid rgba(255,255,255,.1)';const speedLockedLabel=document.createElement('span');speedLockedLabel.className='macro-speed-locked';speedLockedLabel.textContent='\uD83D\uDD12 \u0642\u0641\u0644';speedLockedLabel.style.display='none';modeRow.append(modeBtnServer,modeBtnSpeed,modeBtnPerf);

const serverStatusPanel=document.createElement('div');serverStatusPanel.className='macro-server-status';const serverBarWrap=document.createElement('div');serverBarWrap.className='macro-server-bar-wrap';const serverBar=document.createElement('div');serverBar.className='macro-server-bar connecting';serverBarWrap.appendChild(serverBar);const serverLabel=document.createElement('div');serverLabel.className='macro-server-label';serverLabel.textContent='\u0622\u0645\u0627\u062F\u0647';const serverRamRow=document.createElement('div');serverRamRow.className='macro-server-ram';serverRamRow.style.display='none';const serverRamBarWrap=document.createElement('div');serverRamBarWrap.className='macro-server-ram-bar';const serverRamFill=document.createElement('div');serverRamFill.className='macro-server-ram-fill';serverRamFill.style.background='#6ef090';serverRamFill.style.width='100%';serverRamBarWrap.appendChild(serverRamFill);const serverRamLabel=document.createElement('div');serverRamLabel.className='macro-server-ram-label';serverRamLabel.textContent='RAM: --';serverRamRow.append(serverRamLabel,serverRamBarWrap);const serverSpeedNote=document.createElement('div');serverSpeedNote.className='macro-server-speed-note';serverSpeedNote.textContent='\u26A0\uFE0F \u062D\u062F\u0627\u06A9\u062B\u0631: '+SERVER_MAX_SPEED+' \u067E\u06CC\u0627\u0645/\u062B\u0627\u0646\u06CC\u0647';serverStatusPanel.append(serverBarWrap,serverLabel,serverRamRow,serverSpeedNote);

let _serverStatusUnsub=null;
function setupServerStatusListener(){if(_serverStatusUnsub)_serverStatusUnsub();_serverStatusUnsub=ServerEngine.onStatus((state,msg,progress)=>{if(state==='connecting'){serverBar.className='macro-server-bar connecting';serverBar.style.width=progress+'%';serverLabel.textContent=msg;serverRamRow.style.display='none'}else if(state==='connected'){serverBar.className='macro-server-bar ok';serverBar.style.width='100%';serverLabel.textContent=msg;serverRamRow.style.display='flex';updateServerRamUI()}else if(state==='error'){serverBar.className='macro-server-bar err';serverBar.style.width='100%';serverLabel.textContent=msg}else if(state==='disconnected'){serverBar.className='macro-server-bar';serverBar.style.width='0%';serverLabel.textContent=msg}else if(state==='update'){updateServerRamUI()}})}
function updateServerRamUI(){const free=ServerEngine.getServerRamFree();const total=ServerEngine.getServerRamTotal();const pct=Math.round((free/total)*100);serverRamFill.style.width=pct+'%';serverRamFill.style.background=pct>50?'#6ef090':pct>20?'#ff9800':'#f44336';serverRamLabel.textContent=`RAM: ${free}/${total} MB`}

function updateModeUI(){modeBtnSpeed.className='macro-mode-btn'+(settings.spammerMode==='speed'?' active-speed':'');modeBtnPerf.className='macro-mode-btn'+(settings.spammerMode==='performance'?' active-perf':'');modeBtnServer.className='macro-mode-btn'+(settings.spammerMode==='server'?' active-server':'');const isSM=settings.spammerMode==='speed';const isSV=settings.spammerMode==='server';spmSpeedInp.disabled=isSM;spmSpeedInp.classList.toggle('locked',isSM);speedLockedLabel.style.display=isSM?'inline':'none';if(isSM)spmSpeedInp.value='\u221E';else if(isSV){const cv=parseInt(spmSpeedInp.value)||settings.spammerSpeed;spmSpeedInp.value=Math.min(cv,SERVER_MAX_SPEED)}else spmSpeedInp.value=settings.spammerSpeed;serverStatusPanel.classList.toggle('visible',isSV)}

modeBtnSpeed.addEventListener('click',async e=>{e.stopPropagation();if(settings.spammerMode==='speed')return;if(await showHyperspeedDisclaimer()){settings.spammerMode='speed';updateModeUI()}});
modeBtnPerf.addEventListener('click',e=>{e.stopPropagation();settings.spammerMode='performance';updateModeUI()});
modeBtnServer.addEventListener('click',async e=>{e.stopPropagation();settings.spammerMode='server';if(settings.spammerSpeed>SERVER_MAX_SPEED)settings.spammerSpeed=SERVER_MAX_SPEED;updateModeUI();serverStatusPanel.classList.add('visible');setupServerStatusListener();const res=await ServerEngine.initSession(true);if(res.ok){const ping=await ServerEngine.testPing();if(ping.ok)serverLabel.textContent='\u0645\u062A\u0635\u0644 \u2713 | \u067E\u06CC\u0646\u06AF: '+ping.ping+'ms';if(res.reused&&res.restoredTasks&&res.restoredTasks.length>0)restoreServerPins(res.restoredTasks);const info=getCurrentChat();if(info)await ServerEngine.prepareChat(info.chatId);ServerEngine.startNavWatcher();updateServerRamUI()}});

const spmRndRow=document.createElement('div');spmRndRow.className='macro-sub';const spmRndInfo=document.createElement('div');const spmRndLbl=document.createElement('div');spmRndLbl.className='macro-sect-lbl';spmRndLbl.style.fontSize='13px';spmRndLbl.textContent='\u06A9\u0644\u0645\u0627\u062A \u062A\u0635\u0627\u062F\u0641\u06CC';spmRndInfo.append(spmRndLbl);const spmRndTog=mkToggle(settings.spammerRandomMode);spmRndRow.append(spmRndTog,spmRndInfo);
const spmInp=document.createElement('input');spmInp.type='text';spmInp.className='macro-input';spmInp.value=settings.spammerText;spmInp.placeholder='\u0645\u062A\u0646 \u0627\u0633\u067E\u0645...';const spmSpeedRow=document.createElement('div');spmSpeedRow.className='macro-num-row';const spmSpeedLbl=document.createElement('div');spmSpeedLbl.className='macro-num-lbl';spmSpeedLbl.textContent='\u0633\u0631\u0639\u062A:';const spmSpeedInp=document.createElement('input');spmSpeedInp.className='macro-num-inp';spmSpeedInp.type='text';spmSpeedInp.value=settings.spammerSpeed;
spmSpeedInp.addEventListener('input',()=>{if(settings.spammerMode==='server'){let val=parseInt(spmSpeedInp.value);if(!isNaN(val)&&val>SERVER_MAX_SPEED)spmSpeedInp.value=SERVER_MAX_SPEED}});
spmSpeedRow.append(spmSpeedInp,speedLockedLabel,spmSpeedLbl);const spmKeyBtn=document.createElement('div');spmKeyBtn.className='hotkey-btn';
function updateSpmUI(en,rnd){spmSect.classList.toggle('dim',!en);const p=en?'all':'none',o=en?'1':'0.4';modeRow.style.pointerEvents=p;modeRow.style.opacity=o;spmRndRow.style.pointerEvents=p;spmRndRow.style.opacity=o;spmKeyBtn.style.pointerEvents=p;spmKeyBtn.style.opacity=o;spmSpeedRow.style.opacity=o;spmInp.disabled=!en||rnd;spmInp.style.opacity=(!en||rnd)?'0.3':'1';updateModeUI()}
spmTog.addEventListener('change',e=>updateSpmUI(e.detail,spmRndTog.getState()));spmRndTog.addEventListener('change',e=>updateSpmUI(spmTog.getState(),e.detail));spmSect.append(spmHead,modeRow,serverStatusPanel,spmRndRow,spmInp,spmSpeedRow,spmKeyBtn);

// ══════════════════════════════════════════════════════════════
// SECTION: Name Prefix, Scroll Lock, Screen Recorder
// ══════════════════════════════════════════════════════════════
const ncSect=document.createElement('div');ncSect.className='macro-sect';const ncHead=document.createElement('div');ncHead.className='macro-sect-head';const ncInfo=document.createElement('div');const ncLbl=document.createElement('div');ncLbl.className='macro-sect-lbl';ncLbl.textContent='\uD83C\uDFF7\uFE0F \u067E\u06CC\u0634\u0648\u0646\u062F';const ncDesc=document.createElement('div');ncDesc.className='macro-sect-desc';ncDesc.textContent='\u0646\u0627\u0645/\u0645\u062A\u0646 \u0642\u0628\u0644 \u0627\u0632 \u0627\u0633\u067E\u0645';ncInfo.append(ncLbl,ncDesc);const ncTog=mkToggle(settings.nameCounterEnabled);ncHead.append(ncTog,ncInfo);const ncInp=document.createElement('input');ncInp.type='text';ncInp.className='macro-input';ncInp.value=settings.nameCounterText;ncInp.placeholder='\u0646\u0627\u0645...';ncTog.addEventListener('change',e=>{ncInp.disabled=!e.detail;ncSect.classList.toggle('dim',!e.detail)});ncInp.disabled=!settings.nameCounterEnabled;ncSect.classList.toggle('dim',!settings.nameCounterEnabled);ncSect.append(ncHead,ncInp);

const scrSect=document.createElement('div');scrSect.className='macro-sect';const scrHead=document.createElement('div');scrHead.className='macro-sect-head';const scrInfo2=document.createElement('div');const scrLbl=document.createElement('div');scrLbl.className='macro-sect-lbl';scrLbl.textContent='\uD83D\uDCDC \u0642\u0641\u0644 \u0627\u0633\u06A9\u0631\u0648\u0644';const scrDesc=document.createElement('div');scrDesc.className='macro-sect-desc';scrDesc.textContent='\u062C\u0644\u0648\u06AF\u06CC\u0631\u06CC \u0627\u0632 \u0627\u0633\u06A9\u0631\u0648\u0644 \u062E\u0648\u062F\u06A9\u0627\u0631';scrInfo2.append(scrLbl,scrDesc);const scrTog=mkToggle(settings.scrollLockEnabled);scrHead.append(scrTog,scrInfo2);scrSect.append(scrHead);

const recSect=document.createElement('div');recSect.className='macro-sect';const recHead=document.createElement('div');recHead.className='macro-sect-head';const recInfoDiv=document.createElement('div');const recLbl=document.createElement('div');recLbl.className='macro-sect-lbl';recLbl.textContent='\uD83C\uDFAC \u0636\u0628\u0637 \u0635\u0641\u062D\u0647';const recDescDiv=document.createElement('div');recDescDiv.className='macro-sect-desc';recDescDiv.textContent='\u0636\u0628\u0637 \u0628\u0627 \u06A9\u06CC\u0641\u06CC\u062A \u0628\u0627\u0644\u0627';recInfoDiv.append(recLbl,recDescDiv);recHead.append(recInfoDiv);_recMenuBtn=document.createElement('button');_recMenuBtn.className='macro-rec-start idle-state';_recMenuBtn.textContent='\uD83C\uDFAC \u0634\u0631\u0648\u0639 \u0636\u0628\u0637';_recMenuBtn.addEventListener('click',e=>{e.stopPropagation();if(_recState!=='idle')stopRecording();else{closeMenu(true);setTimeout(()=>startRecording(),350)}});const recCodecInfo=document.createElement('div');recCodecInfo.className='macro-rec-codec';recCodecInfo.textContent=getRecMime()?`Codec: ${getRecMime()}`:'default';recSect.append(recHead,_recMenuBtn,recCodecInfo);

const btnRow=document.createElement('div');Object.assign(btnRow.style,{display:'flex',gap:'12px',justifyContent:'flex-end',marginTop:'12px'});const btnCancel=mkBtn('\u0644\u063A\u0648','rgba(255,255,255,.1)','rgba(255,255,255,.18)');const btnConfirm=mkBtn('\u062A\u0627\u06CC\u06CC\u062F','#1b8a3d','#22a94a');btnRow.append(btnCancel,btnConfirm);const hint=document.createElement('div');hint.textContent=TOGGLE_KEY+' = \u0645\u0646\u0648';Object.assign(hint.style,{color:'rgba(255,255,255,.25)',fontSize:'11px',textAlign:'center',marginTop:'10px',direction:'ltr'});const creditText=document.createElement('div');creditText.className='macro-credit';creditText.textContent='\u0633\u0627\u062E\u062A\u0647 \u0634\u062F\u0647 \u062A\u0648\u0633\u0637 \u062F\u0644\u062A\u0627 \u0628\u06CC \u062C\u06CC';

card.append(headerDiv,statusBar,repSect,arSect,cntSect,spmSect,ncSect,scrSect,recSect,btnRow,hint,creditText);
overlay.appendChild(card);(document.body||document.documentElement).appendChild(overlay);

// ══════════════════════════════════════════════════════════════
// HOTKEY RECORDING
// ══════════════════════════════════════════════════════════════
let isRecordingKey=false,recordingTarget=null;
function updateHKB(){
    cntKeyBtn.textContent=settings.counterHotkey?`\u0645\u06CC\u0627\u0646\u0628\u0631: ${settings.counterHotkey.name}`:'\u062A\u0639\u0631\u06CC\u0641 \u0645\u06CC\u0627\u0646\u0628\u0631';
    spmKeyBtn.textContent=settings.spammerHotkey?`\u0645\u06CC\u0627\u0646\u0628\u0631: ${settings.spammerHotkey.name}`:'\u062A\u0639\u0631\u06CC\u0641 \u0645\u06CC\u0627\u0646\u0628\u0631';
    arKeyBtn.textContent=settings.autoReplierHotkey?`\u0645\u06CC\u0627\u0646\u0628\u0631: ${settings.autoReplierHotkey.name}`:'\u062A\u0639\u0631\u06CC\u0641 \u0645\u06CC\u0627\u0646\u0628\u0631';
}
function startRec(tgt){if(isRecordingKey)return;isRecordingKey=true;recordingTarget=tgt;const btn=tgt==='counter'?cntKeyBtn:tgt==='spammer'?spmKeyBtn:arKeyBtn;btn.textContent='\u0641\u0634\u0627\u0631 \u062F\u0647\u06CC\u062F...';btn.classList.add('recording');const stop=()=>{isRecordingKey=false;btn.classList.remove('recording');document.removeEventListener('keydown',kr,true);document.removeEventListener('mousedown',mr,true);updateHKB()};const kr=e=>{e.preventDefault();e.stopPropagation();if(e.key===TOGGLE_KEY){stop();return}const r={type:'key',code:e.code,name:e.code};if(recordingTarget==='counter')settings.counterHotkey=r;else if(recordingTarget==='spammer')settings.spammerHotkey=r;else settings.autoReplierHotkey=r;stop()};const mr=e=>{e.preventDefault();e.stopPropagation();if(e.button===0)return;const map={1:'Mid',2:'Right',3:'Back',4:'Fwd'};const r={type:'mouse',code:e.button,name:map[e.button]||`B${e.button}`};if(recordingTarget==='counter')settings.counterHotkey=r;else if(recordingTarget==='spammer')settings.spammerHotkey=r;else settings.autoReplierHotkey=r;stop()};document.addEventListener('keydown',kr,true);document.addEventListener('mousedown',mr,true)}
cntKeyBtn.addEventListener('click',()=>{if(cntTog.getState())startRec('counter')});
spmKeyBtn.addEventListener('click',()=>{if(spmTog.getState())startRec('spammer')});
arKeyBtn.addEventListener('click',()=>{if(arTog.getState())startRec('autoreplier')});

// ══════════════════════════════════════════════════════════════
// ══════════════════════════════════════════════════════════════
// MENU OPEN / CLOSE
// ══════════════════════════════════════════════════════════════
function openMenu(){if(isRecordingKey)return;menuOpen=true;
    repTog.setState(settings.replierEnabled);repInp.value=settings.replierText;repSect.classList.toggle('dim',!settings.replierEnabled);repModeRow.style.pointerEvents=settings.replierEnabled?'all':'none';repModeRow.style.opacity=settings.replierEnabled?'1':'0.4';updateRepModeUI();
    arTog.setState(settings.autoReplierEnabled);arSect.classList.toggle('dim',!settings.autoReplierEnabled);
    [arKeyBtn,arAddBtn,arAddNPBtn].forEach(el=>{el.style.pointerEvents=settings.autoReplierEnabled?'all':'none';el.style.opacity=settings.autoReplierEnabled?'1':'0.4'});
    arArmedStatus.style.opacity=settings.autoReplierEnabled?'1':'0.4';
    renderArActiveList();updateArArmedStatusUI();
    cntTog.setState(settings.counterEnabled);mahviTog.setState(settings.mahviEnabled);updateCntUI(settings.counterEnabled);
    spmTog.setState(settings.spammerEnabled);spmRndTog.setState(settings.spammerRandomMode);spmInp.value=settings.spammerText;if(settings.spammerMode!=='speed')spmSpeedInp.value=settings.spammerSpeed;updateSpmUI(settings.spammerEnabled,settings.spammerRandomMode);updateModeUI();
    ncTog.setState(settings.nameCounterEnabled);ncInp.value=settings.nameCounterText;ncInp.disabled=!settings.nameCounterEnabled;ncSect.classList.toggle('dim',!settings.nameCounterEnabled);
    updateHKB();scrTog.setState(settings.scrollLockEnabled);scrSect.classList.toggle('dim',!settings.scrollLockEnabled);updateRecMenuBtn();updateStatus();
    setupServerStatusListener();if(settings.spammerMode==='server'&&ServerEngine.isReady()){serverStatusPanel.classList.add('visible');updateServerRamUI()}
    overlay.style.display='flex';overlay.offsetWidth;overlay.style.opacity='1';card.style.transform='scale(1)';
    setTimeout(()=>{if(repTog.getState()&&!settings.replierRandomMahvi){repInp.focus();repInp.select()}},80);
}

function closeMenu(ok){if(!menuOpen)return;menuOpen=false;overlay.style.opacity='0';card.style.transform='scale(.92)';setTimeout(()=>{overlay.style.display='none'},220);
if(ok){
    settings.replierEnabled=repTog.getState();settings.scrollLockEnabled=scrTog.getState();settings.counterEnabled=cntTog.getState();settings.mahviEnabled=mahviTog.getState();settings.spammerEnabled=spmTog.getState();settings.spammerRandomMode=spmRndTog.getState();
    if(settings.spammerMode==='speed'){}else if(settings.spammerMode==='server'){settings.spammerSpeed=Math.max(1,Math.min(parseInt(spmSpeedInp.value)||1,SERVER_MAX_SPEED))}else{settings.spammerSpeed=Math.max(1,parseInt(spmSpeedInp.value)||1)}
    settings.nameCounterEnabled=ncTog.getState();settings.nameCounterText=ncInp.value;
    if(settings.replierEnabled&&!settings.replierRandomMahvi){const v=repInp.value.trim();if(v.length)settings.replierText=v;else settings.replierEnabled=false}
    if(settings.replierEnabled&&settings.replierRandomMahvi)settings.replierText=repInp.value.trim()||'\u0639\u0645\u062A';
    if(settings.spammerEnabled)settings.spammerText=spmInp.value;
    settings.autoReplierEnabled=arTog.getState();
    // If AR section is disabled, disarm but DO NOT clear targets/guard settings
    if(!settings.autoReplierEnabled){
        AutoReplier.disarm();
        AutoReplier.disableGuard();
    }
    scriptActive=true;
    const p=[];
    if(settings.replierEnabled)p.push('\u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647');
    if(settings.autoReplierEnabled)p.push('AR');
    if(settings.counterEnabled)p.push('\u0634\u0645\u0627\u0631\u0646\u062F\u0647');
    if(settings.spammerEnabled)p.push('\u0627\u0633\u067E\u0645\u0631');
    showToast('\u2705 '+p.join('\u060C '),true);forceUpdateUI();scrollLockApply();
    for(const[,t]of _pins){if(t.mode!=='server'||!t.serverTaskId)t.updateSettings(settings.spammerSpeed,settings.spammerText,settings.spammerRandomMode,settings.nameCounterEnabled,settings.nameCounterText,settings.spammerMode)}
    if(_mainTask&&_spamActive)_mainTask.updateSettings(settings.spammerSpeed,settings.spammerText,settings.spammerRandomMode,settings.nameCounterEnabled,settings.nameCounterText,settings.spammerMode);
}else{
    // Cancel: stop active tasks but PRESERVE all AR targets and guard settings
    scriptActive=false;
    if(_spamActive)stopSpammer();
    for(const[,t]of _pins)t.stop();_pins.clear();
    // Only disarm (stop monitoring) but keep all targets, NP targets, and guard config intact
    AutoReplier.disarm();
    AutoReplier.disableGuard();
    showToast('\u26D4 \u063A\u06CC\u0631\u0641\u0639\u0627\u0644',false);forceUpdateUI();scrollLockApply();
}} // To Here_-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-__-_-_-_

function closeMenu(ok){if(!menuOpen)return;menuOpen=false;overlay.style.opacity='0';card.style.transform='scale(.92)';setTimeout(()=>{overlay.style.display='none'},220);
if(ok){
    settings.replierEnabled=repTog.getState();settings.scrollLockEnabled=scrTog.getState();settings.counterEnabled=cntTog.getState();settings.mahviEnabled=mahviTog.getState();settings.spammerEnabled=spmTog.getState();settings.spammerRandomMode=spmRndTog.getState();
    if(settings.spammerMode==='speed'){}else if(settings.spammerMode==='server'){settings.spammerSpeed=Math.max(1,Math.min(parseInt(spmSpeedInp.value)||1,SERVER_MAX_SPEED))}else{settings.spammerSpeed=Math.max(1,parseInt(spmSpeedInp.value)||1)}
    settings.nameCounterEnabled=ncTog.getState();settings.nameCounterText=ncInp.value;
    if(settings.replierEnabled&&!settings.replierRandomMahvi){const v=repInp.value.trim();if(v.length)settings.replierText=v;else settings.replierEnabled=false}
    if(settings.replierEnabled&&settings.replierRandomMahvi)settings.replierText=repInp.value.trim()||'\u0639\u0645\u062A';
    if(settings.spammerEnabled)settings.spammerText=spmInp.value;
    settings.autoReplierEnabled=arTog.getState();
    if(!settings.autoReplierEnabled){AutoReplier.disarm();AutoReplier.disableGuard()}
    scriptActive=true;
    const p=[];
    if(settings.replierEnabled)p.push('\u067E\u0627\u0633\u062E\u200C\u062F\u0647\u0646\u062F\u0647');
    if(settings.autoReplierEnabled)p.push('AR');
    if(settings.counterEnabled)p.push('\u0634\u0645\u0627\u0631\u0646\u062F\u0647');
    if(settings.spammerEnabled)p.push('\u0627\u0633\u067E\u0645\u0631');
    showToast('\u2705 '+p.join('\u060C '),true);forceUpdateUI();scrollLockApply();
    for(const[,t]of _pins){if(t.mode!=='server'||!t.serverTaskId)t.updateSettings(settings.spammerSpeed,settings.spammerText,settings.spammerRandomMode,settings.nameCounterEnabled,settings.nameCounterText,settings.spammerMode)}
    if(_mainTask&&_spamActive)_mainTask.updateSettings(settings.spammerSpeed,settings.spammerText,settings.spammerRandomMode,settings.nameCounterEnabled,settings.nameCounterText,settings.spammerMode);
}else{
    scriptActive=false;if(_spamActive)stopSpammer();for(const[,t]of _pins)t.stop();_pins.clear();
    AutoReplier.disarm();AutoReplier.disableGuard();
    showToast('\u26D4 \u063A\u06CC\u0631\u0641\u0639\u0627\u0644',false);forceUpdateUI();scrollLockApply();
}}
btnConfirm.addEventListener('click',e=>{e.stopPropagation();closeMenu(true)});
btnCancel.addEventListener('click',e=>{e.stopPropagation();closeMenu(false)});
overlay.addEventListener('click',e=>{if(e.target===overlay)closeMenu(false)});
overlay.addEventListener('keydown',e=>{if(isRecordingKey)return;e.stopPropagation();if(e.key==='Enter'){e.preventDefault();closeMenu(true)}if(e.key==='Escape'){e.preventDefault();closeMenu(false)}});

// ══════════════════════════════════════════════════════════════
// MANUAL REPLIER CLICK HANDLER
// ══════════════════════════════════════════════════════════════
const mInit={bubbles:true,cancelable:true,view:window,clientX:0,clientY:0,screenX:0,screenY:0,button:0,buttons:1,detail:1};let isSynth=false;
function fireMouse(t,x,y,el,d){mInit.clientX=x;mInit.clientY=y;mInit.screenX=x+(window.screenX|0);mInit.screenY=y+(window.screenY|0);mInit.detail=d;mInit.buttons=t==='mouseup'?0:1;isSynth=true;try{el.dispatchEvent(new MouseEvent(t,mInit))}catch(_){}isSynth=false}
function insertTextDOM(t){const el=document.activeElement;if(!document.execCommand('insertText',false,t)){if(el&&('value'in el||el.isContentEditable)){el.focus?.();const s=el.selectionStart||0,e=el.selectionEnd||0;el.value=el.value.slice(0,s)+t+el.value.slice(e);el.dispatchEvent(new Event('input',{bubbles:true}))}}}
function pressEnterDOM(){const el=document.activeElement||document.body;el.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true,cancelable:true}));el.dispatchEvent(new KeyboardEvent('keyup',{key:'Enter',code:'Enter',keyCode:13,which:13,bubbles:true}))}
function runReplier(x,y,tgt){fireMouse('mousedown',x,y,tgt,1);fireMouse('mouseup',x,y,tgt,1);fireMouse('click',x,y,tgt,1);fireMouse('mousedown',x,y,tgt,2);fireMouse('mouseup',x,y,tgt,2);fireMouse('click',x,y,tgt,2);fireMouse('dblclick',x,y,tgt,2);insertTextDOM(getReplierText());pressEnterDOM();busy=false}
function replierInterceptor(e){if(isSynth||!scriptActive||!settings.replierEnabled||menuOpen||e.button!==0||overlay.contains(e.target))return;if(e.target.closest('.macro-pin-btn')||e.target.closest('.macro-circle-badge')||e.target.closest('.macro-dual-badge-wrap'))return;e.preventDefault();e.stopPropagation();if(e.type==='mousedown'&&!busy){busy=true;const tgt=document.elementFromPoint(e.clientX,e.clientY)||e.target;runReplier(e.clientX,e.clientY,tgt)}}
['mousedown','mouseup','click','dblclick'].forEach(ev=>document.addEventListener(ev,replierInterceptor,true));

// ══════════════════════════════════════════════════════════════
// AUTO-REPLIER HOTKEY
// ══════════════════════════════════════════════════════════════
function toggleAutoReplierArm(){
    if(!settings.autoReplierEnabled){showToast('\u26A0\uFE0F \u0627\u0628\u062A\u062F\u0627 \u0627\u0632 \u0645\u0646\u0648 \u0641\u0639\u0627\u0644 \u06A9\u0646\u06CC\u062F',false);return}
    if(AutoReplier.isArmed()){
        AutoReplier.disarm();showToast('\uD83D\uDED1 AR \u063A\u06CC\u0631\u0641\u0639\u0627\u0644',false);
        updateArArmedStatusUI();forceUpdateUI();return;
    }
    const result=AutoReplier.arm();
    if(!result.ok){showToast('\u26A0\uFE0F '+result.error,false);return}
    const n=AutoReplier.getChatIdsWithTargets().length+AutoReplier.getNPTargets().size;
    showToast('\uD83E\uDD16 AR \u0641\u0639\u0627\u0644 \u26A1 ('+n+' \u0647\u062F\u0641)',true);
    updateArArmedStatusUI();forceUpdateUI();
}

// ══════════════════════════════════════════════════════════════
// SCROLL LOCK
// ══════════════════════════════════════════════════════════════
window.__SCROLL_UNLOCKED=false;
let unlockTimer=null,_scrollBypassActive=false,_virtualScrollTop=0,_scrollLockEngaged=false,_scrollLockStyleEl=null,_scrollLockObserver=null,_scrollLockRAF=null;

function isScrollLockEnabled(){return scriptActive&&settings.scrollLockEnabled&&!window.__SCROLL_UNLOCKED}
function isMessageList(el){return!!(el&&el.classList&&el.classList.contains('MessageList'))}
function findParentMessageList(el){let p=el;for(let i=0;i<25&&p;i++){if(isMessageList(p))return p;p=p.parentElement}return null}
function forceSetScrollTop(el,val){_scrollBypassActive=true;orig.scrollTopDesc.set.call(el,val);_scrollBypassActive=false}
function readScrollTop(el){return orig.scrollTopDesc.get.call(el)}

Object.defineProperty(Element.prototype,'scrollTop',{get(){return orig.scrollTopDesc.get.call(this)},set(v){if(_scrollBypassActive){orig.scrollTopDesc.set.call(this,v);return}if(!isScrollLockEnabled()){orig.scrollTopDesc.set.call(this,v);return}if(isMessageList(this)||findParentMessageList(this))return;orig.scrollTopDesc.set.call(this,v)},configurable:true});

Element.prototype.scrollIntoView=function(...a){if(isScrollLockEnabled()&&!_scrollBypassActive&&(isMessageList(this)||findParentMessageList(this)))return;return orig.scrollIntoView.apply(this,a)};
Element.prototype.scrollTo=function(...a){if(isScrollLockEnabled()&&!_scrollBypassActive&&(isMessageList(this)||findParentMessageList(this)))return;return orig.scrollTo.apply(this,a)};
Element.prototype.scroll=function(...a){if(isScrollLockEnabled()&&!_scrollBypassActive&&(isMessageList(this)||findParentMessageList(this)))return;return orig.scroll.apply(this,a)};
Element.prototype.scrollBy=function(...a){if(isScrollLockEnabled()&&!_scrollBypassActive&&(isMessageList(this)||findParentMessageList(this)))return;return orig.scrollBy.apply(this,a)};

function engageScrollLock(){if(_scrollLockEngaged)return;const ml=document.querySelector('.MessageList');if(!ml)return;_virtualScrollTop=readScrollTop(ml);if(!_scrollLockStyleEl){_scrollLockStyleEl=document.createElement('style');_scrollLockStyleEl.id='macro-scroll-nuclear-css'}_scrollLockStyleEl.textContent=`.MessageList.macro-scroll-locked{overflow:hidden!important;overflow-y:hidden!important;overflow-anchor:none!important;scroll-behavior:auto!important}`;if(!_scrollLockStyleEl.parentNode)(document.head||document.documentElement).appendChild(_scrollLockStyleEl);ml.classList.add('macro-scroll-locked');_scrollLockEngaged=true;startEnforcementLoop();startScrollLockObserver()}
function disengageScrollLock(){if(!_scrollLockEngaged)return;const ml=document.querySelector('.MessageList');if(ml)ml.classList.remove('macro-scroll-locked');_scrollLockEngaged=false;stopEnforcementLoop();stopScrollLockObserver()}
function startEnforcementLoop(){if(_scrollLockRAF)return;function loop(){if(!_scrollLockEngaged||!isScrollLockEnabled()){_scrollLockRAF=null;return}const ml=document.querySelector('.MessageList');if(ml){const c=readScrollTop(ml);if(c!==_virtualScrollTop)forceSetScrollTop(ml,_virtualScrollTop)}_scrollLockRAF=requestAnimationFrame(loop)}_scrollLockRAF=requestAnimationFrame(loop)}
function stopEnforcementLoop(){if(_scrollLockRAF){cancelAnimationFrame(_scrollLockRAF);_scrollLockRAF=null}}
function startScrollLockObserver(){if(_scrollLockObserver)return;_scrollLockObserver=new MutationObserver(()=>{if(!isScrollLockEnabled()||!_scrollLockEngaged)return;const ml=document.querySelector('.MessageList');if(!ml)return;if(!ml.classList.contains('macro-scroll-locked'))ml.classList.add('macro-scroll-locked');const c=readScrollTop(ml);if(c!==_virtualScrollTop)forceSetScrollTop(ml,_virtualScrollTop)});const target=document.getElementById('MiddleColumn')||document.body;_scrollLockObserver.observe(target,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']})}
function stopScrollLockObserver(){if(_scrollLockObserver){_scrollLockObserver.disconnect();_scrollLockObserver=null}}

document.addEventListener('scroll',function(e){if(!isScrollLockEnabled()||!_scrollLockEngaged||_scrollBypassActive)return;if(isMessageList(e.target)){const c=readScrollTop(e.target);if(c!==_virtualScrollTop)forceSetScrollTop(e.target,_virtualScrollTop)}},true);
document.addEventListener('wheel',function(e){if(!isScrollLockEnabled()||!_scrollLockEngaged)return;const ml=findParentMessageList(e.target);if(!ml)return;e.preventDefault();const max=ml.scrollHeight-ml.clientHeight;_virtualScrollTop=Math.max(0,Math.min(max,_virtualScrollTop+e.deltaY));forceSetScrollTop(ml,_virtualScrollTop)},{capture:true,passive:false});

let _touchStartY=null,_touchML=null;
document.addEventListener('touchstart',function(e){if(!isScrollLockEnabled()||!_scrollLockEngaged)return;const touch=e.touches[0];if(!touch)return;_touchML=findParentMessageList(e.target);if(_touchML)_touchStartY=touch.clientY},{capture:true,passive:true});
document.addEventListener('touchmove',function(e){if(!isScrollLockEnabled()||!_scrollLockEngaged||!_touchML||_touchStartY===null)return;const touch=e.touches[0];if(!touch)return;const dy=_touchStartY-touch.clientY;_touchStartY=touch.clientY;const max=_touchML.scrollHeight-_touchML.clientHeight;_virtualScrollTop=Math.max(0,Math.min(max,_virtualScrollTop+dy));forceSetScrollTop(_touchML,_virtualScrollTop)},{capture:true,passive:true});
document.addEventListener('touchend',function(){_touchML=null;_touchStartY=null},{capture:true,passive:true});

document.addEventListener('keydown',function(e){if(!isScrollLockEnabled()||!_scrollLockEngaged)return;const keys=['ArrowUp','ArrowDown','PageUp','PageDown','Home','End',' '];if(!keys.includes(e.key))return;const ml=findParentMessageList(document.activeElement)||document.querySelector('.MessageList');if(!ml)return;const max=ml.scrollHeight-ml.clientHeight,ps=ml.clientHeight*0.85;let d=0;switch(e.key){case'ArrowUp':d=-40;break;case'ArrowDown':d=40;break;case'PageUp':d=-ps;break;case'PageDown':d=ps;break;case' ':d=e.shiftKey?-ps:ps;break;case'Home':d=-_virtualScrollTop;break;case'End':d=max-_virtualScrollTop;break}_virtualScrollTop=Math.max(0,Math.min(max,_virtualScrollTop+d));forceSetScrollTop(ml,_virtualScrollTop)},{capture:true});

function scrollLockApply(){if(isScrollLockEnabled())engageScrollLock();else disengageScrollLock()}
setInterval(()=>{if(isScrollLockEnabled()){if(!_scrollLockEngaged)engageScrollLock();else{const ml=document.querySelector('.MessageList');if(ml&&!ml.classList.contains('macro-scroll-locked'))ml.classList.add('macro-scroll-locked')}}else if(_scrollLockEngaged)disengageScrollLock()},200);

function unlockAndForceBottom(){if(!scriptActive||!settings.scrollLockEnabled)return;window.__SCROLL_UNLOCKED=true;disengageScrollLock();if(unlockTimer)clearInterval(unlockTimer);let n=0;unlockTimer=setInterval(()=>{const ml=document.querySelector('.MessageList');if(ml)forceSetScrollTop(ml,ml.scrollHeight+10000);if(++n>20){clearInterval(unlockTimer);window.__SCROLL_UNLOCKED=false;const ml2=document.querySelector('.MessageList');if(ml2)_virtualScrollTop=readScrollTop(ml2);engageScrollLock()}},100)}
window.addEventListener('hashchange',unlockAndForceBottom);
document.addEventListener('click',e=>{if(e.target.closest('.ListItem.Chat'))unlockAndForceBottom()},true);

// ══════════════════════════════════════════════════════════════
// INPUT HANDLER
// ══════════════════════════════════════════════════════════════
function handleInput(e){
    if(e.type==='keydown'&&(e.key===TOGGLE_KEY||e.code==='F6'||e.keyCode===117)){e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();const now=Date.now();if(now-lastToggleTime<300)return;lastToggleTime=now;if(menuOpen)closeMenu(scriptActive);else openMenu();return}
    if(!scriptActive||menuOpen||isRecordingKey)return;
    if(settings.counterEnabled&&!busy){let m=false;if(e.type==='keydown'&&settings.counterHotkey.type==='key'&&e.code===settings.counterHotkey.code)m=true;if(e.type==='mousedown'&&settings.counterHotkey.type==='mouse'&&e.button===settings.counterHotkey.code)m=true;if(m){e.preventDefault();e.stopPropagation();runCounter();return}}
    if(settings.spammerEnabled){let m=false;if(e.type==='keydown'&&settings.spammerHotkey.type==='key'&&e.code===settings.spammerHotkey.code)m=true;if(e.type==='mousedown'&&settings.spammerHotkey.type==='mouse'&&e.button===settings.spammerHotkey.code)m=true;if(m){e.preventDefault();e.stopPropagation();toggleSpammer();return}}
    if(settings.autoReplierEnabled&&settings.autoReplierHotkey){let m=false;if(e.type==='keydown'&&settings.autoReplierHotkey.type==='key'&&e.code===settings.autoReplierHotkey.code)m=true;if(e.type==='mousedown'&&settings.autoReplierHotkey.type==='mouse'&&e.button===settings.autoReplierHotkey.code)m=true;if(m){e.preventDefault();e.stopPropagation();toggleAutoReplierArm();return}}
}
document.addEventListener('keydown',handleInput,true);document.addEventListener('mousedown',handleInput,true);

// ══════════════════════════════════════════════════════════════
// BOOT
// ══════════════════════════════════════════════════════════════
showBootScreen().then(()=>{
    bootstrap().then(()=>{showToast('\uD83D\uDD25 \u0627\u0631\u0633\u0627\u0644 \u0645\u0633\u062A\u0642\u06CC\u0645 \u0641\u0639\u0627\u0644 \u0634\u062F!',true);updateStatus();openMenu()}).catch(err=>{__wpErr=err.message;showToast('\u26A0\uFE0F '+err.message,false);updateStatus();openMenu()});
});
console.log('%c[MACRO] v15.0 + AUTO-REPLIER v2 FULL','color:#f80;font-weight:bold;font-size:14px;text-shadow:0 0 10px #f80');

})();