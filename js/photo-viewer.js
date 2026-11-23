import { Window, Html as e, getcenter } from "./windower.js";

export function openPhotoViewer(file, gallery = []) {
  if (!file) return;

  const doc = document.getElementById("screen");
  const screenW = window.innerWidth;
  const screenH = window.innerHeight;
  const mobile = screenW <= 768;

  let currentIndex = gallery.findIndex((item) => item.id === file.id);
  if (currentIndex === -1) {
    gallery = [file];
    currentIndex = 0;
  }

  let currentZoom = 1;
  let currentRotation = 0;

  const winW = mobile ? Math.min(screenW - 20, 520) : Math.min(720, Math.floor(screenW * 0.7));
  const winH = mobile ? Math.min(screenH - 80, 480) : Math.min(540, Math.floor(screenH * 0.72));

  const root = new e("div").class("w7-photo-viewer");

  // Top Menu Bar
  const menuBar = new e("div").class("w7-photo-menu").html(`
    <span class="w7-photo-menu-item">Archivo</span>
    <span class="w7-photo-menu-item">Imprimir</span>
    <span class="w7-photo-menu-item">Correo</span>
    <span class="w7-photo-menu-item">Grabar</span>
    <span class="w7-photo-menu-item">Abrir</span>
  `);

  // Main Image Stage
  const stage = new e("div").class("w7-photo-stage");
  const imgEl = new e("img").class("w7-photo-img").attr({
    src: file.src,
    alt: file.title || file.name,
    draggable: "false",
  });
  stage.append(imgEl);

  // Bottom Toolbar
  const toolbar = new e("div").class("w7-photo-toolbar");

  const btnPrev = new e("button")
    .class("w7-photo-tool-btn")
    .attr({ title: "Foto anterior (Flecha izquierda)" })
    .html("◀")
    .on("click", () => navigate(-1));

  const btnNext = new e("button")
    .class("w7-photo-tool-btn")
    .attr({ title: "Foto siguiente (Flecha derecha)" })
    .html("▶")
    .on("click", () => navigate(1));

  const btnZoomIn = new e("button")
    .class("w7-photo-tool-btn")
    .attr({ title: "Acercar (+)" })
    .html("🔍+")
    .on("click", () => updateTransform(0.2, 0));

  const btnZoomOut = new e("button")
    .class("w7-photo-tool-btn")
    .attr({ title: "Alejar (-)" })
    .html("🔍-")
    .on("click", () => updateTransform(-0.2, 0));

  const btnRotateLeft = new e("button")
    .class("w7-photo-tool-btn")
    .attr({ title: "Girar hacia la izquierda" })
    .html("↺")
    .on("click", () => updateTransform(0, -90));

  const btnRotateRight = new e("button")
    .class("w7-photo-tool-btn")
    .attr({ title: "Girar hacia la derecha" })
    .html("↻")
    .on("click", () => updateTransform(0, 90));

  const btnReset = new e("button")
    .class("w7-photo-tool-btn")
    .attr({ title: "Tamaño original" })
    .html("⟲ 100%")
    .on("click", () => {
      currentZoom = 1;
      currentRotation = 0;
      applyImgTransform();
    });

  toolbar.appendMany(
    btnPrev,
    btnZoomOut,
    btnReset,
    btnZoomIn,
    btnRotateLeft,
    btnRotateRight,
    btnNext
  );

  root.appendMany(menuBar, stage, toolbar);

  const win = new Window(
    doc,
    `Visualizador de fotos de Windows - ${file.name}`,
    getcenter(),
    winW,
    winH,
    [root]
  );

  if (win.content) {
    win.content.style.padding = "0px";
    win.content.style.alignItems = "stretch";
    win.content.style.overflow = "hidden";
  }

  function applyImgTransform() {
    imgEl.elm.style.transform = `scale(${currentZoom}) rotate(${currentRotation}deg)`;
  }

  function updateTransform(zoomDelta, rotDelta) {
    currentZoom = Math.max(0.4, Math.min(3.0, currentZoom + zoomDelta));
    currentRotation = (currentRotation + rotDelta) % 360;
    applyImgTransform();
  }

  function navigate(direction) {
    if (!gallery || gallery.length <= 1) return;
    currentIndex = (currentIndex + direction + gallery.length) % gallery.length;
    const nextFile = gallery[currentIndex];
    imgEl.elm.src = nextFile.src;
    imgEl.elm.alt = nextFile.title || nextFile.name;
    currentZoom = 1;
    currentRotation = 0;
    applyImgTransform();
    const titleEl = document.getElementById(`title-${win.id}`);
    if (titleEl) {
      titleEl.innerText = `Visualizador de fotos de Windows - ${nextFile.name}`;
    }
  }

  win.focusWindow();
  return win;
}

window.open_photo_viewer = openPhotoViewer;
