const U="modulepreload",j=function(e){return"/journey-build/"+e},L={},O=function(t,f,B){let w=Promise.resolve();if(f&&f.length>0){let P=function(a){return Promise.all(a.map(o=>Promise.resolve(o).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};var J=P;document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),n=s?.nonce||s?.getAttribute("nonce");w=P(f.map(a=>{if(a=j(a),a in L)return;L[a]=!0;const o=a.endsWith(".css"),d=o?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${a}"]${d}`))return;const i=document.createElement("link");if(i.rel=o?"stylesheet":U,o||(i.as="script"),i.crossOrigin="",i.href=a,n&&i.setAttribute("nonce",n),document.head.appendChild(i),o)return new Promise((T,R)=>{i.addEventListener("load",T),i.addEventListener("error",()=>R(new Error(`Unable to preload CSS for ${a}`)))})}))}function E(s){const n=new Event("vite:preloadError",{cancelable:!0});if(n.payload=s,window.dispatchEvent(n),!n.defaultPrevented)throw s}return w.then(s=>{for(const n of s||[])n.status==="rejected"&&E(n.reason);return t().catch(E)})},q=`
  <section class="pes-animatic" id="experience-2d" aria-labelledby="pes-animatic-title">
    <div class="pes-animatic-inner">
      <header class="pes-animatic-copy">
        <p class="pes-animatic-kicker">POWER ELECTRIC SUPPLY</p>
        <h1 id="pes-animatic-title">From Plant <span>to Plug<sup>®</sup></span></h1>
        <p class="pes-animatic-subtitle">Mission Critical Electrical Distributor</p>
        <div class="pes-animatic-actions">
          <a class="pes-animatic-btn pes-animatic-btn--primary" href="/data-center/"><span>Explore Data Center Solutions</span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 10h11M11 5l5 5-5 5"/></svg></a>
          <a class="pes-animatic-btn pes-animatic-btn--secondary" href="#pes-network"><span>Our Manufacturers</span><svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 10h11M11 5l5 5-5 5"/></svg></a>
        </div>
      </header>

      <figure class="pes-animatic-film">
        <video muted loop playsinline preload="auto" poster="/site/assets/animation/pes-datacenter-build-poster.jpg" aria-label="Gold power starts at a generation plant and travels through utility infrastructure, the electrical room, and overhead busway to servers in the IT hall.">
          <source src="/site/assets/animation/pes-datacenter-build.webm" type="video/webm">
          <source src="/site/assets/animation/pes-datacenter-build.mp4" type="video/mp4">
        </video>
        <img class="pes-animatic-poster" src="/site/assets/animation/pes-datacenter-build-poster.jpg" alt="Power generation plant connected to a cutaway data center with a utility and backup yard, electrical room, and IT hall." width="1920" height="1080">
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
    ${q}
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
`,l=document.querySelector("#app");if(!l)throw new Error("Journey mount element is missing.");l.innerHTML=_;const b=new URLSearchParams(location.search).get("experience")==="3d";l.classList.toggle("pes-legacy-3d",b);const D=l.querySelector(".world");b&&D?.removeAttribute("hidden");const u=l.querySelector(".pes-animatic-film video"),k=matchMedia("(prefers-reduced-motion: reduce)"),M=()=>{u&&(u.autoplay=!k.matches&&!b,u.autoplay?u.play().catch(()=>{}):u.pause())};k.addEventListener("change",M);M();const r=e=>{const t=l.querySelector(e);if(!t)throw new Error(`Missing journey element: ${e}`);return t},h=r("#scene"),I=r("#experience"),F=r("#scene-error"),g=r("#scene-loading"),S=r("#stage-caption"),c=r(".menu-toggle"),v=r("#mobile-menu");let m=!1,A=!1,p;function x(e){A=!0,console.error(e),g.hidden=!0,h.setAttribute("aria-busy","false"),r("#error-message").textContent=e,F.hidden=!1,I.classList.add("has-error")}function $(e){A||m||(g.hidden||(g.hidden=!0,h.setAttribute("aria-busy","false")),S.classList.contains("is-ready")||S.classList.add("is-ready"))}c.addEventListener("click",()=>{const e=c.getAttribute("aria-expanded")==="true";c.setAttribute("aria-expanded",String(!e)),c.setAttribute("aria-label",e?"Open navigation":"Close navigation"),v.hidden=e});v.addEventListener("click",e=>{e.target instanceof Element&&e.target.closest("a")&&(c.setAttribute("aria-expanded","false"),c.setAttribute("aria-label","Open navigation"),v.hidden=!0)});const C=e=>{e.target instanceof HTMLElement&&e.target.closest("button, a, input, select, canvas")||(e.code==="Space"&&(e.preventDefault(),p?.toggle()),e.key==="ArrowRight"&&p?.next(),e.key==="ArrowLeft"&&p?.previous())};window.addEventListener("keydown",C);async function W(){try{const{JourneyScene:e}=await O(async()=>{const{JourneyScene:t}=await import("./assets/JourneyScene-BU43F8Da.js");return{JourneyScene:t}},[]);if(m||(await new Promise(t=>requestAnimationFrame(()=>{requestAnimationFrame(()=>t())})),m))return;p=new e(h,$,x)}catch(e){console.error("Unable to initialize the electricity journey:",e),x("The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.")}}const y=new IntersectionObserver(e=>{e.some(t=>t.isIntersecting)&&(y.disconnect(),W())});y.observe(h);window.addEventListener("pagehide",e=>{e.persisted||(m=!0,y.disconnect(),window.removeEventListener("keydown",C),p?.dispose())});
