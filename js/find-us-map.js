/* Illustration only. Location data lives in map-config.js. */
(() => {
  const svg = document.getElementById("fu-svg");
  if (!svg) return;
  const S = 34, C = Math.cos(Math.PI / 6);
  const P = (x, y, z = 0) => [500 + (x - y) * C * S, 100 + (x + y) * 0.5 * S - z * S];
  const pts = a => a.map(p => P(...p).map(n => n.toFixed(1)).join(",")).join(" ");
  const poly = (a, fill, extra = "") => `<polygon points="${pts(a)}" fill="${fill}" ${extra}/>`;
  const rect = (x, y, w, d, fill, z = 0) => poly([[x,y,z],[x+w,y,z],[x+w,y+d,z],[x,y+d,z]], fill);

  // Ground: slab, sidewalks, roads (7 to 9 on both axes), markings, crossings
  let ground = poly([[0,16,0],[16,16,0],[16,16,-.6],[0,16,-.6]], "#C9BC9F") +
    poly([[16,0,0],[16,16,0],[16,16,-.6],[16,0,-.6]], "#B7A98C") + rect(0,0,16,16,"#EFE8D8");
  ground += rect(6.3,0,3.4,16,"#D9CFB8") + rect(0,6.3,16,3.4,"#D9CFB8");
  ground += rect(7,0,2,16,"#6E6663") + rect(0,7,16,2,"#6E6663");
  for (let i = .3; i < 16; i += 1.2) {
    if (i > 5.4 && i < 10) continue;
    ground += rect(7.96,i,.08,.6,"#F5F0E6") + rect(i,7.96,.6,.08,"#F5F0E6");
  }
  for (let i = 7.15; i < 8.9; i += .4)
    ground += rect(i,6.35,.2,.6,"#F5F0E6") + rect(i,9.05,.2,.6,"#F5F0E6") +
              rect(6.35,i,.6,.2,"#F5F0E6") + rect(9.05,i,.6,.2,"#F5F0E6");
  // Green areas and pedestrian path
  ground += rect(.5,10.2,5.4,5.3,"#BFD09A") + rect(2.9,10.2,.7,5.3,"#E6DCC3") + rect(13.2,.5,2.3,5.4,"#BFD09A");

  const items = [];
  const add = (depth, markup) => items.push([depth, markup]);

  // Wall colours: [top, left, right]
  const T = {
    sand:["#F3DDB0","#E5C585","#CBA765"], clay:["#EBB29A","#D98E72","#BC7157"],
    sage:["#C9D7C3","#A5BCA2","#869F86"], blue:["#C3D3DC","#9DB5C4","#7F98A9"],
    white:["#FBF7EE","#EBE3D2","#CFC5B0"], shop:["#E4383C","#C8171C","#9E1014"]
  };
  function building(x, y, w, d, h, tone, awning, main) {
    const [top, left, right] = T[tone];
    const L = (u, z, o = 0) => [x + u, y + d + o, z];   // front-left wall
    const R = (v, z) => [x + w, y + v, z];             // front-right wall
    const shadow = poly([[x,y+d,0],[x+w,y,0],[x+w+.8,y+.4,0],[x+w+.8,y+d+.5,0],[x+.5,y+d+.5,0]], "#2B1B14", 'opacity=".16"');
    let g = poly([L(0,0),L(w,0),L(w,h),L(0,h)], left) + poly([R(0,0),R(d,0),R(d,h),R(0,h)], right) +
      rect(x,y,w,d,top,h) + rect(x+.2,y+.2,w-.4,d-.4,right,h) + rect(x+.35,y+.35,w-.5,d-.5,top,h);
    for (let z = 1.35; z + .6 < h; z += .9)
      for (let u = .3; u + .45 <= w - .2; u += .75)
        g += poly([L(u,z),L(u+.45,z),L(u+.45,z+.52),L(u,z+.52)], main ? "#FFE3A1" : "#FFF6DC");
    for (let z = .35; z + .6 < h; z += .9)
      for (let v = .3; v + .45 <= d - .2; v += .75)
        g += poly([R(v,z),R(v+.45,z),R(v+.45,z+.52),R(v,z+.52)], "#5E6E78", 'opacity=".55"');
    // Storefront: glass, door, striped awning
    g += poly([L(.2,0),L(w-.2,0),L(w-.2,.85),L(.2,.85)], "#4A3A35") +
         poly([L(w/2-.25,0),L(w/2+.25,0),L(w/2+.25,.75),L(w/2-.25,.75)], "#F5D58A");
    if (awning) {
      const n = Math.round(w / .35), s = w / n;
      for (let i = 0; i < n; i++)
        g += poly([L(i*s,1.2),L((i+1)*s,1.2),L((i+1)*s,.85,.5),L(i*s,.85,.5)], i % 2 ? "#FBF7EE" : awning);
    }
    add(x + w/2 + y + d/2, shadow + `<g class="fu-b">${g}</g>`);
  }
  // x, y, width, depth, height, tone, awning
  [[.6,.6,2.4,2.2,3,"blue"],[3.5,.8,2.3,2,2,"sand","#3F7A5A"],[.8,3.6,2,2.3,1.9,"white","#C8171C"],
   [3.4,3.6,2.4,2.3,2.7,"clay","#F1AB0A"],[10.2,.7,2.4,2.4,3.3,"sage"],[10.3,3.8,2.2,2.1,2,"clay","#2F5D7C"],
   [14,10,1.7,2,1.3,"blue","#C8171C"],[10,14,2,1.7,1.2,"sand","#3F7A5A"]].forEach(b => building(...b));
  building(10,10,2.6,2.6,2.7,"shop","#F1AB0A",true);   // our shop

  function tree(x, y, r = 1) {
    const [a, b] = P(x, y);
    add(x + y, `<ellipse cx="${a+8}" cy="${b+3}" rx="${15*r}" ry="${7*r}" fill="#2B1B14" opacity=".16"/>
      <path d="M${a} ${b}v-${18*r}" stroke="#7A5538" stroke-width="4"/>
      <circle cx="${a}" cy="${b-28*r}" r="${15*r}" fill="#6F9455"/><circle cx="${a-4*r}" cy="${b-33*r}" r="${9*r}" fill="#8DAF68"/>`);
  }
  [[1.2,11],[1.5,13],[1.2,14.8],[4.8,11.2],[5.2,13.4],[4.4,14.9],[14,1.2],[14.6,2.9],[14.1,4.8],[6.6,2],[6.6,4.4],[9.4,2.2],[2,9.4],[13,6.6],[13.6,13.6],[14.8,14.8],[14.9,13]]
    .forEach(([x,y], i) => tree(x, y, i % 3 ? .85 : 1));
  [[6.6,6.6],[9.4,6.6],[6.6,9.4],[9.4,12.6],[3.8,6.6],[12.8,9.4]].forEach(([x,y]) => {
    const [a, b] = P(x, y);
    add(x + y, `<path d="M${a} ${b}v-44h9" fill="none" stroke="#3D3533" stroke-width="2.5"/><circle cx="${a+10}" cy="${b-42}" r="4" fill="#F1AB0A"/>`);
  });

  items.sort((a, b) => a[0] - b[0]);

  // Marker floats above the shop roof and is drawn last so nothing covers it
  const [mx, my] = P(11.3, 11.3, 2.7);
  const marker = `<a class="fu-pin" id="fu-pin" target="_blank" rel="noopener noreferrer">
    <ellipse class="fu-shadow" cx="${mx}" cy="${my}" rx="24" ry="10" fill="#2B1B14" opacity=".35"/>
    <g transform="translate(${mx} ${my-14})"><g class="fu-float">
      <path class="fu-head" d="M0 0C-9-22-38-38-38-68a38 38 0 1 1 76 0C38-38 9-22 0 0Z" fill="#C8171C" stroke="#fff" stroke-width="3"/>
      <circle cy="-68" r="26" fill="#F5F0E6"/>
      <g transform="translate(0 -68) rotate(20)"><path d="M0 8v13" stroke="#8A5A32" stroke-width="5" stroke-linecap="round"/>
        <rect x="-9" y="-20" width="18" height="31" rx="9" fill="#F1AB0A"/>
        <path d="M-6-13l12 5-12 5 12 5" fill="none" stroke="#C8171C" stroke-width="3" stroke-linecap="round"/></g>
      <g class="fu-tip" transform="translate(0 -138)"><rect id="fu-tipbox" y="-20" height="40" rx="20" fill="#2B1B14"/>
        <text id="fu-tiptext" text-anchor="middle" dy="7" fill="#fff" font-size="20" font-weight="700"></text></g>
    </g></g></a>`;
  svg.innerHTML = ground + items.map(i => i[1]).join("") + marker;

  // Apply configuration
  const c = MAP_CONFIG, root = svg.closest(".fu");
  root.querySelector('[data-fu="name"]').textContent = c.businessName;
  root.querySelector('[data-fu="address"]').textContent = c.displayAddress || c.address;
  const pin = svg.querySelector("#fu-pin");
  [pin, root.querySelector('[data-fu="link"]')].forEach(a => a.setAttribute("href", c.googleMapsLink));
  pin.setAttribute("aria-label", `${c.businessName}: open in Google Maps (new tab)`);

  const text = svg.querySelector("#fu-tiptext");
  text.textContent = c.businessName;

  // Phones get a tighter crop so the shop and pin stay large
  const small = matchMedia("(max-width: 600px)");
  const frame = () => {
    svg.setAttribute("viewBox", small.matches ? "190 15 620 655" : "0 20 1000 660");
    const w = text.getComputedTextLength() + 36 || 180;
    const box = svg.querySelector("#fu-tipbox");
    box.setAttribute("width", w); box.setAttribute("x", -w / 2);
  };
  small.addEventListener("change", frame);
  frame();

  // Touch: first tap shows the name, second tap opens Maps
  let touch = false;
  pin.addEventListener("pointerdown", e => touch = e.pointerType === "touch");
  pin.addEventListener("click", e => {
    if (touch && !pin.classList.contains("is-open")) e.preventDefault();
    pin.classList.add("is-open");
    touch = false;
  });
  document.addEventListener("click", e => { if (!pin.contains(e.target)) pin.classList.remove("is-open"); });
})();
