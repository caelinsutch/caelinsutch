import{A as e,b as t,i as n,w as r}from"./schemas.C0pLtptz.js";import{i}from"./async.ql3tqxbZ.js";import{a,c as o,d as s,f as c,i as l,l as u,n as d,o as f,r as p,s as m,t as ee,u as h}from"./constants.DL9DZAZx.js";async function te(e){let t=e instanceof Uint8Array?e:new TextEncoder().encode(e),n=new Uint8Array(t.byteLength);n.set(t);let r=new Uint8Array(await crypto.subtle.digest(`SHA-256`,n)),i=``;for(let e of r)i+=e.toString(16).padStart(2,`0`);return i}var ne=class extends Error{maxBytes;constructor(e){super(`Response body exceeded ${e} bytes.`),this.name=`ResponseBodyTooLargeError`,this.maxBytes=e}};function re(e,t){e?.cancel(t?.reason).catch(()=>{console.warn(`response_body_cancel_failed`)})}async function ie(e,t,n){let r=e.headers.get(`content-length`),a=r===null?NaN:Number(r);if(Number.isFinite(a)&&a>t)throw re(e.body),new ne(t);if(e.body===null)return new Uint8Array;let o=Number.isSafeInteger(a)&&a>0&&!e.headers.has(`content-encoding`)?a:void 0,s=o===void 0?void 0:new Uint8Array(o),c=e.body.getReader(),l=[],u=0;try{for(;;){n?.throwIfAborted();let e=c.read(),r=await(n?i(e,n):e);if(r.done)break;if(u+r.value.byteLength>t)throw re(c),new ne(t);s&&u+r.value.byteLength<=s.byteLength?s.set(r.value,u):(s&&l.push(s.subarray(0,u)),s=void 0,l.push(r.value)),u+=r.value.byteLength}}catch(e){throw n?.aborted&&re(c,n),e}finally{c.releaseLock()}if(s)return u===s.byteLength?s:s.slice(0,u);let d=new Uint8Array(u),f=0;for(let e of l)d.set(e,f),f+=e.byteLength;return d}function ae(e){return e?.map(oe).join(` `)}function oe(e){if(e){let{id:t,width:n,height:r}=e;return[t,n,r].filter(e=>e!=null).join(`:`)}}function se(e){return e?.map(ce).join(` `)}function ce(e){if(e){let{id:t,kind:n,language:r,label:i}=e;return[t,n,r,i].filter(e=>e!=null).join(`:`)}}function le(e){return typeof e==`number`&&!Number.isNaN(e)&&Number.isFinite(e)}var ue=e=>new Promise(t=>setTimeout(t,e)),de={en:{"Start airplay":`Start airplay`,"Stop airplay":`Stop airplay`,Audio:`Audio`,Captions:`Captions`,"Enable captions":`Enable captions`,"Disable captions":`Disable captions`,"Start casting":`Start casting`,"Stop casting":`Stop casting`,"Enter fullscreen mode":`Enter fullscreen mode`,"Exit fullscreen mode":`Exit fullscreen mode`,Mute:`Mute`,Unmute:`Unmute`,Loop:`Loop`,"Enter picture in picture mode":`Enter picture in picture mode`,"Exit picture in picture mode":`Exit picture in picture mode`,Play:`Play`,Pause:`Pause`,"Playback rate":`Playback rate`,"Playback rate {playbackRate}":`Playback rate {playbackRate}`,Quality:`Quality`,"Seek backward":`Seek backward`,"Seek forward":`Seek forward`,Settings:`Settings`,Auto:`Auto`,"audio player":`audio player`,"video player":`video player`,volume:`volume`,seek:`seek`,"closed captions":`closed captions`,"current playback rate":`current playback rate`,"playback time":`playback time`,"media loading":`media loading`,settings:`settings`,"audio tracks":`audio tracks`,quality:`quality`,play:`play`,pause:`pause`,mute:`mute`,unmute:`unmute`,"chapter: {chapterName}":`chapter: {chapterName}`,live:`live`,Off:`Off`,"start airplay":`start airplay`,"stop airplay":`stop airplay`,"start casting":`start casting`,"stop casting":`stop casting`,"enter fullscreen mode":`enter fullscreen mode`,"exit fullscreen mode":`exit fullscreen mode`,"enter picture in picture mode":`enter picture in picture mode`,"exit picture in picture mode":`exit picture in picture mode`,"seek to live":`seek to live`,"playing live":`playing live`,"seek back {seekOffset} seconds":`seek back {seekOffset} seconds`,"seek forward {seekOffset} seconds":`seek forward {seekOffset} seconds`,"Network Error":`Network Error`,"Decode Error":`Decode Error`,"Source Not Supported":`Source Not Supported`,"Encryption Error":`Encryption Error`,"A network error caused the media download to fail.":`A network error caused the media download to fail.`,"A media error caused playback to be aborted. The media could be corrupt or your browser does not support this format.":`A media error caused playback to be aborted. The media could be corrupt or your browser does not support this format.`,"An unsupported error occurred. The server or network failed, or your browser does not support this format.":`An unsupported error occurred. The server or network failed, or your browser does not support this format.`,"The media is encrypted and there are no keys to decrypt it.":`The media is encrypted and there are no keys to decrypt it.`,hour:`hour`,hours:`hours`,minute:`minute`,minutes:`minutes`,second:`second`,seconds:`seconds`,"{time} remaining":`{time} remaining`,"{currentTime} of {totalTime}":`{currentTime} of {totalTime}`,"video not loaded, unknown time.":`video not loaded, unknown time.`}},fe=globalThis.navigator?.language||`en`,pe=e=>{fe=e},me=e=>{let[t]=fe.split(`-`);return de[fe]?.[e]||de[t]?.[e]||de.en?.[e]||e},he=()=>{let[e]=fe.split(`-`);return de[fe]?fe:de[e]?e:`en`},g=(e,t={})=>me(e).replace(/\{(\w+)\}/g,(e,n)=>n in t?String(t[n]):`{${n}}`),ge=[{singular:`hour`,plural:`hours`},{singular:`minute`,plural:`minutes`},{singular:`second`,plural:`seconds`}],_e=(e,t)=>`${e} ${g(e===1?ge[t].singular:ge[t].plural)}`,ve=e=>{if(!le(e))return``;let t=Math.abs(e),n=t!==e,r=new Date(0,0,0,0,0,t,0),i=[r.getHours(),r.getMinutes(),r.getSeconds()].map((e,t)=>e&&_e(e,t)).filter(e=>e).join(`, `);return n?g(`{time} remaining`,{time:i}):i};function ye(e,t){let n=!1;e<0&&(n=!0,e=0-e),e=e<0?0:e;let r=Math.floor(e%60),i=Math.floor(e/60%60),a=Math.floor(e/3600),o=Math.floor(t/60%60),s=Math.floor(t/3600);return(isNaN(e)||e===1/0)&&(a=i=r=`0`),a=a>0||s>0?a+`:`:``,i=((a||o>=10)&&i<10?`0`+i:i)+`:`,r=r<10?`0`+r:r,(n?`-`:``)+a+i+r}Object.freeze({length:0,start(e){let t=e>>>0;if(t>=this.length)throw new DOMException(`Failed to execute 'start' on 'TimeRanges': The index provided (${t}) is greater than or equal to the maximum bound (${this.length}).`);return 0},end(e){let t=e>>>0;if(t>=this.length)throw new DOMException(`Failed to execute 'end' on 'TimeRanges': The index provided (${t}) is greater than or equal to the maximum bound (${this.length}).`);return 0}});var be=class{addEventListener(){}removeEventListener(){}dispatchEvent(){return!0}},xe=class extends be{},Se=class extends xe{constructor(){super(...arguments),this.role=null}},Ce=class{observe(){}unobserve(){}disconnect(){}},we={createElement:function(){return new Te.HTMLElement},createElementNS:function(){return new Te.HTMLElement},addEventListener(){},removeEventListener(){},dispatchEvent(e){return!1}},Te={ResizeObserver:Ce,document:we,Node:xe,Element:Se,HTMLElement:class extends Se{constructor(){super(...arguments),this.innerHTML=``}get content(){return new Te.DocumentFragment}},DocumentFragment:class extends be{},customElements:{get:function(){},define:function(){},whenDefined:function(){}},localStorage:{getItem(e){return null},setItem(e,t){},removeItem(e){}},CustomEvent:function(){},getComputedStyle:function(){},navigator:{languages:[],get userAgent(){return``}},matchMedia(e){return{matches:!1,media:e}},DOMParser:class{parseFromString(e,t){return{body:{textContent:e}}}}},Ee=`global`in globalThis&&(globalThis==null?void 0:globalThis.global)===globalThis||typeof window>`u`||window.customElements===void 0,De=Object.keys(Te).every(e=>e in globalThis),_=Ee&&!De?Te:globalThis,v=Ee&&!De?we:globalThis.document,Oe=new WeakMap,ke=e=>{let t=Oe.get(e);return t||Oe.set(e,t=new Set),t},Ae=new _.ResizeObserver(e=>{for(let t of e)for(let e of ke(t.target))e(t)});function je(e,t){ke(e).add(t),Ae.observe(e)}function Me(e,t){let n=ke(e);n.delete(t),n.size||Ae.unobserve(e)}function y(e){let t={};for(let n of e)t[n.name]=n.value;return t}function Ne(e){return Pe(e)??ze(e,`media-controller`)}function Pe(e){let{MEDIA_CONTROLLER:t}=l,n=e.getAttribute(t);if(n)return Ve(e)?.getElementById(n)}var Fe=(e,t,n=`.value`)=>{let r=e.querySelector(n);r&&(r.textContent=t)},Ie=(e,t)=>{let n=`slot[name="${t}"]`,r=e.shadowRoot.querySelector(n);return r?r.children:[]},Le=(e,t)=>Ie(e,t)[0],Re=(e,t)=>!e||!t?!1:e?.contains(t)?!0:Re(e,t.getRootNode().host),ze=(e,t)=>e?e.closest(t)||ze(e.getRootNode().host,t):null;function Be(e=document){let t=e?.activeElement;return t?Be(t.shadowRoot)??t:null}function Ve(e){let t=(e?.getRootNode)?.call(e);return t instanceof ShadowRoot||t instanceof Document?t:null}function He(e,{depth:t=3,checkOpacity:n=!0,checkVisibilityCSS:r=!0}={}){if(e.checkVisibility)return e.checkVisibility({checkOpacity:n,checkVisibilityCSS:r});let i=e;for(;i&&t>0;){let e=getComputedStyle(i);if(n&&e.opacity===`0`||r&&e.visibility===`hidden`||e.display===`none`)return!1;i=i.parentElement,t--}return!0}function Ue(e,t,n,r){let i=r.x-n.x,a=r.y-n.y,o=i*i+a*a;if(o===0)return 0;let s=((e-n.x)*i+(t-n.y)*a)/o;return Math.max(0,Math.min(1,s))}function b(e,t){return We(e,e=>e===t)||Ge(e,t)}function We(e,t){let n;for(n of e.querySelectorAll(`style:not([media])`)??[]){let e;try{e=n.sheet?.cssRules}catch{continue}for(let n of e??[])if(t(n.selectorText))return n}}function Ge(e,t){let n=e.querySelectorAll(`style:not([media])`)??[],r=n?.[n.length-1];if(!r?.sheet)return console.warn(`Media Chrome: No style sheet found on style tag of`,e),{style:{setProperty:()=>{},removeProperty:()=>``,getPropertyValue:()=>``}};let i=r?.sheet.insertRule(`${t}{}`,r.sheet.cssRules.length);return r.sheet.cssRules?.[i]}function x(e,t,n=NaN){let r=e.getAttribute(t);return r==null?n:+r}function S(e,t,n){let r=+n;n==null||Number.isNaN(r)?e.hasAttribute(t)&&e.removeAttribute(t):x(e,t,void 0)!==r&&e.setAttribute(t,`${r}`)}function C(e,t){return e.hasAttribute(t)}function w(e,t,n){n==null?e.hasAttribute(t)&&e.removeAttribute(t):C(e,t)!=n&&e.toggleAttribute(t,n)}function T(e,t,n=null){return e.getAttribute(t)??n}function E(e,t,n){if(n==null){e.hasAttribute(t)&&e.removeAttribute(t);return}let r=`${n}`;T(e,t,void 0)!==r&&e.setAttribute(t,r)}var Ke=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},D=(e,t,n)=>(Ke(e,t,`read from private field`),n?n.call(e):t.get(e)),qe=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Je=(e,t,n,r)=>(Ke(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),O,Ye=class extends _.HTMLElement{constructor(){if(super(),qe(this,O,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[l.MEDIA_CONTROLLER,a.MEDIA_PAUSED]}attributeChangedCallback(e,t,n){var r,i,a,o;e===l.MEDIA_CONTROLLER&&(t&&((i=(r=D(this,O))?.unassociateElement)==null||i.call(r,this),Je(this,O,null)),n&&this.isConnected&&(Je(this,O,this.getRootNode()?.getElementById(n)),(o=(a=D(this,O))?.associateElement)==null||o.call(a,this)))}connectedCallback(){var e,t;this.tabIndex=-1,this.setAttribute(`aria-hidden`,`true`),Je(this,O,Xe(this)),this.getAttribute(l.MEDIA_CONTROLLER)&&((t=(e=D(this,O))?.associateElement)==null||t.call(e,this)),D(this,O)&&(D(this,O).addEventListener(`pointerdown`,this),D(this,O).addEventListener(`click`,this),D(this,O).hasAttribute(`tabindex`)||(D(this,O).tabIndex=0))}disconnectedCallback(){var e,t,n,r;this.getAttribute(l.MEDIA_CONTROLLER)&&((t=(e=D(this,O))?.unassociateElement)==null||t.call(e,this)),(n=D(this,O))==null||n.removeEventListener(`pointerdown`,this),(r=D(this,O))==null||r.removeEventListener(`click`,this),Je(this,O,null)}handleEvent(e){let t=e.composedPath()?.[0];if([`video`,`media-controller`].includes(t?.localName)){if(e.type===`pointerdown`)this._pointerType=e.pointerType;else if(e.type===`click`){let{clientX:t,clientY:n}=e,{left:r,top:i,width:a,height:s}=this.getBoundingClientRect(),c=t-r,l=n-i;if(c<0||l<0||c>a||l>s||a===0&&s===0)return;let u=this._pointerType||`mouse`;if(this._pointerType=void 0,u===o.TOUCH){this.handleTap(e);return}if(u===o.MOUSE||u===o.PEN){this.handleMouseClick(e);return}}}}get mediaPaused(){return C(this,a.MEDIA_PAUSED)}set mediaPaused(e){w(this,a.MEDIA_PAUSED,e)}handleTap(e){}handleMouseClick(e){let t=this.mediaPaused?f.MEDIA_PLAY_REQUEST:f.MEDIA_PAUSE_REQUEST;this.dispatchEvent(new _.CustomEvent(t,{composed:!0,bubbles:!0}))}};O=new WeakMap,Ye.shadowRootOptions={mode:`open`},Ye.getTemplateHTML=function(e){return`
    <style>
      :host {
        display: var(--media-control-display, var(--media-gesture-receiver-display, inline-block));
        box-sizing: border-box;
      }
    </style>
  `};function Xe(e){let t=e.getAttribute(l.MEDIA_CONTROLLER);return t?e.getRootNode()?.getElementById(t):ze(e,`media-controller`)}_.customElements.get(`media-gesture-receiver`)||_.customElements.define(`media-gesture-receiver`,Ye);var Ze=Ye,Qe=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},k=(e,t,n)=>(Qe(e,t,`read from private field`),n?n.call(e):t.get(e)),A=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},j=(e,t,n,r)=>(Qe(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),M=(e,t,n)=>(Qe(e,t,`access private method`),n),$e,et,tt,nt,rt,it,at,ot,st,ct,lt,ut,dt,ft,pt,mt,ht,gt,_t,vt,N={AUDIO:`audio`,AUTOHIDE:`autohide`,BREAKPOINTS:`breakpoints`,GESTURES_DISABLED:`gesturesdisabled`,KEYBOARD_CONTROL:`keyboardcontrol`,NO_AUTOHIDE:`noautohide`,USER_INACTIVE:`userinactive`,AUTOHIDE_OVER_CONTROLS:`autohideovercontrols`},yt=Object.values(a),bt=`sm:384 md:576 lg:768 xl:960`;function xt(e){St(e.target,e.contentRect.width)}function St(e,t){if(!e.isConnected)return;let n=Ct(e.getAttribute(N.BREAKPOINTS)??bt),r=wt(n,t),i=!1;if(Object.keys(n).forEach(t=>{r.includes(t)?e.hasAttribute(`breakpoint${t}`)||(e.setAttribute(`breakpoint${t}`,``),i=!0):e.hasAttribute(`breakpoint${t}`)&&(e.removeAttribute(`breakpoint${t}`),i=!0)}),i){let t=new CustomEvent(p.BREAKPOINTS_CHANGE,{detail:r});e.dispatchEvent(t)}e.breakpointsComputed||(e.breakpointsComputed=!0,e.dispatchEvent(new CustomEvent(p.BREAKPOINTS_COMPUTED,{bubbles:!0,composed:!0})))}function Ct(e){let t=e.split(/\s+/);return Object.fromEntries(t.map(e=>e.split(`:`)))}function wt(e,t){return Object.keys(e).filter(n=>t>=parseInt(e[n]))}var Tt=class extends _.HTMLElement{constructor(){if(super(),A(this,st),A(this,lt),A(this,dt),A(this,pt),A(this,ht),A(this,$e,void 0),A(this,et,0),A(this,tt,null),A(this,nt,null),A(this,rt,void 0),this.breakpointsComputed=!1,A(this,it,e=>{let t=this.media;for(let n of e){if(n.type!==`childList`)continue;let e=n.removedNodes;for(let r of e){if(r.slot!=`media`||n.target!=this)continue;let e=n.previousSibling&&n.previousSibling.previousElementSibling;if(!e||!t)this.mediaUnsetCallback(r);else{let t=e.slot!==`media`;for(;(e=e.previousSibling)!==null;)e.slot==`media`&&(t=!1);t&&this.mediaUnsetCallback(r)}}if(t)for(let e of n.addedNodes)e===t&&this.handleMediaUpdated(t)}}),A(this,at,!1),A(this,ot,e=>{k(this,at)||(setTimeout(()=>{xt(e),j(this,at,!1)},0),j(this,at,!0))}),A(this,_t,void 0),A(this,vt,()=>{k(this,_t).assignedElements({flatten:!0}).length?this.handleMediaUpdated(this.media):k(this,tt)&&this.mediaUnsetCallback(k(this,tt))}),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes),t=this.constructor.getTemplateHTML(e);this.shadowRoot.setHTMLUnsafe?this.shadowRoot.setHTMLUnsafe(t):this.shadowRoot.innerHTML=t}j(this,$e,new MutationObserver(k(this,it)))}static get observedAttributes(){return[N.AUTOHIDE,N.GESTURES_DISABLED].concat(yt).filter(e=>![a.MEDIA_RENDITION_LIST,a.MEDIA_AUDIO_TRACK_LIST,a.MEDIA_CHAPTERS_CUES,a.MEDIA_WIDTH,a.MEDIA_HEIGHT,a.MEDIA_ERROR,a.MEDIA_ERROR_MESSAGE].includes(e))}attributeChangedCallback(e,t,n){e.toLowerCase()==N.AUTOHIDE&&(this.autohide=n)}get media(){let e=this.querySelector(`:scope > [slot=media]`);return e?.nodeName==`SLOT`&&(e=e.assignedElements({flatten:!0})[0]),e}async handleMediaUpdated(e){e&&(j(this,tt,e),e.localName.includes(`-`)&&await _.customElements.whenDefined(e.localName),this.mediaSetCallback(e))}connectedCallback(){var e;k(this,$e).observe(this,{childList:!0,subtree:!0}),je(this,k(this,ot));let t=this.getAttribute(N.AUDIO)==null?g(`video player`):g(`audio player`);this.setAttribute(`role`,`region`),this.setAttribute(`aria-label`,t),this.handleMediaUpdated(this.media),this.setAttribute(N.USER_INACTIVE,``),St(this,this.getBoundingClientRect().width);let n=this.querySelector(`:scope > slot[slot=media]`);n&&(j(this,_t,n),k(this,_t).addEventListener(`slotchange`,k(this,vt))),this.addEventListener(`pointerdown`,this),this.addEventListener(`pointermove`,this),this.addEventListener(`pointerup`,this),this.addEventListener(`mouseleave`,this),this.addEventListener(`keyup`,this),(e=_.window)==null||e.addEventListener(`mouseup`,this)}disconnectedCallback(){var e;Me(this,k(this,ot)),clearTimeout(k(this,nt)),k(this,$e).disconnect(),this.media&&this.mediaUnsetCallback(this.media),(e=_.window)==null||e.removeEventListener(`mouseup`,this),this.removeEventListener(`pointerdown`,this),this.removeEventListener(`pointermove`,this),this.removeEventListener(`pointerup`,this),this.removeEventListener(`mouseleave`,this),this.removeEventListener(`keyup`,this),k(this,_t)&&(k(this,_t).removeEventListener(`slotchange`,k(this,vt)),j(this,_t,null)),j(this,at,!1)}mediaSetCallback(e){}mediaUnsetCallback(e){j(this,tt,null)}handleEvent(e){switch(e.type){case`pointerdown`:j(this,et,e.timeStamp);break;case`pointermove`:M(this,st,ct).call(this,e);break;case`pointerup`:M(this,lt,ut).call(this,e);break;case`mouseleave`:M(this,dt,ft).call(this);break;case`mouseup`:this.removeAttribute(N.KEYBOARD_CONTROL);break;case`keyup`:M(this,ht,gt).call(this),this.setAttribute(N.KEYBOARD_CONTROL,``)}}set autohide(e){let t=Number(e);j(this,rt,isNaN(t)?0:t)}get autohide(){return(k(this,rt)===void 0?2:k(this,rt)).toString()}get breakpoints(){return T(this,N.BREAKPOINTS)}set breakpoints(e){E(this,N.BREAKPOINTS,e)}get audio(){return C(this,N.AUDIO)}set audio(e){w(this,N.AUDIO,e)}get gesturesDisabled(){return C(this,N.GESTURES_DISABLED)}set gesturesDisabled(e){w(this,N.GESTURES_DISABLED,e)}get keyboardControl(){return C(this,N.KEYBOARD_CONTROL)}set keyboardControl(e){w(this,N.KEYBOARD_CONTROL,e)}get noAutohide(){return C(this,N.NO_AUTOHIDE)}set noAutohide(e){w(this,N.NO_AUTOHIDE,e)}get autohideOverControls(){return C(this,N.AUTOHIDE_OVER_CONTROLS)}set autohideOverControls(e){w(this,N.AUTOHIDE_OVER_CONTROLS,e)}get userInteractive(){return C(this,N.USER_INACTIVE)}set userInteractive(e){w(this,N.USER_INACTIVE,e)}};$e=new WeakMap,et=new WeakMap,tt=new WeakMap,nt=new WeakMap,rt=new WeakMap,it=new WeakMap,at=new WeakMap,ot=new WeakMap,st=new WeakSet,ct=function(e){if(e.pointerType!==`mouse`&&e.timeStamp-k(this,et)<250)return;M(this,pt,mt).call(this),clearTimeout(k(this,nt));let t=this.hasAttribute(N.AUTOHIDE_OVER_CONTROLS);([this,this.media].includes(e.target)||t)&&M(this,ht,gt).call(this)},lt=new WeakSet,ut=function(e){if(e.pointerType===`touch`){let t=!this.hasAttribute(N.USER_INACTIVE);[this,this.media].includes(e.target)&&t?M(this,dt,ft).call(this):M(this,ht,gt).call(this)}else e.composedPath().some(e=>[`media-play-button`,`media-fullscreen-button`].includes(e?.localName))&&M(this,ht,gt).call(this)},dt=new WeakSet,ft=function(){if(k(this,rt)<0||this.hasAttribute(N.USER_INACTIVE))return;this.setAttribute(N.USER_INACTIVE,``);let e=new _.CustomEvent(p.USER_INACTIVE_CHANGE,{composed:!0,bubbles:!0,detail:!0});this.dispatchEvent(e)},pt=new WeakSet,mt=function(){if(!this.hasAttribute(N.USER_INACTIVE))return;this.removeAttribute(N.USER_INACTIVE);let e=new _.CustomEvent(p.USER_INACTIVE_CHANGE,{composed:!0,bubbles:!0,detail:!1});this.dispatchEvent(e)},ht=new WeakSet,gt=function(){M(this,pt,mt).call(this),clearTimeout(k(this,nt));let e=parseInt(this.autohide);e<0||j(this,nt,setTimeout(()=>{M(this,dt,ft).call(this)},e*1e3))},_t=new WeakMap,vt=new WeakMap,Tt.shadowRootOptions={mode:`open`},Tt.getTemplateHTML=function(e){return`
    <style>
      
      :host([${a.MEDIA_IS_FULLSCREEN}]) ::slotted([slot=media]) {
        outline: none;
      }

      :host {
        box-sizing: border-box;
        position: relative;
        display: inline-block;
        line-height: 0;
        background-color: var(--media-background-color, #000);
        overflow: hidden;
      }

      :host(:not([${N.AUDIO}])) [part~=layer]:not([part~=media-layer]) {
        position: absolute;
        top: 0;
        left: 0;
        bottom: 0;
        right: 0;
        display: flex;
        flex-flow: column nowrap;
        align-items: start;
        pointer-events: none;
        background: none;
      }

      slot[name=media] {
        display: var(--media-slot-display, contents);
      }

      
      :host([${N.AUDIO}]) slot[name=media] {
        display: var(--media-slot-display, none);
      }

      
      :host([${N.AUDIO}]) [part~=layer][part~=gesture-layer] {
        height: 0;
        display: block;
      }

      
      :host(:not([${N.AUDIO}])[${N.GESTURES_DISABLED}]) ::slotted([slot=gestures-chrome]),
          :host(:not([${N.AUDIO}])[${N.GESTURES_DISABLED}]) media-gesture-receiver[slot=gestures-chrome] {
        display: none;
      }

      
      ::slotted(:not([slot=media]):not([slot=poster]):not(media-loading-indicator):not([role=dialog]):not([hidden])) {
        pointer-events: auto;
      }

      :host(:not([${N.AUDIO}])) *[part~=layer][part~=centered-layer] {
        align-items: center;
        justify-content: center;
      }

      :host(:not([${N.AUDIO}])) ::slotted(media-gesture-receiver[slot=gestures-chrome]),
      :host(:not([${N.AUDIO}])) media-gesture-receiver[slot=gestures-chrome] {
        align-self: stretch;
        flex-grow: 1;
      }

      slot[name=middle-chrome] {
        display: inline;
        flex-grow: 1;
        pointer-events: none;
        background: none;
      }

      
      ::slotted([slot=media]),
      ::slotted([slot=poster]) {
        width: 100%;
        height: 100%;
      }

      
      :host(:not([${N.AUDIO}])) .spacer {
        flex-grow: 1;
      }

      
      :host(:-webkit-full-screen) {
        
        width: 100% !important;
        height: 100% !important;
      }

      
      ::slotted(:not([slot=media]):not([slot=poster]):not([${N.NO_AUTOHIDE}]):not([hidden]):not([role=dialog])) {
        opacity: 1;
        transition: var(--media-control-transition-in, opacity 0.25s);
      }

      
      :host([${N.USER_INACTIVE}]:not([${a.MEDIA_PAUSED}]):not([${a.MEDIA_IS_AIRPLAYING}]):not([${a.MEDIA_IS_CASTING}]):not([${N.AUDIO}])) ::slotted(:not([slot=media]):not([slot=poster]):not([${N.NO_AUTOHIDE}]):not([role=dialog])) {
        opacity: 0;
        transition: var(--media-control-transition-out, opacity 1s);
      }

      :host([${N.USER_INACTIVE}]:not([${N.NO_AUTOHIDE}]):not([${a.MEDIA_PAUSED}]):not([${a.MEDIA_IS_CASTING}]):not([${N.AUDIO}])) ::slotted([slot=media]) {
        cursor: none;
      }

      :host([${N.USER_INACTIVE}][${N.AUTOHIDE_OVER_CONTROLS}]:not([${N.NO_AUTOHIDE}]):not([${a.MEDIA_PAUSED}]):not([${a.MEDIA_IS_CASTING}]):not([${N.AUDIO}])) * {
        --media-cursor: none;
        cursor: none;
      }


      ::slotted(media-control-bar)  {
        align-self: stretch;
      }

      
      :host(:not([${N.AUDIO}])[${a.MEDIA_HAS_PLAYED}]) slot[name=poster] {
        display: none;
      }

      ::slotted([role=dialog]) {
        width: 100%;
        height: 100%;
        align-self: center;
      }

      ::slotted([role=menu]) {
        align-self: end;
      }
    </style>

    <slot name="media" part="layer media-layer"></slot>
    <slot name="poster" part="layer poster-layer"></slot>
    <slot name="gestures-chrome" part="layer gesture-layer">
      <media-gesture-receiver slot="gestures-chrome">
        <template shadowrootmode="${Ze.shadowRootOptions.mode}">
          ${Ze.getTemplateHTML({})}
        </template>
      </media-gesture-receiver>
    </slot>
    <span part="layer vertical-layer">
      <slot name="top-chrome" part="top chrome"></slot>
      <slot name="middle-chrome" part="middle chrome"></slot>
      <slot name="centered-chrome" part="layer centered-layer center centered chrome"></slot>
      
      <slot part="bottom chrome"></slot>
    </span>
    <slot name="dialog" part="layer dialog-layer"></slot>
  `},_.customElements.get(`media-container`)||_.customElements.define(`media-container`,Tt);var Et=Tt,Dt=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},P=(e,t,n)=>(Dt(e,t,`read from private field`),n?n.call(e):t.get(e)),Ot=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},kt=(e,t,n,r)=>(Dt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),At,jt,Mt,Nt,Pt,Ft,It=class{constructor(e,t,{defaultValue:n}={defaultValue:void 0}){Ot(this,Pt),Ot(this,At,void 0),Ot(this,jt,void 0),Ot(this,Mt,void 0),Ot(this,Nt,new Set),kt(this,At,e),kt(this,jt,t),kt(this,Mt,new Set(n))}[Symbol.iterator](){return P(this,Pt,Ft).values()}get length(){return P(this,Pt,Ft).size}get value(){return[...P(this,Pt,Ft)].join(` `)??``}set value(e){e!==this.value&&(kt(this,Nt,new Set),this.add(...e?.split(` `)??[]))}toString(){return this.value}item(e){return[...P(this,Pt,Ft)][e]}values(){return P(this,Pt,Ft).values()}forEach(e,t){P(this,Pt,Ft).forEach(e,t)}add(...e){var t;e.forEach(e=>P(this,Nt).add(e)),this.value===``&&!P(this,At)?.hasAttribute(`${P(this,jt)}`)||(t=P(this,At))==null||t.setAttribute(`${P(this,jt)}`,`${this.value}`)}remove(...e){var t;e.forEach(e=>P(this,Nt).delete(e)),(t=P(this,At))==null||t.setAttribute(`${P(this,jt)}`,`${this.value}`)}contains(e){return P(this,Pt,Ft).has(e)}toggle(e,t){return t===void 0?this.contains(e)?(this.remove(e),!1):(this.add(e),!0):t?(this.add(e),!0):(this.remove(e),!1)}replace(e,t){return this.remove(e),this.add(t),e===t}};At=new WeakMap,jt=new WeakMap,Mt=new WeakMap,Nt=new WeakMap,Pt=new WeakSet,Ft=function(){return P(this,Nt).size?P(this,Nt):P(this,Mt)};var Lt=(e=``)=>e.split(/\s+/),Rt=(e=``)=>{let[t,n,r]=e.split(`:`),i=r?decodeURIComponent(r):void 0;return{kind:t===`cc`?h.CAPTIONS:h.SUBTITLES,language:n,label:i}},zt=(e=``,t={})=>Lt(e).map(e=>{let n=Rt(e);return{...t,...n}}),Bt=e=>e?Array.isArray(e)?e.map(e=>typeof e==`string`?Rt(e):e):typeof e==`string`?zt(e):[e]:[],Vt=({kind:e,label:t,language:n}={kind:`subtitles`})=>t?`${e===`captions`?`cc`:`sb`}:${n}:${encodeURIComponent(t)}`:n,Ht=(e=[])=>Array.prototype.map.call(e,Vt).join(` `),Ut=(e,t)=>n=>n[e]===t,Wt=e=>{let t=Object.entries(e).map(([e,t])=>Ut(e,t));return e=>t.every(t=>t(e))},Gt=(e,t=[],n=[])=>{let r=Bt(n).map(Wt);Array.from(t).filter(e=>r.some(t=>t(e))).forEach(t=>{t.mode=e})},Kt=(e,t=()=>!0)=>{if(!e?.textTracks)return[];let n=typeof t==`function`?t:Wt(t);return Array.from(e.textTracks).filter(n)},qt=e=>!!e.mediaSubtitlesShowing?.length||e.hasAttribute(a.MEDIA_SUBTITLES_SHOWING),Jt=e=>{let{media:t,fullscreenElement:n}=e;try{let e=n&&`requestFullscreen`in n?`requestFullscreen`:n&&`webkitRequestFullScreen`in n?`webkitRequestFullScreen`:void 0;if(e){let t=n[e]?.call(n);if(t instanceof Promise)return t.catch(()=>{})}else t?.webkitEnterFullscreen?t.webkitEnterFullscreen():t?.requestFullscreen&&t.requestFullscreen()}catch(e){console.error(e)}},Yt=`exitFullscreen`in v?`exitFullscreen`:`webkitExitFullscreen`in v?`webkitExitFullscreen`:`webkitCancelFullScreen`in v?`webkitCancelFullScreen`:void 0,Xt=e=>{let{documentElement:t}=e;if(Yt){let e=(t?.[Yt])?.call(t);if(e instanceof Promise)return e.catch(()=>{})}},Zt=`fullscreenElement`in v?`fullscreenElement`:`webkitFullscreenElement`in v?`webkitFullscreenElement`:void 0,Qt=e=>{let{documentElement:t,media:n}=e,r=t?.[Zt];return!r&&`webkitDisplayingFullscreen`in n&&`webkitPresentationMode`in n&&n.webkitDisplayingFullscreen&&n.webkitPresentationMode===c.FULLSCREEN?n:r},$t=e=>{let{media:t,documentElement:n,fullscreenElement:r=t}=e;if(!t||!n)return!1;let i=Qt(e);if(!i)return!1;if(i===r||i===t)return!0;if(i.localName.includes(`-`)){let e=i.shadowRoot;if(!(Zt in e))return Re(i,r);for(;e?.[Zt];){if(e[Zt]===r)return!0;e=e[Zt]?.shadowRoot}}return!1},en=`fullscreenEnabled`in v?`fullscreenEnabled`:`webkitFullscreenEnabled`in v?`webkitFullscreenEnabled`:void 0,tn=e=>{let{documentElement:t,media:n}=e;return!!t?.[en]||n&&`webkitSupportsFullscreen`in n},nn,rn=()=>{var e;return nn||(nn=((e=v)?.createElement)?.call(e,`video`),nn)},an=async(e=rn())=>{if(!e)return!1;let t=e.volume;e.volume=t/2+.1;let n=new AbortController,r=await Promise.race([on(e,n.signal),sn(e,t)]);return n.abort(),r},on=(e,t)=>new Promise(n=>{e.addEventListener(`volumechange`,()=>n(!0),{signal:t})}),sn=async(e,t)=>{for(let n=0;n<10;n++){if(e.volume===t)return!1;await ue(10)}return e.volume!==t},cn=/.*Version\/.*Safari\/.*/.test(_.navigator.userAgent),ln=(e=rn())=>_.matchMedia(`(display-mode: standalone)`).matches&&cn?!1:typeof e?.requestPictureInPicture==`function`,un=(e=rn())=>tn({documentElement:v,media:e}),dn=un(),fn=ln(),pn=!!_.WebKitPlaybackTargetAvailabilityEvent,mn=!!_.chrome,hn=e=>Kt(e.media,e=>[h.SUBTITLES,h.CAPTIONS].includes(e.kind)).sort((e,t)=>e.kind>=t.kind?1:-1),gn=e=>Kt(e.media,e=>e.mode===s.SHOWING&&[h.SUBTITLES,h.CAPTIONS].includes(e.kind)),_n=(e,t)=>{let n=hn(e),r=gn(e),i=!!r.length;if(n.length){if(t===!1||i&&t!==!0)Gt(s.DISABLED,n,r);else if(t===!0||!i&&t!==!1){let t=n[0],{options:i}=e;if(!i?.noSubtitlesLangPref){let e=_.localStorage.getItem(`media-chrome-pref-subtitles-lang`),r=e?[e,..._.navigator.languages]:_.navigator.languages,i=n.filter(e=>r.some(t=>e.language.toLowerCase().startsWith(t.split(`-`)[0]))).sort((e,t)=>r.findIndex(t=>e.language.toLowerCase().startsWith(t.split(`-`)[0]))-r.findIndex(e=>t.language.toLowerCase().startsWith(e.split(`-`)[0])));i[0]&&(t=i[0])}let{language:a,label:o,kind:c}=t;Gt(s.DISABLED,n,r),Gt(s.SHOWING,n,[{language:a,label:o,kind:c}])}}},vn=(e,t)=>e===t?!0:e==null||t==null||typeof e!=typeof t?!1:typeof e==`number`&&Number.isNaN(e)&&Number.isNaN(t)?!0:typeof e==`object`?Array.isArray(e)?yn(e,t):Object.entries(e).every(([e,n])=>e in t&&vn(n,t[e])):!1,yn=(e,t)=>{let n=Array.isArray(e),r=Array.isArray(t);return n===r?n||r?e.length===t.length&&e.every((e,n)=>vn(e,t[n])):!0:!1},bn=Object.values(u),xn,Sn=an().then(e=>(xn=e,xn)),Cn=async(...e)=>{await Promise.all(e.filter(e=>e).map(async e=>{if(!(`localName`in e&&e instanceof _.HTMLElement))return;let t=e.localName;if(!t.includes(`-`))return;let n=_.customElements.get(t);n&&e instanceof n||(await _.customElements.whenDefined(t),_.customElements.upgrade(e))}))},wn=new _.DOMParser,Tn=e=>e&&(wn.parseFromString(e,`text/html`).body.textContent||e),En={mediaError:{get(e,t){let{media:n}=e;if(t?.type!==`playing`)return n?.error},mediaEvents:[`emptied`,`error`,`playing`]},mediaErrorCode:{get(e,t){let{media:n}=e;if(t?.type!==`playing`)return n?.error?.code},mediaEvents:[`emptied`,`error`,`playing`]},mediaErrorMessage:{get(e,t){let{media:n}=e;if(t?.type!==`playing`)return n?.error?.message??``},mediaEvents:[`emptied`,`error`,`playing`]},mediaWidth:{get(e){let{media:t}=e;return t?.videoWidth??0},mediaEvents:[`resize`]},mediaHeight:{get(e){let{media:t}=e;return t?.videoHeight??0},mediaEvents:[`resize`]},mediaPaused:{get(e){let{media:t}=e;return t?.paused??!0},set(e,t){var n;let{media:r}=t;r&&(e?r.pause():(n=r.play())==null||n.catch(()=>{}))},mediaEvents:[`play`,`playing`,`pause`,`emptied`]},mediaHasPlayed:{get(e,t){let{media:n}=e;return n?t?t.type===`playing`:!n.paused:!1},mediaEvents:[`playing`,`emptied`]},mediaEnded:{get(e){let{media:t}=e;return t?.ended??!1},mediaEvents:[`seeked`,`ended`,`emptied`]},mediaPlaybackRate:{get(e){let{media:t}=e;return t?.playbackRate??1},set(e,t){let{media:n}=t;n&&Number.isFinite(+e)&&(n.playbackRate=+e)},mediaEvents:[`ratechange`,`loadstart`]},mediaMuted:{get(e){let{media:t}=e;return t?.muted??!1},set(e,t){let{media:n,options:{noMutedPref:r}={}}=t;if(n){n.muted=e;try{let t=_.localStorage.getItem(`media-chrome-pref-muted`)!==null,i=n.hasAttribute(`muted`);if(r){t&&_.localStorage.removeItem(`media-chrome-pref-muted`);return}if(i&&!t)return;_.localStorage.setItem(`media-chrome-pref-muted`,e?`true`:`false`)}catch(e){console.debug(`Error setting muted pref`,e)}}},mediaEvents:[`volumechange`],stateOwnersUpdateHandlers:[(e,t)=>{let{options:{noMutedPref:n}}=t,{media:r}=t;if(!(!r||r.muted||n))try{let n=_.localStorage.getItem(`media-chrome-pref-muted`)===`true`;En.mediaMuted.set(n,t),e(n)}catch(e){console.debug(`Error getting muted pref`,e)}}]},mediaLoop:{get(e){let{media:t}=e;return t?.loop},set(e,t){let{media:n}=t;n&&(n.loop=e)},mediaEvents:[`medialooprequest`]},mediaVolume:{get(e){let{media:t}=e;return t?.volume??1},set(e,t){let{media:n,options:{noVolumePref:r}={}}=t;if(n){try{e==null?_.localStorage.removeItem(`media-chrome-pref-volume`):!n.hasAttribute(`muted`)&&!r&&_.localStorage.setItem(`media-chrome-pref-volume`,e.toString())}catch(e){console.debug(`Error setting volume pref`,e)}Number.isFinite(+e)&&(n.volume=+e)}},mediaEvents:[`volumechange`],stateOwnersUpdateHandlers:[(e,t)=>{let{options:{noVolumePref:n}}=t;if(!n)try{let{media:n}=t;if(!n)return;let r=_.localStorage.getItem(`media-chrome-pref-volume`);if(r==null)return;En.mediaVolume.set(+r,t),e(+r)}catch(e){console.debug(`Error getting volume pref`,e)}}]},mediaVolumeLevel:{get(e){let{media:t}=e;return t?.volume===void 0?`high`:t.muted||t.volume===0?`off`:t.volume<.5?`low`:t.volume<.75?`medium`:`high`},mediaEvents:[`volumechange`]},mediaCurrentTime:{get(e){let{media:t}=e;return t?.currentTime??0},set(e,t){let{media:n}=t;n&&le(e)&&(n.currentTime=e)},mediaEvents:[`timeupdate`,`loadedmetadata`]},mediaDuration:{get(e){let{media:t,options:{defaultDuration:n}={}}=e;return n&&(!t||!t.duration||Number.isNaN(t.duration)||!Number.isFinite(t.duration))?n:Number.isFinite(t?.duration)?t.duration:NaN},mediaEvents:[`durationchange`,`loadedmetadata`,`emptied`]},mediaLoading:{get(e){let{media:t}=e;return t?.readyState<3},mediaEvents:[`waiting`,`playing`,`emptied`]},mediaSeekable:{get(e){let{media:t}=e;if(!t?.seekable?.length)return;let n=t.seekable.start(0),r=t.seekable.end(t.seekable.length-1);if(n||r)return[Number(n.toFixed(3)),Number(r.toFixed(3))]},mediaEvents:[`loadedmetadata`,`emptied`,`progress`,`seekablechange`]},mediaBuffered:{get(e){let{media:t}=e,n=t?.buffered??[];return Array.from(n).map((e,t)=>[Number(n.start(t).toFixed(3)),Number(n.end(t).toFixed(3))])},mediaEvents:[`progress`,`emptied`]},mediaStreamType:{get(e){let{media:t,options:{defaultStreamType:n}={}}=e,r=[u.LIVE,u.ON_DEMAND].includes(n)?n:void 0;if(!t)return r;let{streamType:i}=t;if(bn.includes(i))return i===u.UNKNOWN?r:i;let a=t.duration;return a===1/0?u.LIVE:Number.isFinite(a)?u.ON_DEMAND:r},mediaEvents:[`emptied`,`durationchange`,`loadedmetadata`,`streamtypechange`]},mediaTargetLiveWindow:{get(e){let{media:t}=e;if(!t)return NaN;let{targetLiveWindow:n}=t,r=En.mediaStreamType.get(e);return(n==null||Number.isNaN(n))&&r===u.LIVE?0:n},mediaEvents:[`emptied`,`durationchange`,`loadedmetadata`,`streamtypechange`,`targetlivewindowchange`]},mediaTimeIsLive:{get(e){let{media:t,options:{liveEdgeOffset:n=10}={}}=e;if(!t)return!1;if(typeof t.liveEdgeStart==`number`)return!Number.isNaN(t.liveEdgeStart)&&t.currentTime>=t.liveEdgeStart;if(En.mediaStreamType.get(e)!==u.LIVE)return!1;let r=t.seekable;if(!r)return!0;if(!r.length)return!1;let i=r.end(r.length-1)-n;return t.currentTime>=i},mediaEvents:[`playing`,`timeupdate`,`progress`,`waiting`,`emptied`]},mediaSubtitlesList:{get(e){return hn(e).map(({kind:e,label:t,language:n})=>({kind:e,label:t,language:n}))},mediaEvents:[`loadstart`],textTracksEvents:[`addtrack`,`removetrack`]},mediaSubtitlesShowing:{get(e){return gn(e).map(({kind:e,label:t,language:n})=>({kind:e,label:t,language:n}))},mediaEvents:[`loadstart`],textTracksEvents:[`addtrack`,`removetrack`,`change`],stateOwnersUpdateHandlers:[(e,t)=>{var n,r;let{media:i,options:a}=t;if(!i)return;let o=e=>{a.defaultSubtitles&&(!e||[h.CAPTIONS,h.SUBTITLES].includes(e?.track?.kind))&&_n(t,!0)};return i.addEventListener(`loadstart`,o),(n=i.textTracks)==null||n.addEventListener(`addtrack`,o),(r=i.textTracks)==null||r.addEventListener(`removetrack`,o),()=>{var e,t;i.removeEventListener(`loadstart`,o),(e=i.textTracks)==null||e.removeEventListener(`addtrack`,o),(t=i.textTracks)==null||t.removeEventListener(`removetrack`,o)}}]},mediaChaptersCues:{get(e){let{media:t}=e;if(!t)return[];let[n]=Kt(t,{kind:h.CHAPTERS});return Array.from(n?.cues??[]).map(({text:e,startTime:t,endTime:n})=>({text:Tn(e),startTime:t,endTime:n}))},mediaEvents:[`loadstart`,`loadedmetadata`],textTracksEvents:[`addtrack`,`removetrack`,`change`],stateOwnersUpdateHandlers:[(e,t)=>{let{media:n}=t;if(!n)return;let r=n.querySelector(`track[kind="chapters"][default][src]`),i=n.shadowRoot?.querySelector(`:is(video,audio) > track[kind="chapters"][default][src]`);return r?.addEventListener(`load`,e),i?.addEventListener(`load`,e),()=>{r?.removeEventListener(`load`,e),i?.removeEventListener(`load`,e)}}]},mediaIsPip:{get(e){let{media:t,documentElement:n}=e;if(!t||!n||!n.pictureInPictureElement)return!1;if(n.pictureInPictureElement===t)return!0;if(n.pictureInPictureElement instanceof HTMLMediaElement)return t.localName?.includes(`-`)?Re(t,n.pictureInPictureElement):!1;if(n.pictureInPictureElement.localName.includes(`-`)){let e=n.pictureInPictureElement.shadowRoot;for(;e?.pictureInPictureElement;){if(e.pictureInPictureElement===t)return!0;e=e.pictureInPictureElement?.shadowRoot}}return!1},set(e,t){let{media:n}=t;if(n){if(e){if(!v.pictureInPictureEnabled){console.warn(`MediaChrome: Picture-in-picture is not enabled`);return}if(!n.requestPictureInPicture){console.warn(`MediaChrome: The current media does not support picture-in-picture`);return}let e=()=>{console.warn(`MediaChrome: The media is not ready for picture-in-picture. It must have a readyState > 0.`)};n.requestPictureInPicture().catch(t=>{if(t.code===11){if(!n.src){console.warn(`MediaChrome: The media is not ready for picture-in-picture. It must have a src set.`);return}if(n.readyState===0&&n.preload===`none`){let t=()=>{n.removeEventListener(`loadedmetadata`,r),n.preload=`none`},r=()=>{n.requestPictureInPicture().catch(e),t()};n.addEventListener(`loadedmetadata`,r),n.preload=`metadata`,setTimeout(()=>{n.readyState===0&&e(),t()},1e3)}else throw t}else throw t})}else v.pictureInPictureElement&&v.exitPictureInPicture()}},mediaEvents:[`enterpictureinpicture`,`leavepictureinpicture`]},mediaRenditionList:{get(e){let{media:t}=e;return[...t?.videoRenditions??[]].map(e=>({...e}))},mediaEvents:[`emptied`,`loadstart`],videoRenditionsEvents:[`addrendition`,`removerendition`]},mediaRenditionSelected:{get(e){let{media:t}=e;return t?.videoRenditions?.[t.videoRenditions?.selectedIndex]?.id},set(e,t){let{media:n}=t;if(!n?.videoRenditions){console.warn(`MediaController: Rendition selection not supported by this media.`);return}let r=e,i=Array.prototype.findIndex.call(n.videoRenditions,e=>e.id==r);n.videoRenditions.selectedIndex!=i&&(n.videoRenditions.selectedIndex=i)},mediaEvents:[`emptied`],videoRenditionsEvents:[`addrendition`,`removerendition`,`change`]},mediaAudioTrackList:{get(e){let{media:t}=e;return[...t?.audioTracks??[]]},mediaEvents:[`emptied`,`loadstart`],audioTracksEvents:[`addtrack`,`removetrack`]},mediaAudioTrackEnabled:{get(e){let{media:t}=e;return[...t?.audioTracks??[]].find(e=>e.enabled)?.id},set(e,t){let{media:n}=t;if(!n?.audioTracks){console.warn(`MediaChrome: Audio track selection not supported by this media.`);return}let r=e;for(let e of n.audioTracks)e.enabled=r==e.id},mediaEvents:[`emptied`],audioTracksEvents:[`addtrack`,`removetrack`,`change`]},mediaIsFullscreen:{get(e){return $t(e)},set(e,t,n){var r;e?(Jt(t),n.detail&&!t.media?.inert&&((r=t.media)==null||r.focus())):Xt(t)},rootEvents:[`fullscreenchange`,`webkitfullscreenchange`],mediaEvents:[`webkitbeginfullscreen`,`webkitendfullscreen`,`webkitpresentationmodechanged`]},mediaIsCasting:{get(e){let{media:t}=e;return!t?.remote||t.remote?.state===`disconnected`?!1:t.remote.state===`connected`},set(e,t){let{media:n}=t;n&&(e&&n.remote?.state!==`disconnected`||(e||n.remote?.state===`connected`)&&(typeof n.remote.prompt==`function`?n.remote.prompt().catch(()=>{}):console.warn(`MediaChrome: Casting is not supported in this environment`)))},remoteEvents:[`connect`,`connecting`,`disconnect`]},mediaIsAirplaying:{get(){return!1},set(e,t){let{media:n}=t;n&&(n.webkitShowPlaybackTargetPicker&&_.WebKitPlaybackTargetAvailabilityEvent?n.webkitShowPlaybackTargetPicker():console.error(`MediaChrome: received a request to select AirPlay but AirPlay is not supported in this environment`))},mediaEvents:[`webkitcurrentplaybacktargetiswirelesschanged`]},mediaFullscreenUnavailable:{get(e){let{media:t}=e;if(!dn||!un(t))return d.UNSUPPORTED}},mediaPipUnavailable:{get(e){let{media:t}=e;if(!fn||!ln(t))return d.UNSUPPORTED;if(t?.disablePictureInPicture)return d.UNAVAILABLE}},mediaVolumeUnavailable:{get(e){let{media:t}=e;if(xn===!1||t?.volume==null)return d.UNSUPPORTED},stateOwnersUpdateHandlers:[e=>{xn??Sn.then(t=>e(t?void 0:d.UNSUPPORTED))}]},mediaCastUnavailable:{get(e,{availability:t=`not-available`}={}){let{media:n}=e;if(!mn||!n?.remote?.state)return d.UNSUPPORTED;if(t!=null&&t!==`available`)return d.UNAVAILABLE},stateOwnersUpdateHandlers:[(e,t)=>{var n;let{media:r}=t;if(r)return r.disableRemotePlayback||r.hasAttribute(`disableremoteplayback`)||(n=r?.remote)==null||n.watchAvailability(t=>{e({availability:t?`available`:`not-available`})}).catch(t=>{t.name===`NotSupportedError`?e({availability:null}):e({availability:`not-available`})}),()=>{var e;(e=r?.remote)==null||e.cancelWatchAvailability().catch(()=>{})}}]},mediaAirplayUnavailable:{get(e,t){if(!pn)return d.UNSUPPORTED;if(t?.availability===`not-available`)return d.UNAVAILABLE},mediaEvents:[`webkitplaybacktargetavailabilitychanged`],stateOwnersUpdateHandlers:[(e,t)=>{var n;let{media:r}=t;if(r)return r.disableRemotePlayback||r.hasAttribute(`disableremoteplayback`)||(n=r?.remote)==null||n.watchAvailability(t=>{e({availability:t?`available`:`not-available`})}).catch(t=>{t.name===`NotSupportedError`?e({availability:null}):e({availability:`not-available`})}),()=>{var e;(e=r?.remote)==null||e.cancelWatchAvailability().catch(()=>{})}}]},mediaRenditionUnavailable:{get(e){let{media:t}=e;if(!t?.videoRenditions)return d.UNSUPPORTED;if(!t.videoRenditions?.length)return d.UNAVAILABLE},mediaEvents:[`emptied`,`loadstart`],videoRenditionsEvents:[`addrendition`,`removerendition`]},mediaAudioTrackUnavailable:{get(e){let{media:t}=e;if(!t?.audioTracks)return d.UNSUPPORTED;if((t.audioTracks?.length??0)<=1)return d.UNAVAILABLE},mediaEvents:[`emptied`,`loadstart`],audioTracksEvents:[`addtrack`,`removetrack`]},mediaLang:{get(e){let{options:{mediaLang:t}={}}=e;return t??`en`}}},Dn={[f.MEDIA_PREVIEW_REQUEST](e,t,{detail:n}){let{media:r}=t,i=n??void 0,a,o;if(r&&i!=null){let[e]=Kt(r,{kind:h.METADATA,label:`thumbnails`}),t=Array.prototype.find.call(e?.cues??[],(e,t,n)=>t===0?e.endTime>i:t===n.length-1?e.startTime<=i:e.startTime<=i&&e.endTime>i);if(t){let e=/'^(?:[a-z]+:)?\/\//i.test(t.text)?void 0:r?.querySelector(`track[label="thumbnails"]`)?.src,n=new URL(t.text,e);o=new URLSearchParams(n.hash).get(`#xywh`).split(`,`).map(e=>+e),a=n.href}}let s=e.mediaDuration.get(t),c=e.mediaChaptersCues.get(t).find((e,t,n)=>t===n.length-1&&s===e.endTime?e.startTime<=i&&e.endTime>=i:e.startTime<=i&&e.endTime>i)?.text;return n!=null&&c==null&&(c=``),{mediaPreviewTime:i,mediaPreviewImage:a,mediaPreviewCoords:o,mediaPreviewChapter:c}},[f.MEDIA_PAUSE_REQUEST](e,t){e.mediaPaused.set(!0,t)},[f.MEDIA_PLAY_REQUEST](e,t){let n=e.mediaStreamType.get(t)===u.LIVE,r=!t.options?.noAutoSeekToLive,i=e.mediaTargetLiveWindow.get(t)>0;if(n&&r&&!i){let n=e.mediaSeekable.get(t)?.[1];if(n){let r=n-(t.options?.seekToLiveOffset??0);e.mediaCurrentTime.set(r,t)}}e.mediaPaused.set(!1,t)},[f.MEDIA_PLAYBACK_RATE_REQUEST](e,t,{detail:n}){let r=n;e.mediaPlaybackRate.set(r,t)},[f.MEDIA_MUTE_REQUEST](e,t){e.mediaMuted.set(!0,t)},[f.MEDIA_UNMUTE_REQUEST](e,t){e.mediaVolume.get(t)||e.mediaVolume.set(.25,t),e.mediaMuted.set(!1,t)},[f.MEDIA_LOOP_REQUEST](e,t,{detail:n}){let r=!!n;return e.mediaLoop.set(r,t),{mediaLoop:r}},[f.MEDIA_VOLUME_REQUEST](e,t,{detail:n}){let r=n;r&&e.mediaMuted.get(t)&&e.mediaMuted.set(!1,t),e.mediaVolume.set(r,t)},[f.MEDIA_SEEK_REQUEST](e,t,{detail:n}){let r=n;e.mediaCurrentTime.set(r,t)},[f.MEDIA_SEEK_TO_LIVE_REQUEST](e,t){let n=e.mediaSeekable.get(t)?.[1];if(Number.isNaN(Number(n)))return;let r=n-(t.options?.seekToLiveOffset??0);e.mediaCurrentTime.set(r,t)},[f.MEDIA_SHOW_SUBTITLES_REQUEST](e,t,{detail:n}){let{options:r}=t,i=hn(t),a=Bt(n),o=a[0]?.language;o&&!r.noSubtitlesLangPref&&_.localStorage.setItem(`media-chrome-pref-subtitles-lang`,o),Gt(s.SHOWING,i,a)},[f.MEDIA_DISABLE_SUBTITLES_REQUEST](e,t,{detail:n}){let r=hn(t),i=n??[];Gt(s.DISABLED,r,i)},[f.MEDIA_TOGGLE_SUBTITLES_REQUEST](e,t,{detail:n}){_n(t,n)},[f.MEDIA_RENDITION_REQUEST](e,t,{detail:n}){let r=n;e.mediaRenditionSelected.set(r,t)},[f.MEDIA_AUDIO_TRACK_REQUEST](e,t,{detail:n}){let r=n;e.mediaAudioTrackEnabled.set(r,t)},[f.MEDIA_ENTER_PIP_REQUEST](e,t){e.mediaIsFullscreen.get(t)&&e.mediaIsFullscreen.set(!1,t),e.mediaIsPip.set(!0,t)},[f.MEDIA_EXIT_PIP_REQUEST](e,t){e.mediaIsPip.set(!1,t)},[f.MEDIA_ENTER_FULLSCREEN_REQUEST](e,t,n){e.mediaIsPip.get(t)&&e.mediaIsPip.set(!1,t),e.mediaIsFullscreen.set(!0,t,n)},[f.MEDIA_EXIT_FULLSCREEN_REQUEST](e,t){e.mediaIsFullscreen.set(!1,t)},[f.MEDIA_ENTER_CAST_REQUEST](e,t){e.mediaIsFullscreen.get(t)&&e.mediaIsFullscreen.set(!1,t),e.mediaIsCasting.set(!0,t)},[f.MEDIA_EXIT_CAST_REQUEST](e,t){e.mediaIsCasting.set(!1,t)},[f.MEDIA_AIRPLAY_REQUEST](e,t){e.mediaIsAirplaying.set(!0,t)}},On=({media:e,fullscreenElement:t,documentElement:n,stateMediator:r=En,requestMap:i=Dn,options:a={},monitorStateOwnersOnlyWithSubscriptions:o=!0})=>{let s=[],c={options:{...a}},l=Object.freeze({mediaPreviewTime:void 0,mediaPreviewImage:void 0,mediaPreviewCoords:void 0,mediaPreviewChapter:void 0}),u=e=>{e!=null&&(vn(e,l)||(l=Object.freeze({...l,...e}),s.forEach(e=>e(l))))},d=()=>{let e=Object.entries(r).reduce((e,[t,{get:n}])=>(e[t]=n(c),e),{});u(e)},f={},p,m=async(e,t)=>{let n=!!p;if(p={...c,...p??{},...e},n)return;await Cn(...Object.values(e));let i=s.length>0&&t===0&&o,a=c.media!==p.media,l=c.media?.textTracks!==p.media?.textTracks,m=c.media?.videoRenditions!==p.media?.videoRenditions,ee=c.media?.audioTracks!==p.media?.audioTracks,h=c.media?.remote!==p.media?.remote,te=c.documentElement!==p.documentElement,ne=!!c.media&&(a||i),re=!!c.media?.textTracks&&(l||i),ie=!!c.media?.videoRenditions&&(m||i),ae=!!c.media?.audioTracks&&(ee||i),oe=!!c.media?.remote&&(h||i),se=!!c.documentElement&&(te||i),ce=ne||re||ie||ae||oe||se,le=s.length===0&&t===1&&o,ue=!!p.media&&(a||le),de=!!p.media?.textTracks&&(l||le),fe=!!p.media?.videoRenditions&&(m||le),pe=!!p.media?.audioTracks&&(ee||le),me=!!p.media?.remote&&(h||le),he=!!p.documentElement&&(te||le),g=ue||de||fe||pe||me||he;ce||g?(Object.entries(r).forEach(([e,{get:t,mediaEvents:n=[],textTracksEvents:r=[],videoRenditionsEvents:i=[],audioTracksEvents:a=[],remoteEvents:o=[],rootEvents:s=[],stateOwnersUpdateHandlers:l=[]}])=>{f[e]||(f[e]={});let d=n=>{let r=t(c,n);u({[e]:r})},m;m=f[e].mediaEvents,n.forEach(t=>{m&&ne&&(c.media.removeEventListener(t,m),f[e].mediaEvents=void 0),ue&&(p.media.addEventListener(t,d),f[e].mediaEvents=d)}),m=f[e].textTracksEvents,r.forEach(t=>{var n,r;m&&re&&((n=c.media.textTracks)==null||n.removeEventListener(t,m),f[e].textTracksEvents=void 0),de&&((r=p.media.textTracks)==null||r.addEventListener(t,d),f[e].textTracksEvents=d)}),m=f[e].videoRenditionsEvents,i.forEach(t=>{var n,r;m&&ie&&((n=c.media.videoRenditions)==null||n.removeEventListener(t,m),f[e].videoRenditionsEvents=void 0),fe&&((r=p.media.videoRenditions)==null||r.addEventListener(t,d),f[e].videoRenditionsEvents=d)}),m=f[e].audioTracksEvents,a.forEach(t=>{var n,r;m&&ae&&((n=c.media.audioTracks)==null||n.removeEventListener(t,m),f[e].audioTracksEvents=void 0),pe&&((r=p.media.audioTracks)==null||r.addEventListener(t,d),f[e].audioTracksEvents=d)}),m=f[e].remoteEvents,o.forEach(t=>{var n,r;m&&oe&&((n=c.media.remote)==null||n.removeEventListener(t,m),f[e].remoteEvents=void 0),me&&((r=p.media.remote)==null||r.addEventListener(t,d),f[e].remoteEvents=d)}),m=f[e].rootEvents,s.forEach(t=>{m&&se&&(c.documentElement.removeEventListener(t,m),f[e].rootEvents=void 0),he&&(p.documentElement.addEventListener(t,d),f[e].rootEvents=d)});let ee=f[e].stateOwnersUpdateHandlers;if(ee&&ce&&(Array.isArray(ee)?ee:[ee]).forEach(e=>{typeof e==`function`&&e()}),g){let t=l.map(e=>e(d,p)).filter(e=>typeof e==`function`);f[e].stateOwnersUpdateHandlers=t.length===1?t[0]:t}else ce&&(f[e].stateOwnersUpdateHandlers=void 0)}),Object.entries(p).forEach(([e,t])=>{c[e]=t}),d(),p=void 0):(Object.entries(p).forEach(([e,t])=>{c[e]=t}),d(),p=void 0)};return m({media:e,fullscreenElement:t,documentElement:n,options:a}),{dispatch(e){let{type:t,detail:n}=e;i[t]&&l.mediaErrorCode==null?u(i[t](r,c,e)):t===`mediaelementchangerequest`?m({media:n}):t===`fullscreenelementchangerequest`?m({fullscreenElement:n}):t===`documentelementchangerequest`?m({documentElement:n}):t===`optionschangerequest`&&(Object.entries(n??{}).forEach(([e,t])=>{c.options[e]=t}),d())},getState(){return l},subscribe(e){return m({},s.length+1),s.push(e),e(l),()=>{let t=s.indexOf(e);t>=0&&(m({},s.length-1),s.splice(t,1))}}}},kn=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},F=(e,t,n)=>(kn(e,t,`read from private field`),n?n.call(e):t.get(e)),I=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},L=(e,t,n,r)=>(kn(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),An=(e,t,n)=>(kn(e,t,`access private method`),n),jn,Mn,R,Nn,Pn,Fn,In,Ln,Rn,zn,Bn,Vn,Hn,Un,Wn,Gn=[`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`,`Enter`,` `,`f`,`m`,`k`,`c`,`l`,`j`,`>`,`<`,`p`],Kn=10,qn=.025,Jn=.25,Yn=.25,Xn=2,z={DEFAULT_SUBTITLES:`defaultsubtitles`,DEFAULT_STREAM_TYPE:`defaultstreamtype`,DEFAULT_DURATION:`defaultduration`,FULLSCREEN_ELEMENT:`fullscreenelement`,HOTKEYS:`hotkeys`,KEYBOARD_BACKWARD_SEEK_OFFSET:`keyboardbackwardseekoffset`,KEYBOARD_FORWARD_SEEK_OFFSET:`keyboardforwardseekoffset`,KEYBOARD_DOWN_VOLUME_STEP:`keyboarddownvolumestep`,KEYBOARD_UP_VOLUME_STEP:`keyboardupvolumestep`,KEYS_USED:`keysused`,LANG:`lang`,LOOP:`loop`,LIVE_EDGE_OFFSET:`liveedgeoffset`,NO_AUTO_SEEK_TO_LIVE:`noautoseektolive`,NO_DEFAULT_STORE:`nodefaultstore`,NO_HOTKEYS:`nohotkeys`,NO_MUTED_PREF:`nomutedpref`,NO_SUBTITLES_LANG_PREF:`nosubtitleslangpref`,NO_VOLUME_PREF:`novolumepref`,SEEK_TO_LIVE_OFFSET:`seektoliveoffset`},Zn=class extends Tt{constructor(){super(),I(this,Rn),I(this,Vn),I(this,Un),this.mediaStateReceivers=[],this.associatedElementSubscriptions=new Map,I(this,jn,new It(this,z.HOTKEYS)),I(this,Mn,void 0),I(this,R,void 0),I(this,Nn,null),I(this,Pn,void 0),I(this,Fn,void 0),I(this,In,e=>{var t;(t=F(this,R))==null||t.dispatch(e)}),I(this,Ln,void 0),I(this,Bn,e=>{let{key:t,shiftKey:n}=e;n&&(t===`/`||t===`?`)||Gn.includes(t)?this.keyboardShortcutHandler(e):this.removeEventListener(`keyup`,F(this,Bn))}),this.associateElement(this);let e={};L(this,Pn,t=>{Object.entries(t).forEach(([t,n])=>{if(t in e&&e[t]===n)return;this.propagateMediaState(t,n);let r=t.toLowerCase(),i=new _.CustomEvent(ee[r],{composed:!0,detail:n});this.dispatchEvent(i)}),e=t})}static get observedAttributes(){return super.observedAttributes.concat(z.NO_HOTKEYS,z.HOTKEYS,z.DEFAULT_STREAM_TYPE,z.DEFAULT_SUBTITLES,z.DEFAULT_DURATION,z.NO_MUTED_PREF,z.NO_VOLUME_PREF,z.LANG,z.LOOP,z.LIVE_EDGE_OFFSET,z.SEEK_TO_LIVE_OFFSET,z.NO_AUTO_SEEK_TO_LIVE)}get mediaStore(){return F(this,R)}set mediaStore(e){var t;F(this,R)&&((t=F(this,Fn))==null||t.call(this),L(this,Fn,void 0)),L(this,R,e),!F(this,R)&&!this.hasAttribute(z.NO_DEFAULT_STORE)?An(this,Rn,zn).call(this):L(this,Fn,F(this,R)?.subscribe(F(this,Pn)))}get fullscreenElement(){return F(this,Mn)??this}set fullscreenElement(e){var t;this.hasAttribute(z.FULLSCREEN_ELEMENT)&&this.removeAttribute(z.FULLSCREEN_ELEMENT),L(this,Mn,e),(t=F(this,R))==null||t.dispatch({type:`fullscreenelementchangerequest`,detail:this.fullscreenElement})}get defaultSubtitles(){return C(this,z.DEFAULT_SUBTITLES)}set defaultSubtitles(e){w(this,z.DEFAULT_SUBTITLES,e)}get defaultStreamType(){return T(this,z.DEFAULT_STREAM_TYPE)}set defaultStreamType(e){E(this,z.DEFAULT_STREAM_TYPE,e)}get defaultDuration(){return x(this,z.DEFAULT_DURATION)}set defaultDuration(e){S(this,z.DEFAULT_DURATION,e)}get noHotkeys(){return C(this,z.NO_HOTKEYS)}set noHotkeys(e){w(this,z.NO_HOTKEYS,e)}get keysUsed(){return T(this,z.KEYS_USED)}set keysUsed(e){E(this,z.KEYS_USED,e)}get liveEdgeOffset(){return x(this,z.LIVE_EDGE_OFFSET)}set liveEdgeOffset(e){S(this,z.LIVE_EDGE_OFFSET,e)}get noAutoSeekToLive(){return C(this,z.NO_AUTO_SEEK_TO_LIVE)}set noAutoSeekToLive(e){w(this,z.NO_AUTO_SEEK_TO_LIVE,e)}get noVolumePref(){return C(this,z.NO_VOLUME_PREF)}set noVolumePref(e){w(this,z.NO_VOLUME_PREF,e)}get noMutedPref(){return C(this,z.NO_MUTED_PREF)}set noMutedPref(e){w(this,z.NO_MUTED_PREF,e)}get noSubtitlesLangPref(){return C(this,z.NO_SUBTITLES_LANG_PREF)}set noSubtitlesLangPref(e){w(this,z.NO_SUBTITLES_LANG_PREF,e)}get noDefaultStore(){return C(this,z.NO_DEFAULT_STORE)}set noDefaultStore(e){w(this,z.NO_DEFAULT_STORE,e)}get resolvedLang(){return he()}attributeChangedCallback(e,t,n){var r,i,a,o,s,c,l,u,d,p;if(super.attributeChangedCallback(e,t,n),e===z.NO_HOTKEYS)n!==t&&n===``?(this.hasAttribute(z.HOTKEYS)&&console.warn("Media Chrome: Both `hotkeys` and `nohotkeys` have been set. All hotkeys will be disabled."),this.disableHotkeys()):n!==t&&n===null&&this.enableHotkeys();else if(e===z.HOTKEYS)F(this,jn).value=n;else if(e===z.DEFAULT_SUBTITLES&&n!==t)(r=F(this,R))==null||r.dispatch({type:`optionschangerequest`,detail:{defaultSubtitles:this.hasAttribute(z.DEFAULT_SUBTITLES)}});else if(e===z.DEFAULT_STREAM_TYPE)(i=F(this,R))==null||i.dispatch({type:`optionschangerequest`,detail:{defaultStreamType:this.getAttribute(z.DEFAULT_STREAM_TYPE)??void 0}});else if(e===z.LIVE_EDGE_OFFSET&&n!==t)(a=F(this,R))==null||a.dispatch({type:`optionschangerequest`,detail:{liveEdgeOffset:this.hasAttribute(z.LIVE_EDGE_OFFSET)?+this.getAttribute(z.LIVE_EDGE_OFFSET):void 0,seekToLiveOffset:this.hasAttribute(z.SEEK_TO_LIVE_OFFSET)?+this.getAttribute(z.SEEK_TO_LIVE_OFFSET):this.hasAttribute(z.LIVE_EDGE_OFFSET)?+this.getAttribute(z.LIVE_EDGE_OFFSET):void 0}});else if(e===z.SEEK_TO_LIVE_OFFSET&&n!==t)(o=F(this,R))==null||o.dispatch({type:`optionschangerequest`,detail:{seekToLiveOffset:this.hasAttribute(z.SEEK_TO_LIVE_OFFSET)?+this.getAttribute(z.SEEK_TO_LIVE_OFFSET):this.hasAttribute(z.LIVE_EDGE_OFFSET)?+this.getAttribute(z.LIVE_EDGE_OFFSET):void 0}});else if(e===z.NO_AUTO_SEEK_TO_LIVE)(s=F(this,R))==null||s.dispatch({type:`optionschangerequest`,detail:{noAutoSeekToLive:this.hasAttribute(z.NO_AUTO_SEEK_TO_LIVE)}});else if(e===z.FULLSCREEN_ELEMENT){let e=n?this.getRootNode()?.getElementById(n):void 0;L(this,Mn,e),(c=F(this,R))==null||c.dispatch({type:`fullscreenelementchangerequest`,detail:this.fullscreenElement})}else e===z.LANG&&n!==t?(pe(n),(l=F(this,R))==null||l.dispatch({type:`optionschangerequest`,detail:{mediaLang:n}})):e===z.LOOP&&n!==t?(u=F(this,R))==null||u.dispatch({type:f.MEDIA_LOOP_REQUEST,detail:n!=null}):e===z.NO_VOLUME_PREF&&n!==t?(d=F(this,R))==null||d.dispatch({type:`optionschangerequest`,detail:{noVolumePref:this.hasAttribute(z.NO_VOLUME_PREF)}}):e===z.NO_MUTED_PREF&&n!==t&&((p=F(this,R))==null||p.dispatch({type:`optionschangerequest`,detail:{noMutedPref:this.hasAttribute(z.NO_MUTED_PREF)}}))}connectedCallback(){var e,t;this.associateElement(this),!F(this,R)&&!this.hasAttribute(z.NO_DEFAULT_STORE)&&An(this,Rn,zn).call(this),(e=F(this,R))==null||e.dispatch({type:`documentelementchangerequest`,detail:v}),(t=F(this,R))==null||t.dispatch({type:`fullscreenelementchangerequest`,detail:this.fullscreenElement}),super.connectedCallback(),F(this,R)&&!F(this,Fn)&&L(this,Fn,F(this,R)?.subscribe(F(this,Pn))),F(this,Ln)!==void 0&&F(this,R)&&this.media&&setTimeout(()=>{var e;this.media?.textTracks?.length&&((e=F(this,R))==null||e.dispatch({type:f.MEDIA_TOGGLE_SUBTITLES_REQUEST,detail:F(this,Ln)}))},0),this.hasAttribute(z.NO_HOTKEYS)?this.disableHotkeys():this.enableHotkeys()}disconnectedCallback(){var e,t,n,r,i;if((e=super.disconnectedCallback)==null||e.call(this),this.disableHotkeys(),F(this,R)){let e=F(this,R).getState();L(this,Ln,!!e.mediaSubtitlesShowing?.length),(t=F(this,R))==null||t.dispatch({type:`fullscreenelementchangerequest`,detail:void 0}),(n=F(this,R))==null||n.dispatch({type:`documentelementchangerequest`,detail:void 0}),(r=F(this,R))==null||r.dispatch({type:f.MEDIA_TOGGLE_SUBTITLES_REQUEST,detail:!1})}F(this,Fn)&&((i=F(this,Fn))==null||i.call(this),L(this,Fn,void 0)),this.unassociateElement(this),F(this,Nn)&&(F(this,Nn).remove(),L(this,Nn,null))}mediaSetCallback(e){var t;super.mediaSetCallback(e),(t=F(this,R))==null||t.dispatch({type:`mediaelementchangerequest`,detail:e}),e.hasAttribute(`tabindex`)||(e.tabIndex=-1)}mediaUnsetCallback(e){var t;super.mediaUnsetCallback(e),(t=F(this,R))==null||t.dispatch({type:`mediaelementchangerequest`,detail:void 0})}propagateMediaState(e,t){cr(this.mediaStateReceivers,e,t)}associateElement(e){if(!e)return;let{associatedElementSubscriptions:t}=this;if(t.has(e))return;let n=lr(e,this.registerMediaStateReceiver.bind(this),this.unregisterMediaStateReceiver.bind(this));Object.values(f).forEach(t=>{e.addEventListener(t,F(this,In))}),t.set(e,n)}unassociateElement(e){if(!e)return;let{associatedElementSubscriptions:t}=this;t.has(e)&&(t.get(e)(),t.delete(e),Object.values(f).forEach(t=>{e.removeEventListener(t,F(this,In))}))}registerMediaStateReceiver(e){if(!e)return;let t=this.mediaStateReceivers;t.indexOf(e)>-1||(t.push(e),F(this,R)&&Object.entries(F(this,R).getState()).forEach(([t,n])=>{cr([e],t,n)}))}unregisterMediaStateReceiver(e){let t=this.mediaStateReceivers,n=t.indexOf(e);n<0||t.splice(n,1)}enableHotkeys(){this.addEventListener(`keydown`,An(this,Vn,Hn))}disableHotkeys(){this.removeEventListener(`keydown`,An(this,Vn,Hn)),this.removeEventListener(`keyup`,F(this,Bn))}get hotkeys(){return F(this,jn)}set hotkeys(e){E(this,z.HOTKEYS,e)}keyboardShortcutHandler(e){let t=e.target;if((t.getAttribute(z.KEYS_USED)?.split(` `)??t?.keysUsed??[]).map(e=>e===`Space`?` `:e).filter(Boolean).includes(e.key))return;let n,r,i;if(!F(this,jn).contains(`no${e.key.toLowerCase()}`)&&!(e.key===` `&&F(this,jn).contains(`nospace`))&&(!e.shiftKey||e.key!==`/`&&e.key!==`?`||!F(this,jn).contains(`noshift+/`)))switch(e.key){case` `:case`k`:n=F(this,R).getState().mediaPaused?f.MEDIA_PLAY_REQUEST:f.MEDIA_PAUSE_REQUEST,this.dispatchEvent(new _.CustomEvent(n,{composed:!0,bubbles:!0}));break;case`m`:n=this.mediaStore.getState().mediaVolumeLevel===`off`?f.MEDIA_UNMUTE_REQUEST:f.MEDIA_MUTE_REQUEST,this.dispatchEvent(new _.CustomEvent(n,{composed:!0,bubbles:!0}));break;case`f`:n=this.mediaStore.getState().mediaIsFullscreen?f.MEDIA_EXIT_FULLSCREEN_REQUEST:f.MEDIA_ENTER_FULLSCREEN_REQUEST,this.dispatchEvent(new _.CustomEvent(n,{composed:!0,bubbles:!0}));break;case`c`:this.dispatchEvent(new _.CustomEvent(f.MEDIA_TOGGLE_SUBTITLES_REQUEST,{composed:!0,bubbles:!0}));break;case`ArrowLeft`:case`j`:{let e=this.hasAttribute(z.KEYBOARD_BACKWARD_SEEK_OFFSET)?+this.getAttribute(z.KEYBOARD_BACKWARD_SEEK_OFFSET):Kn;r=Math.max((this.mediaStore.getState().mediaCurrentTime??0)-e,0),i=new _.CustomEvent(f.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:r}),this.dispatchEvent(i);break}case`ArrowRight`:case`l`:{let e=this.hasAttribute(z.KEYBOARD_FORWARD_SEEK_OFFSET)?+this.getAttribute(z.KEYBOARD_FORWARD_SEEK_OFFSET):Kn;r=Math.max((this.mediaStore.getState().mediaCurrentTime??0)+e,0),i=new _.CustomEvent(f.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:r}),this.dispatchEvent(i);break}case`ArrowUp`:{let e=this.hasAttribute(z.KEYBOARD_UP_VOLUME_STEP)?+this.getAttribute(z.KEYBOARD_UP_VOLUME_STEP):qn;r=Math.min((this.mediaStore.getState().mediaVolume??1)+e,1),i=new _.CustomEvent(f.MEDIA_VOLUME_REQUEST,{composed:!0,bubbles:!0,detail:r}),this.dispatchEvent(i);break}case`ArrowDown`:{let e=this.hasAttribute(z.KEYBOARD_DOWN_VOLUME_STEP)?+this.getAttribute(z.KEYBOARD_DOWN_VOLUME_STEP):qn;r=Math.max((this.mediaStore.getState().mediaVolume??1)-e,0),i=new _.CustomEvent(f.MEDIA_VOLUME_REQUEST,{composed:!0,bubbles:!0,detail:r}),this.dispatchEvent(i);break}case`<`:{let e=this.mediaStore.getState().mediaPlaybackRate??1;r=Math.max(e-Jn,Yn).toFixed(2),i=new _.CustomEvent(f.MEDIA_PLAYBACK_RATE_REQUEST,{composed:!0,bubbles:!0,detail:r}),this.dispatchEvent(i);break}case`>`:{let e=this.mediaStore.getState().mediaPlaybackRate??1;r=Math.min(e+Jn,Xn).toFixed(2),i=new _.CustomEvent(f.MEDIA_PLAYBACK_RATE_REQUEST,{composed:!0,bubbles:!0,detail:r}),this.dispatchEvent(i);break}case`/`:case`?`:e.shiftKey&&An(this,Un,Wn).call(this);break;case`p`:n=this.mediaStore.getState().mediaIsPip?f.MEDIA_EXIT_PIP_REQUEST:f.MEDIA_ENTER_PIP_REQUEST,i=new _.CustomEvent(n,{composed:!0,bubbles:!0}),this.dispatchEvent(i)}}};jn=new WeakMap,Mn=new WeakMap,R=new WeakMap,Nn=new WeakMap,Pn=new WeakMap,Fn=new WeakMap,In=new WeakMap,Ln=new WeakMap,Rn=new WeakSet,zn=function(){this.mediaStore=On({media:this.media,fullscreenElement:this.fullscreenElement,options:{defaultSubtitles:this.hasAttribute(z.DEFAULT_SUBTITLES),defaultDuration:this.hasAttribute(z.DEFAULT_DURATION)?+this.getAttribute(z.DEFAULT_DURATION):void 0,defaultStreamType:this.getAttribute(z.DEFAULT_STREAM_TYPE)??void 0,liveEdgeOffset:this.hasAttribute(z.LIVE_EDGE_OFFSET)?+this.getAttribute(z.LIVE_EDGE_OFFSET):void 0,seekToLiveOffset:this.hasAttribute(z.SEEK_TO_LIVE_OFFSET)?+this.getAttribute(z.SEEK_TO_LIVE_OFFSET):this.hasAttribute(z.LIVE_EDGE_OFFSET)?+this.getAttribute(z.LIVE_EDGE_OFFSET):void 0,noAutoSeekToLive:this.hasAttribute(z.NO_AUTO_SEEK_TO_LIVE),noVolumePref:this.hasAttribute(z.NO_VOLUME_PREF),noMutedPref:this.hasAttribute(z.NO_MUTED_PREF),noSubtitlesLangPref:this.hasAttribute(z.NO_SUBTITLES_LANG_PREF)}})},Bn=new WeakMap,Vn=new WeakSet,Hn=function(e){let{metaKey:t,altKey:n,key:r,shiftKey:i}=e,a=i&&(r===`/`||r===`?`);if(a&&F(this,Nn)?.open||t||n||!a&&!Gn.includes(r)){this.removeEventListener(`keyup`,F(this,Bn));return}let o=e.target,s=o instanceof HTMLElement&&(o.tagName.toLowerCase()===`media-volume-range`||o.tagName.toLowerCase()===`media-time-range`);[` `,`ArrowLeft`,`ArrowRight`,`ArrowUp`,`ArrowDown`].includes(r)&&!(F(this,jn).contains(`no${r.toLowerCase()}`)||r===` `&&F(this,jn).contains(`nospace`))&&!s&&e.preventDefault(),this.addEventListener(`keyup`,F(this,Bn),{once:!0})},Un=new WeakSet,Wn=function(){F(this,Nn)||(L(this,Nn,v.createElement(`media-keyboard-shortcuts-dialog`)),this.appendChild(F(this,Nn))),F(this,Nn).open=!0};var Qn=Object.values(a),$n=Object.values(m),er=e=>{var t;let{observedAttributes:n}=e.constructor;!n&&e.nodeName?.includes(`-`)&&(_.customElements.upgrade(e),{observedAttributes:n}=e.constructor);let r=((t=(e?.getAttribute)?.call(e,l.MEDIA_CHROME_ATTRIBUTES))?.split)?.call(t,/\s+/);return Array.isArray(n||r)?(n||r).filter(e=>Qn.includes(e)):[]},tr=e=>(e.nodeName?.includes(`-`)&&_.customElements.get(e.nodeName?.toLowerCase())&&!(e instanceof _.customElements.get(e.nodeName.toLowerCase()))&&_.customElements.upgrade(e),$n.some(t=>t in e)),nr=e=>tr(e)||!!er(e).length,rr=e=>(e?.join)?.call(e,`:`),ir={[a.MEDIA_SUBTITLES_LIST]:Ht,[a.MEDIA_SUBTITLES_SHOWING]:Ht,[a.MEDIA_SEEKABLE]:rr,[a.MEDIA_BUFFERED]:e=>e?.map(rr).join(` `),[a.MEDIA_PREVIEW_COORDS]:e=>e?.join(` `),[a.MEDIA_RENDITION_LIST]:ae,[a.MEDIA_AUDIO_TRACK_LIST]:se},ar=async(e,t,n)=>{if(e.isConnected||await ue(0),typeof n==`boolean`||n==null)return w(e,t,n);if(typeof n==`number`)return S(e,t,n);if(typeof n==`string`)return E(e,t,n);if(Array.isArray(n)&&!n.length)return e.removeAttribute(t);let r=ir[t]?.call(ir,n)??n;return e.setAttribute(t,r)},or=e=>!!e.closest?.call(e,`*[slot="media"]`),sr=(e,t)=>{if(or(e))return;let n=(e,t)=>{nr(e)&&t(e);let{children:n=[]}=e??{},r=e?.shadowRoot?.children??[];[...n,...r].forEach(e=>sr(e,t))},r=e?.nodeName.toLowerCase();r.includes(`-`)&&!nr(e)?_.customElements.whenDefined(r).then(()=>{n(e,t)}):n(e,t)},cr=(e,t,n)=>{e.forEach(e=>{if(t in e){e[t]=n;return}let r=er(e),i=t.toLowerCase();r.includes(i)&&ar(e,i,n)})},lr=(e,t,n)=>{sr(e,t);let r=e=>{t(e?.composedPath()[0]??e.target)},i=e=>{n(e?.composedPath()[0]??e.target)};e.addEventListener(f.REGISTER_MEDIA_STATE_RECEIVER,r),e.addEventListener(f.UNREGISTER_MEDIA_STATE_RECEIVER,i);let a=e=>{e.forEach(e=>{let{addedNodes:r=[],removedNodes:i=[],type:a,target:o,attributeName:s}=e;a===`childList`?(Array.prototype.forEach.call(r,e=>sr(e,t)),Array.prototype.forEach.call(i,e=>sr(e,n))):a===`attributes`&&s===l.MEDIA_CHROME_ATTRIBUTES&&(nr(o)?t(o):n(o))})},o=[],s=e=>{let r=e.target;r.name!==`media`&&(o.forEach(e=>sr(e,n)),o=[...r.assignedElements({flatten:!0})],o.forEach(e=>sr(e,t)))};e.addEventListener(`slotchange`,s);let c=new MutationObserver(a);return c.observe(e,{childList:!0,attributes:!0,subtree:!0}),()=>{sr(e,n),e.removeEventListener(`slotchange`,s),c.disconnect(),e.removeEventListener(f.REGISTER_MEDIA_STATE_RECEIVER,r),e.removeEventListener(f.UNREGISTER_MEDIA_STATE_RECEIVER,i)}};_.customElements.get(`media-controller`)||_.customElements.define(`media-controller`,Zn);var ur=Zn,dr={PLACEMENT:`placement`,BOUNDS:`bounds`},fr=class extends _.HTMLElement{constructor(){if(super(),this.updateXOffset=()=>{if(!He(this,{checkOpacity:!1,checkVisibilityCSS:!1}))return;let e=this.placement;if(e===`left`||e===`right`){this.style.removeProperty(`--media-tooltip-offset-x`);return}let t=getComputedStyle(this),n=ze(this,`#`+this.bounds)??Ne(this);if(!n)return;let{x:r,width:i}=n.getBoundingClientRect(),{x:a,width:o}=this.getBoundingClientRect(),s=a+o,c=r+i,l=t.getPropertyValue(`--media-tooltip-offset-x`),u=l?parseFloat(l.replace(`px`,``)):0,d=t.getPropertyValue(`--media-tooltip-container-margin`),f=d?parseFloat(d.replace(`px`,``)):0,p=a-r+u-f,m=s-c+u+f;p<0?this.style.setProperty(`--media-tooltip-offset-x`,`${p}px`):m>0?this.style.setProperty(`--media-tooltip-offset-x`,`${m}px`):this.style.removeProperty(`--media-tooltip-offset-x`)},!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}if(this.arrowEl=this.shadowRoot.querySelector(`#arrow`),Object.prototype.hasOwnProperty.call(this,`placement`)){let e=this.placement;delete this.placement,this.placement=e}}static get observedAttributes(){return[dr.PLACEMENT,dr.BOUNDS]}get placement(){return T(this,dr.PLACEMENT)}set placement(e){E(this,dr.PLACEMENT,e)}get bounds(){return T(this,dr.BOUNDS)}set bounds(e){E(this,dr.BOUNDS,e)}};fr.shadowRootOptions={mode:`open`},fr.getTemplateHTML=function(e){return`
    <style>
      :host {
        --_tooltip-background-color: var(--media-tooltip-background-color, var(--media-secondary-color, rgba(20, 20, 30, .7)));
        --_tooltip-background: var(--media-tooltip-background, var(--_tooltip-background-color));
        --_tooltip-arrow-half-width: calc(var(--media-tooltip-arrow-width, 12px) / 2);
        --_tooltip-arrow-height: var(--media-tooltip-arrow-height, 5px);
        --_tooltip-arrow-background: var(--media-tooltip-arrow-color, var(--_tooltip-background-color));
        position: relative;
        pointer-events: none;
        display: var(--media-tooltip-display, inline-flex);
        justify-content: center;
        align-items: center;
        box-sizing: border-box;
        z-index: var(--media-tooltip-z-index, 1);
        background: var(--_tooltip-background);
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        font: var(--media-font,
          var(--media-font-weight, 400)
          var(--media-font-size, 13px) /
          var(--media-text-content-height, var(--media-control-height, 18px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        padding: var(--media-tooltip-padding, .35em .7em);
        border: var(--media-tooltip-border, none);
        border-radius: var(--media-tooltip-border-radius, 5px);
        filter: var(--media-tooltip-filter, drop-shadow(0 0 4px rgba(0, 0, 0, .2)));
        white-space: var(--media-tooltip-white-space, nowrap);
      }

      :host([hidden]) {
        display: none;
      }

      img, svg {
        display: inline-block;
      }

      #arrow {
        position: absolute;
        width: 0px;
        height: 0px;
        border-style: solid;
        display: var(--media-tooltip-arrow-display, block);
      }

      :host(:not([placement])),
      :host([placement="top"]) {
        position: absolute;
        bottom: calc(100% + var(--media-tooltip-distance, 12px));
        left: 50%;
        transform: translate(calc(-50% - var(--media-tooltip-offset-x, 0px)), 0);
      }
      :host(:not([placement])) #arrow,
      :host([placement="top"]) #arrow {
        top: 100%;
        left: 50%;
        border-width: var(--_tooltip-arrow-height) var(--_tooltip-arrow-half-width) 0 var(--_tooltip-arrow-half-width);
        border-color: var(--_tooltip-arrow-background) transparent transparent transparent;
        transform: translate(calc(-50% + var(--media-tooltip-offset-x, 0px)), 0);
      }

      :host([placement="right"]) {
        position: absolute;
        left: calc(100% + var(--media-tooltip-distance, 12px));
        top: 50%;
        transform: translate(0, -50%);
      }
      :host([placement="right"]) #arrow {
        top: 50%;
        right: 100%;
        border-width: var(--_tooltip-arrow-half-width) var(--_tooltip-arrow-height) var(--_tooltip-arrow-half-width) 0;
        border-color: transparent var(--_tooltip-arrow-background) transparent transparent;
        transform: translate(0, -50%);
      }

      :host([placement="bottom"]) {
        position: absolute;
        top: calc(100% + var(--media-tooltip-distance, 12px));
        left: 50%;
        transform: translate(calc(-50% - var(--media-tooltip-offset-x, 0px)), 0);
      }
      :host([placement="bottom"]) #arrow {
        bottom: 100%;
        left: 50%;
        border-width: 0 var(--_tooltip-arrow-half-width) var(--_tooltip-arrow-height) var(--_tooltip-arrow-half-width);
        border-color: transparent transparent var(--_tooltip-arrow-background) transparent;
        transform: translate(calc(-50% + var(--media-tooltip-offset-x, 0px)), 0);
      }

      :host([placement="left"]) {
        position: absolute;
        right: calc(100% + var(--media-tooltip-distance, 12px));
        top: 50%;
        transform: translate(0, -50%);
      }
      :host([placement="left"]) #arrow {
        top: 50%;
        left: 100%;
        border-width: var(--_tooltip-arrow-half-width) 0 var(--_tooltip-arrow-half-width) var(--_tooltip-arrow-height);
        border-color: transparent transparent transparent var(--_tooltip-arrow-background);
        transform: translate(0, -50%);
      }
      
      :host([placement="none"]) #arrow {
        display: none;
      }
    </style>
    <slot></slot>
    <div id="arrow"></div>
  `},_.customElements.get(`media-tooltip`)||_.customElements.define(`media-tooltip`,fr);var pr=fr,mr=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},B=(e,t,n)=>(mr(e,t,`read from private field`),n?n.call(e):t.get(e)),hr=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},gr=(e,t,n,r)=>(mr(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),_r=(e,t,n)=>(mr(e,t,`access private method`),n),vr,yr,br,xr,Sr,Cr,wr,Tr={TOOLTIP_PLACEMENT:`tooltipplacement`,DISABLED:`disabled`,NO_TOOLTIP:`notooltip`},V=class extends _.HTMLElement{constructor(){if(super(),hr(this,Cr),hr(this,vr,void 0),this.preventClick=!1,this.tooltipEl=null,hr(this,yr,e=>{this.preventClick||this.handleClick(e),setTimeout(B(this,br),0)}),hr(this,br,()=>{var e,t;(t=(e=this.tooltipEl)?.updateXOffset)==null||t.call(e)}),hr(this,xr,e=>{let{key:t}=e;this.keysUsed.includes(t)?this.preventClick||this.handleClick(e):this.removeEventListener(`keyup`,B(this,xr))}),hr(this,Sr,e=>{let{metaKey:t,altKey:n,key:r}=e;t||n||!this.keysUsed.includes(r)?this.removeEventListener(`keyup`,B(this,xr)):this.addEventListener(`keyup`,B(this,xr),{once:!0})}),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes),t=this.constructor.getTemplateHTML(e);this.shadowRoot.setHTMLUnsafe?this.shadowRoot.setHTMLUnsafe(t):this.shadowRoot.innerHTML=t}this.tooltipEl=this.shadowRoot.querySelector(`media-tooltip`)}static get observedAttributes(){return[`disabled`,Tr.TOOLTIP_PLACEMENT,l.MEDIA_CONTROLLER,a.MEDIA_LANG]}enable(){this.addEventListener(`click`,B(this,yr)),this.addEventListener(`keydown`,B(this,Sr)),this.tabIndex=0}disable(){this.removeEventListener(`click`,B(this,yr)),this.removeEventListener(`keydown`,B(this,Sr)),this.removeEventListener(`keyup`,B(this,xr)),this.tabIndex=-1}attributeChangedCallback(e,t,n){var r,i,o,s;e===l.MEDIA_CONTROLLER?(t&&((i=(r=B(this,vr))?.unassociateElement)==null||i.call(r,this),gr(this,vr,null)),n&&this.isConnected&&(gr(this,vr,this.getRootNode()?.getElementById(n)),(s=(o=B(this,vr))?.associateElement)==null||s.call(o,this))):e===`disabled`&&n!==t?n==null?this.enable():this.disable():e===Tr.TOOLTIP_PLACEMENT&&this.tooltipEl&&n!==t?this.tooltipEl.placement=n:e===a.MEDIA_LANG&&(this.shadowRoot.querySelector(`slot[name="tooltip-content"]`).innerHTML=this.constructor.getTooltipContentHTML()),B(this,br).call(this)}connectedCallback(){var e,t;let{style:n}=b(this.shadowRoot,`:host`);n.setProperty(`display`,`var(--media-control-display, var(--${this.localName}-display, inline-flex))`),this.hasAttribute(`disabled`)?this.disable():this.enable(),this.setAttribute(`role`,`button`);let r=this.getAttribute(l.MEDIA_CONTROLLER);r&&(gr(this,vr,this.getRootNode()?.getElementById(r)),(t=(e=B(this,vr))?.associateElement)==null||t.call(e,this)),_.customElements.whenDefined(`media-tooltip`).then(()=>_r(this,Cr,wr).call(this))}disconnectedCallback(){var e,t;this.disable(),(t=(e=B(this,vr))?.unassociateElement)==null||t.call(e,this),gr(this,vr,null),this.removeEventListener(`mouseenter`,B(this,br)),this.removeEventListener(`focus`,B(this,br)),this.removeEventListener(`click`,B(this,yr))}get keysUsed(){return[`Enter`,` `]}get tooltipPlacement(){return T(this,Tr.TOOLTIP_PLACEMENT)}set tooltipPlacement(e){E(this,Tr.TOOLTIP_PLACEMENT,e)}get mediaController(){return T(this,l.MEDIA_CONTROLLER)}set mediaController(e){E(this,l.MEDIA_CONTROLLER,e)}get disabled(){return C(this,Tr.DISABLED)}set disabled(e){w(this,Tr.DISABLED,e)}get noTooltip(){return C(this,Tr.NO_TOOLTIP)}set noTooltip(e){w(this,Tr.NO_TOOLTIP,e)}handleClick(e){}};vr=new WeakMap,yr=new WeakMap,br=new WeakMap,xr=new WeakMap,Sr=new WeakMap,Cr=new WeakSet,wr=function(){this.addEventListener(`mouseenter`,B(this,br)),this.addEventListener(`focus`,B(this,br)),this.addEventListener(`click`,B(this,yr));let e=this.tooltipPlacement;e&&this.tooltipEl&&(this.tooltipEl.placement=e)},V.shadowRootOptions={mode:`open`},V.getTemplateHTML=function(e,t={}){return`
    <style>
      :host {
        position: relative;
        font: var(--media-font,
          var(--media-font-weight, bold)
          var(--media-font-size, 14px) /
          var(--media-text-content-height, var(--media-control-height, 24px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        padding: var(--media-button-padding, var(--media-control-padding, 10px));
        justify-content: var(--media-button-justify-content, center);
        display: inline-flex;
        align-items: center;
        vertical-align: middle;
        box-sizing: border-box;
        transition: background .15s linear;
        pointer-events: auto;
        cursor: var(--media-cursor, pointer);
        -webkit-tap-highlight-color: transparent;
      }

      
      :host(:focus-visible) {
        box-shadow: var(--media-focus-box-shadow, inset 0 0 0 2px rgb(27 127 204 / .9));
        outline: 0;
      }
      
      :host(:where(:focus)) {
        box-shadow: none;
        outline: 0;
      }

      :host(:hover) {
        background: var(--media-control-hover-background, rgba(50 50 70 / .7));
      }

      slot[name="icon"] {
        display: inline-flex;
        align-items: center;
      }

      svg, img, ::slotted(svg), ::slotted(img) {
        width: var(--media-button-icon-width);
        height: var(--media-button-icon-height, var(--media-control-height, 24px));
        transform: var(--media-button-icon-transform);
        transition: var(--media-button-icon-transition);
        fill: var(--media-icon-color, var(--media-primary-color, rgb(238 238 238)));
        vertical-align: middle;
        max-width: 100%;
        max-height: 100%;
        min-width: 100%;
      }

      media-tooltip {
        
        max-width: 0;
        overflow-x: clip;
        opacity: 0;
        transition: opacity .3s, max-width 0s 9s;
      }

      :host(:hover) media-tooltip,
      :host(:focus-visible) media-tooltip {
        max-width: 100vw;
        opacity: 1;
        transition: opacity .3s;
      }

      :host([notooltip]) slot[name="tooltip"] {
        display: none;
      }
    </style>

    ${this.getSlotTemplateHTML(e,t)}

    <slot name="tooltip">
      <media-tooltip part="tooltip" aria-hidden="true">
        <template shadowrootmode="${pr.shadowRootOptions.mode}">
          ${pr.getTemplateHTML({})}
        </template>
        <slot name="tooltip-content">
          ${this.getTooltipContentHTML(e)}
        </slot>
      </media-tooltip>
    </slot>
  `},V.getSlotTemplateHTML=function(e,t){return`
    <slot></slot>
  `},V.getTooltipContentHTML=function(){return``},_.customElements.get(`media-chrome-button`)||_.customElements.define(`media-chrome-button`,V);var Er=V,Dr=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M22.13 3H3.87a.87.87 0 0 0-.87.87v13.26a.87.87 0 0 0 .87.87h3.4L9 16H5V5h16v11h-4l1.72 2h3.4a.87.87 0 0 0 .87-.87V3.87a.87.87 0 0 0-.86-.87Zm-8.75 11.44a.5.5 0 0 0-.76 0l-4.91 5.73a.5.5 0 0 0 .38.83h9.82a.501.501 0 0 0 .38-.83l-4.91-5.73Z"/>
</svg>
`,Or=e=>{let t=e.mediaIsAirplaying?g(`stop airplay`):g(`start airplay`);e.setAttribute(`aria-label`,t)},kr=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_IS_AIRPLAYING,a.MEDIA_AIRPLAY_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),Or(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_IS_AIRPLAYING&&Or(this)}get mediaIsAirplaying(){return C(this,a.MEDIA_IS_AIRPLAYING)}set mediaIsAirplaying(e){w(this,a.MEDIA_IS_AIRPLAYING,e)}get mediaAirplayUnavailable(){return T(this,a.MEDIA_AIRPLAY_UNAVAILABLE)}set mediaAirplayUnavailable(e){E(this,a.MEDIA_AIRPLAY_UNAVAILABLE,e)}handleClick(){let e=new _.CustomEvent(f.MEDIA_AIRPLAY_REQUEST,{composed:!0,bubbles:!0});this.dispatchEvent(e)}};kr.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${a.MEDIA_IS_AIRPLAYING}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      
      :host(:not([${a.MEDIA_IS_AIRPLAYING}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${a.MEDIA_IS_AIRPLAYING}]) slot[name=tooltip-enter],
      :host(:not([${a.MEDIA_IS_AIRPLAYING}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${Dr}</slot>
      <slot name="exit">${Dr}</slot>
    </slot>
  `},kr.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${g(`start airplay`)}</slot>
    <slot name="tooltip-exit">${g(`stop airplay`)}</slot>
  `},_.customElements.get(`media-airplay-button`)||_.customElements.define(`media-airplay-button`,kr);var Ar=kr,jr=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M22.83 5.68a2.58 2.58 0 0 0-2.3-2.5c-3.62-.24-11.44-.24-15.06 0a2.58 2.58 0 0 0-2.3 2.5c-.23 4.21-.23 8.43 0 12.64a2.58 2.58 0 0 0 2.3 2.5c3.62.24 11.44.24 15.06 0a2.58 2.58 0 0 0 2.3-2.5c.23-4.21.23-8.43 0-12.64Zm-11.39 9.45a3.07 3.07 0 0 1-1.91.57 3.06 3.06 0 0 1-2.34-1 3.75 3.75 0 0 1-.92-2.67 3.92 3.92 0 0 1 .92-2.77 3.18 3.18 0 0 1 2.43-1 2.94 2.94 0 0 1 2.13.78c.364.359.62.813.74 1.31l-1.43.35a1.49 1.49 0 0 0-1.51-1.17 1.61 1.61 0 0 0-1.29.58 2.79 2.79 0 0 0-.5 1.89 3 3 0 0 0 .49 1.93 1.61 1.61 0 0 0 1.27.58 1.48 1.48 0 0 0 1-.37 2.1 2.1 0 0 0 .59-1.14l1.4.44a3.23 3.23 0 0 1-1.07 1.69Zm7.22 0a3.07 3.07 0 0 1-1.91.57 3.06 3.06 0 0 1-2.34-1 3.75 3.75 0 0 1-.92-2.67 3.88 3.88 0 0 1 .93-2.77 3.14 3.14 0 0 1 2.42-1 3 3 0 0 1 2.16.82 2.8 2.8 0 0 1 .73 1.31l-1.43.35a1.49 1.49 0 0 0-1.51-1.21 1.61 1.61 0 0 0-1.29.58A2.79 2.79 0 0 0 15 12a3 3 0 0 0 .49 1.93 1.61 1.61 0 0 0 1.27.58 1.44 1.44 0 0 0 1-.37 2.1 2.1 0 0 0 .6-1.15l1.4.44a3.17 3.17 0 0 1-1.1 1.7Z"/>
</svg>`,Mr=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M17.73 14.09a1.4 1.4 0 0 1-1 .37 1.579 1.579 0 0 1-1.27-.58A3 3 0 0 1 15 12a2.8 2.8 0 0 1 .5-1.85 1.63 1.63 0 0 1 1.29-.57 1.47 1.47 0 0 1 1.51 1.2l1.43-.34A2.89 2.89 0 0 0 19 9.07a3 3 0 0 0-2.14-.78 3.14 3.14 0 0 0-2.42 1 3.91 3.91 0 0 0-.93 2.78 3.74 3.74 0 0 0 .92 2.66 3.07 3.07 0 0 0 2.34 1 3.07 3.07 0 0 0 1.91-.57 3.17 3.17 0 0 0 1.07-1.74l-1.4-.45c-.083.43-.3.822-.62 1.12Zm-7.22 0a1.43 1.43 0 0 1-1 .37 1.58 1.58 0 0 1-1.27-.58A3 3 0 0 1 7.76 12a2.8 2.8 0 0 1 .5-1.85 1.63 1.63 0 0 1 1.29-.57 1.47 1.47 0 0 1 1.51 1.2l1.43-.34a2.81 2.81 0 0 0-.74-1.32 2.94 2.94 0 0 0-2.13-.78 3.18 3.18 0 0 0-2.43 1 4 4 0 0 0-.92 2.78 3.74 3.74 0 0 0 .92 2.66 3.07 3.07 0 0 0 2.34 1 3.07 3.07 0 0 0 1.91-.57 3.23 3.23 0 0 0 1.07-1.74l-1.4-.45a2.06 2.06 0 0 1-.6 1.07Zm12.32-8.41a2.59 2.59 0 0 0-2.3-2.51C18.72 3.05 15.86 3 13 3c-2.86 0-5.72.05-7.53.17a2.59 2.59 0 0 0-2.3 2.51c-.23 4.207-.23 8.423 0 12.63a2.57 2.57 0 0 0 2.3 2.5c1.81.13 4.67.19 7.53.19 2.86 0 5.72-.06 7.53-.19a2.57 2.57 0 0 0 2.3-2.5c.23-4.207.23-8.423 0-12.63Zm-1.49 12.53a1.11 1.11 0 0 1-.91 1.11c-1.67.11-4.45.18-7.43.18-2.98 0-5.76-.07-7.43-.18a1.11 1.11 0 0 1-.91-1.11c-.21-4.14-.21-8.29 0-12.43a1.11 1.11 0 0 1 .91-1.11C7.24 4.56 10 4.49 13 4.49s5.76.07 7.43.18a1.11 1.11 0 0 1 .91 1.11c.21 4.14.21 8.29 0 12.43Z"/>
</svg>`,Nr=e=>{e.setAttribute(`aria-checked`,qt(e).toString())},Pr=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_SUBTITLES_LIST,a.MEDIA_SUBTITLES_SHOWING]}connectedCallback(){super.connectedCallback(),this.setAttribute(`role`,`button`),this.setAttribute(`aria-label`,g(`closed captions`)),Nr(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_SUBTITLES_SHOWING&&Nr(this)}get mediaSubtitlesList(){return Fr(this,a.MEDIA_SUBTITLES_LIST)}set mediaSubtitlesList(e){Ir(this,a.MEDIA_SUBTITLES_LIST,e)}get mediaSubtitlesShowing(){return Fr(this,a.MEDIA_SUBTITLES_SHOWING)}set mediaSubtitlesShowing(e){Ir(this,a.MEDIA_SUBTITLES_SHOWING,e)}handleClick(){this.dispatchEvent(new _.CustomEvent(f.MEDIA_TOGGLE_SUBTITLES_REQUEST,{composed:!0,bubbles:!0}))}};Pr.getSlotTemplateHTML=function(e){return`
    <style>
      :host([aria-checked="true"]) slot[name=off] {
        display: none !important;
      }

      
      :host(:not([aria-checked="true"])) slot[name=on] {
        display: none !important;
      }

      :host([aria-checked="true"]) slot[name=tooltip-enable],
      :host(:not([aria-checked="true"])) slot[name=tooltip-disable] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="on">${jr}</slot>
      <slot name="off">${Mr}</slot>
    </slot>
  `},Pr.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enable">${g(`Enable captions`)}</slot>
    <slot name="tooltip-disable">${g(`Disable captions`)}</slot>
  `};var Fr=(e,t)=>{let n=e.getAttribute(t);return n?zt(n):[]},Ir=(e,t,n)=>{if(!n?.length){e.removeAttribute(t);return}let r=Ht(n);e.getAttribute(t)!==r&&e.setAttribute(t,r)};_.customElements.get(`media-captions-button`)||_.customElements.define(`media-captions-button`,Pr);var Lr=Pr,Rr=`<svg aria-hidden="true" viewBox="0 0 24 24"><g><path class="cast_caf_icon_arch0" d="M1,18 L1,21 L4,21 C4,19.3 2.66,18 1,18 L1,18 Z"/><path class="cast_caf_icon_arch1" d="M1,14 L1,16 C3.76,16 6,18.2 6,21 L8,21 C8,17.13 4.87,14 1,14 L1,14 Z"/><path class="cast_caf_icon_arch2" d="M1,10 L1,12 C5.97,12 10,16.0 10,21 L12,21 C12,14.92 7.07,10 1,10 L1,10 Z"/><path class="cast_caf_icon_box" d="M21,3 L3,3 C1.9,3 1,3.9 1,5 L1,8 L3,8 L3,5 L21,5 L21,19 L14,19 L14,21 L21,21 C22.1,21 23,20.1 23,19 L23,5 C23,3.9 22.1,3 21,3 L21,3 Z"/></g></svg>`,zr=`<svg aria-hidden="true" viewBox="0 0 24 24"><g><path class="cast_caf_icon_arch0" d="M1,18 L1,21 L4,21 C4,19.3 2.66,18 1,18 L1,18 Z"/><path class="cast_caf_icon_arch1" d="M1,14 L1,16 C3.76,16 6,18.2 6,21 L8,21 C8,17.13 4.87,14 1,14 L1,14 Z"/><path class="cast_caf_icon_arch2" d="M1,10 L1,12 C5.97,12 10,16.0 10,21 L12,21 C12,14.92 7.07,10 1,10 L1,10 Z"/><path class="cast_caf_icon_box" d="M21,3 L3,3 C1.9,3 1,3.9 1,5 L1,8 L3,8 L3,5 L21,5 L21,19 L14,19 L14,21 L21,21 C22.1,21 23,20.1 23,19 L23,5 C23,3.9 22.1,3 21,3 L21,3 Z"/><path class="cast_caf_icon_boxfill" d="M5,7 L5,8.63 C8,8.6 13.37,14 13.37,17 L19,17 L19,7 Z"/></g></svg>`,Br=e=>{let t=e.mediaIsCasting?g(`stop casting`):g(`start casting`);e.setAttribute(`aria-label`,t)},Vr=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_IS_CASTING,a.MEDIA_CAST_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),Br(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_IS_CASTING&&Br(this)}get mediaIsCasting(){return C(this,a.MEDIA_IS_CASTING)}set mediaIsCasting(e){w(this,a.MEDIA_IS_CASTING,e)}get mediaCastUnavailable(){return T(this,a.MEDIA_CAST_UNAVAILABLE)}set mediaCastUnavailable(e){E(this,a.MEDIA_CAST_UNAVAILABLE,e)}handleClick(){let e=this.mediaIsCasting?f.MEDIA_EXIT_CAST_REQUEST:f.MEDIA_ENTER_CAST_REQUEST;this.dispatchEvent(new _.CustomEvent(e,{composed:!0,bubbles:!0}))}};Vr.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${a.MEDIA_IS_CASTING}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      
      :host(:not([${a.MEDIA_IS_CASTING}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${a.MEDIA_IS_CASTING}]) slot[name=tooltip-enter],
      :host(:not([${a.MEDIA_IS_CASTING}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${Rr}</slot>
      <slot name="exit">${zr}</slot>
    </slot>
  `},Vr.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${g(`Start casting`)}</slot>
    <slot name="tooltip-exit">${g(`Stop casting`)}</slot>
  `},_.customElements.get(`media-cast-button`)||_.customElements.define(`media-cast-button`,Vr);var Hr=Vr,Ur=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Wr=(e,t,n)=>(Ur(e,t,`read from private field`),n?n.call(e):t.get(e)),Gr=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Kr=(e,t,n,r)=>(Ur(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),qr=(e,t,n)=>(Ur(e,t,`access private method`),n),Jr,Yr,Xr,Zr,Qr,$r,ei,ti,ni,ri,ii,ai,oi,si,ci,li={OPEN:`open`,ANCHOR:`anchor`},ui=class extends _.HTMLElement{constructor(){super(),Gr(this,Zr),Gr(this,$r),Gr(this,ti),Gr(this,ri),Gr(this,ai),Gr(this,si),Gr(this,Jr,!1),Gr(this,Yr,null),Gr(this,Xr,null)}static get observedAttributes(){return[li.OPEN,li.ANCHOR]}get open(){return C(this,li.OPEN)}set open(e){w(this,li.OPEN,e)}handleEvent(e){switch(e.type){case`invoke`:qr(this,ri,ii).call(this,e);break;case`focusout`:qr(this,ai,oi).call(this,e);break;case`keydown`:qr(this,si,ci).call(this,e)}}connectedCallback(){qr(this,Zr,Qr).call(this),this.role||=`dialog`,this.addEventListener(`invoke`,this),this.addEventListener(`focusout`,this),this.addEventListener(`keydown`,this)}disconnectedCallback(){this.removeEventListener(`invoke`,this),this.removeEventListener(`focusout`,this),this.removeEventListener(`keydown`,this)}attributeChangedCallback(e,t,n){qr(this,Zr,Qr).call(this),e===li.OPEN&&n!==t&&(this.open?qr(this,$r,ei).call(this):qr(this,ti,ni).call(this))}focus(){Kr(this,Yr,Be());let e=!this.dispatchEvent(new Event(`focus`,{composed:!0,cancelable:!0})),t=!this.dispatchEvent(new Event(`focusin`,{composed:!0,bubbles:!0,cancelable:!0}));e||t||this.querySelector(`[autofocus], [tabindex]:not([tabindex="-1"]), [role="menu"]`)?.focus()}get keysUsed(){return[`Escape`,`Tab`]}};Jr=new WeakMap,Yr=new WeakMap,Xr=new WeakMap,Zr=new WeakSet,Qr=function(){if(!Wr(this,Jr)&&(Kr(this,Jr,!0),!this.shadowRoot)){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e),queueMicrotask(()=>{let{style:e}=b(this.shadowRoot,`:host`);e.setProperty(`transition`,`display .15s, visibility .15s, opacity .15s ease-in, transform .15s ease-in`)})}},$r=new WeakSet,ei=function(){var e;(e=Wr(this,Xr))==null||e.setAttribute(`aria-expanded`,`true`),this.dispatchEvent(new Event(`open`,{composed:!0,bubbles:!0})),this.addEventListener(`transitionend`,()=>this.focus(),{once:!0})},ti=new WeakSet,ni=function(){var e;(e=Wr(this,Xr))==null||e.setAttribute(`aria-expanded`,`false`),this.dispatchEvent(new Event(`close`,{composed:!0,bubbles:!0}))},ri=new WeakSet,ii=function(e){Kr(this,Xr,e.relatedTarget),Re(this,e.relatedTarget)||(this.open=!this.open)},ai=new WeakSet,oi=function(e){var t;Re(this,e.relatedTarget)||((t=Wr(this,Yr))==null||t.focus(),Wr(this,Xr)&&Wr(this,Xr)!==e.relatedTarget&&this.open&&(this.open=!1))},si=new WeakSet,ci=function(e){var t,n,r,i,a;let{key:o,ctrlKey:s,altKey:c,metaKey:l}=e;s||c||l||this.keysUsed.includes(o)&&(e.preventDefault(),e.stopPropagation(),o===`Tab`?(e.shiftKey?(n=(t=this.previousElementSibling)?.focus)==null||n.call(t):(i=(r=this.nextElementSibling)?.focus)==null||i.call(r),this.blur()):o===`Escape`&&((a=Wr(this,Yr))==null||a.focus(),this.open=!1))},ui.shadowRootOptions={mode:`open`},ui.getTemplateHTML=function(e){return`
    <style>
      :host {
        font: var(--media-font,
          var(--media-font-weight, normal)
          var(--media-font-size, 14px) /
          var(--media-text-content-height, var(--media-control-height, 24px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        display: var(--media-dialog-display, inline-flex);
        justify-content: center;
        align-items: center;
        
        transition-behavior: allow-discrete;
        visibility: hidden;
        opacity: 0;
        transform: translateY(2px) scale(.99);
        pointer-events: none;
      }

      :host([open]) {
        transition: display .2s, visibility 0s, opacity .2s ease-out, transform .15s ease-out;
        visibility: visible;
        opacity: 1;
        transform: translateY(0) scale(1);
        pointer-events: auto;
      }

      #content {
        display: flex;
        position: relative;
        box-sizing: border-box;
        width: min(320px, 100%);
        word-wrap: break-word;
        max-height: 100%;
        overflow: auto;
        text-align: center;
        line-height: 1.4;
      }
    </style>
    ${this.getSlotTemplateHTML(e)}
  `},ui.getSlotTemplateHTML=function(e){return`
    <slot id="content"></slot>
  `},_.customElements.get(`media-chrome-dialog`)||_.customElements.define(`media-chrome-dialog`,ui);var di=ui,fi=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},H=(e,t,n)=>(fi(e,t,`read from private field`),n?n.call(e):t.get(e)),U=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},pi=(e,t,n,r)=>(fi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),W=(e,t,n)=>(fi(e,t,`access private method`),n),mi,hi,gi,_i,G,vi,yi,bi,xi,Si,Ci,wi,Ti,Ei,Di,Oi,ki,Ai,ji,Mi,Ni,Pi,Fi,Ii,Li,Ri=class extends _.HTMLElement{constructor(){if(super(),U(this,Si),U(this,wi),U(this,Ei),U(this,Oi),U(this,Ai),U(this,Mi),U(this,Pi),U(this,Ii),U(this,mi,void 0),U(this,hi,void 0),U(this,gi,void 0),U(this,_i,void 0),U(this,G,{}),U(this,vi,[]),U(this,yi,()=>{if(this.range.matches(`:focus-visible`)){let{style:e}=b(this.shadowRoot,`:host`);e.setProperty(`--_focus-visible-box-shadow`,`var(--_focus-box-shadow)`)}}),U(this,bi,()=>{let{style:e}=b(this.shadowRoot,`:host`);e.removeProperty(`--_focus-visible-box-shadow`)}),U(this,xi,()=>{let e=this.shadowRoot.querySelector(`#segments-clipping`);e&&e.parentNode.append(e)}),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes),t=this.constructor.getTemplateHTML(e);this.shadowRoot.setHTMLUnsafe?this.shadowRoot.setHTMLUnsafe(t):this.shadowRoot.innerHTML=t}this.container=this.shadowRoot.querySelector(`#container`),pi(this,gi,this.shadowRoot.querySelector(`#startpoint`)),pi(this,_i,this.shadowRoot.querySelector(`#endpoint`)),this.range=this.shadowRoot.querySelector(`#range`),this.appearance=this.shadowRoot.querySelector(`#appearance`)}static get observedAttributes(){return[`disabled`,`aria-disabled`,l.MEDIA_CONTROLLER]}attributeChangedCallback(e,t,n){var r,i,a,o;e===l.MEDIA_CONTROLLER?(t&&((i=(r=H(this,mi))?.unassociateElement)==null||i.call(r,this),pi(this,mi,null)),n&&this.isConnected&&(pi(this,mi,this.getRootNode()?.getElementById(n)),(o=(a=H(this,mi))?.associateElement)==null||o.call(a,this))):(e===`disabled`||e===`aria-disabled`&&t!==n)&&(n==null?(this.range.removeAttribute(e),W(this,wi,Ti).call(this)):(this.range.setAttribute(e,n),W(this,Ei,Di).call(this)))}connectedCallback(){var e,t;let{style:n}=b(this.shadowRoot,`:host`);n.setProperty(`display`,`var(--media-control-display, var(--${this.localName}-display, inline-flex))`),H(this,G).pointer=b(this.shadowRoot,`#pointer`),H(this,G).progress=b(this.shadowRoot,`#progress`),H(this,G).thumb=b(this.shadowRoot,`#thumb, ::slotted([slot="thumb"])`),H(this,G).activeSegment=b(this.shadowRoot,`#segments-clipping rect:nth-child(0)`);let r=this.getAttribute(l.MEDIA_CONTROLLER);r&&(pi(this,mi,this.getRootNode()?.getElementById(r)),(t=(e=H(this,mi))?.associateElement)==null||t.call(e,this)),this.updateBar(),this.shadowRoot.addEventListener(`focusin`,H(this,yi)),this.shadowRoot.addEventListener(`focusout`,H(this,bi)),W(this,wi,Ti).call(this),je(this.container,H(this,xi))}disconnectedCallback(){var e,t;W(this,Ei,Di).call(this),(t=(e=H(this,mi))?.unassociateElement)==null||t.call(e,this),pi(this,mi,null),this.shadowRoot.removeEventListener(`focusin`,H(this,yi)),this.shadowRoot.removeEventListener(`focusout`,H(this,bi)),Me(this.container,H(this,xi))}updatePointerBar(e){var t;(t=H(this,G).pointer)==null||t.style.setProperty(`width`,`${this.getPointerRatio(e)*100}%`)}updateBar(){var e,t;let n=this.range.valueAsNumber*100;(e=H(this,G).progress)==null||e.style.setProperty(`width`,`${n}%`),(t=H(this,G).thumb)==null||t.style.setProperty(`left`,`${n}%`)}updateSegments(e){let t=this.shadowRoot.querySelector(`#segments-clipping`);if(t.textContent=``,this.container.classList.toggle(`segments`,!!e?.length),!e?.length)return;let n=[...new Set([+this.range.min,...e.flatMap(e=>[e.start,e.end]),+this.range.max])];pi(this,vi,[...n]);let r=n.pop();for(let[e,i]of n.entries()){let[a,o]=[e===0,e===n.length-1],s=a?`calc(var(--segments-gap) / -1)`:`${i*100}%`,c=`calc(${((o?r:n[e+1])-i)*100}%${a||o?``:` - var(--segments-gap)`})`,l=v.createElementNS(`http://www.w3.org/2000/svg`,`rect`),u=Ge(this.shadowRoot,`#segments-clipping rect:nth-child(${e+1})`);u.style.setProperty(`x`,s),u.style.setProperty(`width`,c),t.append(l)}}getPointerRatio(e){return Ue(e.clientX,e.clientY,H(this,gi).getBoundingClientRect(),H(this,_i).getBoundingClientRect())}get dragging(){return this.hasAttribute(`dragging`)}handleEvent(e){switch(e.type){case`pointermove`:W(this,Ii,Li).call(this,e);break;case`input`:this.updateBar();break;case`pointerenter`:W(this,Ai,ji).call(this,e);break;case`pointerdown`:W(this,Oi,ki).call(this,e);break;case`pointerup`:W(this,Mi,Ni).call(this);break;case`pointerleave`:W(this,Pi,Fi).call(this)}}get keysUsed(){return[`ArrowUp`,`ArrowRight`,`ArrowDown`,`ArrowLeft`]}};mi=new WeakMap,hi=new WeakMap,gi=new WeakMap,_i=new WeakMap,G=new WeakMap,vi=new WeakMap,yi=new WeakMap,bi=new WeakMap,xi=new WeakMap,Si=new WeakSet,Ci=function(e){let t=H(this,G).activeSegment;if(!t)return;let n=this.getPointerRatio(e),r=`#segments-clipping rect:nth-child(${H(this,vi).findIndex((e,t,r)=>{let i=r[t+1];return i!=null&&n>=e&&n<=i})+1})`;t.selectorText==r&&t.style.transform||(t.selectorText=r,t.style.setProperty(`transform`,`var(--media-range-segment-hover-transform, scaleY(2))`))},wi=new WeakSet,Ti=function(){!this.hasAttribute(`disabled`)&&this.isConnected&&(this.addEventListener(`input`,this),this.addEventListener(`pointerdown`,this),this.addEventListener(`pointerenter`,this))},Ei=new WeakSet,Di=function(){var e,t;this.removeEventListener(`input`,this),this.removeEventListener(`pointerdown`,this),this.removeEventListener(`pointerenter`,this),this.removeEventListener(`pointerleave`,this),(e=_.window)==null||e.removeEventListener(`pointerup`,this),(t=_.window)==null||t.removeEventListener(`pointermove`,this)},Oi=new WeakSet,ki=function(e){var t;pi(this,hi,e.composedPath().includes(this.range)),(t=_.window)==null||t.addEventListener(`pointerup`,this,{once:!0})},Ai=new WeakSet,ji=function(e){var t;e.pointerType!==`mouse`&&W(this,Oi,ki).call(this,e),this.addEventListener(`pointerleave`,this,{once:!0}),(t=_.window)==null||t.addEventListener(`pointermove`,this)},Mi=new WeakSet,Ni=function(){var e;(e=_.window)==null||e.removeEventListener(`pointerup`,this),this.toggleAttribute(`dragging`,!1),this.range.disabled=this.hasAttribute(`disabled`)},Pi=new WeakSet,Fi=function(){var e,t;this.removeEventListener(`pointerleave`,this),(e=_.window)==null||e.removeEventListener(`pointermove`,this),this.toggleAttribute(`dragging`,!1),this.range.disabled=this.hasAttribute(`disabled`),(t=H(this,G).activeSegment)==null||t.style.removeProperty(`transform`)},Ii=new WeakSet,Li=function(e){(e.pointerType!==`pen`||e.buttons!==0)&&(this.toggleAttribute(`dragging`,e.buttons===1||e.pointerType!==`mouse`),this.updatePointerBar(e),W(this,Si,Ci).call(this,e),this.dragging&&(e.pointerType!==`mouse`||!H(this,hi))&&(this.range.disabled=!0,this.range.valueAsNumber=this.getPointerRatio(e),this.range.dispatchEvent(new Event(`input`,{bubbles:!0,composed:!0}))))},Ri.shadowRootOptions={mode:`open`},Ri.getTemplateHTML=function(e){return`
    <style>
      :host {
        --_focus-box-shadow: var(--media-focus-box-shadow, inset 0 0 0 2px rgb(27 127 204 / .9));
        --_media-range-padding: var(--media-range-padding, var(--media-control-padding, 10px));

        box-shadow: var(--_focus-visible-box-shadow, none);
        background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        height: calc(var(--media-control-height, 24px) + 2 * var(--_media-range-padding));
        display: inline-flex;
        align-items: center;
        
        vertical-align: middle;
        box-sizing: border-box;
        position: relative;
        width: 100px;
        transition: background .15s linear;
        cursor: var(--media-cursor, pointer);
        pointer-events: auto;
        touch-action: none; 
      }

      
      input[type=range]:focus {
        outline: 0;
      }
      input[type=range]:focus::-webkit-slider-runnable-track {
        outline: 0;
      }

      :host(:hover) {
        background: var(--media-control-hover-background, rgb(50 50 70 / .7));
      }

      #leftgap {
        padding-left: var(--media-range-padding-left, var(--_media-range-padding));
      }

      #rightgap {
        padding-right: var(--media-range-padding-right, var(--_media-range-padding));
      }

      #startpoint,
      #endpoint {
        position: absolute;
      }

      #endpoint {
        right: 0;
      }

      #container {
        
        width: var(--media-range-track-width, 100%);
        transform: translate(var(--media-range-track-translate-x, 0px), var(--media-range-track-translate-y, 0px));
        position: relative;
        height: 100%;
        display: flex;
        align-items: center;
        min-width: 40px;
      }

      #range {
        
        display: var(--media-time-range-hover-display, block);
        bottom: var(--media-time-range-hover-bottom, 0);
        height: var(--media-time-range-hover-height, max(100% , 25px));
        width: 100%;
        position: absolute;
        cursor: var(--media-cursor, pointer);

        -webkit-appearance: none; 
        -webkit-tap-highlight-color: transparent;
        background: transparent; 
        margin: 0;
        z-index: 1;
      }

      @media (hover: hover) {
        #range {
          bottom: var(--media-time-range-hover-bottom, 0);
          height: var(--media-time-range-hover-height, max(100%, 20px));
        }
      }

      
      
      #range::-webkit-slider-thumb {
        -webkit-appearance: none;
        background: transparent;
        width: .1px;
        height: .1px;
      }

      
      #range::-moz-range-thumb {
        background: transparent;
        border: transparent;
        width: .1px;
        height: .1px;
      }

      #appearance {
        height: var(--media-range-track-height, 4px);
        display: flex;
        flex-direction: column;
        justify-content: center;
        width: 100%;
        position: absolute;
        
        will-change: transform;
      }

      #track {
        background: var(--media-range-track-background, rgb(255 255 255 / .2));
        border-radius: var(--media-range-track-border-radius, 1px);
        border: var(--media-range-track-border, none);
        outline: var(--media-range-track-outline);
        outline-offset: var(--media-range-track-outline-offset);
        backdrop-filter: var(--media-range-track-backdrop-filter);
        -webkit-backdrop-filter: var(--media-range-track-backdrop-filter);
        box-shadow: var(--media-range-track-box-shadow, none);
        position: absolute;
        width: 100%;
        height: 100%;
        overflow: hidden;
      }

      #progress,
      #pointer {
        position: absolute;
        height: 100%;
        will-change: width;
      }

      #progress {
        background: var(--media-range-bar-color, var(--media-primary-color, rgb(238 238 238)));
        transition: var(--media-range-track-transition);
      }

      #pointer {
        background: var(--media-range-track-pointer-background);
        border-right: var(--media-range-track-pointer-border-right);
        transition: visibility .25s, opacity .25s;
        visibility: hidden;
        opacity: 0;
      }

      @media (hover: hover) {
        :host(:hover) #pointer {
          transition: visibility .5s, opacity .5s;
          visibility: visible;
          opacity: 1;
        }
      }

      #thumb,
      ::slotted([slot=thumb]) {
        width: var(--media-range-thumb-width, 10px);
        height: var(--media-range-thumb-height, 10px);
        transition: var(--media-range-thumb-transition);
        transform: var(--media-range-thumb-transform, none);
        opacity: var(--media-range-thumb-opacity, 1);
        translate: -50%;
        position: absolute;
        left: 0;
        cursor: var(--media-cursor, pointer);
      }

      #thumb {
        border-radius: var(--media-range-thumb-border-radius, 10px);
        background: var(--media-range-thumb-background, var(--media-primary-color, rgb(238 238 238)));
        box-shadow: var(--media-range-thumb-box-shadow, 1px 1px 1px transparent);
        border: var(--media-range-thumb-border, none);
      }

      :host([disabled]) #thumb {
        background-color: #777;
      }

      .segments #appearance {
        height: var(--media-range-segment-hover-height, 7px);
      }

      #track {
        clip-path: url(#segments-clipping);
      }

      #segments {
        --segments-gap: var(--media-range-segments-gap, 2px);
        position: absolute;
        width: 100%;
        height: 100%;
      }

      #segments-clipping {
        transform: translateX(calc(var(--segments-gap) / 2));
      }

      #segments-clipping:empty {
        display: none;
      }

      #segments-clipping rect {
        height: var(--media-range-track-height, 4px);
        y: calc((var(--media-range-segment-hover-height, 7px) - var(--media-range-track-height, 4px)) / 2);
        transition: var(--media-range-segment-transition, transform .1s ease-in-out);
        transform: var(--media-range-segment-transform, scaleY(1));
        transform-origin: center;
      }

      /* Visible label for accessibility - positioned off-screen but technically visible (Firefox requires visible labels) */
      #range-label {
        position: absolute;
        left: -10000px;
        background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        pointer-events: none;
      }
    </style>
    <div id="leftgap"></div>
    <div id="container">
      <div id="startpoint"></div>
      <div id="endpoint"></div>
      <div id="appearance">
        <div id="track" part="track">
          <div id="pointer"></div>
          <div id="progress" part="progress"></div>
        </div>
        <slot name="thumb">
          <div id="thumb" part="thumb"></div>
        </slot>
        <svg id="segments" aria-hidden="true"><clipPath id="segments-clipping"></clipPath></svg>
      </div>
        <input id="range" type="range" min="0" max="1" step="any" value="0">
        <label for="range" id="range-label"></label>

      ${this.getContainerTemplateHTML(e)}
    </div>
    <div id="rightgap"></div>
  `},Ri.getContainerTemplateHTML=function(e){return``},_.customElements.get(`media-chrome-range`)||_.customElements.define(`media-chrome-range`,Ri);var zi=Ri,Bi=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Vi=(e,t,n)=>(Bi(e,t,`read from private field`),n?n.call(e):t.get(e)),Hi=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Ui=(e,t,n,r)=>(Bi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Wi,Gi=class extends _.HTMLElement{constructor(){if(super(),Hi(this,Wi,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[l.MEDIA_CONTROLLER]}attributeChangedCallback(e,t,n){var r,i,a,o;e===l.MEDIA_CONTROLLER&&(t&&((i=(r=Vi(this,Wi))?.unassociateElement)==null||i.call(r,this),Ui(this,Wi,null)),n&&this.isConnected&&(Ui(this,Wi,this.getRootNode()?.getElementById(n)),(o=(a=Vi(this,Wi))?.associateElement)==null||o.call(a,this)))}connectedCallback(){var e,t;let n=this.getAttribute(l.MEDIA_CONTROLLER);n&&(Ui(this,Wi,this.getRootNode()?.getElementById(n)),(t=(e=Vi(this,Wi))?.associateElement)==null||t.call(e,this))}disconnectedCallback(){var e,t;(t=(e=Vi(this,Wi))?.unassociateElement)==null||t.call(e,this),Ui(this,Wi,null)}};Wi=new WeakMap,Gi.shadowRootOptions={mode:`open`},Gi.getTemplateHTML=function(e){return`
    <style>
      :host {
        
        box-sizing: border-box;
        display: var(--media-control-display, var(--media-control-bar-display, inline-flex));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        --media-loading-indicator-icon-height: 44px;
      }

      ::slotted(media-time-range),
      ::slotted(media-volume-range) {
        min-height: 100%;
      }

      ::slotted(media-time-range),
      ::slotted(media-clip-selector) {
        flex-grow: 1;
      }

      ::slotted([role="menu"]) {
        position: absolute;
      }
    </style>

    <slot></slot>
  `},_.customElements.get(`media-control-bar`)||_.customElements.define(`media-control-bar`,Gi);var Ki=Gi,qi=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Ji=(e,t,n)=>(qi(e,t,`read from private field`),n?n.call(e):t.get(e)),Yi=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Xi=(e,t,n,r)=>(qi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Zi,Qi=class extends _.HTMLElement{constructor(){if(super(),Yi(this,Zi,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[l.MEDIA_CONTROLLER]}attributeChangedCallback(e,t,n){var r,i,a,o;e===l.MEDIA_CONTROLLER&&(t&&((i=(r=Ji(this,Zi))?.unassociateElement)==null||i.call(r,this),Xi(this,Zi,null)),n&&this.isConnected&&(Xi(this,Zi,this.getRootNode()?.getElementById(n)),(o=(a=Ji(this,Zi))?.associateElement)==null||o.call(a,this)))}connectedCallback(){var e,t;let{style:n}=b(this.shadowRoot,`:host`);n.setProperty(`display`,`var(--media-control-display, var(--${this.localName}-display, inline-flex))`);let r=this.getAttribute(l.MEDIA_CONTROLLER);r&&(Xi(this,Zi,this.getRootNode()?.getElementById(r)),(t=(e=Ji(this,Zi))?.associateElement)==null||t.call(e,this))}disconnectedCallback(){var e,t;(t=(e=Ji(this,Zi))?.unassociateElement)==null||t.call(e,this),Xi(this,Zi,null)}};Zi=new WeakMap,Qi.shadowRootOptions={mode:`open`},Qi.getTemplateHTML=function(e,t={}){return`
    <style>
      :host {
        font: var(--media-font,
          var(--media-font-weight, normal)
          var(--media-font-size, 14px) /
          var(--media-text-content-height, var(--media-control-height, 24px))
          var(--media-font-family, helvetica neue, segoe ui, roboto, arial, sans-serif));
        color: var(--media-text-color, var(--media-primary-color, rgb(238 238 238)));
        background: var(--media-text-background, var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7))));
        padding: var(--media-control-padding, 10px);
        display: inline-flex;
        justify-content: center;
        align-items: center;
        vertical-align: middle;
        box-sizing: border-box;
        text-align: center;
        pointer-events: auto;
      }

      
      :host(:focus-visible) {
        box-shadow: var(--media-focus-box-shadow, inset 0 0 0 2px rgb(27 127 204 / .9));
        outline: 0;
      }

      
      :host(:where(:focus)) {
        box-shadow: none;
        outline: 0;
      }
    </style>

    ${this.getSlotTemplateHTML(e,t)}
  `},Qi.getSlotTemplateHTML=function(e,t){return`
    <slot></slot>
  `},_.customElements.get(`media-text-display`)||_.customElements.define(`media-text-display`,Qi);var $i=Qi,ea=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},ta=(e,t,n)=>(ea(e,t,`read from private field`),n?n.call(e):t.get(e)),na=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},ra=(e,t,n,r)=>(ea(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ia,aa=class extends Qi{constructor(){super(),na(this,ia,void 0),ra(this,ia,this.shadowRoot.querySelector(`slot`)),ta(this,ia).textContent=ye(this.mediaDuration??0)}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_DURATION]}attributeChangedCallback(e,t,n){e===a.MEDIA_DURATION&&(ta(this,ia).textContent=ye(+n)),super.attributeChangedCallback(e,t,n)}get mediaDuration(){return x(this,a.MEDIA_DURATION)}set mediaDuration(e){S(this,a.MEDIA_DURATION,e)}};ia=new WeakMap,aa.getSlotTemplateHTML=function(e,t){return`
    <slot>${ye(t.mediaDuration)}</slot>
  `},_.customElements.get(`media-duration-display`)||_.customElements.define(`media-duration-display`,aa);var oa=aa,sa={2:g(`Network Error`),3:g(`Decode Error`),4:g(`Source Not Supported`),5:g(`Encryption Error`)},ca={2:g(`A network error caused the media download to fail.`),3:g(`A media error caused playback to be aborted. The media could be corrupt or your browser does not support this format.`),4:g(`An unsupported error occurred. The server or network failed, or your browser does not support this format.`),5:g(`The media is encrypted and there are no keys to decrypt it.`)},la=e=>e.code===1?null:{title:sa[e.code]??`Error ${e.code}`,message:ca[e.code]??e.message},ua=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},da=(e,t,n)=>(ua(e,t,`read from private field`),n?n.call(e):t.get(e)),fa=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},pa=(e,t,n,r)=>(ua(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ma;function ha(e){return e.code&&la(e)!==null}function ga(e){let{title:t,message:n}=la(e)??{},r=``;return t&&(r+=`<slot name="error-${e.code}-title"><h3>${t}</h3></slot>`),n&&(r+=`<slot name="error-${e.code}-message"><p>${n}</p></slot>`),r}var _a=[a.MEDIA_ERROR_CODE,a.MEDIA_ERROR_MESSAGE],va=class extends ui{constructor(){super(...arguments),fa(this,ma,null)}static get observedAttributes(){return[...super.observedAttributes,..._a]}formatErrorMessage(e){return this.constructor.formatErrorMessage(e)}attributeChangedCallback(e,t,n){if(super.attributeChangedCallback(e,t,n),!_a.includes(e))return;let r=this.mediaError??{code:this.mediaErrorCode,message:this.mediaErrorMessage};if(this.open=ha(r),this.open&&(this.shadowRoot.querySelector(`slot`).name=`error-${this.mediaErrorCode}`,this.shadowRoot.querySelector(`#content`).innerHTML=this.formatErrorMessage(r),!this.hasAttribute(`aria-label`))){let{title:e}=la(r);e&&this.setAttribute(`aria-label`,e)}}get mediaError(){return da(this,ma)}set mediaError(e){pa(this,ma,e)}get mediaErrorCode(){return x(this,`mediaerrorcode`)}set mediaErrorCode(e){S(this,`mediaerrorcode`,e)}get mediaErrorMessage(){return T(this,`mediaerrormessage`)}set mediaErrorMessage(e){E(this,`mediaerrormessage`,e)}};ma=new WeakMap,va.getSlotTemplateHTML=function(e){return`
    <style>
      :host {
        background: rgb(20 20 30 / .8);
      }

      #content {
        display: block;
        padding: 1.2em 1.5em;
      }

      h3,
      p {
        margin-block: 0 .3em;
      }
    </style>
    <slot name="error-${e.mediaerrorcode}" id="content">
      ${ga({code:+e.mediaerrorcode,message:e.mediaerrormessage})}
    </slot>
  `},va.formatErrorMessage=ga,_.customElements.get(`media-error-dialog`)||_.customElements.define(`media-error-dialog`,va);var ya=va,ba=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},xa=(e,t,n)=>(ba(e,t,`read from private field`),n?n.call(e):t.get(e)),Sa=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Ca,wa;function Ta(){return`
    <h2>Keyboard Shortcuts</h2>
    <table class="shortcuts-table">${[{keys:[`Space`,`k`],description:`Toggle Playback`},{keys:[`m`],description:`Toggle mute`},{keys:[`f`],description:`Toggle fullscreen`},{keys:[`c`],description:`Toggle captions or subtitles, if available`},{keys:[`p`],description:`Toggle Picture in Picture`},{keys:[`←`,`j`],description:`Seek back 10s`},{keys:[`→`,`l`],description:`Seek forward 10s`},{keys:[`↑`],description:`Turn volume up`},{keys:[`↓`],description:`Turn volume down`},{keys:[`< (SHIFT+,)`],description:`Decrease playback rate`},{keys:[`> (SHIFT+.)`],description:`Increase playback rate`}].map(({keys:e,description:t})=>`
      <tr>
        <td>
          <div class="key-combo">${e.map((e,t)=>t>0?`<span class="key-separator">or</span><span class="key">${e}</span>`:`<span class="key">${e}</span>`).join(``)}</div>
        </td>
        <td class="description">${t}</td>
      </tr>
    `).join(``)}</table>
  `}var Ea=class extends ui{constructor(){super(...arguments),Sa(this,Ca,e=>{if(!this.open)return;let t=this.shadowRoot?.querySelector(`#content`);if(!t)return;let n=e.composedPath(),r=n[0]===this||n.includes(this),i=n.includes(t);r&&!i&&(this.open=!1)}),Sa(this,wa,e=>{if(!this.open)return;let t=e.shiftKey&&(e.key===`/`||e.key===`?`);e.key!==`Escape`&&!t||e.ctrlKey||e.altKey||e.metaKey||(this.open=!1,e.preventDefault(),e.stopPropagation())})}connectedCallback(){super.connectedCallback(),this.open&&(this.addEventListener(`click`,xa(this,Ca)),document.addEventListener(`keydown`,xa(this,wa)))}disconnectedCallback(){this.removeEventListener(`click`,xa(this,Ca)),document.removeEventListener(`keydown`,xa(this,wa))}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===`open`&&(this.open?(this.addEventListener(`click`,xa(this,Ca)),document.addEventListener(`keydown`,xa(this,wa))):(this.removeEventListener(`click`,xa(this,Ca)),document.removeEventListener(`keydown`,xa(this,wa))))}};Ca=new WeakMap,wa=new WeakMap,Ea.getSlotTemplateHTML=function(e){return`
    <style>
      :host {
        position: fixed;
        top: 0;
        left: 0;
        z-index: 9999;
        background: rgb(20 20 30 / .8);
        backdrop-filter: blur(10px);
      }

      #content {
        display: block;
        width: clamp(400px, 40vw, 700px);
        max-width: 90vw;
        text-align: left;
      }

      h2 {
        margin: 0 0 1.5rem 0;
        font-size: 1.5rem;
        font-weight: 500;
        text-align: center;
      }

      .shortcuts-table {
        width: 100%;
        border-collapse: collapse;
      }

      .shortcuts-table tr {
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      .shortcuts-table tr:last-child {
        border-bottom: none;
      }

      .shortcuts-table td {
        padding: 0.75rem 0.5rem;
      }

      .shortcuts-table td:first-child {
        text-align: right;
        padding-right: 1rem;
        width: 40%;
        min-width: 120px;
      }

      .shortcuts-table td:last-child {
        padding-left: 1rem;
      }

      .key {
        display: inline-block;
        background: rgba(255, 255, 255, 0.15);
        border: 1px solid rgba(255, 255, 255, 0.2);
        border-radius: 4px;
        padding: 0.25rem 0.5rem;
        font-family: 'Courier New', monospace;
        font-size: 0.9rem;
        font-weight: 500;
        min-width: 1.5rem;
        text-align: center;
        margin: 0 0.2rem;
      }

      .description {
        color: rgba(255, 255, 255, 0.9);
        font-size: 0.95rem;
      }

      .key-combo {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 0.3rem;
      }

      .key-separator {
        color: rgba(255, 255, 255, 0.5);
        font-size: 0.9rem;
      }
    </style>
    <slot id="content">
      ${Ta()}
    </slot>
  `},_.customElements.get(`media-keyboard-shortcuts-dialog`)||_.customElements.define(`media-keyboard-shortcuts-dialog`,Ea);var Da=Ea,Oa=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},ka=(e,t,n)=>(Oa(e,t,`read from private field`),n?n.call(e):t.get(e)),Aa=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},ja=(e,t,n,r)=>(Oa(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ma,Na=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M16 3v2.5h3.5V9H22V3h-6ZM4 9h2.5V5.5H10V3H4v6Zm15.5 9.5H16V21h6v-6h-2.5v3.5ZM6.5 15H4v6h6v-2.5H6.5V15Z"/>
</svg>`,Pa=`<svg aria-hidden="true" viewBox="0 0 26 24">
  <path d="M18.5 6.5V3H16v6h6V6.5h-3.5ZM16 21h2.5v-3.5H22V15h-6v6ZM4 17.5h3.5V21H10v-6H4v2.5Zm3.5-11H4V9h6V3H7.5v3.5Z"/>
</svg>`,Fa=e=>{let t=e.mediaIsFullscreen?g(`exit fullscreen mode`):g(`enter fullscreen mode`);e.setAttribute(`aria-label`,t)},Ia=class extends V{constructor(){super(...arguments),Aa(this,Ma,null)}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_IS_FULLSCREEN,a.MEDIA_FULLSCREEN_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),Fa(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_IS_FULLSCREEN&&Fa(this)}get mediaFullscreenUnavailable(){return T(this,a.MEDIA_FULLSCREEN_UNAVAILABLE)}set mediaFullscreenUnavailable(e){E(this,a.MEDIA_FULLSCREEN_UNAVAILABLE,e)}get mediaIsFullscreen(){return C(this,a.MEDIA_IS_FULLSCREEN)}set mediaIsFullscreen(e){w(this,a.MEDIA_IS_FULLSCREEN,e)}handleClick(e){ja(this,Ma,e);let t=ka(this,Ma)instanceof PointerEvent,n=this.mediaIsFullscreen?new _.CustomEvent(f.MEDIA_EXIT_FULLSCREEN_REQUEST,{composed:!0,bubbles:!0}):new _.CustomEvent(f.MEDIA_ENTER_FULLSCREEN_REQUEST,{composed:!0,bubbles:!0,detail:t});this.dispatchEvent(n)}};Ma=new WeakMap,Ia.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${a.MEDIA_IS_FULLSCREEN}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      
      :host(:not([${a.MEDIA_IS_FULLSCREEN}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${a.MEDIA_IS_FULLSCREEN}]) slot[name=tooltip-enter],
      :host(:not([${a.MEDIA_IS_FULLSCREEN}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${Na}</slot>
      <slot name="exit">${Pa}</slot>
    </slot>
  `},Ia.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${g(`Enter fullscreen mode`)}</slot>
    <slot name="tooltip-exit">${g(`Exit fullscreen mode`)}</slot>
  `},_.customElements.get(`media-fullscreen-button`)||_.customElements.define(`media-fullscreen-button`,Ia);var La=Ia,{MEDIA_TIME_IS_LIVE:Ra,MEDIA_PAUSED:za}=a,{MEDIA_SEEK_TO_LIVE_REQUEST:Ba,MEDIA_PLAY_REQUEST:Va}=f,Ha=`<svg viewBox="0 0 6 12" aria-hidden="true"><circle cx="3" cy="6" r="2"></circle></svg>`,Ua=e=>{let t=e.mediaPaused||!e.mediaTimeIsLive,n=g(t?`seek to live`:`playing live`);e.setAttribute(`aria-label`,n);let r=e.shadowRoot?.querySelector(`slot[name="text"]`);r&&(r.textContent=g(`live`)),t?e.removeAttribute(`aria-disabled`):e.setAttribute(`aria-disabled`,`true`)},Wa=class extends V{static get observedAttributes(){return[...super.observedAttributes,Ra,za]}connectedCallback(){super.connectedCallback(),Ua(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),Ua(this)}get mediaPaused(){return C(this,a.MEDIA_PAUSED)}set mediaPaused(e){w(this,a.MEDIA_PAUSED,e)}get mediaTimeIsLive(){return C(this,a.MEDIA_TIME_IS_LIVE)}set mediaTimeIsLive(e){w(this,a.MEDIA_TIME_IS_LIVE,e)}handleClick(){(this.mediaPaused||!this.mediaTimeIsLive)&&(this.dispatchEvent(new _.CustomEvent(Ba,{composed:!0,bubbles:!0})),this.hasAttribute(za)&&this.dispatchEvent(new _.CustomEvent(Va,{composed:!0,bubbles:!0})))}};Wa.getSlotTemplateHTML=function(e){return`
    <style>
      :host { --media-tooltip-display: none; }
      
      slot[name=indicator] > *,
      :host ::slotted([slot=indicator]) {
        
        min-width: auto;
        fill: var(--media-live-button-icon-color, rgb(140, 140, 140));
        color: var(--media-live-button-icon-color, rgb(140, 140, 140));
      }

      :host([${Ra}]:not([${za}])) slot[name=indicator] > *,
      :host([${Ra}]:not([${za}])) ::slotted([slot=indicator]) {
        fill: var(--media-live-button-indicator-color, rgb(255, 0, 0));
        color: var(--media-live-button-indicator-color, rgb(255, 0, 0));
      }

      :host([${Ra}]:not([${za}])) {
        cursor: var(--media-cursor, not-allowed);
      }

      slot[name=text]{
        text-transform: uppercase;
      }

    </style>

    <slot name="indicator">${Ha}</slot>
    
    <slot name="spacer">&nbsp;</slot><slot name="text">${g(`live`)}</slot>
  `},_.customElements.get(`media-live-button`)||_.customElements.define(`media-live-button`,Wa);var Ga=Wa,Ka=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},qa=(e,t,n)=>(Ka(e,t,`read from private field`),n?n.call(e):t.get(e)),Ja=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Ya=(e,t,n,r)=>(Ka(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Xa,Za,Qa={LOADING_DELAY:`loadingdelay`,NO_AUTOHIDE:`noautohide`},$a=500,eo=`
<svg aria-hidden="true" viewBox="0 0 100 100">
  <path d="M73,50c0-12.7-10.3-23-23-23S27,37.3,27,50 M30.9,50c0-10.5,8.5-19.1,19.1-19.1S69.1,39.5,69.1,50">
    <animateTransform
       attributeName="transform"
       attributeType="XML"
       type="rotate"
       dur="1s"
       from="0 50 50"
       to="360 50 50"
       repeatCount="indefinite" />
  </path>
</svg>
`,to=class extends _.HTMLElement{constructor(){if(super(),Ja(this,Xa,void 0),Ja(this,Za,$a),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[l.MEDIA_CONTROLLER,a.MEDIA_PAUSED,a.MEDIA_LOADING,Qa.LOADING_DELAY]}attributeChangedCallback(e,t,n){var r,i,a,o;e===Qa.LOADING_DELAY&&t!==n?this.loadingDelay=Number(n):e===l.MEDIA_CONTROLLER&&(t&&((i=(r=qa(this,Xa))?.unassociateElement)==null||i.call(r,this),Ya(this,Xa,null)),n&&this.isConnected&&(Ya(this,Xa,this.getRootNode()?.getElementById(n)),(o=(a=qa(this,Xa))?.associateElement)==null||o.call(a,this)))}connectedCallback(){var e,t;let n=this.getAttribute(l.MEDIA_CONTROLLER);n&&(Ya(this,Xa,this.getRootNode()?.getElementById(n)),(t=(e=qa(this,Xa))?.associateElement)==null||t.call(e,this))}disconnectedCallback(){var e,t;(t=(e=qa(this,Xa))?.unassociateElement)==null||t.call(e,this),Ya(this,Xa,null)}get loadingDelay(){return qa(this,Za)}set loadingDelay(e){Ya(this,Za,e);let{style:t}=b(this.shadowRoot,`:host`);t.setProperty(`--_loading-indicator-delay`,`var(--media-loading-indicator-transition-delay, ${e}ms)`)}get mediaPaused(){return C(this,a.MEDIA_PAUSED)}set mediaPaused(e){w(this,a.MEDIA_PAUSED,e)}get mediaLoading(){return C(this,a.MEDIA_LOADING)}set mediaLoading(e){w(this,a.MEDIA_LOADING,e)}get mediaController(){return T(this,l.MEDIA_CONTROLLER)}set mediaController(e){E(this,l.MEDIA_CONTROLLER,e)}get noAutohide(){return C(this,Qa.NO_AUTOHIDE)}set noAutohide(e){w(this,Qa.NO_AUTOHIDE,e)}};Xa=new WeakMap,Za=new WeakMap,to.shadowRootOptions={mode:`open`},to.getTemplateHTML=function(e){return`
    <style>
      :host {
        display: var(--media-control-display, var(--media-loading-indicator-display, inline-block));
        vertical-align: middle;
        box-sizing: border-box;
        --_loading-indicator-delay: var(--media-loading-indicator-transition-delay, ${$a}ms);
      }

      #status {
        color: rgba(0,0,0,0);
        width: 0px;
        height: 0px;
      }

      :host slot[name=icon] > *,
      :host ::slotted([slot=icon]) {
        opacity: var(--media-loading-indicator-opacity, 0);
        transition: opacity 0.15s;
      }

      :host([${a.MEDIA_LOADING}]:not([${a.MEDIA_PAUSED}])) slot[name=icon] > *,
      :host([${a.MEDIA_LOADING}]:not([${a.MEDIA_PAUSED}])) ::slotted([slot=icon]) {
        opacity: var(--media-loading-indicator-opacity, 1);
        transition: opacity 0.15s var(--_loading-indicator-delay);
      }

      :host #status {
        visibility: var(--media-loading-indicator-opacity, hidden);
        transition: visibility 0.15s;
      }

      :host([${a.MEDIA_LOADING}]:not([${a.MEDIA_PAUSED}])) #status {
        visibility: var(--media-loading-indicator-opacity, visible);
        transition: visibility 0.15s var(--_loading-indicator-delay);
      }

      svg, img, ::slotted(svg), ::slotted(img) {
        width: var(--media-loading-indicator-icon-width);
        height: var(--media-loading-indicator-icon-height, 100px);
        fill: var(--media-icon-color, var(--media-primary-color, rgb(238 238 238)));
        vertical-align: middle;
      }
    </style>

    <slot name="icon">${eo}</slot>
    <div id="status" role="status" aria-live="polite">${g(`media loading`)}</div>
  `},_.customElements.get(`media-loading-indicator`)||_.customElements.define(`media-loading-indicator`,to);var no=to,ro=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M16.5 12A4.5 4.5 0 0 0 14 8v2.18l2.45 2.45a4.22 4.22 0 0 0 .05-.63Zm2.5 0a6.84 6.84 0 0 1-.54 2.64L20 16.15A8.8 8.8 0 0 0 21 12a9 9 0 0 0-7-8.77v2.06A7 7 0 0 1 19 12ZM4.27 3 3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25A6.92 6.92 0 0 1 14 18.7v2.06A9 9 0 0 0 17.69 19l2 2.05L21 19.73l-9-9L4.27 3ZM12 4 9.91 6.09 12 8.18V4Z"/>
</svg>`,io=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4Z"/>
</svg>`,ao=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M3 9v6h4l5 5V4L7 9H3Zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.47 4.47 0 0 0 2.5-4ZM14 3.23v2.06a7 7 0 0 1 0 13.42v2.06a9 9 0 0 0 0-17.54Z"/>
</svg>`,oo=e=>{let t=e.mediaVolumeLevel===`off`?g(`unmute`):g(`mute`);e.setAttribute(`aria-label`,t)},so=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_VOLUME_LEVEL]}connectedCallback(){super.connectedCallback(),oo(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_VOLUME_LEVEL&&oo(this)}get mediaVolumeLevel(){return T(this,a.MEDIA_VOLUME_LEVEL)}set mediaVolumeLevel(e){E(this,a.MEDIA_VOLUME_LEVEL,e)}handleClick(){let e=this.mediaVolumeLevel===`off`?f.MEDIA_UNMUTE_REQUEST:f.MEDIA_MUTE_REQUEST;this.dispatchEvent(new _.CustomEvent(e,{composed:!0,bubbles:!0}))}};so.getSlotTemplateHTML=function(e){return`
    <style>
      :host(:not([${a.MEDIA_VOLUME_LEVEL}])) slot[name=icon] slot:not([name=high]),
      :host([${a.MEDIA_VOLUME_LEVEL}=high]) slot[name=icon] slot:not([name=high]) {
        display: none !important;
      }

      :host([${a.MEDIA_VOLUME_LEVEL}=off]) slot[name=icon] slot:not([name=off]) {
        display: none !important;
      }

      :host([${a.MEDIA_VOLUME_LEVEL}=low]) slot[name=icon] slot:not([name=low]) {
        display: none !important;
      }

      :host([${a.MEDIA_VOLUME_LEVEL}=medium]) slot[name=icon] slot:not([name=medium]) {
        display: none !important;
      }

      :host(:not([${a.MEDIA_VOLUME_LEVEL}=off])) slot[name=tooltip-unmute],
      :host([${a.MEDIA_VOLUME_LEVEL}=off]) slot[name=tooltip-mute] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="off">${ro}</slot>
      <slot name="low">${io}</slot>
      <slot name="medium">${io}</slot>
      <slot name="high">${ao}</slot>
    </slot>
  `},so.getTooltipContentHTML=function(){return`
    <slot name="tooltip-mute">${g(`Mute`)}</slot>
    <slot name="tooltip-unmute">${g(`Unmute`)}</slot>
  `},_.customElements.get(`media-mute-button`)||_.customElements.define(`media-mute-button`,so);var co=so,lo=`<svg aria-hidden="true" viewBox="0 0 28 24">
  <path d="M24 3H4a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h20a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1Zm-1 16H5V5h18v14Zm-3-8h-7v5h7v-5Z"/>
</svg>`,uo=e=>{let t=e.mediaIsPip?g(`exit picture in picture mode`):g(`enter picture in picture mode`);e.setAttribute(`aria-label`,t)},fo=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_IS_PIP,a.MEDIA_PIP_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),uo(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_IS_PIP&&uo(this)}get mediaPipUnavailable(){return T(this,a.MEDIA_PIP_UNAVAILABLE)}set mediaPipUnavailable(e){E(this,a.MEDIA_PIP_UNAVAILABLE,e)}get mediaIsPip(){return C(this,a.MEDIA_IS_PIP)}set mediaIsPip(e){w(this,a.MEDIA_IS_PIP,e)}handleClick(){let e=this.mediaIsPip?f.MEDIA_EXIT_PIP_REQUEST:f.MEDIA_ENTER_PIP_REQUEST;this.dispatchEvent(new _.CustomEvent(e,{composed:!0,bubbles:!0}))}};fo.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${a.MEDIA_IS_PIP}]) slot[name=icon] slot:not([name=exit]) {
        display: none !important;
      }

      :host(:not([${a.MEDIA_IS_PIP}])) slot[name=icon] slot:not([name=enter]) {
        display: none !important;
      }

      :host([${a.MEDIA_IS_PIP}]) slot[name=tooltip-enter],
      :host(:not([${a.MEDIA_IS_PIP}])) slot[name=tooltip-exit] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="enter">${lo}</slot>
      <slot name="exit">${lo}</slot>
    </slot>
  `},fo.getTooltipContentHTML=function(){return`
    <slot name="tooltip-enter">${g(`Enter picture in picture mode`)}</slot>
    <slot name="tooltip-exit">${g(`Exit picture in picture mode`)}</slot>
  `},_.customElements.get(`media-pip-button`)||_.customElements.define(`media-pip-button`,fo);var po=fo,mo=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},ho=(e,t,n)=>(mo(e,t,`read from private field`),n?n.call(e):t.get(e)),go=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},_o,vo={RATES:`rates`},yo=[1,1.2,1.5,1.7,2];function bo(e){return Math.round(e*100)/100}var xo=class extends V{constructor(){super(),go(this,_o,new It(this,vo.RATES,{defaultValue:yo})),this.container=this.shadowRoot.querySelector(`slot[name="icon"]`),this.container.innerHTML=`${bo(this.mediaPlaybackRate??1)}x`}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_PLAYBACK_RATE,vo.RATES]}attributeChangedCallback(e,t,n){if(super.attributeChangedCallback(e,t,n),e===vo.RATES&&(ho(this,_o).value=n),e===a.MEDIA_PLAYBACK_RATE){let e=n?+n:NaN,t=bo(Number.isNaN(e)?1:e);this.container.innerHTML=`${t}x`,this.setAttribute(`aria-label`,g(`Playback rate {playbackRate}`,{playbackRate:t}))}}get rates(){return ho(this,_o)}set rates(e){e?Array.isArray(e)?ho(this,_o).value=e.join(` `):typeof e==`string`&&(ho(this,_o).value=e):ho(this,_o).value=``}get mediaPlaybackRate(){return x(this,a.MEDIA_PLAYBACK_RATE,1)}set mediaPlaybackRate(e){S(this,a.MEDIA_PLAYBACK_RATE,e)}handleClick(){let e=Array.from(ho(this,_o).values(),e=>+e).sort((e,t)=>e-t),t=e.find(e=>e>this.mediaPlaybackRate)??e[0]??1,n=new _.CustomEvent(f.MEDIA_PLAYBACK_RATE_REQUEST,{composed:!0,bubbles:!0,detail:t});this.dispatchEvent(n)}};_o=new WeakMap,xo.getSlotTemplateHTML=function(e){return`
    <style>
      :host {
        min-width: 5ch;
        padding: var(--media-button-padding, var(--media-control-padding, 10px 5px));
      }
    </style>
    <slot name="icon">${e.mediaplaybackrate?bo(+e.mediaplaybackrate):1}x</slot>
  `},xo.getTooltipContentHTML=function(){return g(`Playback rate`)},_.customElements.get(`media-playback-rate-button`)||_.customElements.define(`media-playback-rate-button`,xo);var So=xo,Co=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="m6 21 15-9L6 3v18Z"/>
