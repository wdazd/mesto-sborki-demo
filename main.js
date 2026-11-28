(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const money = new Intl.NumberFormat("ru-RU", {style: "currency", currency: "RUB", maximumFractionDigits: 0});
  const meters = new Intl.NumberFormat("ru-RU", {minimumFractionDigits: 1, maximumFractionDigits: 1});
  const lengthText = cm => meters.format(cm / 100) + " м";

  const fronts = {
    veneer: {name: "Натуральный шпон", rate: 48000},
    enamel: {name: "Матовая эмаль", rate: 35000},
    frame: {name: "Рамочный фасад", rate: 57000}
  };
  const tops = {
    quartz: {name: "Кварцевый камень", rate: 26000, color: "#96988d"},
    compact: {name: "Компакт-плита", rate: 13000, color: "#51554d"},
    marble: {name: "Мрамор", rate: 41000, color: "#d8d6ca"}
  };
  const tones = {
    walnut: {name: "Орех", rate: 3000, color: "#ad8968"},
    chalk: {name: "Мел", rate: 0, color: "#dddace"},
    olive: {name: "Олива", rate: 1500, color: "#899277"},
    graphite: {name: "Графит", rate: 2500, color: "#676760"}
  };
  const styles = {minimal: "Минимализм", classic: "Неоклассика", modern: "Модернизм"};
  const projects = [
    {id: "graphite", name: "Тёплый графит", style: "minimal", type: "Кухня", palette: "Орех, графит, камень", chips: ["#a27c55","#494842","#aaa69a"],
      description: "Ореховая облицовка переходит с нижних шкафов на торец полуострова. Под плоскостью камня остаётся место для завтрака, а тёмный верх растворяет вытяжку.",
      alt: "Ореховые нижние шкафы, каменный полуостров и графитовая вытяжка", detail: "Крупный фрагмент стыка светлого камня и ореховой облицовки",
      preset: {length: 360, front: "veneer", top: "quartz", tone: "walnut"}},
    {id: "gallery", name: "Белая галерея", style: "classic", type: "Кухня", palette: "Мел, никель, кварц", chips: ["#d9d5c6","#8c8f8a","#c2c1b6"],
      description: "Белые рамочные дверцы ловят боковой свет из окна. Высокие подвесы оставляют открытым вид на столовую, а широкий остров собирает рабочие поверхности в центре.",
      alt: "Светлые рамочные шкафы и большой остров, освещённые из окна", detail: "Фрагмент острова и светлых фасадов",
      preset: {length: 450, front: "frame", top: "quartz", tone: "chalk"}},
    {id: "buffet", name: "Низкий буфет", style: "modern", type: "Мебель", palette: "Орех, латунь, лён", chips: ["#9b653e","#aa925c","#c5baa7"],
      description: "Длинный корпус стоит на тонких опорах. Рисунок дерева идёт вдоль ящиков, а лампа и керамика превращают свободную столешницу в небольшую выставку.",
      alt: "Деревянный буфет на тонких ножках у окна", detail: "Деталь деревянного корпуса и ручек буфета",
      preset: {length: 300, front: "veneer", top: "compact", tone: "walnut"}},
    {id: "ochre", name: "Охристая ниша", style: "minimal", type: "Кухня", palette: "Охра, мел, сланец", chips: ["#b78e47","#d6d1c1","#70716a"],
      description: "Открытые полки проходят по длинной охристой стене. Светлый остров отделяет рабочую часть от комнаты, сохраняя обзор и свободный проход вдоль окна.",
      alt: "Просторная кухня с белым островом и открытыми полками на фоне охры", detail: "Деталь полок и охристой ниши",
      preset: {length: 510, front: "enamel", top: "compact", tone: "chalk"}}
  ];
  const asset = (project, suffix = "") => "assets/" + project.id + suffix + ".webp";

  // The gallery and the catalogue both open the same project viewer.
  const featured = [projects[0], projects[1], projects[3]];
  let slide = 0;
  function showSlide(index) {
    slide = (index + featured.length) % featured.length;
    const project = featured[slide];
    $$(".cover-image").forEach((image, i) => {
      image.classList.toggle("selected", i === slide);
      image.setAttribute("aria-hidden", String(i !== slide));
    });
    $("#hero-index").textContent = String(slide + 1).padStart(2, "0") + " / 03";
    $("#hero-material").textContent = project.palette;
    $(".cover-link").firstChild.textContent = project.name + " ";
    $(".cover-link").setAttribute("aria-label", "Открыть проект " + project.name);
    $$(".samples i").forEach((chip, i) => chip.style.background = project.chips[i]);
    $("#hero-live").textContent = project.name + ", " + (slide + 1) + " из 3";
  }
  $("#hero-next").addEventListener("click", () => showSlide(slide + 1));
  $("#hero-prev").addEventListener("click", () => showSlide(slide - 1));
  $("#hero-open").addEventListener("click", () => openProject(featured[slide]));

  const menu = $(".menu-button");
  function setMenu(open) {
    $("#navigation").classList.toggle("open", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
  }
  menu.addEventListener("click", () => setMenu(menu.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("click", event => {
    if (!event.target.closest(".mast") || event.target.closest(".mast a")) setMenu(false);
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      menu.focus();
    }
  });
  matchMedia("(max-width:740px)").addEventListener("change", () => setMenu(false));

  function animateIn(element, from, duration) {
    element.getAnimations().forEach(animation => animation.cancel());
    if (!reduced.matches) element.animate([from, {opacity: 1, transform: "none"}], {
      duration, easing: "cubic-bezier(.2,.72,.16,1)"
    });
  }
  const catalog = [projects[1], projects[2], projects[0], projects[3]];
  const cards = catalog.map(project => {
    const card = document.createElement("button");
    card.className = "project";
    card.dataset.project = project.id;
    card.setAttribute("aria-haspopup", "dialog");
    card.innerHTML = `<span class="project-photo"><img loading="lazy" width="760" height="540" src="assets/${project.id}-catalog.webp" alt=""></span>
      <span class="project-info"><span><span class="project-title">${project.name}</span><small>${project.type} / ${styles[project.style]}</small></span><svg aria-hidden="true"><use href="#diagonal"/></svg></span>`;
    card.addEventListener("click", () => openProject(project));
    $("#project-list").append(card);
    return card;
  });
  function filterProjects(style, animate = true) {
    $$("[data-filter]").forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === style)));
    cards.forEach((card, i) => {
      card.hidden = style !== "all" && catalog[i].style !== style;
      if (!card.hidden && animate) animateIn(card, {opacity:.5,transform:"translateY(8px)"}, 340);
    });
    const shown = cards.filter(card => !card.hidden).length;
    $("#filter-status").textContent = "Показано проектов: " + shown;
  }
  $$("[data-filter]").forEach(button => button.addEventListener("click", () => filterProjects(button.dataset.filter)));

  const viewer = $("#viewer");
  let activeProject = projects[0];
  let detail = false;
  function showDetail(next, animate = true) {
    detail = next;
    const image = $("#viewer-image");
    image.src = asset(activeProject, detail ? "-detail" : "");
    image.alt = detail ? activeProject.detail : activeProject.alt;
    $$(".view-tabs button").forEach(button => button.setAttribute("aria-pressed", String(Boolean(+button.dataset.detail) === detail)));
    if (animate) animateIn(image, {opacity:.65, transform: "scale(1.025)"}, 420);
  }
  function openProject(project) {
    activeProject = project;
    $("#viewer-title").textContent = project.name;
    $("#viewer-style").textContent = project.type + " / " + styles[project.style];
    $("#viewer-description").textContent = project.description;
    $("#viewer-palette").textContent = project.palette;
    $("#viewer-hint").textContent = project.type === "Мебель" ? "Перенести палитру буфета в эскиз кухни." : "Перенести сочетание материалов в эскиз прямой кухни.";
    showDetail(false, false);
    viewer.showModal();
    $("#close-viewer").focus({preventScroll:true});
  }
  $$(".view-tabs button").forEach(button => button.addEventListener("click", () => showDetail(Boolean(+button.dataset.detail))));
  $("#close-viewer").addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
  viewer.addEventListener("keydown", event => {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {event.preventDefault();showDetail(!detail);}
  });

  const controls = $("#configuration");
  for (const [key, tone] of Object.entries(tones)) {
    const label = document.createElement("label");
    label.innerHTML = `<input class="sr" type="radio" name="tone" value="${key}" ${key === "walnut" ? "checked" : ""}><i class="tone-chip" style="background:${tone.color}" aria-hidden="true"></i>${tone.name}`;
    $("#tones").append(label);
  }
  function configuration() {
    const fields = controls.elements;
    return {length: Number(fields.lengthControl.value), front: fields.front.value, top: fields.top.value, tone: fields.tone.value};
  }
  function estimate(config) {
    const perMeter = 30000 + fronts[config.front].rate + tops[config.top].rate + tones[config.tone].rate;
    return Math.round(config.length / 100 * perMeter) + 32000;
  }
  function description(config) {
    return [lengthText(config.length), fronts[config.front].name, tones[config.tone].name, tops[config.top].name].join(" · ");
  }

  // Front elevation in centimetres. Each full bay is 60 cm; the end bay may be 30 cm.
  function drawKitchen(config) {
    const scale = .84;
    const width = config.length * scale;
    const x = (620 - width) / 2;
    const bay = 60 * scale;
    const face = tones[config.tone].color;
    const top = tops[config.top];
    let panels = "";
    function panel(left, y, w, h) {
      const detail = config.front === "veneer"
        ? `<rect x="${left}" y="${y}" width="${w}" height="${h}" fill="url(#grain)" stroke="none"/>`
        : config.front === "frame" ? `<rect x="${left+4}" y="${y+4}" width="${w-8}" height="${h-8}" fill="none"/>` : "";
      return `<rect class="panel-face" x="${left}" y="${y}" width="${w}" height="${h}" fill="${face}"/>${detail}`;
    }
    for (let offset = 0, i = 0; offset < width - .01; offset += bay, i++) {
      const left = x + offset;
      const w = Math.min(bay, width - offset);
      panels += panel(left, 84, w, 65);
      if (i === 1) {
        panels += `<rect x="${left}" y="202" width="${w}" height="64" fill="#565851"/><rect x="${left+5}" y="216" width="${w-10}" height="36" fill="#363a34"/><path d="M${left+8} 211h${w-16}" stroke="#c8c7bc"/><circle cx="${left+10}" cy="207" r="1.5" fill="#e2ddcf"/>`;
      } else {
        panels += panel(left, 202, w, 64);
        if (i % 2 === 0) panels += `<path d="M${left} 223h${w}m-${w} 21h${w}" fill="none"/>`;
      }
    }
    const sink = x + width - bay * .72;
    const end = x + width;
    $("#furniture").innerHTML = `<g stroke="#999e90" fill="none"><path d="M${x-20} 273H${end+20}M${x} 286v18m0-9H${end}m0-9v18"/></g>
      <g stroke="#4c4f45" stroke-width=".85" stroke-linejoin="round">
        <rect x="${x}" y="196" width="${width}" height="6" fill="${top.color}"/>
        ${config.top === "marble" ? `<rect x="${x}" y="196" width="${width}" height="6" fill="url(#veins)" stroke="none"/>` : ""}
        <rect x="${x+3}" y="266" width="${width-6}" height="7" fill="#77796d"/>${panels}
        <path d="M${sink} 196v-15q0-9 -7-9t-7 9" fill="none" stroke-width="2.5"/>
        <path d="M${x+bay+5} 194h${bay-10}" stroke-width="2.8"/>
      </g><text x="310" y="319" text-anchor="middle" fill="#555b50" font-family="Golos, sans-serif" font-size="13">${config.length*10} мм</text>`;
    $("#drawing-title").textContent = "Развёртка кухни. " + description(config);
  }
  let previous = null;
  function renderConfiguration() {
    const config = configuration();
    const price = money.format(estimate(config));
    $("#length-value").textContent = lengthText(config.length);
    $("#length").setAttribute("aria-valuetext", lengthText(config.length));
    $("#price").textContent = price;
    $("#drawing-caption").textContent = fronts[config.front].name + " / " + tones[config.tone].name;
    $("#brief-summary").innerHTML = `<small>Выбранная кухня</small><span>${description(config)}</span><strong>${price}</strong>`;
    drawKitchen(config);
    if (previous && previous.length === config.length) animateIn($("#furniture"), {opacity:.64}, 160);
    previous = config;
    $("#result").textContent = "";
  }
  controls.addEventListener("input", renderConfiguration);
  $("#use-project").addEventListener("click", () => {
    const preset = activeProject.preset;
    controls.elements.lengthControl.value = preset.length;
    for (const key of ["top","front","tone"]) controls.elements[key].value = preset[key];
    renderConfiguration();
    viewer.close();
    location.hash = "workshop";
    $("#length").focus({preventScroll:true});
    $("#workshop").scrollIntoView();
  });

  const brief = $("#brief-form");
  function fieldError(field, message) {
    field.setAttribute("aria-invalid", String(Boolean(message)));
    $("#" + field.id + "-error").textContent = message;
  }
  brief.addEventListener("input", event => {
    if (["client","mail"].includes(event.target.name)) fieldError(event.target, "");
    $("#result").textContent = "";
  });
  brief.addEventListener("submit", event => {
    event.preventDefault();
    const {client, mail} = brief.elements;
    fieldError(client, client.value.trim() ? "" : "Укажите имя или обращение.");
    fieldError(mail, mail.value.trim() && mail.validity.valid ? "" : "Введите адрес электронной почты, например name@example.com.");
    const invalid = $("[aria-invalid=true]", brief);
    if (invalid) {invalid.focus();return;}
    $("#result").textContent = "Демо-заявка оформлена. Данные остались в вашем браузере.";
  });
  renderConfiguration();
  brief.hidden = false;
  $("#form-loading").hidden = true;
})();
