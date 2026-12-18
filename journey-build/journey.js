const U="modulepreload",j=function(e){return"/journey-build/"+e},L={},O=function(a,f,B){let w=Promise.resolve();if(f&&f.length>0){let P=function(t){return Promise.all(t.map(c=>Promise.resolve(c).then(u=>({status:"fulfilled",value:u}),u=>({status:"rejected",reason:u}))))};var J=P;document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),n=s?.nonce||s?.getAttribute("nonce");w=P(f.map(t=>{if(t=j(t),t in L)return;L[t]=!0;const c=t.endsWith(".css"),u=c?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${t}"]${u}`))return;const i=document.createElement("link");if(i.rel=c?"stylesheet":U,c||(i.as="script"),i.crossOrigin="",i.href=t,n&&i.setAttribute("nonce",n),document.head.appendChild(i),c)return new Promise((R,T)=>{i.addEventListener("load",R),i.addEventListener("error",()=>T(new Error(`Unable to preload CSS for ${t}`)))})}))}function E(s){const n=new Event("vite:preloadError",{cancelable:!0});if(n.payload=s,window.dispatchEvent(n),!n.defaultPrevented)throw s}return w.then(s=>{for(const n of s||[])n.status==="rejected"&&E(n.reason);return a().catch(E)})},q=`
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
`,d=document.querySelector("#app");if(!d)throw new Error("Journey mount element is missing.");d.innerHTML=_;const b=new URLSearchParams(location.search).get("experience")==="3d";d.classList.toggle("pes-legacy-3d",b);const D=d.querySelector(".world");b&&D?.removeAttribute("hidden");const o=d.querySelector(".pes-animatic-film video"),x=matchMedia("(prefers-reduced-motion: reduce)"),M=()=>{o&&(o.defaultPlaybackRate=1.25,o.playbackRate=1.25,o.autoplay=!x.matches&&!b,o.autoplay?o.play().catch(()=>{}):o.pause())};x.addEventListener("change",M);M();const r=e=>{const a=d.querySelector(e);if(!a)throw new Error(`Missing journey element: ${e}`);return a},h=r("#scene"),I=r("#experience"),F=r("#scene-error"),g=r("#scene-loading"),S=r("#stage-caption"),l=r(".menu-toggle"),v=r("#mobile-menu");let m=!1,A=!1,p;function k(e){A=!0,console.error(e),g.hidden=!0,h.setAttribute("aria-busy","false"),r("#error-message").textContent=e,F.hidden=!1,I.classList.add("has-error")}function $(e){A||m||(g.hidden||(g.hidden=!0,h.setAttribute("aria-busy","false")),S.classList.contains("is-ready")||S.classList.add("is-ready"))}l.addEventListener("click",()=>{const e=l.getAttribute("aria-expanded")==="true";l.setAttribute("aria-expanded",String(!e)),l.setAttribute("aria-label",e?"Open navigation":"Close navigation"),v.hidden=e});v.addEventListener("click",e=>{e.target instanceof Element&&e.target.closest("a")&&(l.setAttribute("aria-expanded","false"),l.setAttribute("aria-label","Open navigation"),v.hidden=!0)});const C=e=>{e.target instanceof HTMLElement&&e.target.closest("button, a, input, select, canvas")||(e.code==="Space"&&(e.preventDefault(),p?.toggle()),e.key==="ArrowRight"&&p?.next(),e.key==="ArrowLeft"&&p?.previous())};window.addEventListener("keydown",C);async function W(){try{const{JourneyScene:e}=await O(async()=>{const{JourneyScene:a}=await import("./assets/JourneyScene-BU43F8Da.js");return{JourneyScene:a}},[]);if(m||(await new Promise(a=>requestAnimationFrame(()=>{requestAnimationFrame(()=>a())})),m))return;p=new e(h,$,k)}catch(e){console.error("Unable to initialize the electricity journey:",e),k("The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.")}}const y=new IntersectionObserver(e=>{e.some(a=>a.isIntersecting)&&(y.disconnect(),W())});y.observe(h);window.addEventListener("pagehide",e=>{e.persisted||(m=!0,y.disconnect(),window.removeEventListener("keydown",C),p?.dispose())});
