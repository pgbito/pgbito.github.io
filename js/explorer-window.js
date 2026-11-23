import { Window, Html as e, getcenter } from "./windower.js";
import { fileSystem } from "./filesystem.js";
import { openPhotoViewer } from "./photo-viewer.js";
import { openNotepadWindow } from "./notepad-window.js";

// SVGs for clean Windows 7 Explorer icons
const ICONS = {
  folder: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><path d="M4 10C4 7.79086 5.79086 6 8 6H18.5858C19.6466 6 20.664 6.42143 21.4142 7.17157L24.8284 10.5858C25.5786 11.3359 26.596 11.7574 27.6569 11.7574H40C42.2091 11.7574 44 13.5482 44 15.7574V38C44 40.2091 42.2091 42 40 42H8C5.79086 42 4 40.2091 4 38V10Z" fill="url(#folder_body)" stroke="#cca033" stroke-width="1.5"/><path d="M6 18H42V38C42 39.1046 41.1046 40 40 40H8C6.89543 40 6 39.1046 6 38V18Z" fill="url(#folder_front)"/><defs><linearGradient id="folder_body" x1="4" y1="6" x2="44" y2="42" gradientUnits="userSpaceOnUse"><stop stop-color="#fedc6b"/><stop offset="1" stop-color="#e5b326"/></linearGradient><linearGradient id="folder_front" x1="6" y1="18" x2="42" y2="40" gradientUnits="userSpaceOnUse"><stop stop-color="#fff2aa"/><stop offset="1" stop-color="#f9cb3b"/></linearGradient></defs></svg>`,

  code: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect x="8" y="4" width="32" height="40" rx="3" fill="#ffffff" stroke="#c0c0c0" stroke-width="1.5"/><path d="M28 4V14H40" fill="#f0f0f0"/><path d="M28 4L40 16H28V4Z" fill="#d1d5db"/><path d="M18 24L14 28L18 32" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M30 24L34 28L30 32" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M26 21L22 35" stroke="#db2777" stroke-width="2" stroke-linecap="round"/><rect x="13" y="38" width="22" height="3" rx="1.5" fill="#3b82f6" fill-opacity="0.3"/></svg>`,

  image: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect x="6" y="8" width="36" height="32" rx="3" fill="#ffffff" stroke="#b0b0b0" stroke-width="1.5"/><rect x="9" y="11" width="30" height="26" fill="#eff6ff"/><circle cx="17" cy="19" r="4" fill="#fbbf24"/><path d="M10 35L20 23L27 30L33 24L39 35H10Z" fill="#3b82f6"/><path d="M24 35L29 28L39 35H24Z" fill="#1d4ed8"/></svg>`,

  text: `<svg width="48" height="48" viewBox="0 0 48 48" fill="none"><rect x="8" y="4" width="32" height="40" rx="3" fill="#ffffff" stroke="#c0c0c0" stroke-width="1.5"/><path d="M28 4L40 16H28V4Z" fill="#e2e8f0"/><line x1="14" y1="18" x2="25" y2="18" stroke="#64748b" stroke-width="2" stroke-linecap="round"/><line x1="14" y1="24" x2="34" y2="24" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/><line x1="14" y1="30" x2="34" y2="30" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/><line x1="14" y1="36" x2="26" y2="36" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>`,
};

export function openExplorerWindow(initialFolderId = "proyectos") {
  const doc = document.getElementById("screen");
  const screenW = window.innerWidth;
  const screenH = window.innerHeight;
  const mobile = screenW <= 768;

  let currentFolderId = initialFolderId;
  let historyStack = [initialFolderId];
  let historyIdx = 0;
  let selectedFileId = null;

  const winW = mobile ? Math.min(screenW - 20, 520) : Math.min(780, Math.floor(screenW * 0.74));
  const winH = mobile ? Math.min(screenH - 70, 520) : Math.min(540, Math.floor(screenH * 0.72));

  const root = new e("div").class("w7-explorer-app");

  // Navigation Bar (Back, Forward, Address Breadcrumbs, Search)
  const navBar = new e("div").class("w7-explorer-nav");

  const btnBack = new e("button")
    .class("w7-nav-btn")
    .html("◀")
    .attr({ title: "Atrás" })
    .on("click", () => goHistory(-1));

  const btnForward = new e("button")
    .class("w7-nav-btn")
    .html("▶")
    .attr({ title: "Adelante" })
    .on("click", () => goHistory(1));

  const addressBar = new e("div").class("w7-explorer-address");
  const addressIcon = new e("span").class("w7-address-icon").html("📁");
  const addressPath = new e("span").class("w7-address-path");
  addressBar.appendMany(addressIcon, addressPath);

  const searchBox = new e("div").class("w7-explorer-search").html(`
    <input type="text" placeholder="Buscar..." class="w7-search-input" />
  `);

  navBar.appendMany(btnBack, btnForward, addressBar, searchBox);

  // Command Strip (Organize, Open, Share, New Folder)
  const commandStrip = new e("div").class("w7-explorer-command-strip").html(`
    <span class="w7-cmd-item">Organizar ▾</span>
    <span class="w7-cmd-item">Abrir</span>
    <span class="w7-cmd-item">Compartir con ▾</span>
    <span class="w7-cmd-item">Nueva carpeta</span>
  `);

  // Body container: Left Sidebar + Right Grid View
  const bodyContainer = new e("div").class("w7-explorer-body");

  // Left Navigation Tree Sidebar
  const sidebar = new e("div").class("w7-explorer-sidebar");

  const sideSectionFavs = new e("div").class("w7-sidebar-section");
  sideSectionFavs.html(`
    <div class="w7-sidebar-heading">★ Favoritos</div>
    <div class="w7-sidebar-item" id="side-fav-desktop">🖥️ Escritorio</div>
  `);

  const sideSectionLibs = new e("div").class("w7-sidebar-section");
  const libsHeading = new e("div").class("w7-sidebar-heading").text("📚 Bibliotecas");
  sideSectionLibs.append(libsHeading);

  const allFolders = fileSystem.getAllFolders();
  const folderElements = {};

  allFolders.forEach((folder) => {
    const item = new e("div")
      .class("w7-sidebar-item")
      .id(`side-folder-${folder.id}`)
      .html(`📁 ${folder.name}`)
      .on("click", () => switchFolder(folder.id));
    folderElements[folder.id] = item;
    sideSectionLibs.append(item);
  });

  sidebar.appendMany(sideSectionFavs, sideSectionLibs);

  // Main Item Grid
  const mainGrid = new e("div").class("w7-explorer-grid");

  // Bottom Status Bar
  const statusBar = new e("div").class("w7-explorer-status");
  const statusItemsCount = new e("span").text("0 elementos");
  statusBar.append(statusItemsCount);

  bodyContainer.appendMany(sidebar, mainGrid);
  root.appendMany(navBar, commandStrip, bodyContainer, statusBar);

  const win = new Window(
    doc,
    "Explorador de Windows",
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

  function renderGrid(folder) {
    mainGrid.clear();
    selectedFileId = null;

    if (!folder || !folder.files || folder.files.length === 0) {
      const emptyNotice = new e("div")
        .class("w7-explorer-empty")
        .text("Esta carpeta está vacía.");
      mainGrid.append(emptyNotice);
      statusItemsCount.text("0 elementos");
      return;
    }

    statusItemsCount.text(`${folder.files.length} elementos`);

    folder.files.forEach((file) => {
      const itemEl = new e("div")
        .class("w7-explorer-item")
        .id(`file-item-${file.id}`);

      const iconSvg = ICONS[file.icon] || ICONS.text;
      const previewImg = file.type === "image" && file.src ? `<img src="${file.src}" class="w7-item-thumb" draggable="false" />` : iconSvg;

      itemEl.html(`
        <div class="w7-item-icon-box">${previewImg}</div>
        <div class="w7-item-label" title="${file.name}">${file.name}</div>
        <div class="w7-item-sub">${file.size || ""}</div>
      `);

      // Selection & double-click logic
      let lastTap = 0;
      itemEl.on("click", (evt) => {
        evt.stopPropagation();
        const now = Date.now();
        const isDoubleTap = now - lastTap < 350;
        lastTap = now;

        // Visual selection
        mainGrid.queryAll?.(".w7-explorer-item.selected")?.forEach((el) => el.classList.remove("selected"));
        document.querySelectorAll(".w7-explorer-item.selected").forEach((el) => el.classList.remove("selected"));
        itemEl.classOn("selected");
        selectedFileId = file.id;
        statusItemsCount.text(`1 elemento seleccionado | ${file.name} (${file.size})`);

        // If double click or mobile single tap
        if (isDoubleTap || mobile) {
          openFile(file, folder);
        }
      });

      itemEl.on("dblclick", (evt) => {
        evt.stopPropagation();
        openFile(file, folder);
      });

      mainGrid.append(itemEl);
    });
  }

  function openFile(file, folder) {
    if (file.type === "image") {
      const images = folder.files.filter((f) => f.type === "image");
      openPhotoViewer(file, images);
    } else if (file.type === "markdown" || file.type === "text") {
      openNotepadWindow(file);
    }
  }

  function switchFolder(folderId, pushHistory = true) {
    const folder = fileSystem.getFolder(folderId);
    if (!folder) return;

    currentFolderId = folderId;
    if (pushHistory) {
      historyStack = historyStack.slice(0, historyIdx + 1);
      historyStack.push(folderId);
      historyIdx = historyStack.length - 1;
    }

    addressPath.text(folder.path || `Bibliotecas ▸ ${folder.name}`);

    // Update active state in sidebar
    Object.keys(folderElements).forEach((fid) => {
      folderElements[fid].classOff("active");
    });
    folderElements[folderId]?.classOn("active");

    // Update window title
    const titleEl = document.getElementById(`title-${win.id}`);
    if (titleEl) {
      titleEl.innerText = `${folder.name} - Explorador de Windows`;
    }

    renderGrid(folder);
  }

  function goHistory(delta) {
    const targetIdx = historyIdx + delta;
    if (targetIdx >= 0 && targetIdx < historyStack.length) {
      historyIdx = targetIdx;
      switchFolder(historyStack[historyIdx], false);
    }
  }

  // Clear selection when clicking empty area in grid
  mainGrid.on("click", () => {
    document.querySelectorAll(".w7-explorer-item.selected").forEach((el) => el.classList.remove("selected"));
    selectedFileId = null;
    const folder = fileSystem.getFolder(currentFolderId);
    statusItemsCount.text(`${folder?.files?.length || 0} elementos`);
  });

  // Initial render
  switchFolder(initialFolderId, false);

  win.focusWindow();
  return win;
}

window.open_explorer_window = openExplorerWindow;
