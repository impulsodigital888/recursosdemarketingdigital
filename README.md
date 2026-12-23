# Impulso Digital — MVP de marketing para emprendedores

Proyecto web de HTML, CSS y JavaScript con un servidor Node.js local (sin dependencias externas), un conector opcional para Google Sheets y recursos descargables. Diseño responsive basado en la referencia suministrada.

**Importante:** la plantilla oficial del ACA incluye una advertencia acerca del uso de IA. No se modificó la plantilla. Este prototipo debe utilizarse como material de apoyo o únicamente con la autorización del docente y debe ser comprendido y revisado por el equipo. No se incluyen encuestas ni opiniones ficticias.

## 1. Ejecutar en Visual Studio Code

1. Descomprime el ZIP. Abre la carpeta **Impulso_Digital** en VS Code (Archivo → Abrir carpeta).
2. Instala Node.js 18 o posterior si todavía no lo tienes. Comprueba con `node -v`.
3. Abre Terminal → Nueva terminal y ejecuta:

   ```sh
   npm start
   ```

4. Abre **http://127.0.0.1:3000** en Chrome. La página se sirve desde el servidor incluido.
5. Prueba el editor, los recursos y los dos formularios.

No se necesita `npm install`. No uses únicamente doble clic o Live Server si quieres guardar respuestas: esos modos son una vista previa sin conexión. En ese caso se muestra una advertencia y no se confirma ningún envío.

### Exportar respuestas locales

Desde la terminal:

```sh
npm run export
```

El comando genera **data/exportaciones/** con:
- `registros.csv`: datos de interesados.
- `encuestas.csv`: nombre, apellido, correo y diez respuestas.
- `metricas.json`: métricas básicas.
- `evidencias.html`: ficha privada de cada formulario realmente guardado, adecuada para imprimir o capturar.

La carpeta `data/` es privada y está excluida del repositorio mediante `.gitignore`. No la subas manualmente a GitHub. Las pruebas técnicas son temporales y no aparecen en las exportaciones normales. Para usar la web en público desde distintos dispositivos necesitas la conexión de la sección 3.

## 2. Personaliza el proyecto

En `config.js` puedes editar:
- `precioMensual`: hipótesis propuesta de **$29.900 COP/mes**. Si el equipo decide otro precio, utiliza el mismo en su plantilla, encuesta, hipótesis y comunicación.
- `correoContacto`: correo responsable real para solicitudes de información o privacidad.
- `testimonios`: lista inicialmente vacía. Agrega únicamente opiniones textuales reales y autorizadas, con el formato `{nombre: "Nombre autorizado", texto: "Opinión real"}`. No publiques datos de contacto.

Revisa y completa `privacidad.html` con el responsable real, contacto, finalidad y condiciones de conservación/eliminación de datos antes de compartir el formulario. Confirma con los participantes que las evidencias con sus datos serán presentadas al profesor; no las publiques en el sitio ni en un repositorio público.

No se implementa un sistema de pago ni de contraseñas: el criterio de MVP y Mago de Oz consiste en validar el interés sin realizar cobros. Una vez obtenidos los registros, el equipo revisará las solicitudes y hará contacto de manera manual, si el participante lo autorizó.

## 3. Publicar en GitHub Pages y guardar respuestas en Google Sheets

GitHub Pages sirve archivos estáticos, no ejecuta el servidor Node.js. Para guardar **las respuestas de todas las personas** en una hoja privada, usa Google Apps Script:

### A. Publica los archivos estáticos

1. Crea un repositorio nuevo, por ejemplo **impulso-digital**.
2. Sube los archivos `index.html`, `encuesta.html`, `editor.html`, `privacidad.html`, `config.js`, `assets/` completo y `.nojekyll` a la raíz del repositorio. No subas `data/`, exportaciones ni respuestas. Puedes conservar el README y los archivos de código si quieres, pero no son necesarios para Pages.
3. En Settings → Pages, elige Deploy from a branch y selecciona `main` → `/ (root)` → Save. Espera la publicación.
4. Copia la URL que GitHub te proporciona. Ejemplo de estructura (no es un enlace disponible hasta que lo publiques): `https://TU-USUARIO.github.io/impulso-digital/`.
5. El formulario tendrá la URL `https://TU-USUARIO.github.io/impulso-digital/encuesta.html`.

### B. Crea la hoja de respuestas

1. En Google Drive, crea una hoja de cálculo llamada **Validación Impulso Digital**. Déjala privada, compartida solo con el equipo autorizado.
2. El ID de la hoja es el texto entre `/d/` y `/edit` en su URL.
3. En la hoja, abre Extensiones → Apps Script. Elimina el código de ejemplo y pega el contenido completo del archivo local `backend/Code.gs`.
4. En la parte superior de Code.gs, cambia `SPREADSHEET_ID` por el ID de tu hoja y `PUBLIC_SITE_URL` por la URL real de Pages.
5. Guarda. En la lista de funciones selecciona **prepararHojas** y pulsa Ejecutar. Autoriza el acceso a la hoja con la cuenta propietaria. Se crean Visitas, Descargas, Registros y Validacion.
6. Elige Implementar → Nueva implementación, tipo Aplicación web. Configura Ejecutar como: **Yo** y acceso **Cualquier persona**, si tu tipo de cuenta/políticas lo permiten. Pulsa Implementar y copia el enlace de aplicación web que termina en **/exec** (no el enlace /dev).
7. En `config.js`, pega ese enlace en `backendUrl`, entre comillas; guarda y sube solo ese cambio al repositorio. No publiques secretos.
8. Prueba desde incógnito y desde otro teléfono completando un envío técnico identificado como tal. Comprueba directamente en Google Sheets que se registró y elimina el registro de prueba de la hoja antes de comenzar la validación real. Si no está disponible la opción Cualquier persona, pide al administrador de la cuenta o utiliza una cuenta personal autorizada; no anuncies una encuesta pública que no funciona.

