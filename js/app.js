(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = n => n.toLocaleString("en-US") + " ج.م";
  const byId = id => PRODUCTS.find(p => p.id === id);
  const cat = id => CATEGORIES.find(c => c.id === id);
  const left = (p, c, s) => p.stock[c]?.[s] ?? 0;
  const colorLeft = (p, c) => Object.values(p.stock[c]).some(n => n > 0);
  const main = $("#main");

  /* ---------- تخزين محلي ---------- */
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  let favs = load("el-fav", []).filter(byId);
  let bag = load("el-bag", []).filter(i => byId(i.id) && left(byId(i.id), i.c, i.s) > 0)
    .map(i => ({ ...i, n: Math.min(i.n, left(byId(i.id), i.c, i.s)) }));
  let lastOrder = null;
  const subtotal = () => bag.reduce((t, i) => t + byId(i.id).price * i.n, 0);

  function counts() {
    const n = bag.reduce((t, i) => t + i.n, 0);
    [["#bagN", n], ["#favN", favs.length]].forEach(([s, v]) => { $(s).textContent = v; $(s).hidden = !v; });
  }
  let toastT;
  function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2600); }

  /* ---------- أجزاء مشتركة ---------- */
  const photo = (key, sizes, alt = "", eager) => `<img src="img/p/${key}.webp" srcset="img/p/${key}-s.webp 450w, img/p/${key}.webp 900w" sizes="${sizes}" alt="${esc(alt)}" width="900" height="1125" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const alt = (p, c) => `${p.name}، لون ${COLORS[c].name}`;
  const GRID = "(max-width:760px) 46vw, 300px";
  const heart = p => `<button class="heart" data-act="fav" data-id="${p.id}" aria-pressed="${favs.includes(p.id)}" aria-label="ضيفي ${esc(p.name)} للمفضلة"><svg class="i" viewBox="0 0 24 24"><path d="M12 20S4 15 4 9a4.200 4.200 0 0 1 8-2 4.200 4.200 0 0 1 8 2c0 6-8 11-8 11z"/></svg></button>`;
  const price = p => `<span class="price">${money(p.price)}${p.old ? ` <s>${money(p.old)}</s>` : ""}</span>`;
  const tint = c => `style="--c:${COLORS[c].hex}"`;

  function card(p, want = []) {
    const c = p.colors.find(x => want.includes(x) && colorLeft(p, x)) || p.colors.find(x => colorLeft(p, x)) || p.colors[0];
    return `<article class="card" data-id="${p.id}">
      <a class="shot" href="#/product/${p.id}?color=${c}" tabindex="-1" aria-hidden="true">${photo(p.id + "-" + c, GRID)}</a>${heart(p)}
      <div class="sw">${p.colors.map(x => `<button data-act="swatch" data-c="${x}" aria-pressed="${x === c}" aria-label="${COLORS[x].name}" title="${COLORS[x].name}" ${tint(x)}></button>`).join("")}</div>
      <h3><a href="#/product/${p.id}?color=${c}">${esc(p.name)}</a></h3>
      <p class="brand">${esc(p.brand)}</p>${price(p)}</article>`;
  }

  /* ---------- الرئيسية ---------- */
  function home() {
    const tile = id => { const c = cat(id); return `<a href="#/shop?cat=${id}"><span class="shot">${photo(c.photo, "(max-width:760px) 46vw, 210px")}</span><b>${c.name}</b></a>`; };
    main.innerHTML = `<section class="hero"><picture><source media="(max-width:760px)" srcset="img/hero-m.webp"><img src="img/hero.webp" width="1920" height="1000" alt="سيدة قاعدة على كنبة جنب الشباك ولابسة بيجامة ستان وردي" fetchpriority="high"></picture>
        <div class="wrap"><div class="hero-t"><h1>لبس بيت يريحك ويليق عليكي</h1><p>بيجامات وإسدالات وعبايات بيت مختارة بعناية.</p><a class="btn" href="#/shop">تسوقي المجموعة</a></div></div></section>
      <section class="wrap sec"><h2>تسوقي حسب القسم</h2><div class="groups">${GROUPS.map(g => `<div style="--n:${g.cats.length}"><h3>${g.name}</h3><div>${g.cats.map(tile).join("")}</div></div>`).join("")}</div></section>
      <section class="wrap sec flush"><div class="sec-h"><h2>مختارات إلينور</h2><a href="#/shop">كل المنتجات</a></div>
        <div class="grid">${PRODUCTS.slice(0, 8).map(p => card(p)).join("")}</div></section>
      <section class="warm"><div class="warm-t"><h2>دفا الشتا في البيت</h2><p>أرواب فرو وبيجامات فليس لليالي الباردة.</p><a class="btn" href="#/shop?cat=warm">تسوقي الدفايات</a></div>
        ${["wm1-rose", "wm2-burgundy"].map(k => `<a href="#/product/${k.split("-")[0]}?color=${k.split("-")[1]}">${photo(k, "(max-width:760px) 50vw, 33vw", alt(byId(k.split("-")[0]), k.split("-")[1]))}</a>`).join("")}</section>
      <section class="wrap sec"><h2>الطلب في 3 خطوات</h2><ol class="steps">
        <li><h3>اختاري</h3><p>حددي اللون والمقاس وضيفي القطعة للشنطة.</p></li>
        <li><h3>اكتبي بياناتك</h3><p>الاسم والموبايل والعنوان، من غير ما تعملي حساب.</p></li>
        <li><h3>أكدي على واتساب</h3><p>الطلب بيتبعت جاهز، وبنرد عليكي بميعاد التوصيل.</p></li></ol></section>`;
  }

  /* ---------- المنتجات والفلاتر ---------- */
  const EMPTY = () => ({ cat: "", brand: [], size: [], color: [], max: "", sale: "", q: "", sort: "" });
  let F = EMPTY();
  const norm = s => s.toLowerCase().replace(/[ً-ْـ]/g, "").replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/(^|\s)ال/g, "$1");
  const scope = () => PRODUCTS.filter(p => (!F.cat || p.cat === F.cat) && (!F.q || norm(F.q).split(/\s+/).every(w => norm([p.name, p.brand, p.fabric, cat(p.cat).name, ...p.colors.map(c => COLORS[c].name)].join(" ")).includes(w))));
  function match(p, skip) {
    if (skip !== "brand" && F.brand.length && !F.brand.includes(p.brand)) return false;
    if (F.max && p.price > +F.max) return false;
    if (F.sale && !p.old) return false;
    const cs = skip !== "color" && F.color.length ? F.color : p.colors, ss = skip !== "size" && F.size.length ? F.size : p.sizes;
    // اللون والمقاس لازم يكونوا متوفرين مع بعض في نفس القطعة
    if ((cs !== p.colors || ss !== p.sizes)) return cs.some(c => ss.some(s => left(p, c, s) > 0));
    return true;
  }
  const query = () => { const u = new URLSearchParams(); for (const k in F) if (F[k].length) u.set(k, Array.isArray(F[k]) ? F[k].join(",") : F[k]); return u.toString(); };
  function parseF(u) { F = EMPTY(); for (const k in F) { const v = u.get(k); if (v) F[k] = Array.isArray(F[k]) ? v.split(",") : v; } if (!cat(F.cat)) F.cat = ""; F.color = F.color.filter(c => COLORS[c]); }

  function shop() {
    main.innerHTML = `<div class="wrap shop"><div class="shop-h"><h1></h1><p id="cnt" aria-live="polite"></p>
        <button class="btn ghost only-m" data-act="filters" aria-expanded="false" aria-controls="filters">الفلاتر <b id="fN"></b></button>
        <label class="sort">الترتيب <select id="sort"><option value="">المقترح</option><option value="low">السعر من الأقل</option><option value="high">السعر من الأعلى</option></select></label></div>
      <aside id="filters" aria-label="الفلاتر"></aside><div><div id="chips" class="chips"></div><div id="grid" class="grid"></div></div></div>`;
    $("#sort").value = F.sort; facets(); results();
  }
  function facets() {
    const S = scope(), uniq = f => [...new Set(S.flatMap(f))];
    const open = $("#filters").classList.contains("on");
    const rank = ["مقاس واحد", "M", "L", "XL", "XXL", "3XL"];
    const sizes = uniq(p => p.sizes).sort((a, b) => rank.indexOf(a) - rank.indexOf(b));
    const hi = Math.max(0, ...S.map(p => p.price)), lo = Math.min(hi, ...S.map(p => p.price)), top = Math.ceil(hi / 50) * 50;
    const n = (k, v) => S.filter(p => match(p, k) && (k === "brand" ? p.brand === v : k === "size" ? (F.color.length ? F.color : p.colors).some(c => left(p, c, v) > 0) : p.colors.includes(v) && (F.size.length ? F.size : p.sizes).some(s => left(p, v, s) > 0))).length;
    const box = (k, v, inner, cls = "") => { const c = n(k, v), on = F[k].includes(v); return `<label class="${cls}${!c && !on ? " none" : ""}"><input type="checkbox" name="${k}" value="${esc(v)}" ${on ? "checked" : ""} ${!c && !on ? "disabled" : ""}>${inner(c)}</label>`; };
    $("#filters").innerHTML = `<div class="f-top only-m"><h2>الفلاتر</h2><button data-act="filters" aria-label="قفل الفلاتر" class="x">×</button></div>
      <fieldset><legend>البراند</legend><div class="f-list">${uniq(p => [p.brand]).sort().map(b => box("brand", b, c => `<span>${esc(b)}</span><i>${c}</i>`)).join("")}</div></fieldset>
      <fieldset><legend>المقاس</legend><div class="f-size">${sizes.map(s => box("size", s, () => `<span>${esc(s)}</span>`)).join("")}</div></fieldset>
      <fieldset><legend>اللون</legend><div class="f-col">${uniq(p => p.colors).map(c => box("color", c, () => `<span class="dot" ${tint(c)}></span><span>${COLORS[c].name}</span>`)).join("")}</div></fieldset>
      ${hi > lo ? `<fieldset><legend>السعر</legend><label class="f-max"><span>لحد <output>${money(+F.max || top)}</output></span><input type="range" name="max" min="${Math.ceil(lo / 50) * 50}" max="${top}" step="50" value="${F.max || top}"></label></fieldset>` : ""}
      <fieldset><legend>العروض</legend><div class="f-list"><label><input type="checkbox" name="sale" ${F.sale ? "checked" : ""}><span>عليها خصم بس</span></label></div></fieldset>
      <div class="f-end only-m"><button class="btn" data-act="filters" id="fShow"></button></div>`;
    $("#filters").classList.toggle("on", open);
  }
  function results() {
    let L = scope().filter(p => match(p));
    if (F.sort) L.sort((a, b) => F.sort === "low" ? a.price - b.price : b.price - a.price);
    $(".shop h1").textContent = F.q ? `نتايج «${F.q}»` : F.cat ? cat(F.cat).name : "كل المنتجات";
    $("#cnt").textContent = `عدد المنتجات: ${L.length}`; $("#fShow").textContent = `اعرضي المنتجات (${L.length})`;
    const chips = [...["brand", "size", "color"].flatMap(k => F[k].map(v => [k, v, k === "color" ? COLORS[v].name : v])), ...(F.max ? [["max", "", "لحد " + money(+F.max)]] : []), ...(F.sale ? [["sale", "", "عليها خصم"]] : [])];
    $("#fN").textContent = chips.length || "";
    $("#chips").innerHTML = chips.length ? chips.map(([k, v, t]) => `<button data-act="chip" data-k="${k}" data-v="${esc(v)}" aria-label="شيلي فلتر ${esc(t)}">${esc(t)} <span aria-hidden="true">×</span></button>`).join("") + `<button class="link" data-act="clear">امسحي الكل</button>` : "";
    $("#grid").innerHTML = L.length ? L.map(p => card(p, F.color)).join("") : `<div class="empty"><h2>مفيش منتجات بالاختيارات دي</h2><p>جربي تشيلي فلتر أو تختاري مقاس تاني.</p><button class="btn" data-act="reset">اعرضي كل المنتجات</button></div>`;
    $$("#nav a").forEach(a => a.toggleAttribute("aria-current", a.dataset.cat === F.cat));
    title($(".shop h1").textContent);
  }
  function applyF(focus) {
    history.replaceState(null, "", "#/shop" + (query() ? "?" + query() : ""));
    results(); facets(); $("#fShow").textContent = `اعرضي المنتجات (${scope().filter(p => match(p)).length})`;
    if (focus) $$("#filters input").find(i => i.name === focus.name && (i.type === "range" || i.value === focus.value))?.focus({ preventScroll: true });
  }
  function toggleFilters() {
    const f = $("#filters"), on = f.classList.toggle("on"); document.body.classList.toggle("lock", on);
    $$("[data-act=filters]").forEach(b => b.setAttribute("aria-expanded", on));
    (on ? $(".x", f) : $(".shop-h [data-act=filters]")).focus();
  }

  /* ---------- صفحة المنتج ---------- */
  let V = null;
  function product(id, u) {
    const p = byId(id); if (!p) return missing();
    const c = p.colors.includes(u.get("color")) ? u.get("color") : p.colors.find(x => colorLeft(p, x)) || p.colors[0];
    V = { p, c, s: p.sizes.length === 1 && left(p, c, p.sizes[0]) ? p.sizes[0] : "", n: 1 };
    const rel = PRODUCTS.filter(x => x !== p && x.cat === p.cat).concat(PRODUCTS.filter(x => x.cat !== p.cat && x.brand === p.brand), PRODUCTS.filter(x => x.cat !== p.cat && x.brand !== p.brand)).slice(0, 4);
    main.innerHTML = `<div class="wrap"><nav class="crumb" aria-label="مسار الصفحة"><a href="#/">الرئيسية</a> / <a href="#/shop?cat=${p.cat}">${cat(p.cat).name}</a> / <span>${esc(p.name)}</span></nav>
      <div class="pd"><div class="pd-pic" id="pic"></div><div class="pd-i"><a class="brand" href="#/shop?brand=${encodeURIComponent(p.brand)}">${esc(p.brand)}</a><h1>${esc(p.name)}</h1>${price(p)}
        <p>${esc(p.desc)}</p><p class="fab">الخامة: ${esc(p.fabric)}</p><div id="opts"></div></div></div>
      <section class="sec"><h2>ممكن يعجبك كمان</h2><div class="grid">${rel.map(x => card(x)).join("")}</div></section></div>`;
    opts(); title(p.name);
  }
  function opts(msg) {
    const { p, c, s, n } = V, max = s ? left(p, c, s) : 0, out = !colorLeft(p, c);
    const key = p.id + "-" + c;
    if ($("#pic").dataset.k !== key) { $("#pic").dataset.k = key; $("#pic").innerHTML = photo(key, "(max-width:760px) 100vw, 560px", alt(p, c), true) + heart(p); }
    $("#opts").innerHTML = `<fieldset><legend>اللون: <b>${COLORS[c].name}</b></legend><div class="o-col">${p.colors.map(x => `<button data-act="color" data-c="${x}" aria-pressed="${x === c}" aria-label="${COLORS[x].name}" ${tint(x)}></button>`).join("")}</div></fieldset>
      <fieldset><legend>المقاس${s ? `: <b>${esc(s)}</b>` : ""}</legend><div class="o-size">${p.sizes.map(x => `<button data-act="size" data-s="${esc(x)}" aria-pressed="${x === s}" ${left(p, c, x) ? "" : `disabled aria-label="${esc(x)}، خلص"`}>${esc(x)}</button>`).join("")}</div>
        ${p.sizes.length > 1 ? `<button class="link" data-act="guide">جدول المقاسات</button>` : ""}</fieldset>
      <p class="hint ${msg ? "bad" : ""}" role="status">${msg || (out ? "اللون ده خلص دلوقتي، جربي لون تاني." : s && max <= 2 ? `فاضل ${max === 1 ? "قطعة واحدة" : "قطعتين"} بس.` : "")}</p>
      <div class="buy"><div class="qty"><button data-act="q" data-d="-1" aria-label="قللي الكمية" ${n < 2 ? "disabled" : ""}>−</button><span aria-live="polite">${n}</span><button data-act="q" data-d="1" aria-label="زودي الكمية" ${s && n >= max || !s ? "disabled" : ""}>+</button></div>
        <button class="btn" data-act="add" ${out ? "disabled" : ""}>${out ? "خلص" : "ضيفي للشنطة"}</button></div>`;
  }

  /* ---------- الشنطة ---------- */
  function drawBag() {
    $("#bag").innerHTML = `<div class="d-h"><h2>شنطتك</h2><button class="x" data-act="close" aria-label="قفل الشنطة">×</button></div>` + (bag.length ? `<ul class="lines">${bag.map((i, k) => {
      const p = byId(i.id); return `<li><a class="shot" data-act="close" href="#/product/${p.id}?color=${i.c}" aria-label="${esc(p.name)}">${photo(p.id + "-" + i.c, "92px")}</a><div><h3>${esc(p.name)}</h3><p>${COLORS[i.c].name}، ${esc(i.s)}</p>
        <div class="ln"><div class="qty"><button data-act="line" data-k="${k}" data-d="-1" aria-label="قللي الكمية" ${i.n < 2 ? "disabled" : ""}>−</button><span>${i.n}</span><button data-act="line" data-k="${k}" data-d="1" aria-label="زودي الكمية" ${i.n >= left(p, i.c, i.s) ? "disabled" : ""}>+</button></div><b>${money(p.price * i.n)}</b></div>
        <button class="link" data-act="rm" data-k="${k}">شيليها</button></div></li>`; }).join("")}</ul>
      <div class="d-f"><p><span>المجموع</span><b>${money(subtotal())}</b></p><small>الشحن بيتحسب حسب المحافظة في الخطوة الجاية.</small><a class="btn" href="#/checkout" data-act="close">كملي الطلب</a></div>`
      : `<div class="empty"><h3>الشنطة لسه فاضية</h3><p>ضيفي القطع اللي عجبتك وهتلاقيها هنا.</p><a class="btn" href="#/shop" data-act="close">شوفي المنتجات</a></div>`);
    counts();
  }

  /* ---------- إتمام الطلب ---------- */
  const shipOf = g => CONFIG.shipping.find(z => z.areas.includes(g))?.price;
  function checkout() {
    title("بيانات الطلب");
    if (!bag.length) { main.innerHTML = `<div class="wrap empty"><h1>الشنطة فاضية</h1><p>اختاري قطعة الأول وبعدين كملي الطلب.</p><a class="btn" href="#/shop">شوفي المنتجات</a></div>`; return; }
    const me = load("el-me", {});
    const f = (n, l, x, v = "") => `<div class="fl"><label for="${n}">${l}</label>${x.replace("<input", `<input id="${n}" name="${n}" value="${esc(me[n] || v)}"`)}<small class="err" id="${n}-e"></small></div>`;
    main.innerHTML = `<div class="wrap co"><form id="order" novalidate><h1>بيانات الطلب</h1>
      ${f("name", "الاسم بالكامل", `<input autocomplete="name">`)}
      ${f("phone", "رقم الموبايل", `<input type="tel" inputmode="tel" dir="ltr" autocomplete="tel" placeholder="01xxxxxxxxx">`)}
      <div class="fl"><label for="gov">المحافظة</label><select id="gov" name="gov"><option value="">اختاري المحافظة</option>${CONFIG.shipping.flatMap(z => z.areas).map(a => `<option ${me.gov === a ? "selected" : ""}>${a}</option>`).join("")}</select><small class="err" id="gov-e"></small></div>
      <div class="fl"><label for="addr">العنوان بالتفصيل</label><textarea id="addr" name="addr" rows="3" autocomplete="street-address" placeholder="المنطقة، الشارع، رقم العمارة والشقة">${esc(me.addr)}</textarea><small class="err" id="addr-e"></small></div>
      <fieldset class="pay"><legend>طريقة الدفع</legend><label><input type="radio" name="pay" value="الدفع عند الاستلام" checked><span><b>الدفع عند الاستلام</b>ادفعي كاش للمندوب.</span></label>
        <label><input type="radio" name="pay" value="إنستاباي أو محفظة"><span><b>إنستاباي أو محفظة</b>هنبعتلك بيانات التحويل على واتساب.</span></label></fieldset>
      <div class="fl"><label for="note">ملاحظات (اختياري)</label><textarea id="note" name="note" rows="2"></textarea></div>
      <button class="btn">راجعي الطلب</button></form>
      <aside class="sum" id="sum"></aside></div>`;
    sum();
  }
  function sum() {
    const sh = shipOf($("#gov").value);
    $("#sum").innerHTML = `<h2>طلبك</h2><ul>${bag.map(i => { const p = byId(i.id); return `<li><span>${esc(p.name)}<small>${COLORS[i.c].name}، ${esc(i.s)} × ${i.n}</small></span><b>${money(p.price * i.n)}</b></li>`; }).join("")}</ul>
      <p><span>المنتجات</span><b>${money(subtotal())}</b></p><p><span>الشحن</span><b>${sh ? money(sh) : "اختاري المحافظة"}</b></p><p class="tot"><span>الإجمالي</span><b>${money(subtotal() + (sh || 0))}</b></p>`;
  }
  const digits = s => s.replace(/[٠-٩]/g, d => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[\s\-()]/g, "").replace(/^(\+|00)?20(?=1)/, "0");
  function submit(form) {
    const d = Object.fromEntries(new FormData(form)); for (const k in d) d[k] = d[k].trim(); d.phone = digits(d.phone);
    const bad = { name: d.name.length < 3 && "اكتبي اسمك بالكامل.", phone: !/^01[0125]\d{8}$/.test(d.phone) && "اكتبي رقم موبايل مصري من 11 رقم.", gov: !d.gov && "اختاري المحافظة عشان نحسب الشحن.", addr: d.addr.length < 10 && "اكتبي العنوان بتفاصيل أكتر عشان المندوب يوصلك." };
    let first; for (const k in bad) { $("#" + k + "-e").textContent = bad[k] || ""; const el = form.elements[k]; el.setAttribute("aria-invalid", !!bad[k]); el.setAttribute("aria-describedby", k + "-e"); if (bad[k] && !first) first = el; }
    if (first) return first.focus();
    save("el-me", { name: d.name, phone: d.phone, gov: d.gov, addr: d.addr });
    const no = "EL-" + Date.now().toString(36).slice(-6).toUpperCase(), sh = shipOf(d.gov);
    const text = [`طلب جديد ${no}`, "", ...bag.map(i => { const p = byId(i.id); return `• ${p.name} (${p.brand}، كود ${p.id})\n  ${COLORS[i.c].name}، ${i.s} × ${i.n} = ${money(p.price * i.n)}`; }), "", `المنتجات: ${money(subtotal())}`, `الشحن: ${money(sh)}`, `الإجمالي: ${money(subtotal() + sh)}`, "", `الاسم: ${d.name}`, `الموبايل: ${d.phone}`, `العنوان: ${d.gov}، ${d.addr}`, `الدفع: ${d.pay}`, ...(d.note ? [`ملاحظات: ${d.note}`] : [])].join("\n");
    lastOrder = { no, text }; location.hash = "#/send";
  }
  function send() {
    if (!lastOrder) { location.replace("#/checkout"); return; }
    title("ابعتي الطلب");
    main.innerHTML = `<div class="wrap send"><h1>آخر خطوة: ابعتي الطلب</h1><p>${CONFIG.whatsapp ? "الطلب هيوصلنا لما تضغطي «إرسال» جوه واتساب." : "رقم واتساب المتجر لسه مش متضاف، فالطلب مش هيتبعت من هنا دلوقتي. ممكن تنسخي تفاصيله."}</p>
      <pre>${esc(lastOrder.text)}</pre><div class="row">${CONFIG.whatsapp ? `<a class="btn" data-act="sent" target="_blank" rel="noopener" href="https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(lastOrder.text)}">افتحي واتساب وابعتي</a>` : ""}<button class="btn ghost" data-act="copy">انسخي الطلب</button><a class="link" href="#/checkout">عدلي البيانات</a></div><div id="after" role="status"></div></div>`;
  }

  /* ---------- صفحات تانية ---------- */
  function favPage() {
    title("المفضلة"); const L = favs.map(byId);
    main.innerHTML = `<div class="wrap sec">${L.length ? `<h1>المفضلة</h1><div class="grid">${L.map(p => card(p)).join("")}</div>` : `<div class="empty"><h1>مفيش قطع في المفضلة</h1><p>اضغطي على القلب جنب أي قطعة عشان ترجعيلها بعدين.</p><a class="btn" href="#/shop">شوفي المنتجات</a></div>`}</div>`;
  }
  function missing() { title("الصفحة مش موجودة"); main.innerHTML = `<div class="wrap empty"><h1>الصفحة دي مش موجودة</h1><p>ممكن المنتج اتشال أو اللينك مش مظبوط.</p><a class="btn" href="#/shop">شوفي المنتجات</a></div>`; }
  function guide() {
    const t = CONFIG.sizeGuide;
    $("#guide").innerHTML = `<div class="d-h"><h2>جدول المقاسات</h2><button class="x" data-act="close" aria-label="قفل الجدول">×</button></div><p>القياسات بالسنتيمتر وعلى الجسم. لو بين مقاسين، خدي الأكبر.</p><div class="tb"><table><thead><tr>${t[0].map(x => `<th>${x}</th>`).join("")}</tr></thead><tbody>${t.slice(1).map(r => `<tr>${r.map((x, i) => i ? `<td dir="ltr">${x}</td>` : `<th>${x}</th>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    $("#guide").showModal();
  }
  const title = t => document.title = (t ? t + " | " : "") + "إلينور هوم وير";

  /* ---------- التنقل ---------- */
  let prev = null;
  function route() {
    const [path, qs] = (location.hash.slice(1) || "/").split("?"), u = new URLSearchParams(qs), seg = path.split("/").filter(Boolean);
    document.body.classList.remove("lock"); $$("dialog[open]").forEach(d => d.close());
    $$("#nav a").forEach(a => a.removeAttribute("aria-current")); if (seg[0] !== "shop") $("#search").q.value = "";
    if (!seg[0]) { home(); title("لبس بيت للسيدات"); }
    else if (seg[0] === "shop") { parseF(u); $("#search").q.value = F.q; shop(); }
    else if (seg[0] === "product") product(seg[1], u);
    else if (seg[0] === "fav") favPage(); else if (seg[0] === "checkout") checkout(); else if (seg[0] === "send") send(); else missing();
    if (prev !== null) { scrollTo(0, 0); main.focus({ preventScroll: true }); } prev = location.hash;
  }

  const acts = {
    skip(b, e) { e.preventDefault(); main.focus(); },
    bag() { drawBag(); $("#bag").showModal(); },
    close(b) { b.closest("dialog").close(); },
    fav(b) { const id = b.dataset.id, on = !favs.includes(id); favs = on ? [...favs, id] : favs.filter(x => x !== id); save("el-fav", favs); $$(`.heart[data-id="${id}"]`).forEach(h => h.setAttribute("aria-pressed", on)); counts(); toast(on ? "اتضافت للمفضلة" : "اتشالت من المفضلة"); if (location.hash === "#/fav") favPage(); },
    swatch(b) { const k = b.closest(".card"), p = byId(k.dataset.id), c = b.dataset.c; $$(".sw button", k).forEach(x => x.setAttribute("aria-pressed", x === b)); const s = $(".shot", k); s.innerHTML = photo(p.id + "-" + c, GRID); $$("a", k).forEach(a => a.href = `#/product/${p.id}?color=${c}`); },
    filters: toggleFilters,
    chip(b) { const { k, v } = b.dataset; F[k] = Array.isArray(F[k]) ? F[k].filter(x => x !== v) : ""; applyF(); $("#grid a, #grid button")?.focus({ preventScroll: true }); },
    clear() { F = { ...EMPTY(), cat: F.cat, q: F.q, sort: F.sort }; applyF(); },
    reset() { location.hash = "#/shop"; },
    color(b) { V.c = b.dataset.c; if (!left(V.p, V.c, V.s)) V.s = V.p.sizes.length === 1 && left(V.p, V.c, V.p.sizes[0]) ? V.p.sizes[0] : ""; V.n = Math.max(1, Math.min(V.n, left(V.p, V.c, V.s))); opts(); $(`[data-act=color][data-c=${V.c}]`).focus(); },
    size(b) { V.s = b.dataset.s; V.n = Math.min(V.n, left(V.p, V.c, V.s)); opts(); $("[data-act=size][aria-pressed=true]").focus(); },
    q(b) { V.n += +b.dataset.d; opts(); $(`[data-act=q][data-d="${b.dataset.d}"]:not(:disabled), [data-act=q]:not(:disabled)`)?.focus(); },
    guide() { guide(); },
    add() {
      const { p, c, s, n } = V; if (!s) { opts("اختاري المقاس الأول."); $("[data-act=size]:not(:disabled)")?.focus(); return; }
      const it = bag.find(i => i.id === p.id && i.c === c && i.s === s), have = it?.n || 0, can = Math.min(n, left(p, c, s) - have);
      if (can < 1) return opts("كل الكمية المتاحة موجودة في شنطتك.");
      it ? it.n += can : bag.push({ id: p.id, c, s, n: can }); save("el-bag", bag); acts.bag();
      if (can < n) toast("ضفنا الكمية المتاحة بس");
    },
    line(b) { bag[b.dataset.k].n += +b.dataset.d; upd(); $(`[data-act=line][data-k="${b.dataset.k}"]:not(:disabled)`, $("#bag"))?.focus(); },
    rm(b) { bag.splice(b.dataset.k, 1); upd(); $("#bag .x").focus(); },
    copy() { const ok = () => toast("الطلب اتنسخ"), no = () => toast("مقدرناش ننسخ، حددي النص وانسخيه بإيدك"); navigator.clipboard ? navigator.clipboard.writeText(lastOrder.text).then(ok, no) : no(); },
    sent() { $("#after").innerHTML = `<p>بعتي الرسالة؟ فضي الشنطة عشان تبدئي طلب جديد.</p><button class="btn ghost" data-act="done">أيوه، بعتها</button>`; },
    done() { bag = []; save("el-bag", bag); lastOrder = null; counts(); location.hash = "#/"; toast("شكرًا ليكي، هنرد عليكي على واتساب"); },
  };
  function upd() { save("el-bag", bag); drawBag(); if (location.hash === "#/checkout") bag.length ? sum() : checkout(); }

  document.addEventListener("click", e => {
    if (e.target.matches?.("dialog")) return e.target.close();
    const b = e.target.closest("[data-act]"); if (b) acts[b.dataset.act](b, e);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && $("#filters.on")) toggleFilters(); });
  document.addEventListener("input", e => { if (e.target.name === "max") $(".f-max output").textContent = money(+e.target.value); });
  document.addEventListener("change", e => {
    const t = e.target; if (t.id === "gov") return sum(); if (t.id === "sort") { F.sort = t.value; return applyF(); }
    if (!t.closest("#filters")) return;
    if (t.name === "max") F.max = t.value === t.max ? "" : t.value; else if (t.name === "sale") F.sale = t.checked ? "1" : "";
    else F[t.name] = t.checked ? [...F[t.name], t.value] : F[t.name].filter(v => v !== t.value);
    applyF({ name: t.name, value: t.value });
  });
  document.addEventListener("submit", e => { e.preventDefault(); if (e.target.id === "order") submit(e.target); if (e.target.id === "search") { const q = e.target.q.value.trim(); location.hash = "#/shop" + (q ? "?q=" + encodeURIComponent(q) : ""); } });
  addEventListener("hashchange", route);

  $("#nav").innerHTML = `<a href="#/shop" data-cat="">كل المنتجات</a>` + CATEGORIES.map(c => `<a href="#/shop?cat=${c.id}" data-cat="${c.id}">${c.name}</a>`).join("");
  const soc = [["whatsapp", "واتساب", "https://wa.me/" + CONFIG.whatsapp], ["instagram", "إنستجرام", CONFIG.instagram], ["facebook", "فيسبوك", CONFIG.facebook]].filter(s => CONFIG[s[0]]);
  $("#foot").innerHTML = `<div><img src="img/logo.webp" width="400" height="210" alt="" loading="lazy"><p>لبس بيت للسيدات.</p></div>
    <nav aria-label="أقسام المتجر"><h2>الأقسام</h2>${CATEGORIES.map(c => `<a href="#/shop?cat=${c.id}">${c.name}</a>`).join("")}</nav>
    <div><h2>مساعدة</h2><button class="link" data-act="guide">جدول المقاسات</button>${soc.map(s => `<a href="${esc(s[2])}" target="_blank" rel="noopener">${s[1]}</a>`).join("")}</div>`;
  counts(); route();
})();
