// غيّر الرقم ده برقم واتساب البراند (بالصيغة الدولية من غير + ولا أصفار)
var PHONE = "201500043512";
var BRAND = "نَسِيج القاهرة";
var FREE_SHIPPING_MIN = 1500;

var bag = {};
var AR = "٠١٢٣٤٥٦٧٨٩";
function ar(n) {
  return Number(n).toLocaleString("en-US").replace(/\d/g, function (d) { return AR[d]; }).replace(/,/g, "٬");
}

function waUrl(text) {
  return "https://wa.me/" + PHONE + "?text=" + encodeURIComponent(text);
}

var toastTimer;
function showToast(msg) {
  var el = document.getElementById("toast");
  if (!el) return;
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { el.hidden = true; }, 2200);
}

// Product card color & size selection
document.querySelectorAll(".pcard").forEach(function (card) {
  var colorLabel = card.querySelector(".sel-color-name");
  card.querySelectorAll(".swatch").forEach(function (sw) {
    sw.addEventListener("click", function () {
      card.querySelectorAll(".swatch").forEach(function (s) { s.classList.remove("is-active"); });
      sw.classList.add("is-active");
      if (colorLabel) colorLabel.textContent = sw.dataset.color;
    });
  });

  card.querySelectorAll(".sz").forEach(function (sz) {
    sz.addEventListener("click", function () {
      card.querySelectorAll(".sz").forEach(function (s) { s.classList.remove("is-active"); });
      sz.classList.add("is-active");
    });
  });

  card.querySelector(".add-to-bag").addEventListener("click", function () {
    var activeColor = card.querySelector(".swatch.is-active");
    var activeSize = card.querySelector(".sz.is-active");
    var color = activeColor ? activeColor.dataset.color : "";
    var size = activeSize ? activeSize.dataset.size : "M";
    var key = card.dataset.id + "__" + color + "__" + size;

    if (!bag[key]) {
      bag[key] = {
        key: key,
        name: card.dataset.name,
        price: +card.dataset.price,
        img: card.dataset.img,
        color: color,
        size: size,
        qty: 0
      };
    }
    bag[key].qty++;
    refreshBag();
    showToast("تمت إضافة «" + card.dataset.name + "» (" + size + ") للشنطة ✓");
  });
});

// Category filters
document.querySelectorAll(".flt").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var cat = btn.dataset.filter;
    document.querySelectorAll(".flt").forEach(function (b) {
      var active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    document.querySelectorAll(".pcard").forEach(function (card) {
      card.hidden = cat !== "all" && card.dataset.cat !== cat;
    });
  });
});

function getShippingFee(subtotal) {
  if (subtotal === 0 || subtotal >= FREE_SHIPPING_MIN) return 0;
  var sel = document.getElementById("govSelect");
  var opt = sel && sel.options[sel.selectedIndex];
  return opt ? +opt.dataset.fee : 65;
}

function buildCheckoutMessage() {
  var keys = Object.keys(bag);
  if (!keys.length) {
    return "السلام عليكم، عندي استفسار بخصوص تشكيلة " + BRAND + ".";
  }
  var subtotal = 0;
  var lines = keys.map(function (k) {
    var it = bag[k];
    var lineSum = it.qty * it.price;
    subtotal += lineSum;
    return "- " + it.qty + " × " + it.name + " | اللون: " + it.color + " | المقاس: " + it.size + " (" + lineSum + " جنيه)";
  });
  var govEl = document.getElementById("govSelect");
  var gov = govEl ? govEl.value : "القاهرة والجيزة";
  var addrEl = document.getElementById("custAddr");
  var addr = addrEl ? addrEl.value.trim() : "";
  var ship = getShippingFee(subtotal);
  var grand = subtotal + ship;

  var msg = "السلام عليكم، عايز أطلب من " + BRAND + ":\n" +
    lines.join("\n") + "\n" +
    "المحافظة: " + gov + "\n" +
    "الشحن: " + (ship === 0 ? "مجاني" : ship + " جنيه") + "\n" +
    "الإجمالي: " + grand + " جنيه";
  if (addr) msg += "\nالاسم والعنوان: " + addr;
  return msg;
}

