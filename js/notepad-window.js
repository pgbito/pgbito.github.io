import { Window, Html as e, getcenter } from "./windower.js";

// Lightweight markdown-to-html renderer
function parseMarkdown(md) {
  if (!md) return "";
  let html = md
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks ```code```
  html = html.replace(/```([a-z0-9]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    return `<pre class="w7-notepad-code-block"><code>${code.trim()}</code></pre>`;
  });

  // Inline code `code`
  html = html.replace(/`([^`]+)`/g, '<code class="w7-notepad-inline-code">$1</code>');

  // Headers # to ###
  html = html.replace(/^### (.*$)/gim, '<h3 class="w7-notepad-h3">$1</h3>');
  html = html.replace(/^## (.*$)/gim, '<h2 class="w7-notepad-h2">$1</h2>');
  html = html.replace(/^# (.*$)/gim, '<h1 class="w7-notepad-h1">$1</h1>');

  // Bold & Italics
  html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");

  // Horizontal Rule
  html = html.replace(/^---$/gim, '<hr class="w7-notepad-hr" />');

  // Links [text](url)
  html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" class="w7-notepad-link">$1 ↗</a>');

  // Lists
  html = html.replace(/^\- (.*$)/gim, '<li class="w7-notepad-li">$1</li>');

  // Paragraphs
  html = html
    .split("\n\n")
    .map((block) => {
      if (
        block.startsWith("<h1") ||
        block.startsWith("<h2") ||
        block.startsWith("<h3") ||
        block.startsWith("<pre") ||
        block.startsWith("<li") ||
        block.startsWith("<hr")
      ) {
        return block;
      }
      return `<p class="w7-notepad-p">${block.replace(/\n/g, "<br/>")}</p>`;
    })
    .join("\n");

  return html;
}

export function openNotepadWindow(file) {
  if (!file) return;

  const doc = document.getElementById("screen");
  const screenW = window.innerWidth;
  const screenH = window.innerHeight;
  const mobile = screenW <= 768;

  const winW = mobile ? Math.min(screenW - 20, 520) : Math.min(680, Math.floor(screenW * 0.65));
  const winH = mobile ? Math.min(screenH - 80, 500) : Math.min(520, Math.floor(screenH * 0.7));

  const contentStr = file.content || file.raw || "";
  const isMd = file.type === "markdown" || file.name.endsWith(".md");

  const root = new e("div").class("w7-notepad-app");

  // Top Classic Windows Menu Bar
  const menuBar = new e("div").class("w7-notepad-menu").html(`
    <span class="w7-notepad-menu-item">Archivo</span>
    <span class="w7-notepad-menu-item">Edición</span>
    <span class="w7-notepad-menu-item">Formato</span>
    <span class="w7-notepad-menu-item">Ver</span>
    <span class="w7-notepad-menu-item">Ayuda</span>
  `);

  // Secondary Toolbar (WordPad Mode Switcher)
  const toolbar = new e("div").class("w7-notepad-toolbar");
  const viewToggleBtn = new e("button")
    .class("w7-notepad-toggle-btn")
    .html(isMd ? "📄 Ver Código Fuente" : "👁️ Ver con Formato")
    .attr({ title: "Alternar entre vista formateada y texto sin formato" });

  const docTitleLabel = new e("span")
    .class("w7-notepad-file-tag")
    .text(file.name);

  toolbar.appendMany(docTitleLabel, viewToggleBtn);

  // Content Area
  const contentContainer = new e("div").class("w7-notepad-body");

  // Formatted HTML container
  const formattedView = new e("div")
    .class("w7-notepad-formatted")
    .html(parseMarkdown(contentStr));

  // Raw plain text textarea
  const rawView = new e("textarea")
    .class("w7-notepad-raw")
    .attr({ readonly: "true", spellcheck: "false" })
    .val(contentStr);

  let currentMode = isMd ? "formatted" : "raw";

  function applyViewMode() {
    if (currentMode === "formatted") {
      formattedView.style({ display: "block" });
      rawView.style({ display: "none" });
      viewToggleBtn.html("📄 Ver Código Fuente");
    } else {
      formattedView.style({ display: "none" });
      rawView.style({ display: "block" });
      viewToggleBtn.html("👁️ Ver con Formato");
    }
  }

  viewToggleBtn.on("click", () => {
    currentMode = currentMode === "formatted" ? "raw" : "formatted";
    applyViewMode();
  });

  applyViewMode();
  contentContainer.appendMany(formattedView, rawView);

  // Status Bar
  const lineCount = contentStr.split("\n").length;
  const statusBar = new e("div").class("w7-notepad-status").html(`
    <span>Líneas: ${lineCount}</span>
    <span>Codificación: UTF-8</span>
    <span>Solo lectura</span>
  `);

  root.appendMany(menuBar, toolbar, contentContainer, statusBar);

  const win = new Window(
    doc,
    `${file.name} - Bloc de notas`,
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

  win.focusWindow();
  return win;
}

window.open_notepad_window = openNotepadWindow;
