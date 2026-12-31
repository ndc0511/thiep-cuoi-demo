(() => {
  "use strict";
  const config = window.WEDDING;
  const { text, event: wedding, groom, bride } = config;
  const $ = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const guest = (new URLSearchParams(location.search).get("khach") || "").trim();
  const pad = (value) => String(value).padStart(2, "0");
  const [year, month, day] = wedding.date.split("-").map(Number);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const eventTime = (time) => new Date(wedding.date + "T" + time + ":00+07:00");
  const start = eventTime(wedding.schedule[0].time);
  const end = eventTime(wedding.endTime);
  if (end <= start) end.setUTCDate(end.getUTCDate() + 1);
  const names = groom.name + " & " + bride.name;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const LOCAL_WISHES_KEY = "thiep_trang_public_wishes_v1";

  function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content != null) node.textContent = content;
    if (className) node.className = className;
    return node;
  }

  function svgUse(id, className) {
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("class", className);
    svg.setAttribute("aria-hidden", "true");
    const use = document.createElementNS(ns, "use");
    use.setAttribute("href", "#" + id);
    svg.append(use);
    return svg;
  }

  function photo(img, src, alt, onMissing) {
    function hide() {
      img.hidden = true;
      if (onMissing) onMissing();
    }
    img.onerror = hide;
    img.alt = alt;
    if (!src) {
      img.removeAttribute("src");
      hide();
      return;
    }
    img.hidden = false;
    img.src = src;
  }

  document.title = text.title + " | " + names;
  for (const key of ["texture", "branch"]) {
    const image = config[key] ? "url(" + JSON.stringify(config[key]) + ")" : "none";
    document.documentElement.style.setProperty("--" + key, image);
  }
  all("[data-text]").forEach(el => { el.textContent = text[el.dataset.text]; });
  all("[data-label]").forEach(el => el.setAttribute("aria-label", text[el.dataset.label]));
  all("[data-placeholder]").forEach(el => { el.placeholder = text[el.dataset.placeholder]; });
  all("[data-side]").forEach(el => { el.textContent = config[el.dataset.side].side; });
  all("[data-guest]").forEach(el => { el.textContent = guest || text.defaultGuest; });
  all("[data-names]").forEach(el => {
    el.append(element("span", groom.name), " & ", element("span", bride.name));
  });
  all("[data-date]").forEach(el => {
    el.dateTime = wedding.date;
    el.textContent = [pad(day), pad(month), year].join(" / ");
  });

  $("#monogram").textContent = [groom, bride].map(person =>
    person.name.trim().normalize("NFC").charAt(0).toLocaleUpperCase("vi")
  ).join("");
  const art = $(".envelope-art");
  art.toggleAttribute("hidden", config.useSvgEnvelope === false);
  photo($("#envelope-img"), config.envelope, "", () => art.removeAttribute("hidden"));

  if (config.petals) {
    const petals = $("#petals");
    [4, 13, 21, 78, 86, 93].forEach((left, i) => {
      const dot = element("i");
      dot.style.left = left + "%";
      dot.style.animationDelay = -(i * 6.5) + "s";
      dot.style.animationDuration = (17 + (i % 4) * 3) + "s";
      petals.append(dot);
    });
    petals.hidden = false;
  }

  photo($("#cover"), config.cover, config.coverAlt, () => { $(".hero").classList.add("no-cover"); });

  // Cặp ảnh Polaroid nghiêng chồng nhẹ sau hero
  const polaroidItems = (Array.isArray(config.polaroids) && config.polaroids.length
    ? config.polaroids
    : config.album.slice(0, 2)
  ).filter(item => item && item.src).slice(0, 2);
  const polaroidWrap = $("#polaroids");
  if (!polaroidItems.length) {
    polaroidWrap.hidden = true;
  } else {
    polaroidItems.forEach(item => {
      const fig = element("figure", null, "polaroid");
      const img = element("img");
      img.loading = "lazy";
      fig.append(img);
      if (item.caption) fig.append(element("figcaption", item.caption));
      polaroidWrap.append(fig);
      photo(img, item.src, item.alt || "", () => {
        fig.remove();
        if (!polaroidWrap.children.length) polaroidWrap.hidden = true;
      });
    });
  }

  for (const person of [groom, bride]) {
    const card = $("#person").content.firstElementChild.cloneNode(true);
    card.className = person === groom ? "anim-left d-2" : "anim-right d-3";
    photo(card.querySelector("img"), person.photo, person.fullName, () => {
      card.querySelector(".matte-frame").hidden = true;
    });
    card.querySelector("small").textContent = person.role;
    card.querySelector("h3").textContent = person.fullName;
    card.querySelector("h4").textContent = person.side;
    person.parents.forEach(line => card.querySelector(".parents").append(element("p", line)));
    $("#couple").append(card);
  }

  // Nhạc nền MP3 cục bộ (đồng bộ thao tác mở phong bì)
  const music = $("#music");
  const sound = $("#sound");
  const player = $(".player");
  const picker = $("#pick-track");
  const panel = $("#track-panel");
  const bgm = config.bgm || {};
  const tracks = Array.isArray(bgm.playlist) ? bgm.playlist.filter(track => track && track.src) : [];
  if (!tracks.length && config.music) tracks.push({ src: config.music });
  const localVolume = bgm.localVolume ?? bgm.volume;
  const volume = Number.isFinite(localVolume) ? Math.max(0, Math.min(1, localVolume)) : 0.45;
  music.loop = bgm.loop !== false;
  player.hidden = bgm.enabled === false || !tracks.length;
  let trackIndex = 0;
  let opened = false;
  let wantsMusic = bgm.autoplayOnOpen !== false;
  let resumeOnReturn = false;
  let fadeFrame = 0;

  function togglePicker(expanded) {
    panel.hidden = !expanded;
    picker.setAttribute("aria-expanded", String(expanded));
    picker.setAttribute("aria-label", expanded ? text.closePicker : text.trackPicker);
  }
  function showTrack() {
    const track = tracks[trackIndex];
    $("#track-title").title = $("#track-title").textContent = track.title || text.track + " " + (trackIndex + 1);
    $("#track-artist").title = $("#track-artist").textContent = track.artist || "";
  }
  picker.addEventListener("click", () => togglePicker(panel.hidden));
  document.addEventListener("click", e => {
    if (!panel.hidden && !player.contains(e.target)) togglePicker(false);
  });
  player.addEventListener("keydown", e => {
    if (e.key === "Escape" && !panel.hidden) {
      togglePicker(false);
      picker.focus();
    }
  });
  togglePicker(false);

  function isPlaying() {
    return !music.paused && !music.ended;
  }
  function updateSound() {
    const on = opened ? isPlaying() : wantsMusic;
    const label = opened ? (on ? text.pause : text.play) : (on ? text.musicOffOpen : text.musicOnOpen);
    sound.title = label;
    sound.setAttribute("aria-label", label);
    sound.setAttribute("aria-pressed", String(on));
    sound.classList.toggle("playing", opened && on);
  }
  function fadeIn(setLevel, target) {
    cancelAnimationFrame(fadeFrame);
    const begin = performance.now();
    function step(now) {
      if (!isPlaying()) return;
      const progress = Math.min(1, Math.max(0, (now - begin) / 1100));
      try {
        setLevel(target * progress);
        if (progress < 1) fadeFrame = requestAnimationFrame(step);
      } catch { /* iOS khóa audio.volume. */ }
    }
    fadeFrame = requestAnimationFrame(step);
  }
  function playMusic() {
    if (player.hidden || document.hidden) return;
    if (!music.hasAttribute("src")) music.src = tracks[trackIndex].src;
    try { music.volume = 0; } catch { /* Giữ âm lượng hệ thống. */ }
    function blocked(error) {
      if (error.name === "AbortError" || music.error) return;
      updateSound();
      sound.title = text.retryMusic || text.play;
      sound.setAttribute("aria-label", sound.title);
    }
    try {
      const playback = music.play();
      if (playback) playback.catch(blocked);
    } catch (error) {
      blocked(error);
      return;
    }
    updateSound();
  }
  function changeTrack(delta, play) {
    trackIndex = (trackIndex + delta + tracks.length) % tracks.length;
    music.src = tracks[trackIndex].src;
    showTrack();
    if (play) playMusic();
  }
  $("#previous-track").addEventListener("click", () => changeTrack(-1, !music.paused));
  $("#next-track").addEventListener("click", () => changeTrack(1, !music.paused));
  music.addEventListener("error", () => {
    cancelAnimationFrame(fadeFrame);
    resumeOnReturn = false;
    player.hidden = true;
    sound.classList.remove("playing");
    togglePicker(false);
    console.warn("Không thể phát nhạc nền.", music.getAttribute("src"));
  });
  music.addEventListener("playing", () => {
    updateSound();
    fadeIn(level => { music.volume = level; }, volume);
  });
  music.addEventListener("pause", updateSound);
  music.addEventListener("ended", () => {
    if (!music.loop && trackIndex + 1 < tracks.length) changeTrack(1, true);
    else updateSound();
  });
  sound.addEventListener("click", () => {
    resumeOnReturn = false;
    wantsMusic = opened ? !isPlaying() : !wantsMusic;
    if (opened && wantsMusic) playMusic();
    else {
      if (opened) music.pause();
      updateSound();
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      if (isPlaying()) {
        resumeOnReturn = true;
        music.pause();
      }
    } else if (resumeOnReturn) {
      resumeOnReturn = false;
      if (wantsMusic) playMusic();
    }
  });
  updateSound();

  function observeSections() {
    if (!("IntersectionObserver" in window) || reduceMotion.matches) {
      all(".reveal").forEach(section => section.classList.add("in-view"));
      return;
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove("waiting");
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -24px", threshold: 0.02 });
    all(".reveal").forEach(section => {
      section.classList.add("waiting");
      observer.observe(section);
    });
  }

  function openInvitation() {
    if (opened) return;
    opened = true;
    updateSound();
    if (wantsMusic) playMusic();
    if (tracks.length >= 2 && bgm.showTrackPicker) {
      showTrack();
      picker.hidden = false;
    }
    $("#welcome").classList.add("opening");
    setTimeout(() => {
      $("#welcome").hidden = true;
      $("#invitation").hidden = false;
      window.scrollTo(0, 0);
      $("#top").focus({ preventScroll: true });
      observeSections();
      startCountdown();
    }, reduceMotion.matches ? 0 : 460);
  }
  $("#envelope").addEventListener("click", openInvitation);
  $("#open").addEventListener("click", openInvitation);

  // Bộ số ngày lớn + lịch tháng với dấu trái tim đỏ nhung
  $("#split-month").textContent = text.month + " " + pad(month);
  $("#split-day").textContent = pad(day);
  $("#split-year").textContent = (text.yearLabel || "Năm") + " " + year;
  $("#event-day").dateTime = wedding.date;
  $("#event-day").textContent = text.days[weekday] + ", " + [pad(day), pad(month), year].join("/");
  $("#lunar").textContent = wedding.lunarDate;
  $(".month caption").textContent = text.month + " " + pad(month) + " / " + year;
  for (const name of text.weekdays) {
    const th = element("th", name);
    th.scope = "col";
    $(".month thead tr").append(th);
  }
  const offset = (new Date(Date.UTC(year, month - 1, 1)).getUTCDay() + 6) % 7;
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let i = 1 - offset; i <= last; i += 7) {
    const row = $(".month tbody").insertRow();
    for (let d = i; d < i + 7; d++) {
      const cell = row.insertCell();
      if (d < 1 || d > last) continue;
      cell.append(element("span", d));
      if (d === day) {
        cell.className = "selected";
        cell.append(svgUse("heart-outline", "heart-mark"));
        cell.setAttribute("aria-label", $("#event-day").textContent + " - " + text.calendarLabel);
      }
    }
  }

  // Lịch trình đối xứng xen kẽ minh họa màu nước & số giờ thẳng hàng
  const fallbackIcons = ["camera-icon", "rings-mini", "champagne"];
  wedding.schedule.forEach(({ time, label, note, image, icon }, idx) => {
    const item = element("li");
    const artWrap = element("div", null, "sched-art");
    if (image) {
      const img = element("img");
      img.loading = "lazy";
      img.alt = "";
      img.onerror = () => {
        img.remove();
        artWrap.append(svgUse(icon || fallbackIcons[idx % fallbackIcons.length], "icon"));
      };
      img.src = image;
      artWrap.append(img);
    } else {
      artWrap.append(svgUse(icon || fallbackIcons[idx % fallbackIcons.length], "icon"));
    }
    const node = element("div", null, "sched-node");
    node.setAttribute("aria-hidden", "true");
    const body = element("div", null, "sched-text");
    body.append(element("time", time), element("strong", label));
    if (note) body.append(element("small", note));
    item.append(artWrap, node, body);
    $("#schedule").append(item);
  });

  function startCountdown() {
    const digits = text.units.map(unit => {
      const block = element("div");
      const value = element("strong");
      block.append(value, element("small", unit));
      $("#countdown").append(block);
      return value;
    });
    function tick() {
      const remaining = Math.ceil((start.getTime() - Date.now()) / 1000);
      if (remaining <= 0) {
        $("#countdown").hidden = true;
        $("#count-title").textContent = Date.now() < end ? text.started : text.finished;
        return;
      }
      const parts = [Math.floor(remaining / 86400), Math.floor(remaining / 3600) % 24,
        Math.floor(remaining / 60) % 60, remaining % 60];
      digits.forEach((node, i) => { node.textContent = pad(parts[i]); });
      setTimeout(tick, 1000);
    }
    tick();
  }

  // Hai địa điểm đám cưới (Nhà trai & Nhà gái), tương thích ngược với cấu hình 1 địa điểm
  const venueList = Array.isArray(wedding.venues) && wedding.venues.length
    ? wedding.venues
    : [{
      side: "",
      venue: wedding.venue,
      room: wedding.room,
      address: wedding.address,
      maps: wedding.maps,
    }];
  const venuesWrap = $("#venues");
  venueList.forEach((v, idx) => {
    const card = element("article", null, "venue-card " + (idx % 2 === 0 ? "anim-left d-2" : "anim-right d-3"));
    if (v.side) card.append(element("span", v.side, "venue-side"));
    if (v.venue) card.append(element("h3", v.venue));
    if (v.room) card.append(element("p", v.room, "venue-room"));
    if (v.address) card.append(element("p", v.address, "venue-address"));
    if (v.maps) {
      const link = element("a", text.directions, "button ivory-btn");
      link.href = v.maps;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      card.append(link);
    }
    venuesWrap.append(card);
  });

  // Hộp thoại lightbox và mừng cưới (có dự phòng WebView cũ)
  let activeDialog = null;
  let opener = null;
  function show(dialog) {
    opener = document.activeElement;
    activeDialog = dialog;
    document.body.classList.add("modal-open");
    if (dialog.showModal) dialog.showModal();
    else dialog.setAttribute("open", "");
    dialog.querySelector(".close").focus();
  }
  function close() {
    if (!activeDialog) return;
    if (activeDialog.close) activeDialog.close();
    else activeDialog.removeAttribute("open");
    activeDialog = null;
    document.body.classList.remove("modal-open");
    if (opener) opener.focus({ preventScroll: true });
  }
  all("dialog").forEach(dialog => {
    dialog.querySelector(".close").addEventListener("click", close);
    dialog.addEventListener("click", e => { if (e.target === dialog) close(); });
    dialog.addEventListener("cancel", e => { e.preventDefault(); close(); });
  });

  const box = $("#lightbox");
  const photoList = config.album.filter(item => item.src);
  let current = 0;
  function view(index) {
    if (!photoList.length) return;
    current = (index + photoList.length) % photoList.length;
    const item = photoList[current];
    photo($("#enlarged"), item.src, item.alt, () => removePhoto(item));
    $("#position").textContent = (current + 1) + " / " + photoList.length;
    $("#prev").hidden = $("#next").hidden = photoList.length <= 1;
  }
  function removePhoto(item) {
    const index = photoList.indexOf(item);
    if (index < 0) return;
    const showing = photoList[current];
    $("#album").children[index].remove();
    photoList.splice(index, 1);
    $(".gallery").hidden = !photoList.length;
    if (activeDialog === box) {
      if (!photoList.length) close();
      else view(showing === item ? index : photoList.indexOf(showing));
    }
  }
  $(".gallery").hidden = !photoList.length;
  photoList.forEach(item => {
    const button = element("button");
    button.type = "button";
    button.setAttribute("aria-haspopup", "dialog");
    const img = element("img");
    img.loading = "lazy";
    button.append(img);
    $("#album").append(button);
    photo(img, item.src, item.alt, () => removePhoto(item));
    button.addEventListener("click", () => {
      view(photoList.indexOf(item));
      show(box);
    });
  });
  $("#prev").addEventListener("click", () => view(current - 1));
  $("#next").addEventListener("click", () => view(current + 1));
  let touchStart;
  box.addEventListener("touchstart", e => { touchStart = e.touches.length === 1 ? e.touches[0] : null; });
  box.addEventListener("touchend", e => {
    if (!touchStart) return;
    const delta = e.changedTouches[0].clientX - touchStart.clientX;
    const vertical = e.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(delta) > Math.max(45, Math.abs(vertical))) view(current + (delta < 0 ? 1 : -1));
    touchStart = null;
  });
  document.addEventListener("keydown", e => {
    if (!activeDialog) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    if (activeDialog === box && e.key === "ArrowLeft") view(current - 1);
    if (activeDialog === box && e.key === "ArrowRight") view(current + 1);
  });

  // Sổ cưới lời chúc công khai (đọc từ Google Sheets nếu có RSVP_ENDPOINT, xem trước qua localStorage)
  const wishListEl = $("#wish-list");
  const wishEmptyEl = $("#wish-empty");
  let wishes = [];

  function readLocalWishes() {
    try {
      const saved = JSON.parse(localStorage.getItem(LOCAL_WISHES_KEY) || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }
  function saveLocalWish(item) {
    try {
      const currentList = readLocalWishes();
      currentList.unshift(item);
      localStorage.setItem(LOCAL_WISHES_KEY, JSON.stringify(currentList.slice(0, 50)));
    } catch { /* Trình duyệt riêng tư có thể chặn localStorage. */ }
  }
  function renderWishes(items) {
    wishes = Array.isArray(items) ? items.filter(it => it && it.wish) : [];
    wishListEl.textContent = "";
    wishEmptyEl.hidden = wishes.length > 0;
    wishes.forEach(item => {
      const card = element("article", null, "wish-card");
      const head = element("div", null, "wish-head");
      head.append(element("strong", item.name || text.defaultGuest));
      if (item.side) head.append(element("span", item.side));
      card.append(head, element("p", item.wish));
      wishListEl.append(card);
    });
  }
  async function loadPublicWishes() {
    const url = config.RSVP_ENDPOINT.trim();
    if (!url) {
      const sample = Array.isArray(config.sampleWishes) ? config.sampleWishes : [];
      renderWishes([...readLocalWishes(), ...sample]);
      return;
    }
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error("GET_WISHES");
      const data = await res.json();
      if (data && data.ok && Array.isArray(data.wishes)) renderWishes(data.wishes);
    } catch {
      console.warn("Không thể tải sổ cưới công khai.");
    }
  }
  loadPublicWishes();

  // Form RSVP với 2 chế độ: Gửi lời chúc riêng / Ghi lời chúc vào sổ cưới công khai
  const form = $("#rsvp");
  const fullName = $("#full-name");
  const count = form.elements.count;
  const wishInput = form.elements.wish;
  const reply = $("#reply");
  const submitButtons = all("#rsvp button[type=submit]");
  fullName.value = guest.slice(0, fullName.maxLength);

  function setBusy(busy) {
    submitButtons.forEach(btn => { btn.disabled = busy; });
  }
  form.addEventListener("input", () => {
    fullName.setCustomValidity("");
    wishInput.setCustomValidity("");
    if (!submitButtons[0].disabled) reply.textContent = "";
    count.disabled = form.elements.attendance.value === "no";
    $(".party").hidden = count.disabled;
  });

  async function sendRsvp(payload) {
    const url = config.RSVP_ENDPOINT.trim();
    if (!url) return payload.visibility === "public" ? text.simulatedPublic : text.simulatedPrivate;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!response.ok || (await response.json()).ok !== true) throw new Error("RSVP");
      return payload.visibility === "public" ? text.sentPublic : text.sentPrivate;
    } finally {
      clearTimeout(timer);
    }
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (submitButtons[0].disabled) return;
    const submitter = e.submitter;
    const visibility = (submitter && submitter.dataset.visibility) === "public" ? "public" : "private";
    const name = fullName.value.trim();
    const wish = wishInput.value.trim();
    if (!name) {
      fullName.setCustomValidity(text.invalidName);
      fullName.reportValidity();
      return;
    }
    if (visibility === "public" && !wish) {
      wishInput.setCustomValidity(text.invalidPublicWish);
      wishInput.reportValidity();
      return;
    }
    const sideValue = form.elements.side.value;
    const payload = {
      name,
      side: sideValue,
      attendance: form.elements.attendance.value,
      count: count.disabled ? 0 : Number(count.value),
      visibility,
      wish,
    };
    setBusy(true);
    reply.classList.remove("error");
    reply.textContent = text.sending;
    try {
      const message = await sendRsvp(payload);
      reply.textContent = message;
      if (visibility === "public" && wish) {
        const entry = { name, side: sideValue === "groom" ? "Chú rể" : "Cô dâu", wish };
        if (!config.RSVP_ENDPOINT.trim()) saveLocalWish(entry);
        renderWishes([entry, ...wishes]);
        wishInput.value = "";
      }
    } catch {
      reply.classList.add("error");
      reply.textContent = text.failed;
    } finally {
      setBusy(false);
    }
  });

  // Hộp mừng cưới hai tab & sao chép dự phòng
  const tabs = all("#gift [role=tab]");
  const copyStatus = $("#copy-status");
  function selectSide(side) {
    const { bank } = config[side];
    for (const tab of tabs) {
      tab.setAttribute("aria-selected", String(tab.id === side));
      tab.tabIndex = tab.id === side ? 0 : -1;
    }
    $("#bank").setAttribute("aria-labelledby", side);
    $("#bank-name").textContent = bank.name;
    $("#holder").textContent = bank.holder;
    $("#number").textContent = bank.number;
    photo($("#qr"), bank.qr, text.qr + " " + config[side].side);
    copyStatus.textContent = "";
  }
  $("#show-gift").addEventListener("click", () => {
    selectSide(form.elements.side.value || "groom");
    show($("#gift"));
  });
  tabs.forEach(tab => {
    tab.addEventListener("click", () => selectSide(tab.id));
    tab.addEventListener("keydown", e => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      const other = tabs.find(item => item !== tab);
      selectSide(other.id);
      other.focus();
    });
  });

  async function copyAccount(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        return true;
      } catch { /* WebView có thể từ chối quyền ghi. */ }
    }
    const field = element("textarea");
    field.readOnly = true;
    field.value = value;
    field.className = "copy-field";
    $("#gift").append(field);
    try {
      field.focus();
      field.select();
      field.setSelectionRange(0, value.length);
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      $("#copy-number").focus({ preventScroll: true });
    }
  }
  $("#copy-number").addEventListener("click", async () => {
    const value = $("#number").textContent;
    const success = await copyAccount(value);
    if ($("#number").textContent === value) copyStatus.textContent = success ? text.copied : text.manualCopy;
  });
})();
