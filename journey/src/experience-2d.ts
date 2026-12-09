export const experience2d = `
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
`;
