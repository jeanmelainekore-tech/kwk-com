/* KWK-COM, couche lumière : apparitions, halo des offres et liquide en WebGL.
   Rien ici n’est nécessaire au fonctionnement du site : si un navigateur ne suit pas, la page reste entière. */
(function () {
  var d = document, racine = d.documentElement;
  var tous = function (s, r) { return [].slice.call((r || d).querySelectorAll(s)); };
  var mq = function (q) { return window.matchMedia && matchMedia(q).matches; };
  var calme = mq("(prefers-reduced-motion:reduce)"), eco = !!(navigator.connection && navigator.connection.saveData);

  /* l’entrée du premier écran ne joue qu’une fois, pas à chaque retour sur l’accueil */
  setTimeout(function () { d.body.classList.remove("debut"); }, 1700);

  /* ── apparitions au défilement ── */
  if (!calme && "IntersectionObserver" in window) {
    racine.classList.add("anim");
    var cibles = tous(".tt,.ca,.serv>li,.hist,.essai>*,.offres>.of,.mesure,.suitel,.duo>div,.fer>*,.fin2>*,.cat>div:first-child>*,.li,.det>li,.etapes>li,.pq>div,.cap,.chif>div,.atouts>div,.lois article,.comp>div,.quiz>form,.opts,details,.etude>div,.preuve>div,.duoe,.compare,.ong,.demo,.dv,.cd,.hero .w>h1,.hero .w>.lead,.hero .w>.bts");
    var oeil = new IntersectionObserver(function (l) {
      var n = 0;
      l.forEach(function (e) {
        if (!e.isIntersecting) return;
        var x = e.target; oeil.unobserve(x);
        x.style.setProperty("--i", Math.min(n++, 6)); x.classList.add("vu");
        setTimeout(function () { x.classList.remove("rv", "vu"); x.style.removeProperty("--i"); }, 1500);
      });
    }, { rootMargin: "0px 0px -7% 0px" });
    cibles.forEach(function (x) { x.classList.add("rv"); oeil.observe(x); });

    /* changement de page : la nouvelle vue entre en fondu */
    var vues = tous("[data-vue]"), courante = vues.filter(function (v) { return !v.hidden; })[0];
    addEventListener("hashchange", function () {
      var v = vues.filter(function (x) { return !x.hidden; })[0];
      if (!v || v === courante) return;
      courante = v; v.classList.add("entre");
      setTimeout(function () { v.classList.remove("entre"); }, 400);
    });
  }

  /* ── offres : le halo suit le curseur ── */
  if (mq("(hover:hover)")) d.addEventListener("pointermove", function (e) {
    var c = e.target.closest && e.target.closest(".of,.mesure"); if (!c) return;
    var r = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  /* ── liquide : un seul programme, deux ambiances (0 = lueur du premier écran, 1 = cobalt des bandeaux) ── */
  if (calme || eco || !window.WebGLRenderingContext || !("IntersectionObserver" in window)) return;
  var SOMMETS = "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}";
  var ENCRE = [
    "#ifdef GL_FRAGMENT_PRECISION_HIGH", "precision highp float;", "#else", "precision mediump float;", "#endif",
    "uniform vec2 r;uniform float t,m;",
    "void main(){",
    " vec2 uv=gl_FragCoord.xy/r,q=(gl_FragCoord.xy-.5*r)/r.y*1.55;",
    " float s=t*.11;",
    " for(int i=1;i<6;i++){float f=float(i);",
    "  q+=vec2(.56/f*sin(f*1.9*q.y+s*1.3+f*.7),.56/f*cos(f*1.6*q.x-s+f*1.9));}",
    " float e=sin(q.x*1.3+q.y*1.7),b=.5+.5*e;",
    " float c=pow(1.-abs(sin(q.x*2.1-q.y*1.4+e*1.6)),10.);",
    " vec3 iris=.5+.5*cos(6.2831*(b*1.15+uv.x*.35+s*.5+vec3(0.,.33,.67)));",
    " if(m>.5){",
    "  vec3 k=mix(vec3(.04,.075,.40),vec3(.10,.21,.77),smoothstep(0.,.62,b));",
    "  k=mix(k,vec3(.25,.40,1.),smoothstep(.55,1.,b)*.6);",
    "  k+=iris*.09*smoothstep(.25,1.,b);",
    "  k+=c*mix(vec3(.72,.82,1.),iris,.6)*.42;",
    "  gl_FragColor=vec4(k,1.);",
    " }else{",
    "  float g=smoothstep(.78,.04,uv.x)*(.25+.75*smoothstep(1.05,0.,uv.y));",
    "  float a=(smoothstep(.3,1.,b)*.5+sqrt(c)*.13)*g;",
    "  vec3 k=mix(vec3(.11,.24,.95),vec3(.50,.36,1.),smoothstep(.2,.9,.5+.5*sin(q.y*1.2+1.3)));",
    "  k=mix(k,iris,.22+c*.2);",
    "  gl_FragColor=vec4(k*a,a);",
    " }",
    "}"].join("\n");

  var arret = false, toiles = [];
  function toile(hote, ambiance, finesse, classe) {
    var c = d.createElement("canvas"); c.setAttribute("aria-hidden", "true"); if (classe) c.className = classe;
    var gl; try { gl = c.getContext("webgl", { antialias: false, depth: false, stencil: false, powerPreference: "low-power" }); } catch (x) {}
    if (!gl) return null;
    var prog = gl.createProgram(), ok = true;
    [[gl.VERTEX_SHADER, SOMMETS], [gl.FRAGMENT_SHADER, ENCRE]].forEach(function (p) {
      var s = gl.createShader(p[0]); gl.shaderSource(s, p[1]); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) ok = false; gl.attachShader(prog, s);
    });
    gl.linkProgram(prog); if (!ok || !gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var uR = gl.getUniformLocation(prog, "r"), uT = gl.getUniformLocation(prog, "t");
    gl.uniform1f(gl.getUniformLocation(prog, "m"), ambiance);
    var o = { c: c, vu: false, mort: false, dernier: 0 };
    o.peint = function (ms) {
      var w = Math.max(2, Math.round(c.clientWidth * finesse)), h = Math.max(2, Math.round(c.clientHeight * finesse));
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; gl.viewport(0, 0, w, h); }
      gl.uniform2f(uR, w, h); gl.uniform1f(uT, ms / 1000 + ambiance * 40);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      c.classList.add("vu");
    };
    c.addEventListener("webglcontextlost", function (e) { e.preventDefault(); o.mort = true; c.classList.remove("vu"); });
    hote.appendChild(c);
    new IntersectionObserver(function (l) { o.vu = l[l.length - 1].isIntersecting; if (o.vu) marche(); }).observe(c);
    toiles.push(o); return o;
  }

  /* une image sur deux suffit à un fluide lent ; rien ne tourne hors de l’écran ou onglet masqué */
  var enCours = false;
  function boucle(ms) {
    var actif = false;
    toiles.forEach(function (o) {
      if (o.mort || !o.vu || !o.c.clientWidth) return;
      actif = true;
      if (ms - o.dernier > 30) { o.dernier = ms; o.peint(ms); }
    });
    if (actif && !arret && !d.hidden) requestAnimationFrame(boucle); else enCours = false;
  }
  function marche() { if (!enCours && !arret && !d.hidden) { enCours = true; requestAnimationFrame(boucle); } }
  d.addEventListener("visibilitychange", marche);
  /* le bouton « Mettre en pause » du premier écran arrête aussi le liquide */
  var pause = d.getElementById("pause");
  if (pause) pause.addEventListener("click", function () { arret = !arret; marche(); });

  /* premier écran : sur grand écran seulement, la photo reste le sujet */
  var ph1 = d.querySelector(".ph1");
  if (ph1 && mq("(min-width:821px)") && toile(ph1, 0, .5, "lueur")) ph1.classList.add("gl");

  /* bandeaux d’appel : une seule toile, déplacée dans le bandeau de la page affichée */
  var bandeau;
  function place() {
    var b = tous(".cob.liq").filter(function (x) { return x.offsetParent !== null; })[0];
    if (!b) return;
    if (bandeau === undefined) { bandeau = toile(b, 1, Math.min(window.devicePixelRatio || 1, 1.5) * .6); return; }
    if (bandeau && bandeau.c.parentNode !== b) b.appendChild(bandeau.c);
  }
  addEventListener("hashchange", function () { setTimeout(place, 0); });
  place();
})();
