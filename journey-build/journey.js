const z="modulepreload",C=function(e){return"/journey-build/"+e},M={},T=function(a,m,D){let b=Promise.resolve();if(m&&m.length>0){let w=function(t){return Promise.all(t.map(o=>Promise.resolve(o).then(l=>({status:"fulfilled",value:l}),l=>({status:"rejected",reason:l}))))};var I=w;document.getElementsByTagName("link");const r=document.querySelector("meta[property=csp-nonce]"),i=r?.nonce||r?.getAttribute("nonce");b=w(m.map(t=>{if(t=C(t),t in M)return;M[t]=!0;const o=t.endsWith(".css"),l=o?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${t}"]${l}`))return;const n=document.createElement("link");if(n.rel=o?"stylesheet":z,o||(n.as="script"),n.crossOrigin="",n.href=t,i&&n.setAttribute("nonce",i),document.head.appendChild(n),o)return new Promise((A,k)=>{n.addEventListener("load",A),n.addEventListener("error",()=>k(new Error(`Unable to preload CSS for ${t}`)))})}))}function y(r){const i=new Event("vite:preloadError",{cancelable:!0});if(i.payload=r,window.dispatchEvent(i),!i.defaultPrevented)throw r}return b.then(r=>{for(const i of r||[])i.status==="rejected"&&y(i.reason);return a().catch(y)})},U=`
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

      <section class="pes-animatic-diagram" aria-labelledby="pes-path-heading">
        <div class="pes-animatic-diagram-head">
          <h2 id="pes-path-heading">A data center power path</h2>
          <p>Illustrative system · configurations vary</p>
        </div>
        <div class="pes-animatic-route" aria-hidden="true"><span></span></div>
        <ol class="pes-animatic-stages" aria-label="Illustrative electrical path from utility service to data center IT loads">
          <li style="--stage-index: 0">
            <span class="pes-animatic-number">01</span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 52h40M17 52V15h14v37M34 52V15h14v37M20 24h8m-8 9h8m10-9h8m-8 9h8M23 15V8h16v7"/></svg>
            <h3>MV switchgear</h3>
            <p>Utility connection, switching and protection</p>
          </li>
          <li style="--stage-index: 1">
            <span class="pes-animatic-number">02</span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 52h48M13 18h38v34H13zM19 18v34m26-34v34M19 27c4-8 8-8 12 0s8 8 12 0M19 40c4-8 8-8 12 0s8 8 12 0"/></svg>
            <h3>Transformer</h3>
            <p>Voltage transformation for facility distribution</p>
          </li>
          <li style="--stage-index: 2">
            <span class="pes-animatic-number">03</span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M9 52h46V14H9zM15 21h9v12h-9zm13 0h9v12h-9zm13 0h9v12h-9zM15 39h9v7h-9zm13 0h9v7h-9zm13 0h9v7h-9z"/></svg>
            <h3>LV switchboard</h3>
            <p>Main low-voltage distribution and transfer gear</p>
            <span class="pes-animatic-branch">Standby generator can connect through transfer equipment</span>
          </li>
          <li style="--stage-index: 3">
            <span class="pes-animatic-number">04</span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M31 8v22m-14-9a21 21 0 1 0 29 0M13 52h38M18 45h28v7H18z"/><path d="m32 27-7 11h7l-2 9 10-13h-7l2-7"/></svg>
            <h3>UPS</h3>
            <p>Conditioned power for selected critical loads</p>
            <span class="pes-animatic-branch">Battery string connects on the UPS DC side</span>
          </li>
          <li style="--stage-index: 4">
            <span class="pes-animatic-number">05</span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M18 8h28v48H18zM23 14h18v7H23zm0 12h18v7H23zm0 12h18v7H23zm0 12h18M11 18h7m28 0h7M11 36h7m28 0h7"/></svg>
            <h3>PDU</h3>
            <p>Downstream power distribution near the load</p>
          </li>
          <li style="--stage-index: 5">
            <span class="pes-animatic-number">06</span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 16h48v10H8zm8 10v24h10V26m12 0v24h10V26M20 50h6m12 0h6M5 10h54"/></svg>
            <h3>Busway</h3>
            <p>Overhead distribution with branch tap-offs</p>
          </li>
          <li style="--stage-index: 6">
            <span class="pes-animatic-number">07</span>
            <svg viewBox="0 0 64 64" aria-hidden="true"><path d="M7 54V14h14v40zm18 0V8h14v46zm18 0V18h14v36zM10 20h8m-8 8h8m-8 8h8m-8 8h8m10-30h8m-8 8h8m-8 8h8m-8 8h8m10-6h8m-8 8h8m-8 8h8M4 54h56"/></svg>
            <h3>IT racks</h3>
            <p>Critical loads in the data hall</p>
          </li>
        </ol>
        <div class="pes-animatic-product-note">
          <p>Product families PES supplies along the path</p>
          <ul aria-label="Power Electric Supply product families">
            <li>Switchgear &amp; switchboards</li>
            <li>Transformers</li>
            <li>Copper bus bars</li>
            <li>Protection &amp; connectivity</li>
          </ul>
        </div>
        <p class="pes-animatic-caveat">Conceptual overview only. Actual one-line design, redundancy and equipment sequence depend on the facility.</p>
      </section>
    </div>
  </section>
`,q=`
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
    ${U}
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
`,h=document.querySelector("#app");if(!h)throw new Error("Journey mount element is missing.");h.innerHTML=q;const x=new URLSearchParams(location.search).get("experience")==="3d";h.classList.toggle("pes-legacy-3d",x);const R=h.querySelector(".world");x&&R?.removeAttribute("hidden");const s=e=>{const a=h.querySelector(e);if(!a)throw new Error(`Missing journey element: ${e}`);return a},u=s("#scene"),V=s("#experience"),B=s("#scene-error"),v=s("#scene-loading"),E=s("#stage-caption"),c=s(".menu-toggle"),g=s("#mobile-menu");let p=!1,S=!1,d;function P(e){S=!0,console.error(e),v.hidden=!0,u.setAttribute("aria-busy","false"),s("#error-message").textContent=e,B.hidden=!1,V.classList.add("has-error")}function H(e){S||p||(v.hidden||(v.hidden=!0,u.setAttribute("aria-busy","false")),E.classList.contains("is-ready")||E.classList.add("is-ready"))}c.addEventListener("click",()=>{const e=c.getAttribute("aria-expanded")==="true";c.setAttribute("aria-expanded",String(!e)),c.setAttribute("aria-label",e?"Open navigation":"Close navigation"),g.hidden=e});g.addEventListener("click",e=>{e.target instanceof Element&&e.target.closest("a")&&(c.setAttribute("aria-expanded","false"),c.setAttribute("aria-label","Open navigation"),g.hidden=!0)});const L=e=>{e.target instanceof HTMLElement&&e.target.closest("button, a, input, select, canvas")||(e.code==="Space"&&(e.preventDefault(),d?.toggle()),e.key==="ArrowRight"&&d?.next(),e.key==="ArrowLeft"&&d?.previous())};window.addEventListener("keydown",L);async function O(){try{const{JourneyScene:e}=await T(async()=>{const{JourneyScene:a}=await import("./assets/JourneyScene-BU43F8Da.js");return{JourneyScene:a}},[]);if(p||(await new Promise(a=>requestAnimationFrame(()=>{requestAnimationFrame(()=>a())})),p))return;d=new e(u,H,P)}catch(e){console.error("Unable to initialize the electricity journey:",e),P("The 3D experience is unavailable on this device or could not be downloaded. Reload to try again, or visit the original PES site.")}}const f=new IntersectionObserver(e=>{e.some(a=>a.isIntersecting)&&(f.disconnect(),O())});f.observe(u);window.addEventListener("pagehide",e=>{e.persisted||(p=!0,f.disconnect(),window.removeEventListener("keydown",L),d?.dispose())});
