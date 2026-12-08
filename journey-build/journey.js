const M="modulepreload",C=function(e){return"/journey-build/"+e},E={},T=function(t,f,q){let b=Promise.resolve();if(f&&f.length>0){let w=function(n){return Promise.all(n.map(o=>Promise.resolve(o).then(l=>({status:"fulfilled",value:l}),l=>({status:"rejected",reason:l}))))};var D=w;document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),a=s?.nonce||s?.getAttribute("nonce");b=w(f.map(n=>{if(n=C(n),n in E)return;E[n]=!0;const o=n.endsWith(".css"),l=o?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${n}"]${l}`))return;const r=document.createElement("link");if(r.rel=o?"stylesheet":M,o||(r.as="script"),r.crossOrigin="",r.href=n,a&&r.setAttribute("nonce",a),document.head.appendChild(r),o)return new Promise((k,x)=>{r.addEventListener("load",k),r.addEventListener("error",()=>x(new Error(`Unable to preload CSS for ${n}`)))})}))}function y(s){const a=new Event("vite:preloadError",{cancelable:!0});if(a.payload=s,window.dispatchEvent(a),!a.defaultPrevented)throw s}return b.then(s=>{for(const a of s||[])a.status==="rejected"&&y(a.reason);return t().catch(y)})},R=`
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
        <h1 class="stage-title" id="stage-title">From Plant <span>to Plug</span></h1>
      </div>
      <div class="scene-error" id="scene-error" role="alert" hidden>
        <p id="error-message"></p>
        <a href="/original-home.html">Visit the original PES site</a>
        <a href="/contact/">Contact Sales</a>
      </div>
    </main>
  </div>
  <div class="blank-section" aria-hidden="true"></div>
`,g=document.querySelector("#app");if(!g)throw new Error("Journey mount element is missing.");g.innerHTML=R;const i=e=>{const t=g.querySelector(e);if(!t)throw new Error(`Missing journey element: ${e}`);return t},p=i("#scene"),U=i("#experience"),j=i("#scene-error"),h=i("#scene-loading"),L=i("#stage-caption"),c=i(".menu-toggle"),m=i("#mobile-menu");let u=!1,S=!1,d;function P(e){S=!0,console.error(e),h.hidden=!0,p.setAttribute("aria-busy","false"),i("#error-message").textContent=e,j.hidden=!1,U.classList.add("has-error")}function O(e){S||u||(h.hidden||(h.hidden=!0,p.setAttribute("aria-busy","false")),L.classList.contains("is-ready")||L.classList.add("is-ready"))}c.addEventListener("click",()=>{const e=c.getAttribute("aria-expanded")==="true";c.setAttribute("aria-expanded",String(!e)),c.setAttribute("aria-label",e?"Open navigation":"Close navigation"),m.hidden=e});m.addEventListener("click",e=>{e.target instanceof Element&&e.target.closest("a")&&(c.setAttribute("aria-expanded","false"),c.setAttribute("aria-label","Open navigation"),m.hidden=!0)});const A=e=>{e.target instanceof HTMLElement&&e.target.closest("button, a, input, select, canvas")||(e.code==="Space"&&(e.preventDefault(),d?.toggle()),e.key==="ArrowRight"&&d?.next(),e.key==="ArrowLeft"&&d?.previous())};window.addEventListener("keydown",A);async function _(){try{const{JourneyScene:e}=await T(async()=>{const{JourneyScene:t}=await import("./assets/JourneyScene-C31ia6Ih.js");return{JourneyScene:t}},[]);if(u||(await new Promise(t=>requestAnimationFrame(()=>{requestAnimationFrame(()=>t())})),u))return;d=new e(p,O,P)}catch(e){console.error("Unable to initialize the electricity journey:",e),P("The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.")}}const v=new IntersectionObserver(e=>{e.some(t=>t.isIntersecting)&&(v.disconnect(),_())});v.observe(p);window.addEventListener("pagehide",e=>{e.persisted||(u=!0,v.disconnect(),window.removeEventListener("keydown",A),d?.dispose())});
