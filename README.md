# NEXUS Lab — Portfolio David Garrido Quiles

Portfolio personal interactivo inspirado en las interfaces holográficas de la ciencia ficción.
Incluye una sala tecnológica en tres dimensiones, seis estaciones, un núcleo central con un
asistente por comandos y un modo clásico que conserva el portfolio anterior.

## Cómo probarlo

1. Descomprime el ZIP.
2. En la carpeta del proyecto abre `index.html` con Chrome, Edge o Firefox.
3. También puedes abrir la carpeta en VS Code y usar Live Server, o iniciar un servidor local:

```bash
python -m http.server 8000
```

Después entra en `http://localhost:8000`. No hay que instalar dependencias, ejecutar npm
ni configurar una base de datos. El modo interactivo funciona con sus archivos locales.

## Contenido

- **Proyectos**: Reaction Lights, BarberApp, BibliotecaApp y Mini-Rogue. Buscador, filtros,
  información técnica, previsualización de imagen y enlace al código publicado.
- **Tecnologías**: las seis categorías y las 26 tecnologías del portfolio original.
- **Sobre mí**: foto, historia, motivaciones e intereses.
- **Formación**: estudios, cursos, certificaciones y enlaces de verificación.
- **Experiencia**: NTT Data y Tecnobit, periodos y responsabilidades.
- **Contacto**: GitHub, LinkedIn, email, opción de copia y ubicación.
- **Terminal NEXUS**: comandos, historial con las flechas y consultas por palabras clave.

### Controles

- Pulsa una estación 3D o uno de los iconos de la barra inferior.
- Arrastra la escena para girar la cámara, o utiliza las flechas y el botón de restablecimiento.
- Las ventanas se pueden mover en escritorio, minimizar, maximizar y cerrar. Escape cierra la activa.
- El botón de iluminación alterna los temas y recuerda la preferencia en el navegador.
- El altavoz permite activar voluntariamente la voz del asistente, si el navegador dispone de
  síntesis de voz.
- **Modo clásico** abre `clasico.html` y permite volver al laboratorio.

### Terminal

`help`, `whoami`, `ls`, `projects`, `skills`, `education`, `experience`,
`contact`, `github`, `open projects`, `ask Reaction Lights`, `ask experiencia`,
`theme`, `voice`, `status`, `date`, `home`, `clear`.

NEXUS es una simulación local con respuestas predefinidas a partir de los datos del portfolio;
no utiliza IA generativa, no necesita claves API y no envía las consultas a un servidor.

Los proyectos se muestran como fichas e imágenes (no se inventan demos ejecutables).
La imagen de Mini-Rogue es una ilustración conceptual propia, no una captura del videojuego.

## Estructura

```text
portfolio-dgq-lab/
├── index.html               # Entrada del laboratorio interactivo
├── clasico.html             # Portfolio clásico
├── style.css                # Estilos originales del modo clásico
├── script.js                # Lógica original del modo clásico
├── lab/
│   ├── app.js               # Ventanas, terminal, filtros, tema y voz
│   ├── scene.js             # Geometría 3D, proyección, cámara e interacciones
│   ├── data.js              # Contenido de los módulos del portfolio
│   ├── lab.css              # Estilos y adaptación responsive
│   └── favicon.svg
├── assets/img/              # Imágenes originales e ilustración local
└── README.md
```

La escena está construida con geometría procedural y proyección 3D en Canvas 2D.
Es una visualización 3D real en coordenadas espaciales, renderizada mediante proyección
de polígonos (no utiliza WebGL, Three.js ni modelos de terceros). El modo interactivo
no carga fuentes, imágenes ni dependencias mediante CDN.

## Actualización del contenido

Edita `lab/data.js` para modificar proyectos, habilidades, formación, experiencia y
contacto en el laboratorio. Actualiza también `clasico.html` si quieres que ambas
versiones muestren los mismos cambios. La introducción del laboratorio se encuentra en
`index.html`. Las imágenes se guardan bajo `assets/img/`.

## Publicación en GitHub Pages

El repositorio original es https://github.com/Daviiid07/portfolio-david-garrido.

Para no perder el portfolio actual, primero prueba la nueva versión localmente y crea
una rama de prueba:

```bash
git switch -c laboratorio-nexus
```

Copia el contenido de este proyecto (no la carpeta contenedora) en la raíz de tu repositorio.
Recuerda mantener intacta la carpeta oculta `.git` de tu repositorio.
Con Git revisa los cambios y crea un commit:

```bash
git status
git add .
git commit -m "Añadir portfolio interactivo NEXUS Lab"
git push -u origin laboratorio-nexus
```

Cuando estés satisfecho con la nueva versión, fusiona la rama con la rama que publica
GitHub Pages. Mantiene rutas relativas y no necesita compilación ni servidor backend.
No se ha cambiado ni publicado automáticamente el repositorio original.

## Créditos

Contenido, foto, capturas y enlaces: portfolio original de David Garrido Quiles.
Diseño visual NEXUS y geometría del laboratorio: creación original para esta versión.
El modo clásico mantiene sus fuentes e iconos externos originales.
