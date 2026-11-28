/* Motor de planilha mínimo.  Sem DOM: roda no navegador e no Node (testes).
 *
 * Células: "A1", "B12"...  Conteúdo que começa com "=" é fórmula; senão é número (aceita vírgula
 * decimal) ou texto.  Fórmulas em português, com ";" ou "," entre argumentos, como no Excel em pt-BR.
 *
 * Operadores: + - * / ^ (e menos unário), parênteses, intervalos A1:B9.
 * Funções: SOMA MÉDIA MÍNIMO MÁXIMO CONT.NÚM SOMAQUAD SOMARPRODUTO RAIZ ABS LN EXP POTÊNCIA ARRED
 *          VAR.P DESVPAD.P INCLINAÇÃO INTERCEPÇÃO RQUAD CORREL PREVISÃO.LINEAR  (acentos são opcionais)
 *
 * Erros viram strings "#DIV/0!", "#NOME?", "#REF!", "#VALOR!", "#CIRC!", "#N/D" e se propagam.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SheetCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  function semAcento(s) { return s.normalize("NFD").replace(/[̀-ͯ]/g, ""); }

  /* ---------- endereços ---------- */
  function colNum(s) { var n = 0; for (var i = 0; i < s.length; i++) n = n * 26 + (s.charCodeAt(i) - 64); return n; }
  function colNome(n) { var s = ""; while (n > 0) { var r = (n - 1) % 26; s = String.fromCharCode(65 + r) + s; n = Math.floor((n - 1) / 26); } return s; }
  function endereco(col, lin) { return colNome(col) + lin; }
  function lerEndereco(a) {
    var m = /^\$?([A-Za-z]{1,3})\$?(\d{1,4})$/.exec(a);
    return m ? { col: colNum(m[1].toUpperCase()), lin: parseInt(m[2], 10) } : null;
  }

  /* ---------- números ---------- */
  function lerNumero(txt) {
    var t = String(txt).trim();
    if (t === "") return null;
    var u = t.replace(/\s/g, "");
    if (/^[-+]?(\d+([.,]\d*)?|[.,]\d+)([eE][-+]?\d+)?$/.test(u)) return parseFloat(u.replace(",", "."));
    return null;
  }

  /* ---------- analisador ---------- */
  function tokens(src) {
    var out = [], i = 0, n = src.length;
    while (i < n) {
      var c = src[i];
      if (/\s/.test(c)) { i++; continue; }
      var m;
      if ((m = /^(\d+([.,]\d+)?|[.,]\d+)([eE][-+]?\d+)?/.exec(src.slice(i)))) {
        out.push({ t: "num", v: parseFloat(m[0].replace(",", ".")) }); i += m[0].length; continue;
      }
      if ((m = /^\$?[A-Za-z]{1,3}\$?\d{1,4}(?![A-Za-zÀ-ÿ0-9_.])/.exec(src.slice(i)))) {
        out.push({ t: "ref", v: m[0].replace(/\$/g, "").toUpperCase() }); i += m[0].length; continue;
      }
      if ((m = /^[A-Za-zÀ-ÿ_][A-Za-zÀ-ÿ0-9_.]*/.exec(src.slice(i)))) {
        out.push({ t: "id", v: m[0] }); i += m[0].length; continue;
      }
      if ("+-*/^(),;:".indexOf(c) >= 0) { out.push({ t: c }); i++; continue; }
      throw "#NOME?";
    }
    return out;
  }

  /* gramática:  expr = termo (('+'|'-') termo)* ; termo = pot (('*'|'/') pot)* ;
     pot = unario ('^' pot)? ; unario = '-' unario | atomo ; atomo = num | ref (':' ref)? | id '(' args ')' | '(' expr ')'  */
  function analisar(src) {
    var tk = tokens(src), p = 0;
    function peek() { return tk[p]; }
    function eat(t) { if (!tk[p] || tk[p].t !== t) throw "#VALOR!"; return tk[p++]; }
    function expr() {
      var a = termo();
      while (peek() && (peek().t === "+" || peek().t === "-")) { var op = tk[p++].t; a = { k: "bin", op: op, a: a, b: termo() }; }
      return a;
    }
    function termo() {
      var a = pot();
      while (peek() && (peek().t === "*" || peek().t === "/")) { var op = tk[p++].t; a = { k: "bin", op: op, a: a, b: pot() }; }
      return a;
    }
    function pot() {
      var a = unario();
      if (peek() && peek().t === "^") { p++; a = { k: "bin", op: "^", a: a, b: pot() }; }
      return a;
    }
    function unario() {
      if (peek() && peek().t === "-") { p++; return { k: "neg", a: unario() }; }
      if (peek() && peek().t === "+") { p++; return unario(); }
      return atomo();
    }
    function atomo() {
      var t = peek();
      if (!t) throw "#VALOR!";
      if (t.t === "num") { p++; return { k: "num", v: t.v }; }
      if (t.t === "ref") {
        p++;
        if (peek() && peek().t === ":") { p++; var u = eat("ref"); return { k: "range", a: t.v, b: u.v }; }
        return { k: "ref", v: t.v };
      }
      if (t.t === "id") {
        p++; eat("(");
        var args = [];
        if (!(peek() && peek().t === ")")) {
          args.push(expr());
          while (peek() && (peek().t === ";" || peek().t === ",")) { p++; args.push(expr()); }
        }
        eat(")");
        return { k: "fn", nome: t.v, args: args };
      }
      if (t.t === "(") { p++; var e = expr(); eat(")"); return e; }
      throw "#VALOR!";
    }
    var arv = expr();
    if (p < tk.length) throw "#VALOR!";
    return arv;
  }

  /* ---------- funções ---------- */
  var ehErro = function (x) { return typeof x === "string" && x.charAt(0) === "#"; };
  function achata(args) {   /* junta números de escalares e intervalos; ignora texto e vazios dentro de intervalos */
    var v = [];
    args.forEach(function (a) {
      if (Array.isArray(a)) a.forEach(function (x) { if (ehErro(x)) throw x; if (typeof x === "number") v.push(x); });
      else { if (ehErro(a)) throw a; v.push(Number(a)); }
    });
    return v;
  }
  function pares(a, b) {   /* y, x alinhados, só onde ambos são números */
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) throw "#N/D";
    var y = [], x = [];
    for (var i = 0; i < a.length; i++) {
      if (ehErro(a[i])) throw a[i]; if (ehErro(b[i])) throw b[i];
      if (typeof a[i] === "number" && typeof b[i] === "number") { y.push(a[i]); x.push(b[i]); }
    }
    if (y.length < 2) throw "#DIV/0!";
    return { y: y, x: x };
  }
  function med(v) { var s = 0; v.forEach(function (z) { s += z; }); return s / v.length; }
  function reta(ys, xs) {
    var p = pares(ys, xs), mx = med(p.x), my = med(p.y), sxy = 0, sxx = 0, syy = 0;
    for (var i = 0; i < p.y.length; i++) { sxy += (p.x[i] - mx) * (p.y[i] - my); sxx += (p.x[i] - mx) * (p.x[i] - mx); syy += (p.y[i] - my) * (p.y[i] - my); }
    if (sxx === 0) throw "#DIV/0!";
    var a = sxy / sxx;
    return { a: a, b: my - a * mx, sxy: sxy, sxx: sxx, syy: syy };
  }
  function esc(x) { if (Array.isArray(x)) throw "#VALOR!"; if (ehErro(x)) throw x; if (typeof x !== "number") throw "#VALOR!"; return x; }

  var FN = {
    "SOMA": function (a) { return achata(a).reduce(function (s, z) { return s + z; }, 0); },
    "MEDIA": function (a) { var v = achata(a); if (!v.length) throw "#DIV/0!"; return med(v); },
    "MINIMO": function (a) { var v = achata(a); return v.length ? Math.min.apply(null, v) : 0; },
    "MAXIMO": function (a) { var v = achata(a); return v.length ? Math.max.apply(null, v) : 0; },
    "CONT.NUM": function (a) { return achata(a).length; },
    "SOMAQUAD": function (a) { return achata(a).reduce(function (s, z) { return s + z * z; }, 0); },
    "SOMARPRODUTO": function (a) {
      if (a.length !== 2 || !Array.isArray(a[0]) || !Array.isArray(a[1]) || a[0].length !== a[1].length) throw "#N/D";
      var s = 0; for (var i = 0; i < a[0].length; i++) { if (ehErro(a[0][i])) throw a[0][i]; if (ehErro(a[1][i])) throw a[1][i]; if (typeof a[0][i] === "number" && typeof a[1][i] === "number") s += a[0][i] * a[1][i]; }
      return s;
    },
    "RAIZ": function (a) { var x = esc(a[0]); if (x < 0) throw "#NUM!"; return Math.sqrt(x); },
    "ABS": function (a) { return Math.abs(esc(a[0])); },
    "LN": function (a) { var x = esc(a[0]); if (x <= 0) throw "#NUM!"; return Math.log(x); },
    "EXP": function (a) { return Math.exp(esc(a[0])); },
    "POTENCIA": function (a) { return Math.pow(esc(a[0]), esc(a[1])); },
    "ARRED": function (a) { var d = a.length > 1 ? esc(a[1]) : 0, f = Math.pow(10, d); return Math.round(esc(a[0]) * f) / f; },
    "VAR.P": function (a) { var v = achata(a); if (!v.length) throw "#DIV/0!"; var m = med(v); return med(v.map(function (z) { return (z - m) * (z - m); })); },
    "DESVPAD.P": function (a) { return Math.sqrt(FN["VAR.P"](a)); },
    "INCLINACAO": function (a) { return reta(a[0], a[1]).a; },
    "INTERCEPCAO": function (a) { return reta(a[0], a[1]).b; },
    "RQUAD": function (a) { var r = reta(a[0], a[1]); if (r.syy === 0) throw "#DIV/0!"; return r.sxy * r.sxy / (r.sxx * r.syy); },
    "CORREL": function (a) { var r = reta(a[0], a[1]); if (r.syy === 0) throw "#DIV/0!"; return r.sxy / Math.sqrt(r.sxx * r.syy); },
    "PREVISAO.LINEAR": function (a) { var r = reta(a[1], a[2]); return r.a * esc(a[0]) + r.b; }
  };
  FN["MEDIA"].alias = 1;
  var ALIAS = { "PREVISAO": "PREVISAO.LINEAR", "FORECAST": "PREVISAO.LINEAR", "SLOPE": "INCLINACAO", "INTERCEPT": "INTERCEPCAO", "RSQ": "RQUAD", "SUM": "SOMA", "AVERAGE": "MEDIA", "SQRT": "RAIZ", "DESVPADP": "DESVPAD.P", "VARP": "VAR.P" };
  function achaFn(nome) {
    var k = semAcento(nome).toUpperCase();
    if (ALIAS[k]) k = ALIAS[k];
    return FN[k] || null;
  }

  /* ---------- planilha ---------- */
  function Planilha(conteudo) {
    this.src = {};            /* endereço -> texto digitado */
    this.cache = {};
    this.ast = {};
    if (conteudo) for (var k in conteudo) this.src[k.toUpperCase()] = String(conteudo[k]);
  }
  Planilha.prototype.set = function (end, txt) { this.src[end.toUpperCase()] = String(txt); this.cache = {}; this.ast = {}; };
  Planilha.prototype.get = function (end) { return this.src[end.toUpperCase()] || ""; };

  /* valor calculado de uma célula: número, texto ou "#ERRO" */
  Planilha.prototype.valor = function (end) {
    end = end.toUpperCase();
    if (end in this.cache) return this.cache[end];
    var txt = this.src[end];
    var r;
    if (txt === undefined || txt === "") r = "";
    else if (txt.charAt(0) === "=") {
      this.cache[end] = "#CIRC!";     /* marcador: se voltar aqui durante o cálculo, é ciclo */
      try { r = this.calc(this.arvore(end, txt.slice(1))); if (Array.isArray(r)) r = "#VALOR!"; if (typeof r === "number" && !isFinite(r)) r = "#DIV/0!"; }
      catch (e) { r = typeof e === "string" && e.charAt(0) === "#" ? e : "#VALOR!"; }
    } else {
      var n = lerNumero(txt);
      r = n === null ? txt : n;
    }
    this.cache[end] = r;
    return r;
  };
  Planilha.prototype.arvore = function (end, f) {
    if (!(end in this.ast)) this.ast[end] = analisar(f);
    return this.ast[end];
  };
  Planilha.prototype.calc = function (no) {
    var self = this;
    switch (no.k) {
      case "num": return no.v;
      case "ref": {
        if (!lerEndereco(no.v)) throw "#REF!";
        var v = self.valor(no.v);
        if (ehErro(v)) throw v;
        return v === "" ? 0 : v;
      }
      case "range": {
        var a = lerEndereco(no.a), b = lerEndereco(no.b);
        if (!a || !b) throw "#REF!";
        var out = [];
        for (var c = Math.min(a.col, b.col); c <= Math.max(a.col, b.col); c++)
          for (var l = Math.min(a.lin, b.lin); l <= Math.max(a.lin, b.lin); l++) {
            var x = self.valor(endereco(c, l));
            out.push(x === "" ? null : x);
          }
        return out;
      }
      case "neg": return -esc(self.calc(no.a));
      case "bin": {
        var p = esc(self.calc(no.a)), q = esc(self.calc(no.b));
        if (no.op === "+") return p + q;
        if (no.op === "-") return p - q;
        if (no.op === "*") return p * q;
        if (no.op === "/") { if (q === 0) throw "#DIV/0!"; return p / q; }
        return Math.pow(p, q);
      }
      case "fn": {
        var f = achaFn(no.nome);
        if (!f) throw "#NOME?";
        return f(no.args.map(function (g) { return self.calc(g); }));
      }
    }
    throw "#VALOR!";
  };

  /* copiar uma fórmula para outra célula, como o Excel: referências relativas andam, as com $ ficam */
  function deslocar(formula, dLin, dCol) {
    return String(formula).replace(/(?<![A-Za-zÀ-ÿ0-9_.$])(\$?)([A-Za-z]{1,3})(\$?)(\d{1,4})(?![A-Za-zÀ-ÿ0-9_.(])/g, function (m, d1, c, d2, l) {
      var col = d1 ? colNum(c.toUpperCase()) : colNum(c.toUpperCase()) + dCol;
      var lin = d2 ? parseInt(l, 10) : parseInt(l, 10) + dLin;
      if (col < 1 || lin < 1) return "#REF!";
      return d1 + colNome(col) + d2 + lin;
    });
  }

  /* texto para mostrar: vírgula decimal, até 6 algarismos significativos */
  function formatar(v) {
    if (typeof v === "number") {
      if (v === 0) return "0";
      var a = Math.abs(v);
      var s = (a >= 1e9 || a < 1e-4) ? v.toExponential(4) : String(parseFloat(v.toPrecision(7)));
      return s.replace(".", ",");
    }
    return String(v);
  }

  return { Planilha: Planilha, deslocar: deslocar, formatar: formatar, lerEndereco: lerEndereco, endereco: endereco, colNome: colNome, lerNumero: lerNumero };
});