Los formularios principales usan un envío HTTP POST normal a Apps Script. El servidor muestra la confirmación solamente después de guardar. La medición de visitas y descargas se envía automáticamente, pero puede verse afectada por bloqueadores, redes y cookies/almacenamiento. La hoja contiene también identificadores aleatorios; los visitantes únicos se aproximan por navegador, no son un conteo exacto de personas. Los encabezados y tipos corresponden con las preguntas de la encuesta.

**Documentación oficial:** https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site · https://developers.google.com/apps-script/guides/web

### C. Evidencias reales y resultados
- Comparte los dos enlaces con al menos diez personas reales del público objetivo.
- Revisa las respuestas; cada correo admite una encuesta de validación. No uses respuestas de prueba del sistema en tu muestra.
- En Apps Script ejecuta la función **actualizarMetricas** desde el editor para crear/actualizar la hoja Metricas con visitas, interesados, formularios, descargas, disposición a pagar y nivel de intención. Ejecuta **crearEvidencias** para obtener una ficha por respuesta en la hoja Evidencias; captura cada ficha asegurándote de que se vean nombre, apellido, correo y las respuestas. Mantén esta información privada, solo para el equipo y evaluación.
- Guarda una captura del sitio en escritorio y móvil y dibuja el wireframe propio solicitado por el profesor. Incluye en la plantilla las URLs reales del sitio y formulario.
- Las opiniones de usuarios autorizadas pueden incorporarse en `config.js` y volver a publicar.

## 4. Archivos y funciones

```
Impulso_Digital/
  index.html                 Landing (hero, beneficios, recursos, planes, registro)
  encuesta.html              Formulario digital de 10 preguntas + identificación
  editor.html                Editor de publicaciones PNG de 1080 x 1080 px
  privacidad.html            Aviso provisional (completar con datos reales)
  config.js                  Precio, enlace de Apps Script y opiniones reales
  assets/css/                Diseño responsive y tipografías
  assets/img/                Fotografía ilustrativa del hero y favicon
  assets/js/                 Navegación, validación, seguimiento y editor
  assets/recursos/           Calendario CSV y guía PDF originales
  backend/server.js          Servidor local HTTP
  backend/core.js            Validaciones y métricas
  backend/export.js          Exportación privada
  backend/Code.gs            Conector para Apps Script
  tests/                     Pruebas automatizadas
  GUIA_VALIDACION.md         Orientaciones para la validación académica
  package.json
  .gitignore
  .nojekyll
```

## 5. Comprobaciones

`npm test` verifica la validación de los diez campos, envío y almacenamiento del servidor local, no duplicación de encuestas, acceso privado a las exportaciones y coincidencia de campos con el conector de Google Apps Script. La implementación pública y la interfaz en el navegador deben verificarse con tu cuenta, desde escritorio y móvil, después de publicar.
