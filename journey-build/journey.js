const M="modulepreload",U=function(e){return"/journey-build/"+e},L={},j=function(t,f,N){let w=Promise.resolve();if(f&&f.length>0){let P=function(a){return Promise.all(a.map(o=>Promise.resolve(o).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};var B=P;document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),i=s?.nonce||s?.getAttribute("nonce");w=P(f.map(a=>{if(a=U(a),a in L)return;L[a]=!0;const o=a.endsWith(".css"),d=o?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${a}"]${d}`))return;const n=document.createElement("link");if(n.rel=o?"stylesheet":M,o||(n.as="script"),n.crossOrigin="",n.href=a,i&&n.setAttribute("nonce",i),document.head.appendChild(n),o)return new Promise((R,q)=>{n.addEventListener("load",R),n.addEventListener("error",()=>q(new Error(`Unable to preload CSS for ${a}`)))})}))}function E(s){const i=new Event("vite:preloadError",{cancelable:!0});if(i.payload=s,window.dispatchEvent(i),!i.defaultPrevented)throw s}return w.then(s=>{for(const i of s||[])i.status==="rejected"&&E(i.reason);return t().catch(E)})},O=`
  <section class="pes-animatic" id="experience-2d" aria-labelledby="pes-animatic-title">
    <div class="pes-animatic-inner">
      <header class="pes-animatic-copy">
        <p class="pes-animatic-kicker">POWER ELECTRIC SUPPLY <span>·</span> DATA CENTER POWER PATH</p>
        <h1 id="pes-animatic-title">From Plant <span>to Plug</span></h1>
        <p class="pes-animatic-subtitle">Mission Critical Electrical Distributor</p>
        <p class="pes-animatic-intro">A clear look at how utility power can move through critical electrical equipment and reach the data hall.</p>
        <div class="pes-animatic-actions">
          <a href="/data-center/">Explore data-center solutions</a>
          <a href="/equipment-packages/">Browse equipment packages</a>
        </div>
      </header>

      <figure class="pes-animatic-film">
        <video autoplay muted loop playsinline preload="auto" poster="/site/assets/animation/pes-datacenter-build-poster.jpg" aria-label="A data center builds block by block in cutaway view, revealing electrical equipment, server racks, overhead busway and cooling, followed by gold power flowing to the racks.">
          <source src="/site/assets/animation/pes-datacenter-build.webm" type="video/webm">
          <source src="/site/assets/animation/pes-datacenter-build.mp4" type="video/mp4">
        </video>
        <img class="pes-animatic-poster" src="/site/assets/animation/pes-datacenter-build-poster.jpg" alt="Completed cutaway data center with an outdoor electrical yard, electrical room, IT racks, overhead busway and cooling." width="1920" height="1080">
        <figcaption>From utility service to critical loads. Built from the inside out.</figcaption>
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
`,l=document.querySelector("#app");if(!l)throw new Error("Journey mount element is missing.");l.innerHTML=_;const y=new URLSearchParams(location.search).get("experience")==="3d";l.classList.toggle("pes-legacy-3d",y);const D=l.querySelector(".world");y&&D?.removeAttribute("hidden");const u=l.querySelector(".pes-animatic-film video"),S=matchMedia("(prefers-reduced-motion: reduce)"),x=()=>{u&&(u.autoplay=!S.matches&&!y,u.autoplay?u.play().catch(()=>{}):u.pause())};S.addEventListener("change",x);x();const r=e=>{const t=l.querySelector(e);if(!t)throw new Error(`Missing journey element: ${e}`);return t},h=r("#scene"),F=r("#experience"),I=r("#scene-error"),g=r("#scene-loading"),k=r("#stage-caption"),c=r(".menu-toggle"),v=r("#mobile-menu");let m=!1,C=!1,p;function A(e){C=!0,console.error(e),g.hidden=!0,h.setAttribute("aria-busy","false"),r("#error-message").textContent=e,I.hidden=!1,F.classList.add("has-error")}function W(e){C||m||(g.hidden||(g.hidden=!0,h.setAttribute("aria-busy","false")),k.classList.contains("is-ready")||k.classList.add("is-ready"))}c.addEventListener("click",()=>{const e=c.getAttribute("aria-expanded")==="true";c.setAttribute("aria-expanded",String(!e)),c.setAttribute("aria-label",e?"Open navigation":"Close navigation"),v.hidden=e});v.addEventListener("click",e=>{e.target instanceof Element&&e.target.closest("a")&&(c.setAttribute("aria-expanded","false"),c.setAttribute("aria-label","Open navigation"),v.hidden=!0)});const T=e=>{e.target instanceof HTMLElement&&e.target.closest("button, a, input, select, canvas")||(e.code==="Space"&&(e.preventDefault(),p?.toggle()),e.key==="ArrowRight"&&p?.next(),e.key==="ArrowLeft"&&p?.previous())};window.addEventListener("keydown",T);async function $(){try{const{JourneyScene:e}=await j(async()=>{const{JourneyScene:t}=await import("./assets/JourneyScene-BU43F8Da.js");return{JourneyScene:t}},[]);if(m||(await new Promise(t=>requestAnimationFrame(()=>{requestAnimationFrame(()=>t())})),m))return;p=new e(h,W,A)}catch(e){console.error("Unable to initialize the electricity journey:",e),A("The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.")}}const b=new IntersectionObserver(e=>{e.some(t=>t.isIntersecting)&&(b.disconnect(),$())});b.observe(h);window.addEventListener("pagehide",e=>{e.persisted||(m=!0,b.disconnect(),window.removeEventListener("keydown",T),p?.dispose())});
