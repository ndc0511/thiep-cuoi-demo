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
  const dateText = [pad(day), pad(month), year].join(" / ");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function element(tag, content) {
    const node = document.createElement(tag);
    if (content != null) node.textContent = content;
    return node;
  }

  function initial(person) {
    return person.name.trim().normalize("NFC").charAt(0).toLocaleUpperCase("vi");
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
  for (const key of ["texture", "branch", "pattern"]) {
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
    el.textContent = dateText;
  });

  // Dải ruy-băng chữ chạy lặp liền mạch
  const marqueeLine = [text.saveDate, names, dateText, wedding.venue].filter(Boolean).join("   —   ") + "   —";
  $("#marquee-a").textContent = marqueeLine;
  $("#marquee-b").textContent = marqueeLine;

  // Monogram editorial tách chữ cái đầu từ tên đôi uyên ương
  $("#mono-left").textContent = initial(groom);
  $("#mono-right").textContent = initial(bride);

  const art = $(".envelope-art");
  art.toggleAttribute("hidden", config.useSvgEnvelope === false);
  photo($("#envelope-img"), config.envelope, "", () => art.removeAttribute("hidden"));

  if (config.petals) {
    const petals = $("#petals");
    [6, 18, 32, 71, 84, 92].forEach((left, i) => {
      const dot = element("i");
      dot.style.left = left + "%";
      dot.style.animationDelay = -(i * 5.8) + "s";
      dot.style.animationDuration = (19 + (i % 3) * 4) + "s";
      petals.append(dot);
    });
    petals.hidden = false;
  }

  photo($("#cover"), config.cover, config.coverAlt, () => { $(".hero").classList.add("no-cover"); });
  photo($("#closing-img"), config.closingPhoto || config.cover, config.closingAlt || config.coverAlt, () => {
    $(".closing-photo").style.minHeight = "260px";
  });

  for (const person of [groom, bride]) {
    const card = $("#person").content.firstElementChild.cloneNode(true);
    card.className = person === groom ? "anim-left d-2" : "anim-right d-3";
    photo(card.querySelector("img"), person.photo, person.fullName, () => {
      card.querySelector(".arch-frame").hidden = true;
    });
    card.querySelector("small").textContent = person.role;
    card.querySelector("h3").textContent = person.fullName;
    card.querySelector("h4").textContent = person.side;
    person.parents.forEach(line => card.querySelector(".parents").append(element("p", line)));
    $("#couple").append(card);
  }

  // Nhạc nền MP3 cục bộ (chỉ phát trong thao tác mở thiệp)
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
    }, { rootMargin: "0px 0px 48px", threshold: 0.05 });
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
    }, reduceMotion.matches ? 0 : 560);
  }
  $("#envelope").addEventListener("click", openInvitation);
  $("#open").addEventListener("click", openInvitation);

  // Bộ ngày chia đôi + lịch + timeline trục giữa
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
        cell.setAttribute("aria-label", $("#event-day").textContent + " - " + text.calendarLabel);
      }
    }
  }
  for (const { time, label } of wedding.schedule) {
    const item = element("li");
    item.append(element("time", time), element("span", label));
    $("#schedule").append(item);
  }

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

  // Xuất file lịch .ics (UTC, CRLF, tối đa 75 byte/dòng)
  function icsTime(date) {
    return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  }
  function escapeIcs(string) {
    return string.replace(/\\/g, "\\\\").replace(/\r\n?|\n/g, "\\n").replace(/[,;]/g, "\\$&");
  }
  function foldLine(line) {
    const encoder = new TextEncoder();
    let bytes = 0;
    let folded = "";
    for (const char of line) {
      const length = encoder.encode(char).length;
      if (bytes + length > 75) {
        folded += "\r\n ";
        bytes = 1;
      }
      folded += char;
      bytes += length;
    }
    return folded;
  }
  $("#download").addEventListener("click", () => {
    const details = wedding.schedule.map(item => item.time + " " + item.label);
    details.push(wedding.room, wedding.maps);
    const lines = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Thiep Cuoi//VI", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT", "UID:" + icsTime(start) + "@" + new URL(config.DOMAIN).hostname,
      "DTSTAMP:" + icsTime(new Date()), "DTSTART:" + icsTime(start), "DTEND:" + icsTime(end),
      "SUMMARY:" + escapeIcs(text.title + " - " + names),
      "LOCATION:" + escapeIcs(wedding.venue + ", " + wedding.address),
      "DESCRIPTION:" + escapeIcs(details.filter(Boolean).join("\n")),
      "END:VEVENT", "END:VCALENDAR", "",
    ];
    const file = new Blob([lines.map(foldLine).join("\r\n")], { type: "text/calendar;charset=utf-8" });
    const link = element("a");
    link.href = URL.createObjectURL(file);
    link.download = text.calendarFile;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  });
  for (const key of ["venue", "room", "address"]) $("#" + key).textContent = wedding[key];
  $("#maps").href = wedding.maps;

  // Dialog lightbox & hộp mừng cưới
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

  // Carousel album + hiệu ứng chuyển ảnh mượt + dải thumbnail
  const box = $("#lightbox");
  const photoList = config.album.filter(item => item.src);
  const thumbs = $("#thumbs");
  const slideImg = $("#slide-img");
  let current = 0;

  function syncCarousel(animate) {
    if (!photoList.length) {
      $(".gallery").hidden = true;
      return;
    }
    const item = photoList[current];
    if (animate && !reduceMotion.matches) {
      slideImg.classList.remove("swap");
      void slideImg.offsetWidth;
      slideImg.classList.add("swap");
    }
    photo(slideImg, item.src, item.alt, () => removePhoto(item));
    $("#slide-counter").textContent = (current + 1) + " / " + photoList.length;
    $("#slide-prev").hidden = $("#slide-next").hidden = photoList.length <= 1;
    Array.from(thumbs.children).forEach((btn, i) => {
      btn.setAttribute("aria-current", String(i === current));
    });
  }

  function view(index, animate = true) {
    if (!photoList.length) return;
    current = (index + photoList.length) % photoList.length;
    syncCarousel(animate);
    if (activeDialog === box) {
      const item = photoList[current];
      photo($("#enlarged"), item.src, item.alt, () => removePhoto(item));
      $("#position").textContent = (current + 1) + " / " + photoList.length;
      $("#prev").hidden = $("#next").hidden = photoList.length <= 1;
    }
  }

  function removePhoto(item) {
    const index = photoList.indexOf(item);
    if (index < 0) return;
    if (thumbs.children[index]) thumbs.children[index].remove();
    photoList.splice(index, 1);
    if (!photoList.length) {
      $(".gallery").hidden = true;
      if (activeDialog === box) close();
      return;
    }
    current = Math.min(current, photoList.length - 1);
    view(current, false);
  }

  $(".gallery").hidden = !photoList.length;
  photoList.forEach((item, idx) => {
    const btn = element("button");
    btn.type = "button";
    btn.setAttribute("aria-label", text.photos + " " + (idx + 1));
    const img = element("img");
    img.loading = "lazy";
    btn.append(img);
    thumbs.append(btn);
    photo(img, item.src, item.alt, () => removePhoto(item));
    btn.addEventListener("click", () => view(photoList.indexOf(item), true));
  });
  syncCarousel(false);

  $("#slide-prev").addEventListener("click", () => view(current - 1, true));
  $("#slide-next").addEventListener("click", () => view(current + 1, true));
  $("#slide-open").addEventListener("click", () => {
    show(box);
    view(current, false);
  });
  $("#prev").addEventListener("click", () => view(current - 1, true));
  $("#next").addEventListener("click", () => view(current + 1, true));

  let touchStart;
  box.addEventListener("touchstart", e => { touchStart = e.touches.length === 1 ? e.touches[0] : null; });
  box.addEventListener("touchend", e => {
    if (!touchStart) return;
    const delta = e.changedTouches[0].clientX - touchStart.clientX;
    const vertical = e.changedTouches[0].clientY - touchStart.clientY;
    if (Math.abs(delta) > Math.max(45, Math.abs(vertical))) view(current + (delta < 0 ? 1 : -1), true);
    touchStart = null;
  });
  document.addEventListener("keydown", e => {
    if (!activeDialog) return;
    if (e.key === "Escape") { e.preventDefault(); close(); }
    if (activeDialog === box && e.key === "ArrowLeft") view(current - 1, true);
    if (activeDialog === box && e.key === "ArrowRight") view(current + 1, true);
  });

  // Form RSVP
  const form = $("#rsvp");
  const fullName = $("#full-name");
  const count = form.elements.count;
  const reply = $("#reply");
  const submit = form.querySelector("button");
  fullName.value = guest.slice(0, fullName.maxLength);
  form.addEventListener("input", () => {
    fullName.setCustomValidity("");
    if (!submit.disabled) reply.textContent = "";
    count.disabled = form.elements.attendance.value === "no";
    $(".party").hidden = count.disabled;
  });
  async function sendRsvp(payload) {
    const url = config.RSVP_ENDPOINT.trim();
    if (!url) return text.simulated;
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
      return text.sent;
    } finally {
      clearTimeout(timer);
    }
  }
  form.addEventListener("submit", async e => {
    e.preventDefault();
    if (submit.disabled) return;
    const name = fullName.value.trim();
    if (!name) {
      fullName.setCustomValidity(text.invalidName);
      fullName.reportValidity();
      return;
    }
    const payload = {
      name,
      side: form.elements.side.value,
      attendance: form.elements.attendance.value,
      count: count.disabled ? 0 : Number(count.value),
      wish: form.elements.wish.value.trim(),
    };
    submit.disabled = true;
    reply.classList.remove("error");
    reply.textContent = text.sending;
    try {
      reply.textContent = await sendRsvp(payload);
    } catch {
      reply.classList.add("error");
      reply.textContent = text.failed;
    } finally {
      submit.disabled = false;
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