function refreshBag() {
  var keys = Object.keys(bag);
  var count = 0, subtotal = 0;
  keys.forEach(function (k) {
    count += bag[k].qty;
    subtotal += bag[k].qty * bag[k].price;
  });

  document.getElementById("bagBadge").textContent = ar(count);
  var bagbar = document.getElementById("bagbar");
  bagbar.hidden = count === 0;
  document.body.classList.toggle("has-bag", count > 0);
  document.getElementById("bagbarCount").textContent = ar(count) + (count === 1 ? " قطعة في الشنطة" : " قطع في الشنطة");
  document.getElementById("bagbarTotal").textContent = ar(subtotal) + " جنيه";

  // Shipping progress bar
  var pct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_MIN) * 100));
  document.getElementById("shipFill").style.width = pct + "%";
  var remain = Math.max(0, FREE_SHIPPING_MIN - subtotal);
  document.getElementById("shipText").textContent = subtotal === 0
    ? "شحن مجاني للطلبات فوق " + ar(FREE_SHIPPING_MIN) + " جنيه"
    : remain === 0
      ? "مبروك! حصلت على شحن مجاني لطلبك ✓"
      : "فاضل " + ar(remain) + " جنيه بس عشان تاخد شحن مجاني";

  // Drawer contents
  var list = document.getElementById("bagList");
  list.innerHTML = "";
  document.getElementById("emptyBagMsg").hidden = count > 0;
  document.getElementById("checkoutFields").hidden = count === 0;
  document.getElementById("drawerFoot").hidden = count === 0;

  keys.forEach(function (k) {
    var it = bag[k];
    var li = document.createElement("li");

    var img = document.createElement("img");
    img.src = it.img;
    img.alt = it.name;

    var content = document.createElement("div");
    var top = document.createElement("div");
    top.className = "bag-item-top";
    var title = document.createElement("b");
    title.textContent = it.name;
    var rm = document.createElement("button");
    rm.type = "button";
    rm.className = "bag-rm";
    rm.textContent = "×";
    rm.setAttribute("aria-label", "حذف " + it.name);
    rm.addEventListener("click", function () { delete bag[k]; refreshBag(); });
    top.appendChild(title);
    top.appendChild(rm);

    var meta = document.createElement("p");
    meta.className = "bag-meta";
    meta.textContent = "اللون: " + it.color + " · المقاس: " + it.size;

    var bot = document.createElement("div");
    bot.className = "bag-item-bot";
    var qbox = document.createElement("div");
    qbox.className = "qty-box";
    var mBtn = document.createElement("button");
    mBtn.type = "button";
    mBtn.textContent = "−";
    mBtn.addEventListener("click", function () {
      bag[k].qty--;
      if (bag[k].qty <= 0) delete bag[k];
      refreshBag();
    });
    var qSpan = document.createElement("span");
    qSpan.textContent = ar(it.qty);
    var pBtn = document.createElement("button");
    pBtn.type = "button";
    pBtn.textContent = "+";
    pBtn.addEventListener("click", function () { bag[k].qty++; refreshBag(); });
    qbox.appendChild(mBtn);
    qbox.appendChild(qSpan);
    qbox.appendChild(pBtn);

    var price = document.createElement("strong");
    price.textContent = ar(it.qty * it.price) + " ج";

    bot.appendChild(qbox);
    bot.appendChild(price);
    content.appendChild(top);
    content.appendChild(meta);
    content.appendChild(bot);
    li.appendChild(img);
    li.appendChild(content);
    list.appendChild(li);
  });

  var ship = getShippingFee(subtotal);
  document.getElementById("subTotal").textContent = ar(subtotal) + " ج";
  document.getElementById("shipFee").textContent = ship === 0 ? "مجاني" : ar(ship) + " ج";
  document.getElementById("grandTotal").textContent = ar(subtotal + ship) + " جنيه";
  document.getElementById("waCheckoutBtn").href = waUrl(buildCheckoutMessage());
}

// Modals
function openModal(el) {
  if (!el) return;
  el.hidden = false;
  el.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}
function closeModal(el) {
  if (!el || el.hidden) return;
  el.hidden = true;
  el.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}

var bagDrawer = document.getElementById("bagDrawer");
var sizeModal = document.getElementById("sizeModal");

document.getElementById("openBagBtn").addEventListener("click", function () { openModal(bagDrawer); });
document.getElementById("bagbarOpen").addEventListener("click", function () { openModal(bagDrawer); });
document.getElementById("bagbarCheckout").addEventListener("click", function () { openModal(bagDrawer); });
document.getElementById("openSizeGuide").addEventListener("click", function () { openModal(sizeModal); });
document.getElementById("heroSizeBtn").addEventListener("click", function () { openModal(sizeModal); });
document.getElementById("clearBagBtn").addEventListener("click", function () { bag = {}; refreshBag(); });

document.getElementById("govSelect").addEventListener("change", refreshBag);
document.getElementById("custAddr").addEventListener("input", function () {
  document.getElementById("waCheckoutBtn").href = waUrl(buildCheckoutMessage());
});
document.getElementById("waCheckoutBtn").addEventListener("click", function () {
  this.href = waUrl(buildCheckoutMessage());
});

var footerWa = document.getElementById("footerWa");
if (footerWa) {
  footerWa.href = waUrl("السلام عليكم، محتاج مساعدة في اختيار المقاس من " + BRAND + ".");
  footerWa.target = "_blank";
  footerWa.rel = "noopener";
}

document.querySelectorAll(".modal [data-close]").forEach(function (el) {
  el.addEventListener("click", function () { closeModal(el.closest(".modal")); });
});
document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") {
    closeModal(bagDrawer);
    closeModal(sizeModal);
  }
});

// Subtle 3D perspective tilt on product photography (reduced-motion safe)
if (window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
  document.querySelectorAll("[data-tilt]").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = "perspective(900px) rotateY(" + (x * 4).toFixed(2) + "deg) rotateX(" + (-y * 4).toFixed(2) + "deg)";
    });
    el.addEventListener("pointerleave", function () { el.style.transform = ""; });
  });
}

refreshBag();
