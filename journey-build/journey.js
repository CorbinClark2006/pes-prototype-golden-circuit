const T="modulepreload",M=function(e){return"/journey-build/"+e},E={},U=function(t,h,I){let w=Promise.resolve();if(h&&h.length>0){let C=function(n){return Promise.all(n.map(s=>Promise.resolve(s).then(l=>({status:"fulfilled",value:l}),l=>({status:"rejected",reason:l}))))};document.getElementsByTagName("link");const o=document.querySelector("meta[property=csp-nonce]"),a=o?.nonce||o?.getAttribute("nonce");w=C(h.map(n=>{if(n=M(n),n in E)return;E[n]=!0;const s=n.endsWith(".css"),l=s?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${n}"]${l}`))return;const i=document.createElement("link");if(i.rel=s?"stylesheet":T,s||(i.as="script"),i.crossOrigin="",i.href=n,a&&i.setAttribute("nonce",a),document.head.appendChild(i),s)return new Promise((x,k)=>{i.addEventListener("load",x),i.addEventListener("error",()=>k(new Error(`Unable to preload CSS for ${n}`)))})}))}function y(o){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=o,window.dispatchEvent(a),!a.defaultPrevented)throw o}return w.then(o=>{for(const a of o||[])a.status==="rejected"&&y(a.reason);return t().catch(y)})},g=[{id:"generation",name:"Wind generation",title:"Where it begins.",description:"Follow generation through the tower downlead and outgoing feeder.",duration:13,focus:[-42,13.8,-18]},{id:"transmission",name:"Transmission",title:"Across the grid.",description:"One illustrative phase follows the supported overhead circuit toward the receiving bay. Voltage classes and geographic distances are not specified.",duration:13,focus:[-23,8,-15.8]},{id:"substation",name:"Substation",title:"Connected. Controlled.",description:"A closed disconnector, breaker, instrument transformer and cable termination connect to the medium-voltage switching lineup.",duration:12,focus:[-5,2,-18]},{id:"transformation",name:"Transformation",title:"Energy, not a through-wire.",description:"Primary and secondary conductors are separate. Energy transfers magnetically between the windings.",duration:10,focus:[8,1.8,-10]},{id:"low-voltage",name:"Low-voltage distribution",title:"Protection at every step.",description:"The selected critical-load feeder leaves the main switchgear. The auxiliary panelboard is a separate branch, not a series load.",duration:12,focus:[8,1.5,-2.65]},{id:"critical-power",name:"Critical power",title:"Continuity matters.",description:"Normal supply passes through the transfer switch and one illustrative UPS system. Alternate supply and DC storage remain separate branches.",duration:14,focus:[-4,1.5,6]},{id:"power-distribution",name:"Power distribution",title:"Closer to the load.",description:"The selected PDU feeder supplies the supported busway. A separate remote-panel branch illustrates another distribution option.",duration:13,focus:[-16,3.65,5.28]},{id:"data-center",name:"Data center",title:"Power becomes possibility.",description:"An overhead tap-off and cable whip deliver the selected illustrative branch to the rack.",duration:14,focus:[-27,2.2,12]}],j=0,N=g.reduce((e,t)=>e+t.duration,0)+j,D=`
  <div class="experience" id="experience">
    <header class="header">
      <a class="brand" href="/" aria-label="Power Electric Supply home">
        <img src="/wp-content/uploads/2026/04/cropped-Untitled-design-10-scaled-188x63.png" alt="">
        <span>POWER ELECTRIC<small>SUPPLY</small></span>
      </a>
      <nav class="navigation" aria-label="Main navigation">
        <a href="/manufacturers/">Manufacturers</a><a href="/data-center/">Data center</a>
        <a href="/pes-line-sheet/">Products</a><a href="/rmu-line-card/">RMU solutions</a>
      </nav>
      <a class="header-cta" href="/contact/">LET'S TALK <span aria-hidden="true">↗</span></a>
      <button class="menu-toggle" type="button" aria-expanded="false" aria-controls="mobile-menu" aria-label="Open navigation"><span></span><span></span></button>
    </header>
    <nav class="mobile-menu" id="mobile-menu" aria-label="Mobile navigation" hidden>
      <a href="/manufacturers/">Manufacturers</a><a href="/data-center/">Data center</a>
      <a href="/pes-line-sheet/">Products</a><a href="/rmu-line-card/">RMU solutions</a>
      <a href="/careers/">Careers</a><a href="/contact/">Contact</a><a href="/original-home.html">Original home</a>
    </nav>
    <main class="world" aria-label="The journey of electricity">
      <div class="scene" id="scene" aria-busy="true"></div>
      <div class="scene-loading" id="scene-loading" role="status" aria-label="Loading electricity journey">
        <span class="loading-mark" aria-hidden="true"></span>
      </div>
      <div class="stage-caption" id="stage-caption">
        <img class="caption-logo" src="/wp-content/uploads/2026/04/cropped-Untitled-design-10-scaled-188x63.png" alt="Power">
        <h1 class="stage-title" id="stage-title">${g[0].name}</h1>
      </div>
      <div class="scene-error" id="scene-error" role="alert" hidden>
        <p id="error-message"></p>
        <a href="/original-home.html">Visit the original PES site</a>
        <a href="/contact/">Contact Sales</a>
      </div>
    </main>
  </div>
  <div class="blank-section" aria-hidden="true"></div>
`,b=document.querySelector("#app");if(!b)throw new Error("Journey mount element is missing.");b.innerHTML=D;const r=e=>{const t=b.querySelector(e);if(!t)throw new Error(`Missing journey element: ${e}`);return t},p=r("#scene"),O=r("#experience"),R=r("#scene-error"),m=r("#scene-loading"),P=r("#stage-title"),q=r("#stage-caption"),c=r(".menu-toggle"),f=r("#mobile-menu");let u=!1,A=!1,d;function S(e){A=!0,console.error(e),m.hidden=!0,p.setAttribute("aria-busy","false"),r("#error-message").textContent=e,R.hidden=!1,O.classList.add("has-error")}function _(e){if(A||u)return;m.hidden||(m.hidden=!0,p.setAttribute("aria-busy","false"));const t=g[e.caption.stage].name;P.textContent!==t&&(P.textContent=t),q.style.opacity=String(e.caption.opacity)}c.addEventListener("click",()=>{const e=c.getAttribute("aria-expanded")==="true";c.setAttribute("aria-expanded",String(!e)),c.setAttribute("aria-label",e?"Open navigation":"Close navigation"),f.hidden=e});f.addEventListener("click",e=>{e.target instanceof Element&&e.target.closest("a")&&(c.setAttribute("aria-expanded","false"),c.setAttribute("aria-label","Open navigation"),f.hidden=!0)});const L=e=>{e.target instanceof HTMLElement&&e.target.closest("button, a, input, select, canvas")||(e.code==="Space"&&(e.preventDefault(),d?.toggle()),e.key==="ArrowRight"&&d?.next(),e.key==="ArrowLeft"&&d?.previous())};window.addEventListener("keydown",L);async function $(){try{const{JourneyScene:e}=await U(async()=>{const{JourneyScene:t}=await import("./assets/JourneyScene-qyCYiKqS.js");return{JourneyScene:t}},[]);if(u||(await new Promise(t=>requestAnimationFrame(()=>{requestAnimationFrame(()=>t())})),u))return;d=new e(p,_,S)}catch(e){console.error("Unable to initialize the electricity journey:",e),S("The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.")}}const v=new IntersectionObserver(e=>{e.some(t=>t.isIntersecting)&&(v.disconnect(),$())});v.observe(p);window.addEventListener("pagehide",e=>{e.persisted||(u=!0,v.disconnect(),window.removeEventListener("keydown",L),d?.dispose())});export{N as j,g as s};
