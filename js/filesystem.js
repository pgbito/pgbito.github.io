// Central file system for portfolio Explorer, Viewers, and Desktop
export const fileSystem = {
  folders: {
    proyectos: {
      id: "proyectos",
      name: "Proyectos",
      icon: "folder",
      path: "Bibliotecas ▸ Proyectos",
      description: "Desarrollo de software, herramientas y experimentos web",
      files: [
        {
          id: "win7-webpage",
          name: "Portafolio_Win7.md",
          type: "markdown",
          size: "4.2 KB",
          date: "22/11/2026",
          icon: "code",
          title: "Portafolio Windows 7 Web Edition",
          content: `# Portafolio Windows 7 Web Edition 🪟

Página web personal y portafolio interactivo desarrollado desde cero para emular la experiencia de usuario y estética de **Windows 7 Aero Glass** con toques Y2K.

## 🛠️ Tecnologías utilizadas
- **JavaScript Moderno (ES Modules)**: Arquitectura modular orientada a ventanas (\`windower.js\`).
- **CSS3 / 7.css**: Efectos Aero Glass de transparencias, sombras y bordes vítreos auténticos.
- **Dithered & Expressive Skills**: Texturas retro de matriz de puntos (Bayer dither) y paleta vibrante magenta/azul eléctrico.
- **APIs de Terceros**: Last.fm API, Spotify Search API.

## ✨ Características clave
- **Explorador de Archivos de Windows 7**: Navegación por carpetas con migas de pan y visualizadores integrados.
- **Visualizador de Fotos de Windows**: Visor con zoom y controles de galería.
- **Notepad / WordPad**: Lector de documentos con vista formateada y código fuente.
- **Last.fm Scrobbler**: Panel en tiempo real de scrobbles y artistas más escuchados con carátulas de Spotify.
- **Radio Y2K (WMP)**: Reproductor de audio con estaciones de synthwave y lofi.
- **Snorlax Desktop Pet**: Mascota interactiva que camina y se sienta en las barras de título.

---
🔗 **Repositorio**: [github.com/pgbito/pgbito.github.io](https://github.com/pgbito/pgbito.github.io)`
        },

      ]
    },

    galeria: {
      id: "galeria",
      name: "Galería",
      icon: "folder",
      path: "Bibliotecas ▸ Galería",
      description: "Arte digital, capturas y wallpapers retro",
      files: [
        {
          id: "win7-harmony",
          name: "Windows7_Harmony.jpg",
          type: "image",
          size: "2.4 MB",
          date: "22/10/2026",
          icon: "image",
          src: "https://raw.githubusercontent.com/pgbito/pgbito.github.io/refs/heads/main/js/bak.jpg",
          title: "Windows 7 Harmony Wallpaper"
        },
        {
          id: "headspace-y2k",
          name: "Y2K_Headspace.png",
          type: "image",
          size: "450 KB",
          date: "12/11/2026",
          icon: "image",
          src: "/js/wmp-headspace.png",
          title: "WMP Y2K Headspace Visual"
        }
      ]
    },


  },

  getFolder(folderId) {
    return this.folders[folderId] || null;
  },

  getAllFolders() {
    return Object.values(this.folders);
  },

  getFile(folderId, fileId) {
    const folder = this.getFolder(folderId);
    if (!folder) return null;
    return folder.files.find((f) => f.id === fileId) || null;
  }
};