</svg>`,wo=`<svg aria-hidden="true" viewBox="0 0 24 24">
  <path d="M6 20h4V4H6v16Zm8-16v16h4V4h-4Z"/>
</svg>`,To=e=>{let t=e.mediaPaused?g(`play`):g(`pause`);e.setAttribute(`aria-label`,t)},Eo=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_PAUSED,a.MEDIA_ENDED]}connectedCallback(){super.connectedCallback(),To(this)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),(e===a.MEDIA_PAUSED||e===a.MEDIA_LANG)&&To(this)}get mediaPaused(){return C(this,a.MEDIA_PAUSED)}set mediaPaused(e){w(this,a.MEDIA_PAUSED,e)}handleClick(){let e=this.mediaPaused?f.MEDIA_PLAY_REQUEST:f.MEDIA_PAUSE_REQUEST;this.dispatchEvent(new _.CustomEvent(e,{composed:!0,bubbles:!0}))}};Eo.getSlotTemplateHTML=function(e){return`
    <style>
      :host([${a.MEDIA_PAUSED}]) slot[name=pause],
      :host(:not([${a.MEDIA_PAUSED}])) slot[name=play] {
        display: none !important;
      }

      :host([${a.MEDIA_PAUSED}]) slot[name=tooltip-pause],
      :host(:not([${a.MEDIA_PAUSED}])) slot[name=tooltip-play] {
        display: none;
      }
    </style>

    <slot name="icon">
      <slot name="play">${Co}</slot>
      <slot name="pause">${wo}</slot>
    </slot>
  `},Eo.getTooltipContentHTML=function(){return`
    <slot name="tooltip-play">${g(`Play`)}</slot>
    <slot name="tooltip-pause">${g(`Pause`)}</slot>
  `},_.customElements.get(`media-play-button`)||_.customElements.define(`media-play-button`,Eo);var Do=Eo,Oo={PLACEHOLDER_SRC:`placeholdersrc`,SRC:`src`},ko=e=>{e.style.removeProperty(`background-image`)},Ao=(e,t)=>{e.style[`background-image`]=`url('${t}')`},jo=class extends _.HTMLElement{static get observedAttributes(){return[Oo.PLACEHOLDER_SRC,Oo.SRC]}constructor(){if(super(),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}this.image=this.shadowRoot.querySelector(`#image`)}attributeChangedCallback(e,t,n){e===Oo.SRC&&(n==null?this.image.removeAttribute(Oo.SRC):this.image.setAttribute(Oo.SRC,n)),e===Oo.PLACEHOLDER_SRC&&(n==null?ko(this.image):Ao(this.image,n))}get placeholderSrc(){return T(this,Oo.PLACEHOLDER_SRC)}set placeholderSrc(e){E(this,Oo.SRC,e)}get src(){return T(this,Oo.SRC)}set src(e){E(this,Oo.SRC,e)}};jo.shadowRootOptions={mode:`open`},jo.getTemplateHTML=function(e){return`
    <style>
      :host {
        pointer-events: none;
        display: var(--media-poster-image-display, inline-block);
        box-sizing: border-box;
      }

      img {
        max-width: 100%;
        max-height: 100%;
        min-width: 100%;
        min-height: 100%;
        background-repeat: no-repeat;
        background-position: var(--media-poster-image-background-position, var(--media-object-position, center));
        background-size: var(--media-poster-image-background-size, var(--media-object-fit, contain));
        object-fit: var(--media-object-fit, contain);
        object-position: var(--media-object-position, center);
      }
    </style>

    <img part="poster img" aria-hidden="true" id="image"/>
  `},_.customElements.get(`media-poster-image`)||_.customElements.define(`media-poster-image`,jo);var Mo=jo,No=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Po=(e,t,n)=>(No(e,t,`read from private field`),n?n.call(e):t.get(e)),Fo=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Io=(e,t,n,r)=>(No(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Lo,Ro=class extends Qi{constructor(){super(),Fo(this,Lo,void 0),Io(this,Lo,this.shadowRoot.querySelector(`slot`))}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_PREVIEW_CHAPTER,a.MEDIA_LANG]}attributeChangedCallback(e,t,n){if(super.attributeChangedCallback(e,t,n),(e===a.MEDIA_PREVIEW_CHAPTER||e===a.MEDIA_LANG)&&n!==t&&n!=null){if(Po(this,Lo).textContent=n,n!==``){let e=g(`chapter: {chapterName}`,{chapterName:n});this.setAttribute(`aria-valuetext`,e)}else this.removeAttribute(`aria-valuetext`)}}get mediaPreviewChapter(){return T(this,a.MEDIA_PREVIEW_CHAPTER)}set mediaPreviewChapter(e){E(this,a.MEDIA_PREVIEW_CHAPTER,e)}};Lo=new WeakMap,_.customElements.get(`media-preview-chapter-display`)||_.customElements.define(`media-preview-chapter-display`,Ro);var zo=Ro,Bo=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Vo=(e,t,n)=>(Bo(e,t,`read from private field`),n?n.call(e):t.get(e)),Ho=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Uo=(e,t,n,r)=>(Bo(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Wo,Go=class extends _.HTMLElement{constructor(){if(super(),Ho(this,Wo,void 0),!this.shadowRoot){this.attachShadow(this.constructor.shadowRootOptions);let e=y(this.attributes);this.shadowRoot.innerHTML=this.constructor.getTemplateHTML(e)}}static get observedAttributes(){return[l.MEDIA_CONTROLLER,a.MEDIA_PREVIEW_IMAGE,a.MEDIA_PREVIEW_COORDS]}connectedCallback(){var e,t;let n=this.getAttribute(l.MEDIA_CONTROLLER);n&&(Uo(this,Wo,this.getRootNode()?.getElementById(n)),(t=(e=Vo(this,Wo))?.associateElement)==null||t.call(e,this))}disconnectedCallback(){var e,t;(t=(e=Vo(this,Wo))?.unassociateElement)==null||t.call(e,this),Uo(this,Wo,null)}attributeChangedCallback(e,t,n){var r,i,o,s;[a.MEDIA_PREVIEW_IMAGE,a.MEDIA_PREVIEW_COORDS].includes(e)&&this.update(),e===l.MEDIA_CONTROLLER&&(t&&((i=(r=Vo(this,Wo))?.unassociateElement)==null||i.call(r,this),Uo(this,Wo,null)),n&&this.isConnected&&(Uo(this,Wo,this.getRootNode()?.getElementById(n)),(s=(o=Vo(this,Wo))?.associateElement)==null||s.call(o,this)))}get mediaPreviewImage(){return T(this,a.MEDIA_PREVIEW_IMAGE)}set mediaPreviewImage(e){E(this,a.MEDIA_PREVIEW_IMAGE,e)}get mediaPreviewCoords(){let e=this.getAttribute(a.MEDIA_PREVIEW_COORDS);if(e)return e.split(/\s+/).map(e=>+e)}set mediaPreviewCoords(e){e?this.setAttribute(a.MEDIA_PREVIEW_COORDS,e.join(` `)):this.removeAttribute(a.MEDIA_PREVIEW_COORDS)}update(){let e=this.mediaPreviewCoords,t=this.mediaPreviewImage;if(!(e&&t))return;let[n,r,i,a]=e,o=t.split(`#`)[0],s=getComputedStyle(this),{maxWidth:c,maxHeight:l,minWidth:u,minHeight:d}=s,f=s.getPropertyValue(`--media-preview-thumbnail-object-fit`).trim()||`contain`,p,m;if(f===`fill`){let e=parseInt(c)/i,t=parseInt(l)/a,n=parseInt(u)/i,r=parseInt(d)/a;p=e<1?e:Math.max(e,n),m=t<1?t:Math.max(t,r)}else{let e=Math.min(parseInt(c)/i,parseInt(l)/a),t=Math.max(parseInt(u)/i,parseInt(d)/a),n=e<1?e:t>1?t:1;p=n,m=n}let{style:ee}=b(this.shadowRoot,`:host`),h=b(this.shadowRoot,`img`).style,te=this.shadowRoot.querySelector(`img`),ne=Math.min(p,m)<1?`min`:`max`;ee.setProperty(`${ne}-width`,`initial`,`important`),ee.setProperty(`${ne}-height`,`initial`,`important`),ee.width=`${i*p}px`,ee.height=`${a*m}px`;let re=()=>{h.width=`${this.imgWidth*p}px`,h.height=`${this.imgHeight*m}px`,h.display=`block`};te.src!==o&&(te.onload=()=>{this.imgWidth=te.naturalWidth,this.imgHeight=te.naturalHeight,re(),te.onload=null},te.src=o,re()),re(),h.transform=`translate(-${n*p}px, -${r*m}px)`}};Wo=new WeakMap,Go.shadowRootOptions={mode:`open`},Go.getTemplateHTML=function(e){return`
    <style>
      :host {
        box-sizing: border-box;
        display: var(--media-control-display, var(--media-preview-thumbnail-display, inline-block));
        overflow: hidden;
      }

      img {
        display: none;
        position: relative;
      }
    </style>
    <img crossorigin loading="eager" decoding="async">
  `},_.customElements.get(`media-preview-thumbnail`)||_.customElements.define(`media-preview-thumbnail`,Go);var Ko=Go,qo=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Jo=(e,t,n)=>(qo(e,t,`read from private field`),n?n.call(e):t.get(e)),Yo=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Xo=(e,t,n,r)=>(qo(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Zo,Qo=class extends Qi{constructor(){super(),Yo(this,Zo,void 0),Xo(this,Zo,this.shadowRoot.querySelector(`slot`)),Jo(this,Zo).textContent=ye(0)}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_PREVIEW_TIME]}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_PREVIEW_TIME&&n!=null&&(Jo(this,Zo).textContent=ye(parseFloat(n)))}get mediaPreviewTime(){return x(this,a.MEDIA_PREVIEW_TIME)}set mediaPreviewTime(e){S(this,a.MEDIA_PREVIEW_TIME,e)}};Zo=new WeakMap,_.customElements.get(`media-preview-time-display`)||_.customElements.define(`media-preview-time-display`,Qo);var $o=Qo,es={SEEK_OFFSET:`seekoffset`},ts=30,ns=e=>`
  <svg aria-hidden="true" viewBox="0 0 20 24">
    <defs>
      <style>.text{font-size:8px;font-family:Arial-BoldMT, Arial;font-weight:700;}</style>
    </defs>
    <text class="text value" transform="translate(2.18 19.87)">${e}</text>
    <path d="M10 6V3L4.37 7 10 10.94V8a5.54 5.54 0 0 1 1.9 10.48v2.12A7.5 7.5 0 0 0 10 6Z"/>
  </svg>`,rs=(e,t)=>{e.setAttribute(`aria-label`,g(`seek back {seekOffset} seconds`,{seekOffset:t}))},is=0,as=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_CURRENT_TIME,es.SEEK_OFFSET]}connectedCallback(){super.connectedCallback(),this.seekOffset=x(this,es.SEEK_OFFSET,ts)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),rs(this,this.seekOffset),e===es.SEEK_OFFSET&&(this.seekOffset=x(this,es.SEEK_OFFSET,ts))}get seekOffset(){return x(this,es.SEEK_OFFSET,ts)}set seekOffset(e){S(this,es.SEEK_OFFSET,e),this.setAttribute(`aria-label`,g(`seek back {seekOffset} seconds`,{seekOffset:this.seekOffset})),Fe(Le(this,`icon`),this.seekOffset)}get mediaCurrentTime(){return x(this,a.MEDIA_CURRENT_TIME,is)}set mediaCurrentTime(e){S(this,a.MEDIA_CURRENT_TIME,e)}handleClick(){let e=Math.max(this.mediaCurrentTime-this.seekOffset,0),t=new _.CustomEvent(f.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:e});this.dispatchEvent(t)}};as.getSlotTemplateHTML=function(e,t){return`
    <slot name="icon">${ns(t.seekOffset)}</slot>
  `},as.getTooltipContentHTML=function(){return g(`Seek backward`)},_.customElements.get(`media-seek-backward-button`)||_.customElements.define(`media-seek-backward-button`,as);var os=as,ss={SEEK_OFFSET:`seekoffset`},cs=30,ls=e=>`
  <svg aria-hidden="true" viewBox="0 0 20 24">
    <defs>
      <style>.text{font-size:8px;font-family:Arial-BoldMT, Arial;font-weight:700;}</style>
    </defs>
    <text class="text value" transform="translate(8.9 19.87)">${e}</text>
    <path d="M10 6V3l5.61 4L10 10.94V8a5.54 5.54 0 0 0-1.9 10.48v2.12A7.5 7.5 0 0 1 10 6Z"/>
  </svg>`,us=(e,t)=>{e.setAttribute(`aria-label`,g(`seek forward {seekOffset} seconds`,{seekOffset:t}))},ds=0,fs=class extends V{static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_CURRENT_TIME,ss.SEEK_OFFSET]}connectedCallback(){super.connectedCallback(),this.seekOffset=x(this,ss.SEEK_OFFSET,cs)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),us(this,this.seekOffset),e===ss.SEEK_OFFSET&&(this.seekOffset=x(this,ss.SEEK_OFFSET,cs))}get seekOffset(){return x(this,ss.SEEK_OFFSET,cs)}set seekOffset(e){S(this,ss.SEEK_OFFSET,e),this.setAttribute(`aria-label`,g(`seek forward {seekOffset} seconds`,{seekOffset:this.seekOffset})),Fe(Le(this,`icon`),this.seekOffset)}get mediaCurrentTime(){return x(this,a.MEDIA_CURRENT_TIME,ds)}set mediaCurrentTime(e){S(this,a.MEDIA_CURRENT_TIME,e)}handleClick(){let e=this.mediaCurrentTime+this.seekOffset,t=new _.CustomEvent(f.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:e});this.dispatchEvent(t)}};fs.getSlotTemplateHTML=function(e,t){return`
    <slot name="icon">${ls(t.seekOffset)}</slot>
  `},fs.getTooltipContentHTML=function(){return g(`Seek forward`)},_.customElements.get(`media-seek-forward-button`)||_.customElements.define(`media-seek-forward-button`,fs);var ps=fs,ms=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},K=(e,t,n)=>(ms(e,t,`read from private field`),n?n.call(e):t.get(e)),hs=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},gs=(e,t,n,r)=>(ms(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),_s=(e,t,n)=>(ms(e,t,`access private method`),n),vs,ys,bs,xs,Ss,Cs,ws,Ts,Es,Ds,Os,ks={REMAINING:`remaining`,SHOW_DURATION:`showduration`,NO_TOGGLE:`notoggle`},As=[...Object.values(ks),a.MEDIA_CURRENT_TIME,a.MEDIA_DURATION,a.MEDIA_SEEKABLE],js=[`Enter`,` `],Ms=`&nbsp;/&nbsp;`,Ns=(e,{timesSep:t=Ms}={})=>{let n=e.mediaCurrentTime??0,[,r]=e.mediaSeekable??[],i=0;Number.isFinite(e.mediaDuration)?i=e.mediaDuration:Number.isFinite(r)&&(i=r);let a=e.remaining?ye(0-(i-n)):ye(n);return e.showDuration?`${a}${t}${ye(i)}`:a},Ps=e=>{let t=e.mediaCurrentTime,[,n]=e.mediaSeekable??[],r=null;if(Number.isFinite(e.mediaDuration)?r=e.mediaDuration:Number.isFinite(n)&&(r=n),t==null||r===null){e.setAttribute(`aria-description`,g(`video not loaded, unknown time.`));return}let i=e.remaining?ve(0-(r-t)):ve(t);if(!e.showDuration){e.setAttribute(`aria-description`,i);return}let a=g(`{currentTime} of {totalTime}`,{currentTime:i,totalTime:ve(r)});e.setAttribute(`aria-description`,a)},Fs=e=>{e.setAttribute(`aria-label`,g(`playback time`))},Is=class extends Qi{constructor(){super(),hs(this,xs),hs(this,Cs),hs(this,Ts),hs(this,Ds),hs(this,vs,void 0),hs(this,ys,null),hs(this,bs,e=>{let{metaKey:t,altKey:n,key:r}=e;t||n||!js.includes(r)?this.removeEventListener(`keyup`,K(this,ys)):this.addEventListener(`keyup`,K(this,ys))}),gs(this,vs,this.shadowRoot.querySelector(`slot`)),K(this,vs).innerHTML=`${Ns(this)}`}static get observedAttributes(){return[...super.observedAttributes,...As,`disabled`]}connectedCallback(){let{style:e}=b(this.shadowRoot,`:host(:hover:not([notoggle]))`);e.setProperty(`cursor`,`var(--media-cursor, pointer)`),e.setProperty(`background`,`var(--media-control-hover-background, rgba(50 50 70 / .7))`),this.setAttribute(`aria-label`,g(`playback time`)),_s(this,Ts,Es).call(this),super.connectedCallback()}toggleTimeDisplay(){this.noToggle||(this.hasAttribute(`remaining`)?this.removeAttribute(`remaining`):this.setAttribute(`remaining`,``))}disconnectedCallback(){this.disable(),_s(this,Cs,ws).call(this),super.disconnectedCallback()}attributeChangedCallback(e,t,n){Fs(this),As.includes(e)?this.update():e===`disabled`&&n!==t?n==null?_s(this,Ts,Es).call(this):_s(this,Ds,Os).call(this):e===ks.NO_TOGGLE&&n!==t&&(this.noToggle?_s(this,Ds,Os).call(this):_s(this,Ts,Es).call(this)),super.attributeChangedCallback(e,t,n)}enable(){this.noToggle||(this.tabIndex=0)}disable(){this.tabIndex=-1}get remaining(){return C(this,ks.REMAINING)}set remaining(e){w(this,ks.REMAINING,e)}get showDuration(){return C(this,ks.SHOW_DURATION)}set showDuration(e){w(this,ks.SHOW_DURATION,e)}get noToggle(){return C(this,ks.NO_TOGGLE)}set noToggle(e){w(this,ks.NO_TOGGLE,e)}get mediaDuration(){return x(this,a.MEDIA_DURATION)}set mediaDuration(e){S(this,a.MEDIA_DURATION,e)}get mediaCurrentTime(){return x(this,a.MEDIA_CURRENT_TIME)}set mediaCurrentTime(e){S(this,a.MEDIA_CURRENT_TIME,e)}get mediaSeekable(){let e=this.getAttribute(a.MEDIA_SEEKABLE);if(e)return e.split(`:`).map(e=>+e)}set mediaSeekable(e){e==null?this.removeAttribute(a.MEDIA_SEEKABLE):this.setAttribute(a.MEDIA_SEEKABLE,e.join(`:`))}update(){let e=Ns(this);Ps(this),e!==K(this,vs).innerHTML&&(K(this,vs).innerHTML=e)}};vs=new WeakMap,ys=new WeakMap,bs=new WeakMap,xs=new WeakSet,Ss=function(){K(this,ys)||(gs(this,ys,e=>{let{key:t}=e;js.includes(t)?this.toggleTimeDisplay():this.removeEventListener(`keyup`,K(this,ys))}),this.addEventListener(`keydown`,K(this,bs)),this.addEventListener(`click`,this.toggleTimeDisplay))},Cs=new WeakSet,ws=function(){K(this,ys)&&(this.removeEventListener(`keyup`,K(this,ys)),this.removeEventListener(`keydown`,K(this,bs)),this.removeEventListener(`click`,this.toggleTimeDisplay),gs(this,ys,null))},Ts=new WeakSet,Es=function(){!this.noToggle&&!this.hasAttribute(`disabled`)&&(this.setAttribute(`role`,`button`),this.enable(),_s(this,xs,Ss).call(this))},Ds=new WeakSet,Os=function(){this.removeAttribute(`role`),this.disable(),_s(this,Cs,ws).call(this)},Is.getSlotTemplateHTML=function(e,t){return`
    <slot>${Ns(t)}</slot>
  `},_.customElements.get(`media-time-display`)||_.customElements.define(`media-time-display`,Is);var Ls=Is,Rs=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},q=(e,t,n)=>(Rs(e,t,`read from private field`),n?n.call(e):t.get(e)),zs=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},J=(e,t,n,r)=>(Rs(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Bs=(e,t,n,r)=>({set _(r){J(e,t,r,n)},get _(){return q(e,t,r)}}),Vs,Hs,Us,Ws,Gs,Ks,qs,Js,Ys,Xs,Zs=class{constructor(e,t,n){zs(this,Vs,void 0),zs(this,Hs,void 0),zs(this,Us,void 0),zs(this,Ws,void 0),zs(this,Gs,void 0),zs(this,Ks,void 0),zs(this,qs,void 0),zs(this,Js,void 0),zs(this,Ys,0),zs(this,Xs,(e=performance.now())=>{J(this,Ys,requestAnimationFrame(q(this,Xs))),J(this,Ws,performance.now()-q(this,Us));let t=1e3/this.fps;if(q(this,Ws)>t){J(this,Us,e-q(this,Ws)%t);let n=1e3/((e-q(this,Hs))/++Bs(this,Gs)._),r=(e-q(this,Ks))/1e3/this.duration,i=q(this,qs)+r*this.playbackRate;i-q(this,Vs).valueAsNumber>0?J(this,Js,this.playbackRate/this.duration/n):(J(this,Js,.995*q(this,Js)),i=q(this,Vs).valueAsNumber+q(this,Js)),this.callback(i)}}),J(this,Vs,e),this.callback=t,this.fps=n}start(){q(this,Ys)===0&&(J(this,Us,performance.now()),J(this,Hs,q(this,Us)),J(this,Gs,0),q(this,Xs).call(this))}stop(){q(this,Ys)!==0&&(cancelAnimationFrame(q(this,Ys)),J(this,Ys,0))}update({start:e,duration:t,playbackRate:n}){let r=e-q(this,Vs).valueAsNumber,i=Math.abs(t-this.duration);(r>0||r<-.03||i>=.5)&&this.callback(e),J(this,qs,e),J(this,Ks,performance.now()),this.duration=t,this.playbackRate=n}};Vs=new WeakMap,Hs=new WeakMap,Us=new WeakMap,Ws=new WeakMap,Gs=new WeakMap,Ks=new WeakMap,qs=new WeakMap,Js=new WeakMap,Ys=new WeakMap,Xs=new WeakMap;var Qs=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},Y=(e,t,n)=>(Qs(e,t,`read from private field`),n?n.call(e):t.get(e)),X=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Z=(e,t,n,r)=>(Qs(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Q=(e,t,n)=>(Qs(e,t,`access private method`),n),$s,ec,tc,nc,rc,ic,ac,oc,sc,cc,lc,uc,dc,fc,pc,mc,hc,gc,_c,vc,yc,bc,xc,Sc,Cc,wc,Tc=e=>{let t=e.range,n=ve(+Dc(e)),r=ve(+e.mediaSeekableEnd),i=n&&r?g(`{currentTime} of {totalTime}`,{currentTime:n,totalTime:r}):g(`video not loaded, unknown time.`);t.setAttribute(`aria-valuetext`,i)},Ec=(e,t=e.mediaCurrentTime)=>{let n=Number.isFinite(e.mediaSeekableStart)?e.mediaSeekableStart:0,r=Number.isFinite(e.mediaDuration)?e.mediaDuration:e.mediaSeekableEnd;if(Number.isNaN(r))return 0;let i=(t-n)/(r-n);return Math.max(0,Math.min(i,1))},Dc=(e,t=e.range.valueAsNumber)=>{let n=Number.isFinite(e.mediaSeekableStart)?e.mediaSeekableStart:0,r=Number.isFinite(e.mediaDuration)?e.mediaDuration:e.mediaSeekableEnd;return Number.isNaN(r)?0:t*(r-n)+n},Oc=class extends Ri{constructor(){super(),X(this,uc),X(this,pc),X(this,hc),X(this,_c),X(this,yc),X(this,xc),X(this,Cc),X(this,$s,null),X(this,ec,void 0),X(this,tc,void 0),X(this,nc,void 0),X(this,rc,void 0),X(this,ic,void 0),X(this,ac,void 0),X(this,oc,void 0),X(this,sc,void 0),X(this,cc,void 0),X(this,lc,()=>{Q(this,uc,dc).call(this)?Y(this,ec).start():Y(this,ec).stop()}),X(this,fc,e=>{this.dragging||(le(e)&&(this.range.valueAsNumber=e),Y(this,cc)||this.updateBar())}),this.shadowRoot.querySelector(`#track`).insertAdjacentHTML(`afterbegin`,`<div id="buffered" part="buffered"></div>`),Z(this,tc,this.shadowRoot.querySelectorAll(`[part~="box"]`)),Z(this,rc,this.shadowRoot.querySelector(`[part~="preview-box"]`)),Z(this,ic,this.shadowRoot.querySelector(`[part~="current-box"]`));let e=getComputedStyle(this);Z(this,ac,parseInt(e.getPropertyValue(`--media-box-padding-left`))),Z(this,oc,parseInt(e.getPropertyValue(`--media-box-padding-right`))),Z(this,ec,new Zs(this.range,Y(this,fc),60))}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_PAUSED,a.MEDIA_DURATION,a.MEDIA_SEEKABLE,a.MEDIA_CURRENT_TIME,a.MEDIA_PREVIEW_IMAGE,a.MEDIA_PREVIEW_TIME,a.MEDIA_PREVIEW_CHAPTER,a.MEDIA_BUFFERED,a.MEDIA_PLAYBACK_RATE,a.MEDIA_LOADING,a.MEDIA_ENDED]}connectedCallback(){var e;super.connectedCallback(),this.range.setAttribute(`aria-label`,g(`seek`)),Y(this,lc).call(this),Z(this,$s,this.getRootNode()),(e=Y(this,$s))==null||e.addEventListener(`transitionstart`,this)}disconnectedCallback(){var e;super.disconnectedCallback(),Y(this,ec).stop(),(e=Y(this,$s))==null||e.removeEventListener(`transitionstart`,this),Z(this,$s,null)}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),t!=n&&(e===a.MEDIA_CURRENT_TIME||e===a.MEDIA_PAUSED||e===a.MEDIA_ENDED||e===a.MEDIA_LOADING||e===a.MEDIA_DURATION||e===a.MEDIA_SEEKABLE?(Y(this,ec).update({start:Ec(this),duration:this.mediaSeekableEnd-this.mediaSeekableStart,playbackRate:this.mediaPlaybackRate}),Y(this,lc).call(this),Tc(this)):e===a.MEDIA_BUFFERED&&this.updateBufferedBar(),(e===a.MEDIA_DURATION||e===a.MEDIA_SEEKABLE)&&(this.mediaChaptersCues=Y(this,sc),this.updateBar()))}get mediaChaptersCues(){return Y(this,sc)}set mediaChaptersCues(e){Z(this,sc,e),this.updateSegments(Y(this,sc)?.map(e=>({start:Ec(this,e.startTime),end:Ec(this,e.endTime)})))}get mediaPaused(){return C(this,a.MEDIA_PAUSED)}set mediaPaused(e){w(this,a.MEDIA_PAUSED,e)}get mediaLoading(){return C(this,a.MEDIA_LOADING)}set mediaLoading(e){w(this,a.MEDIA_LOADING,e)}get mediaDuration(){return x(this,a.MEDIA_DURATION)}set mediaDuration(e){S(this,a.MEDIA_DURATION,e)}get mediaCurrentTime(){return x(this,a.MEDIA_CURRENT_TIME)}set mediaCurrentTime(e){S(this,a.MEDIA_CURRENT_TIME,e)}get mediaPlaybackRate(){return x(this,a.MEDIA_PLAYBACK_RATE,1)}set mediaPlaybackRate(e){S(this,a.MEDIA_PLAYBACK_RATE,e)}get mediaBuffered(){let e=this.getAttribute(a.MEDIA_BUFFERED);return e?e.split(` `).map(e=>e.split(`:`).map(e=>+e)):[]}set mediaBuffered(e){if(!e){this.removeAttribute(a.MEDIA_BUFFERED);return}let t=e.map(e=>e.join(`:`)).join(` `);this.setAttribute(a.MEDIA_BUFFERED,t)}get mediaSeekable(){let e=this.getAttribute(a.MEDIA_SEEKABLE);if(e)return e.split(`:`).map(e=>+e)}set mediaSeekable(e){e==null?this.removeAttribute(a.MEDIA_SEEKABLE):this.setAttribute(a.MEDIA_SEEKABLE,e.join(`:`))}get mediaSeekableEnd(){let[,e=this.mediaDuration]=this.mediaSeekable??[];return e}get mediaSeekableStart(){let[e=0]=this.mediaSeekable??[];return e}get mediaPreviewImage(){return T(this,a.MEDIA_PREVIEW_IMAGE)}set mediaPreviewImage(e){E(this,a.MEDIA_PREVIEW_IMAGE,e)}get mediaPreviewTime(){return x(this,a.MEDIA_PREVIEW_TIME)}set mediaPreviewTime(e){S(this,a.MEDIA_PREVIEW_TIME,e)}get mediaEnded(){return C(this,a.MEDIA_ENDED)}set mediaEnded(e){w(this,a.MEDIA_ENDED,e)}updateBar(){super.updateBar(),this.updateBufferedBar(),this.updateCurrentBox()}updateBufferedBar(){let e=this.mediaBuffered;if(!e.length)return;let t;if(this.mediaEnded)t=1;else{let n=this.mediaCurrentTime,[,r=this.mediaSeekableStart]=e.find(([e,t])=>e<=n&&n<=t)??[];t=Ec(this,r)}let{style:n}=b(this.shadowRoot,`#buffered`);n.setProperty(`width`,`${t*100}%`)}updateCurrentBox(){if(!this.shadowRoot.querySelector(`slot[name="current"]`).assignedElements().length)return;let e=b(this.shadowRoot,`#current-rail`),t=b(this.shadowRoot,`[part~="current-box"]`),n=Q(this,pc,mc).call(this,Y(this,ic)),r=Q(this,hc,gc).call(this,n,this.range.valueAsNumber),i=Q(this,_c,vc).call(this,n,this.range.valueAsNumber);e.style.transform=`translateX(${r})`,e.style.setProperty(`--_range-width`,`${n.range.width}`),t.style.setProperty(`--_box-shift`,`${i}`),t.style.setProperty(`--_box-width`,`${n.box.width}px`),t.style.setProperty(`visibility`,`initial`)}handleEvent(e){switch(super.handleEvent(e),e.type){case`input`:Q(this,Cc,wc).call(this);break;case`pointermove`:Q(this,yc,bc).call(this,e);break;case`pointerup`:Y(this,cc)&&Z(this,cc,!1);break;case`pointerdown`:Z(this,cc,!0);break;case`pointerleave`:Q(this,xc,Sc).call(this,null);break;case`transitionstart`:Re(e.target,this)&&setTimeout(()=>Y(this,lc).call(this),0)}}};$s=new WeakMap,ec=new WeakMap,tc=new WeakMap,nc=new WeakMap,rc=new WeakMap,ic=new WeakMap,ac=new WeakMap,oc=new WeakMap,sc=new WeakMap,cc=new WeakMap,lc=new WeakMap,uc=new WeakSet,dc=function(){return this.isConnected&&!this.mediaPaused&&!this.mediaLoading&&!this.mediaEnded&&this.mediaSeekableEnd>0&&He(this)},fc=new WeakMap,pc=new WeakSet,mc=function(e){let t=((this.getAttribute(`bounds`)?ze(this,`#${this.getAttribute(`bounds`)}`):this.parentElement)??this).getBoundingClientRect(),n=this.range.getBoundingClientRect(),r=e.offsetWidth;return{box:{width:r,min:-(n.left-t.left-r/2),max:t.right-n.left-r/2},bounds:t,range:n}},hc=new WeakSet,gc=function(e,t){let n=`${t*100}%`,{width:r,min:i,max:a}=e.box;if(!r)return n;if(Number.isNaN(i)||(n=`max(calc(1 / var(--_range-width) * 100 * ${i}% + var(--media-box-padding-left)), ${n})`),!Number.isNaN(a)){let e=`calc(1 / var(--_range-width) * 100 * ${a}% - var(--media-box-padding-right))`;n=`min(${n}, ${e})`}return n},_c=new WeakSet,vc=function(e,t){let{width:n,min:r,max:i}=e.box,a=t*e.range.width;if(a<r+Y(this,ac)){let t=e.range.left-e.bounds.left-Y(this,ac);return`${a-n/2+t}px`}if(a>i-Y(this,oc)){let t=e.bounds.right-e.range.right-Y(this,oc);return`${a+n/2-t-e.range.width}px`}return 0},yc=new WeakSet,bc=function(e){let t=[...Y(this,tc)].some(t=>e.composedPath().includes(t));if(!this.dragging&&(t||!e.composedPath().includes(this))){Q(this,xc,Sc).call(this,null);return}let n=this.mediaSeekableEnd;if(!n)return;let r=b(this.shadowRoot,`#preview-rail`),i=b(this.shadowRoot,`[part~="preview-box"]`),a=Q(this,pc,mc).call(this,Y(this,rc)),o=(e.clientX-a.range.left)/a.range.width;o=Math.max(0,Math.min(1,o));let s=Q(this,hc,gc).call(this,a,o),c=Q(this,_c,vc).call(this,a,o);r.style.transform=`translateX(${s})`,r.style.setProperty(`--_range-width`,`${a.range.width}`),i.style.setProperty(`--_box-shift`,`${c}`),i.style.setProperty(`--_box-width`,`${a.box.width}px`);let l=Math.round(Y(this,nc))-Math.round(o*n);Math.abs(l)<1&&o>.01&&o<.99||(Z(this,nc,o*n),Q(this,xc,Sc).call(this,Y(this,nc)))},xc=new WeakSet,Sc=function(e){this.dispatchEvent(new _.CustomEvent(f.MEDIA_PREVIEW_REQUEST,{composed:!0,bubbles:!0,detail:e}))},Cc=new WeakSet,wc=function(){Y(this,ec).stop();let e=Dc(this);this.dispatchEvent(new _.CustomEvent(f.MEDIA_SEEK_REQUEST,{composed:!0,bubbles:!0,detail:e}))},Oc.shadowRootOptions={mode:`open`},Oc.getContainerTemplateHTML=function(e){return`
    <style>
      :host {
        --media-box-border-radius: 4px;
        --media-box-padding-left: 10px;
        --media-box-padding-right: 10px;
        --media-preview-border-radius: var(--media-box-border-radius);
        --media-box-arrow-offset: var(--media-box-border-radius);
        --_control-background: var(--media-control-background, var(--media-secondary-color, rgb(20 20 30 / .7)));
        --_preview-background: var(--media-preview-background, var(--_control-background));

        
        contain: layout;
      }

      #buffered {
        background: var(--media-time-range-buffered-color, rgb(255 255 255 / .4));
        position: absolute;
        height: 100%;
        will-change: width;
      }

      #preview-rail,
      #current-rail {
        width: 100%;
        position: absolute;
        left: 0;
        bottom: 100%;
        pointer-events: none;
        will-change: transform;
      }

      [part~="box"] {
        width: min-content;
        
        position: absolute;
        bottom: 100%;
        flex-direction: column;
        align-items: center;
        transform: translateX(-50%);
      }

      [part~="current-box"] {
        display: var(--media-current-box-display, var(--media-box-display, flex));
        margin: var(--media-current-box-margin, var(--media-box-margin, 0 0 5px));
        visibility: hidden;
      }

      [part~="preview-box"] {
        display: var(--media-preview-box-display, var(--media-box-display, flex));
        margin: var(--media-preview-box-margin, var(--media-box-margin, 0 0 5px));
        transition-property: var(--media-preview-transition-property, visibility, opacity);
        transition-duration: var(--media-preview-transition-duration-out, .25s);
        transition-delay: var(--media-preview-transition-delay-out, 0s);
        visibility: hidden;
        opacity: 0;
      }

      :host(:is([${a.MEDIA_PREVIEW_IMAGE}], [${a.MEDIA_PREVIEW_TIME}])[dragging]) [part~="preview-box"] {
        transition-duration: var(--media-preview-transition-duration-in, .5s);
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        visibility: visible;
        opacity: 1;
      }

      @media (hover: hover) {
        :host(:is([${a.MEDIA_PREVIEW_IMAGE}], [${a.MEDIA_PREVIEW_TIME}]):hover) [part~="preview-box"] {
          transition-duration: var(--media-preview-transition-duration-in, .5s);
          transition-delay: var(--media-preview-transition-delay-in, .25s);
          visibility: visible;
          opacity: 1;
        }
      }

      media-preview-thumbnail,
      ::slotted(media-preview-thumbnail) {
        visibility: hidden;
        
        transition: visibility 0s .25s;
        transition-delay: calc(var(--media-preview-transition-delay-out, 0s) + var(--media-preview-transition-duration-out, .25s));
        background: var(--media-preview-thumbnail-background, var(--_preview-background));
        box-shadow: var(--media-preview-thumbnail-box-shadow, 0 0 4px rgb(0 0 0 / .2));
        max-width: var(--media-preview-thumbnail-max-width, 180px);
        max-height: var(--media-preview-thumbnail-max-height, 160px);
        min-width: var(--media-preview-thumbnail-min-width, 120px);
        min-height: var(--media-preview-thumbnail-min-height, 80px);
        border: var(--media-preview-thumbnail-border);
        border-radius: var(--media-preview-thumbnail-border-radius,
          var(--media-preview-border-radius) var(--media-preview-border-radius) 0 0);
      }

      :host([${a.MEDIA_PREVIEW_IMAGE}][dragging]) media-preview-thumbnail,
      :host([${a.MEDIA_PREVIEW_IMAGE}][dragging]) ::slotted(media-preview-thumbnail) {
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        visibility: visible;
      }

      @media (hover: hover) {
        :host([${a.MEDIA_PREVIEW_IMAGE}]:hover) media-preview-thumbnail,
        :host([${a.MEDIA_PREVIEW_IMAGE}]:hover) ::slotted(media-preview-thumbnail) {
          transition-delay: var(--media-preview-transition-delay-in, .25s);
          visibility: visible;
        }

        :host([${a.MEDIA_PREVIEW_TIME}]:hover) {
          --media-time-range-hover-display: block;
        }
      }

      media-preview-chapter-display,
      ::slotted(media-preview-chapter-display) {
        font-size: var(--media-font-size, 13px);
        line-height: 17px;
        min-width: 0;
        visibility: hidden;
        
        transition: min-width 0s, border-radius 0s, margin 0s, padding 0s, visibility 0s;
        transition-delay: calc(var(--media-preview-transition-delay-out, 0s) + var(--media-preview-transition-duration-out, .25s));
        background: var(--media-preview-chapter-background, var(--_preview-background));
        border-radius: var(--media-preview-chapter-border-radius,
          var(--media-preview-border-radius) var(--media-preview-border-radius)
          var(--media-preview-border-radius) var(--media-preview-border-radius));
        padding: var(--media-preview-chapter-padding, 3.5px 9px);
        margin: var(--media-preview-chapter-margin, 0 0 5px);
        text-shadow: var(--media-preview-chapter-text-shadow, 0 0 4px rgb(0 0 0 / .75));
      }

      :host([${a.MEDIA_PREVIEW_IMAGE}]) media-preview-chapter-display,
      :host([${a.MEDIA_PREVIEW_IMAGE}]) ::slotted(media-preview-chapter-display) {
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        border-radius: var(--media-preview-chapter-border-radius, 0);
        padding: var(--media-preview-chapter-padding, 3.5px 9px 0);
        margin: var(--media-preview-chapter-margin, 0);
        min-width: 100%;
      }

      media-preview-chapter-display[${a.MEDIA_PREVIEW_CHAPTER}],
      ::slotted(media-preview-chapter-display[${a.MEDIA_PREVIEW_CHAPTER}]) {
        visibility: visible;
      }

      media-preview-chapter-display:not([aria-valuetext]),
      ::slotted(media-preview-chapter-display:not([aria-valuetext])) {
        display: none;
      }

      media-preview-time-display,
      ::slotted(media-preview-time-display),
      media-time-display,
      ::slotted(media-time-display) {
        font-size: var(--media-font-size, 13px);
        line-height: 17px;
        min-width: 0;
        
        transition: min-width 0s, border-radius 0s;
        transition-delay: calc(var(--media-preview-transition-delay-out, 0s) + var(--media-preview-transition-duration-out, .25s));
        background: var(--media-preview-time-background, var(--_preview-background));
        border-radius: var(--media-preview-time-border-radius,
          var(--media-preview-border-radius) var(--media-preview-border-radius)
          var(--media-preview-border-radius) var(--media-preview-border-radius));
        padding: var(--media-preview-time-padding, 3.5px 9px);
        margin: var(--media-preview-time-margin, 0);
        text-shadow: var(--media-preview-time-text-shadow, 0 0 4px rgb(0 0 0 / .75));
        transform: translateX(min(
          max(calc(50% - var(--_box-width) / 2),
          calc(var(--_box-shift, 0))),
          calc(var(--_box-width) / 2 - 50%)
        ));
      }

      :host([${a.MEDIA_PREVIEW_IMAGE}]) media-preview-time-display,
      :host([${a.MEDIA_PREVIEW_IMAGE}]) ::slotted(media-preview-time-display) {
        transition-delay: var(--media-preview-transition-delay-in, .25s);
        border-radius: var(--media-preview-time-border-radius,
          0 0 var(--media-preview-border-radius) var(--media-preview-border-radius));
        min-width: 100%;
      }

      :host([${a.MEDIA_PREVIEW_TIME}]:hover) {
        --media-time-range-hover-display: block;
      }

      [part~="arrow"],
      ::slotted([part~="arrow"]) {
        display: var(--media-box-arrow-display, inline-block);
        transform: translateX(min(
          max(calc(50% - var(--_box-width) / 2 + var(--media-box-arrow-offset)),
          calc(var(--_box-shift, 0))),
          calc(var(--_box-width) / 2 - 50% - var(--media-box-arrow-offset))
        ));
        
        border-color: transparent;
        border-top-color: var(--media-box-arrow-background, var(--_control-background));
        border-width: var(--media-box-arrow-border-width,
          var(--media-box-arrow-height, 5px) var(--media-box-arrow-width, 6px) 0);
        border-style: solid;
        justify-content: center;
        height: 0;
      }
    </style>
    <div id="preview-rail">
      <slot name="preview" part="box preview-box">
        <media-preview-thumbnail>
          <template shadowrootmode="${Ko.shadowRootOptions.mode}">
            ${Ko.getTemplateHTML({})}
          </template>
        </media-preview-thumbnail>
        <media-preview-chapter-display></media-preview-chapter-display>
        <media-preview-time-display></media-preview-time-display>
        <slot name="preview-arrow"><div part="arrow"></div></slot>
      </slot>
    </div>
    <div id="current-rail">
      <slot name="current" part="box current-box">
        
      </slot>
    </div>
  `},_.customElements.get(`media-time-range`)||_.customElements.define(`media-time-range`,Oc);var kc=Oc,Ac=(e,t,n)=>{if(!t.has(e))throw TypeError(`Cannot `+n)},jc=(e,t,n)=>(Ac(e,t,`read from private field`),n?n.call(e):t.get(e)),Mc=(e,t,n)=>{if(t.has(e))throw TypeError(`Cannot add the same private member more than once`);t instanceof WeakSet?t.add(e):t.set(e,n)},Nc,Pc=1,Fc=e=>e.mediaMuted?0:e.mediaVolume,Ic=e=>`${Math.round(e*100)}%`,Lc=class extends Ri{constructor(){super(...arguments),Mc(this,Nc,()=>{let e=this.range.value,t=new _.CustomEvent(f.MEDIA_VOLUME_REQUEST,{composed:!0,bubbles:!0,detail:e});this.dispatchEvent(t)})}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_VOLUME,a.MEDIA_MUTED,a.MEDIA_VOLUME_UNAVAILABLE]}connectedCallback(){super.connectedCallback(),this.range.setAttribute(`aria-label`,g(`volume`)),this.range.addEventListener(`input`,jc(this,Nc))}disconnectedCallback(){this.range.removeEventListener(`input`,jc(this,Nc)),super.disconnectedCallback()}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),(e===a.MEDIA_VOLUME||e===a.MEDIA_MUTED)&&(this.range.valueAsNumber=Fc(this),this.range.setAttribute(`aria-valuetext`,Ic(this.range.valueAsNumber)),this.updateBar())}get mediaVolume(){return x(this,a.MEDIA_VOLUME,Pc)}set mediaVolume(e){S(this,a.MEDIA_VOLUME,e)}get mediaMuted(){return C(this,a.MEDIA_MUTED)}set mediaMuted(e){w(this,a.MEDIA_MUTED,e)}get mediaVolumeUnavailable(){return T(this,a.MEDIA_VOLUME_UNAVAILABLE)}set mediaVolumeUnavailable(e){E(this,a.MEDIA_VOLUME_UNAVAILABLE,e)}};Nc=new WeakMap,_.customElements.get(`media-volume-range`)||_.customElements.define(`media-volume-range`,Lc);var Rc=Lc,zc=class extends V{constructor(){super(...arguments),this.container=null}static get observedAttributes(){return[...super.observedAttributes,a.MEDIA_LOOP]}connectedCallback(){super.connectedCallback(),this.container=this.shadowRoot?.querySelector(`#icon`)||null,this.container&&(this.container.textContent=g(`Loop`))}attributeChangedCallback(e,t,n){super.attributeChangedCallback(e,t,n),e===a.MEDIA_LOOP&&this.container&&this.setAttribute(`aria-checked`,this.mediaLoop?`true`:`false`)}get mediaLoop(){return C(this,a.MEDIA_LOOP)}set mediaLoop(e){w(this,a.MEDIA_LOOP,e)}handleClick(){let e=!this.mediaLoop,t=new _.CustomEvent(f.MEDIA_LOOP_REQUEST,{composed:!0,bubbles:!0,detail:e});this.dispatchEvent(t)}};zc.getSlotTemplateHTML=function(e){return`
      <style>
        :host {
          min-width: 4ch;
          padding: var(--media-button-padding, var(--media-control-padding, 10px 5px));
          width: 100%;
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 1rem;
          font-weight: var(--media-button-font-weight, normal);
        }

        #checked-indicator {
          display: none;
        }

        :host([${a.MEDIA_LOOP}]) #checked-indicator {
          display: block;
        }
      </style>
      
      <span id="icon">
     </span>

      <div id="checked-indicator">
        <svg aria-hidden="true" viewBox="0 1 24 24" part="checked-indicator indicator">
          <path d="m10 15.17 9.193-9.191 1.414 1.414-10.606 10.606-6.364-6.364 1.414-1.414 4.95 4.95Z"/>
        </svg>
      </div>
    `},zc.getTooltipContentHTML=function(){return g(`Loop`)},_.customElements.get(`media-loop-button`)||_.customElements.define(`media-loop-button`,zc);var Bc=zc;function Vc(e,t){return t.suspended?{open:!1,reason:`suspended`}:t.seeking?{open:!1,reason:`seeking`}:t.waiting?{open:!1,reason:`foreground-waiting`}:t.fullyBuffered||Number.isFinite(t.foregroundBufferAheadSeconds)&&t.foregroundBufferAheadSeconds>=(e?4:8)?{open:!0,reason:`foreground-buffered`}:{open:!1,reason:`foreground-buffer`}}var Hc=32,Uc=18,Wc=1.6,$=Math.ceil(Wc*3),Gc=Array.from({length:11},(e,t)=>{let n=t-$;return Math.exp(-n*n/(2*Wc*Wc))}),Kc=0,qc=Gc.map(e=>(Kc+=e,e/Kc));function Jc({canvas:e,onContextLost:t,signal:n}){let r=[],i=!1;function a(){if(!i){i=!0,n.removeEventListener(`abort`,a);for(let e of r)e.removeEventListener(`contextlost`,o),e.width=1,e.height=1}}function o(){i||(a(),t())}function s(t,n){let i=e.ownerDocument.createElement(`canvas`);r.push(i),i.width=t,i.height=n;let a=i.getContext(`2d`,{alpha:!1});if(!a)throw Error(`Seek backdrop Canvas 2D surface allocation failed.`);return a.imageSmoothingEnabled=!0,a.imageSmoothingQuality=`high`,i.addEventListener(`contextlost`,o),{element:i,context:a}}try{if(n.aborted)throw new DOMException(`Seek backdrop initialization was aborted.`,`AbortError`);let t=e.getContext(`2d`,{alpha:!1});if(!t)throw Error(`Seek backdrop output Canvas 2D is unavailable.`);let r=s(42,28),o=s(Hc,r.element.height),c=s(Hc,Uc);return n.addEventListener(`abort`,a,{once:!0}),{drawImage(n){if(i)return;let a=r.context;a.imageSmoothingEnabled=!0,a.drawImage(n,$,$,Hc,Uc),a.imageSmoothingEnabled=!1,a.drawImage(r.element,$,$,1,Uc,0,$,$,Uc),a.drawImage(r.element,36,$,1,Uc,37,$,$,Uc),a.drawImage(r.element,0,$,r.element.width,1,0,0,r.element.width,$),a.drawImage(r.element,0,22,r.element.width,1,0,23,r.element.width,$);for(let[e,t]of qc.entries())o.context.globalAlpha=t,o.context.drawImage(r.element,e,0,Hc,o.element.height,0,0,Hc,o.element.height);for(let[e,t]of qc.entries())c.context.globalAlpha=t,c.context.drawImage(o.element,0,e,Hc,Uc,0,0,Hc,Uc);t.imageSmoothingEnabled=!0,t.imageSmoothingQuality=`high`,t.drawImage(c.element,0,0,e.width,e.height)},dispose:a}}catch(e){throw a(),e}}function Yc(e){let t=0,n=e.currentTime;for(let r=0;r<e.buffered.length;r++)if(n>=e.buffered.start(r)&&n<=e.buffered.end(r)){t=e.buffered.end(r);break}return{foregroundBufferAheadSeconds:Math.max(0,t-n),fullyBuffered:Number.isFinite(e.duration)&&e.duration>0&&t>=e.duration-.05}}var Xc=e([r({webkitDisplayingFullscreen:t(!0)}),r({webkitPresentationMode:n([`fullscreen`,`picture-in-picture`])})]);function Zc(e){return e.ownerDocument.pictureInPictureElement===e||e.ownerDocument.fullscreenElement===e||Xc.safeParse(e).success}export{Hr as A,Ze as B,ya as C,Ri as D,Ki as E,pr as F,te as H,z as I,Zn as L,Ar as M,V as N,zi as O,Er as P,ur as R,Da as S,$i as T,ie as V,po as _,Bc as a,Ga as b,Ls as c,$o as d,Ko as f,So as g,Do as h,Vc as i,Lr as j,di as k,ps as l,Mo as m,Yc as n,Rc as o,zo as p,Jc as r,kc as s,Zc as t,os as u,co as v,oa as w,La as x,no as y,Et as z};