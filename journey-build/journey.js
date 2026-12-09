const q="modulepreload",U=function(e){return"/journey-build/"+e},L={},j=function(a,f,B){let w=Promise.resolve();if(f&&f.length>0){let P=function(t){return Promise.all(t.map(o=>Promise.resolve(o).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};var N=P;document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),n=s?.nonce||s?.getAttribute("nonce");w=P(f.map(t=>{if(t=U(t),t in L)return;L[t]=!0;const o=t.endsWith(".css"),d=o?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${t}"]${d}`))return;const i=document.createElement("link");if(i.rel=o?"stylesheet":q,o||(i.as="script"),i.crossOrigin="",i.href=t,n&&i.setAttribute("nonce",n),document.head.appendChild(i),o)return new Promise((T,R)=>{i.addEventListener("load",T),i.addEventListener("error",()=>R(new Error(`Unable to preload CSS for ${t}`)))})}))}function E(s){const n=new Event("vite:preloadError",{cancelable:!0});if(n.payload=s,window.dispatchEvent(n),!n.defaultPrevented)throw s}return w.then(s=>{for(const n of s||[])n.status==="rejected"&&E(n.reason);return a().catch(E)})},O=`
  <section class="pes-animatic" id="experience-2d" aria-labelledby="pes-animatic-title">
    <div class="pes-animatic-inner">
      <header class="pes-animatic-copy">
        <p class="pes-animatic-kicker">POWER ELECTRIC SUPPLY <span>·</span> DATA CENTER POWER PATH</p>
        <h1 id="pes-animatic-title">From Plant <span>to Plug</span></h1>
        <p class="pes-animatic-subtitle">Mission Critical Electrical Distributor</p>
        <div class="pes-animatic-actions">
          <a class="pes-animatic-btn pes-animatic-btn--primary" href="/data-center/"><span>Explore data-center solutions</span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 10h11M11 5l5 5-5 5"/></svg></a>
          <a class="pes-animatic-btn pes-animatic-btn--secondary" href="/equipment-packages/"><span>Browse equipment packages</span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 10h11M11 5l5 5-5 5"/></svg></a>
        </div>
      </header>

      <figure class="pes-animatic-film">
        <video autoplay muted loop playsinline preload="auto" poster="/site/assets/animation/pes-datacenter-build-poster.jpg" aria-label="A data center builds block by block in cutaway view, revealing electrical equipment, server racks, overhead busway and cooling, followed by gold power flowing to the racks.">
          <source src="/site/assets/animation/pes-datacenter-build.webm" type="video/webm">
          <source src="/site/assets/animation/pes-datacenter-build.mp4" type="video/mp4">
        </video>
        <img class="pes-animatic-poster" src="/site/assets/animation/pes-datacenter-build-poster.jpg" alt="Completed cutaway data center with an outdoor electrical yard, electrical room, IT racks, overhead busway and cooling." width="1920" height="1080">
      </figure>
    </div>
  </section>
`,_=`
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
    ${O}
    <nav class="mobile-menu" id="mobile-menu" aria-label="Mobile navigation" hidden>
      <a href="/manufacturers/">Manufacturers</a><a href="/data-center/">Data center</a>
      <a href="/pes-line-sheet/">Products</a><a href="/rmu-line-card/">RMU solutions</a>
      <a href="/careers/">Careers</a><a href="/contact/">Contact</a><a href="/original-home.html">Original home</a>
    </nav>
    <main class="world" aria-label="The journey of electricity" hidden>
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
`,l=document.querySelector("#app");if(!l)throw new Error("Journey mount element is missing.");l.innerHTML=_;const b=new URLSearchParams(location.search).get("experience")==="3d";l.classList.toggle("pes-legacy-3d",b);const D=l.querySelector(".world");b&&D?.removeAttribute("hidden");const u=l.querySelector(".pes-animatic-film video"),A=matchMedia("(prefers-reduced-motion: reduce)"),x=()=>{u&&(u.autoplay=!A.matches&&!b,u.autoplay?u.play().catch(()=>{}):u.pause())};A.addEventListener("change",x);x();const r=e=>{const a=l.querySelector(e);if(!a)throw new Error(`Missing journey element: ${e}`);return a},h=r("#scene"),I=r("#experience"),F=r("#scene-error"),g=r("#scene-loading"),k=r("#stage-caption"),c=r(".menu-toggle"),v=r("#mobile-menu");let m=!1,M=!1,p;function S(e){M=!0,console.error(e),g.hidden=!0,h.setAttribute("aria-busy","false"),r("#error-message").textContent=e,F.hidden=!1,I.classList.add("has-error")}function W(e){M||m||(g.hidden||(g.hidden=!0,h.setAttribute("aria-busy","false")),k.classList.contains("is-ready")||k.classList.add("is-ready"))}c.addEventListener("click",()=>{const e=c.getAttribute("aria-expanded")==="true";c.setAttribute("aria-expanded",String(!e)),c.setAttribute("aria-label",e?"Open navigation":"Close navigation"),v.hidden=e});v.addEventListener("click",e=>{e.target instanceof Element&&e.target.closest("a")&&(c.setAttribute("aria-expanded","false"),c.setAttribute("aria-label","Open navigation"),v.hidden=!0)});const C=e=>{e.target instanceof HTMLElement&&e.target.closest("button, a, input, select, canvas")||(e.code==="Space"&&(e.preventDefault(),p?.toggle()),e.key==="ArrowRight"&&p?.next(),e.key==="ArrowLeft"&&p?.previous())};window.addEventListener("keydown",C);async function $(){try{const{JourneyScene:e}=await j(async()=>{const{JourneyScene:a}=await import("./assets/JourneyScene-BU43F8Da.js");return{JourneyScene:a}},[]);if(m||(await new Promise(a=>requestAnimationFrame(()=>{requestAnimationFrame(()=>a())})),m))return;p=new e(h,W,S)}catch(e){console.error("Unable to initialize the electricity journey:",e),S("The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.")}}const y=new IntersectionObserver(e=>{e.some(a=>a.isIntersecting)&&(y.disconnect(),$())});y.observe(h);window.addEventListener("pagehide",e=>{e.persisted||(m=!0,y.disconnect(),window.removeEventListener("keydown",C),p?.dispose())});
