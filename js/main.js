import {
  App,
  ErrorWindow,
  Window,
  Html as e,
  getcenter,
} from "./windower.js";
import { fileSystem } from "./filesystem.js";
import { openExplorerWindow } from "./explorer-window.js";

const doc = document.getElementById("screen");
const winframe =
  "https://raw.githubusercontent.com/pgbito/pgbito.github.io/refs/heads/main/js/frame.png";
// === CONFIGURACIÓN ===
const LASTFM_API_KEY = "fe91cc33c93ea3c390251067966de1ba";
const LASTFM_USER = "pgbito";

window.byid = document.getElementById;

window.displayPfpMenu = function () {
  var imgselector = document.getElementById("imgselect");
  let file;
  var input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = (e) => {
    file = e.target.files[0];
    const reader = new FileReader();
    const img = new Image();
    reader.onload = function (event) {
      img.onload = function () {
        const canvas = document.createElement("canvas");
        const side = Math.min(img.width, img.height);
        canvas.width = side;
        canvas.height = side;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(
          img,
          (img.width - side) / 2,
          (img.height - side) / 2,
          side,
          side,
          0,
          0,
          side,
          side,
        );
        canvas.toBlob(
          function (blob) {
            const croppedFile = new File([blob], file.name, {
              type: file.type,
              lastModified: Date.now(),
            });
            imgselector.src = URL.createObjectURL(croppedFile);
          },
          file.type,
          0.8,
        );
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };
  input.click();
};

window.errorbox = function (etitle, ...args) {
  return new ErrorWindow(doc, `❌ ${etitle}`, getcenter(), 600, 0, [
    new e("img").attr({
      width: "35px",
      height: "35px",
    }),
    ...args.map((arg) => new e("p").text(arg).append(new e("br"))),
  ]);
};


window.links_window = function () {
  if (window.lastfm_window) {
    window.lastfm_window();
    return;
  }
  if (window.linkswin) {
    window.linkswin.focusWindow();
    return;
  }

  const scrobblesContainer = new e("div").id("scrobbles-list");
  const loadingText = new e("p")
    .id("scrobbles-loading")
    .style({ color: "#888", "font-size": "0.92em", "font-style": "italic" })
    .text("cargando...");
  scrobblesContainer.append(loadingText);

  window.linkswin = new Window(doc, "🎵 links & música", getcenter(), 800, 0, [
    new e("div")
      .class("links-content")
      .style({ "align-self": "stretch", width: "100%", "z-index": 4 })
      .appendMany(
        new e("p")
          .class("links-section-title")
          .text("🔗 mis links")
          .style({ "font-size": "2em" }),
        new e("div").class("links-row").appendMany(

          new e("a")
            .class("link-chip")
            .attr({
              href: "https://open.spotify.com/user/pw1ipgszl58ix09fb4b3ufcma?si=a4b986e859854487",
              target: "_blank",
            })
            .text("🟢 spotify"),
          new e("a")
            .class("link-chip")
            .attr({
              href: `https://www.last.fm/user/${LASTFM_USER}`,
              target: "_blank",
            })
            .text("🔴 last.fm"),
          new e("a")
            .class("link-chip")
            .attr({ onclick: "window.chart_window()" })
            .text("🖼️ generar chart"),
        ),
        new e("hr").style({ margin: "10px 0", opacity: "0.3" }),
        new e("p")
          .class("links-section-title")
          .text("🎧 mis últimos escuchados :p")
          .style({ "font-size": "2em" }),
        scrobblesContainer,
      ),
  ]);


  window.linkswin.focusWindow();

  const origClose = window.linkswin.close.bind(window.linkswin);
  window.linkswin.close = function () {
    window.linkswin = undefined;
    origClose();
  };

  fetch(
    `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&user=${LASTFM_USER}&api_key=${LASTFM_API_KEY}&format=json&limit=12`,
  )
    .then((r) => r.json())
    .then((data) => {
      const loading = document.getElementById("scrobbles-loading");
      if (loading) loading.remove();

      const tracks = data?.recenttracks?.track;
      if (!tracks || !tracks.length) {
        document.getElementById("scrobbles-list")?.appendChild(
          Object.assign(document.createElement("p"), {
            textContent: "no se encontraron tracks :(",
            style: "color:#888; font-size:0.9em;",
          }),
        );
        return;
      }

      const list = document.getElementById("scrobbles-list");
      if (!list) return;

      tracks.forEach((track) => {
        const isNowPlaying = track["@attr"]?.nowplaying === "true";
        const artist = track.artist?.["#text"] || "?";
        const name = track.name || "?";
        const img = track.image?.[2]?.["#text"];

        const icon = document.createElement("div");
        icon.className =
          "scrobble-icon" + (isNowPlaying ? " scrobble-nowplaying" : "");
        icon.innerHTML = `
          ${img
            ? `<img src="${img}" class="scrobble-icon-img" draggable="false"/>`
            : `<div class="scrobble-icon-noimg">♪</div>`
          }
          <span class="scrobble-icon-name">${name}</span>
          <span class="scrobble-icon-artist">${artist}</span>
          ${isNowPlaying ? `<span class="scrobble-badge">▶ now</span>` : ""}
        `;
        list.appendChild(icon);
      });
    })
    .catch((err) => {
      const loading = document.getElementById("scrobbles-loading");
      if (loading) loading.textContent = "error cargando last.fm 😓";
      console.error("lastfm error:", err);
    });
};


window.about_window1 = function () {
  const screenW = window.innerWidth;
  const screenH = window.innerHeight;
  const mobile = screenW <= 1024 || 'ontouchstart' in window;
  const frameSize = mobile ? 120 : 200;
  const pfpSize = mobile ? 80 : 135;
  const pfpTop = mobile ? '17px' : '28px';
  const pfpLeft = mobile ? '22px' : '36px';
  const winWidth = mobile
    ? Math.min(screenW - 20, 520)
    : Math.min(760, Math.floor(screenW * 0.74));

  const pos = mobile
    ? [Math.round(screenW / 2), Math.round(screenH / 2 + 40)]
    : [
      Math.min(screenW - Math.round(winWidth / 2 + 15), Math.round(screenW * 0.61)),
      Math.min(screenH - 180, Math.round(screenH * 0.65)),
    ];

  window.aboutwindow = new Window(doc, "✦ sobre mí", pos, winWidth, 0, [
    new e("div")
      .class("unselectable")
      .style({ position: "relative", "margin-bottom": "8px", "flex-shrink": "0" })
      .appendMany(
        new e("img")
          .attr({
            draggable: "false",
            src: winframe,
          })
          .class("unselectable")
          .style({
            position: "relative",
            height: frameSize + "px",
            width: frameSize + "px",
            "z-index": 1,
          }),
        new e("img")
          .attr({ draggable: "false", src: "/js/default.png" })
          .style({
            position: "absolute",
            height: pfpSize + "px",
            width: pfpSize + "px",
            top: pfpTop,
            left: pfpLeft,
            "z-index": 2,
          }),
      ),
    new e("div").class("about-content").appendMany(
      new e("h2").class("about-title").text("sobre mí"),
      new e("p").text(
        "hola! soy pablo, tengo 18 años y vivo en costa rica. " +
        "acá planeo poner cosas interesantes :p",
      ),

      new e("div").class("about-tags").appendMany(

        new e("span").class("about-tag").text("#ubiquitous"),
      ),

      new e("p").text(
        "página programada por mí con ayuda del framework Win7.CSS",
      ),

      new e("div").style({ display: "flex", gap: "8px", "flex-wrap": "wrap", "margin-top": "8px" }).appendMany(
        new e("button")
          .class("about-more-btn")
          .style({ background: "linear-gradient(to bottom, #db2777, #be185d)", "border-color": "#9d174d", color: "#ffffff" })
          .attr({ onclick: "if(window.lastfm_window) window.lastfm_window(); else window.links_window();" })
          .text("Last.fm Scrobbler →"),
        new e("button")
          .class("about-more-btn")
          .style({ background: "linear-gradient(to bottom, #2563eb, #1d4ed8)", "border-color": "#1e40af", color: "#ffffff" })
          .attr({ onclick: "if(window.wmp_radio) window.wmp_radio();" })
          .text("📻 Radio Y2K (WMP)"),
      ),
    ),
  ]);
};

// Initialize desktop icons and windows
function setupDesktopIcons() {
  if (document.getElementById("desktop-icons")) return;

  const container = document.createElement("div");
  container.id = "desktop-icons";
  container.className = "unselectable";

  const mobile = window.innerWidth <= 1024 || "ontouchstart" in window;

  const folderIcons = [
    {
      id: "proyectos",
      name: "Proyectos",
      svg: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M4 10C4 7.79 5.79 6 8 6H18.6C19.6 6 20.7 6.4 21.4 7.2L24.8 10.6C25.6 11.3 26.6 11.8 27.7 11.8H40C42.2 11.8 44 13.5 44 15.8V38C44 40.2 42.2 42 40 42H8C5.8 42 4 40.2 4 38V10Z" fill="url(#f_grad_b)" stroke="#cca033" stroke-width="1.5"/><path d="M6 18H42V38C42 39.1 41.1 40 40 40H8C6.9 40 6 39.1 6 38V18Z" fill="url(#f_grad_f)"/><defs><linearGradient id="f_grad_b" x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse"><stop stop-color="#fedc6b"/><stop offset="1" stop-color="#e5b326"/></linearGradient><linearGradient id="f_grad_f" x1="6" y1="18" x2="42" y2="40" gradientUnits="userSpaceOnUse"><stop stop-color="#fff2aa"/><stop offset="1" stop-color="#f9cb3b"/></linearGradient></defs></svg>`
    },
    {
      id: "galeria",
      name: "Galería",
      svg: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M4 10C4 7.79 5.79 6 8 6H18.6C19.6 6 20.7 6.4 21.4 7.2L24.8 10.6C25.6 11.3 26.6 11.8 27.7 11.8H40C42.2 11.8 44 13.5 44 15.8V38C44 40.2 42.2 42 40 42H8C5.8 42 4 40.2 4 38V10Z" fill="url(#f_grad_g)" stroke="#2563eb" stroke-width="1.5"/><path d="M6 18H42V38C42 39.1 41.1 40 40 40H8C6.9 40 6 39.1 6 38V18Z" fill="url(#f_grad_gf)"/><defs><linearGradient id="f_grad_g" x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse"><stop stop-color="#93c5fd"/><stop offset="1" stop-color="#3b82f6"/></linearGradient><linearGradient id="f_grad_gf" x1="6" y1="18" x2="42" y2="40" gradientUnits="userSpaceOnUse"><stop stop-color="#dbeafe"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs></svg>`
    },
    {
      id: "documentos",
      name: "Documentos",
      svg: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M4 10C4 7.79 5.79 6 8 6H18.6C19.6 6 20.7 6.4 21.4 7.2L24.8 10.6C25.6 11.3 26.6 11.8 27.7 11.8H40C42.2 11.8 44 13.5 44 15.8V38C44 40.2 42.2 42 40 42H8C5.8 42 4 40.2 4 38V10Z" fill="url(#f_grad_d)" stroke="#db2777" stroke-width="1.5"/><path d="M6 18H42V38C42 39.1 41.1 40 40 40H8C6.9 40 6 39.1 6 38V18Z" fill="url(#f_grad_df)"/><defs><linearGradient id="f_grad_d" x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse"><stop stop-color="#f472b6"/><stop offset="1" stop-color="#db2777"/></linearGradient><linearGradient id="f_grad_df" x1="6" y1="18" x2="42" y2="40" gradientUnits="userSpaceOnUse"><stop stop-color="#fce7f3"/><stop offset="1" stop-color="#f472b6"/></linearGradient></defs></svg>`
    }
  ];

  folderIcons.forEach((f) => {
    const iconEl = document.createElement("div");
    iconEl.className = "desktop-icon";
    iconEl.id = `desktop-folder-${f.id}`;
    iconEl.innerHTML = `
      <div class="desktop-icon-img">${f.svg}</div>
      <div class="desktop-icon-label">${f.name}</div>
    `;

    let lastClick = 0;

    iconEl.addEventListener("click", (evt) => {
      evt.stopPropagation();
      const now = Date.now();
      const isDouble = now - lastClick < 380;
      lastClick = now;

      document.querySelectorAll(".desktop-icon.selected").forEach((el) => el.classList.remove("selected"));
      iconEl.classList.add("selected");

      if (isDouble || mobile) {
        openExplorerWindow(f.id);
      }
    });

    iconEl.addEventListener("dblclick", (evt) => {
      evt.stopPropagation();
      openExplorerWindow(f.id);
    });

    container.appendChild(iconEl);
  });

  document.addEventListener("click", () => {
    document.querySelectorAll(".desktop-icon.selected").forEach((el) => el.classList.remove("selected"));
  });

  doc.appendChild(container);
}

setupDesktopIcons();

setTimeout(() => {
  const tip = new ErrorWindow(doc, "💡 tip", [120, window.innerHeight - 80], 260, 0, [
    new e("p").text("podés arrastrar las ventanas :p").style({ margin: "0", 'font-size': '0.95em' }),
  ]);
  setTimeout(() => tip.close(), 4000);
}, 400);

setTimeout(() => {
  if (window.about_window1) window.about_window1();
}, 400);
window.about_window2 = function () {
  const mobile = window.innerWidth <= 1024 || 'ontouchstart' in window;

  const winWidth = mobile ? Math.min(window.innerWidth - 20, 520) : 900;

  window.aboutwindow = new Window(doc, "vea zorra", getcenter(), winWidth, 0, [
    new e("div")
      .class("unselectable")
      .style({ position: "relative", "margin-bottom": "8px", "flex-shrink": "0" })
      .appendMany([


        new e("div").class("about-content").appendMany(

          new e("p").text(
            "Vea zorra la verdad necesitaremos su ayuda estamos buscando alguien que sea playo porque nosotros también somos playos 7w7",
          ),

          new e("button")
            .class("playos-btn")
            .attr({ onclick: "window.buscar_playos()" })
            .text("acepto ser playo→"),
        ),])
  ]);
};
var progress = 0;
var progress_holder = document.getElementById("progress_holder");
if (progress_holder) {
  let int = setInterval((_) => {
    progress += 0.1;
    if (progress >= 100) clearInterval(int);
    progress_holder.style.width = `${progress}%`;
  }, 10);
}
//window.mecagoenlaputa = new Window(doc, "?", [200, 200], getcenter(), 0, [new e("h1").text("Me cago en todas las gordas del universo"), new e("button").text("ok"),]);