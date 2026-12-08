# Orbeo AI — demo

Un asistente de chat para iPhone, **sin login ni cuenta**, con un **agente ficticio**
que responde en local. El "cerebro" corre dentro de la propia web (`www/mock.js`),
así que no necesita servidor ni internet. Pensado para probar la interfaz.

Tipografía [Geist](https://vercel.com/font) (Vercel, OFL-1.1). Diseño propio de Orbeo.

Dos formas de usarlo:

---

## A) PWA — instalar en el iPhone HOY (sin Mac)

Es la vía rápida: una web app que se instala desde Safari como si fuera nativa
(icono propio, pantalla completa, sin barra del navegador).

### 1. Publica la carpeta `www/` en una URL HTTPS

La forma más fácil, sin cuenta ni configuración:

- Entra en **https://app.netlify.com/drop**
- Arrastra la carpeta `www/` a la página
- Te da una URL tipo `https://algo-random.netlify.app`

(También sirve GitHub Pages, Vercel, Cloudflare Pages o cualquier hosting estático.)

### 2. Instálala en el iPhone

- Abre esa URL en **Safari** (tiene que ser Safari, no Chrome)
- Pulsa el botón **Compartir** (el cuadrado con la flecha)
- **Añadir a pantalla de inicio**
- Aparece el icono de Orbeo AI en tu pantalla. Ábrelo: se ve a pantalla completa, como una app.

Funciona offline tras la primera carga (service worker).

---

## B) App nativa iOS (Capacitor) — necesita Mac o build en la nube

La "app de verdad": un proyecto Xcode con WKWebView nativo envolviendo la web.
Produce un `.ipa` instalable, pero **compilar iOS requiere macOS** (regla de Apple)
o un servicio de build en la nube.

### En un Mac con Xcode

```bash
npm install
npx cap add ios
npx cap sync ios
npx cap open ios
```

Se abre Xcode. Conecta el iPhone, selecciona tu equipo de firma (Apple ID) y dale a
**Run**. Para una build firmada necesitas cuenta de **Apple Developer** (99 $/año);
para probar en tu propio iPhone vale un Apple ID gratis (la app caduca a los 7 días).

### Sin Mac — build en la nube (GitHub Actions)

Este proyecto ya incluye el workflow `.github/workflows/ios-build.yml`, que compila
la app en un runner de macOS de GitHub. **Ver la guía completa en `GITHUB_ACTIONS.md`.**

Resumen de la vía sin Mac y sin cuenta de pago:
1. Subes el proyecto a un repo de GitHub
2. Actions compila un `.ipa` sin firmar
3. Lo instalas en el iPhone desde Windows con **Sideloadly** + tu Apple ID gratis
   (la app caduca a los 7 días, se renueva repitiendo el paso)

---

## Estructura

```
www/                 ← la app web (lo que se instala / empaqueta)
  index.html
  styles.css
  app.js             ← lógica de la interfaz
  mock.js            ← el agente ficticio (edítalo para cambiar respuestas)
  manifest.json      ← PWA
  sw.js              ← service worker (offline)
  assets/            ← fuentes Geist, avatar, iconos
capacitor.config.json
package.json
```

## Personalizar las respuestas

Edita `www/mock.js`:
- `GENERIC` — respuestas que rotan
- `BY_TOPIC` — respuestas por tema (saludo, email, día, plan, compra, viaje)
- `pick()` — qué responde según lo que escribe el usuario

Para conectar un LLM real (Claude, GPT…), sustituye `streamResponse` en `mock.js`
por una llamada `fetch` a tu backend y reemite el texto por el mismo callback.

## Créditos de la tipografía

Geist y Geist Mono © Vercel, bajo licencia SIL Open Font License 1.1.
Ver `www/assets/FONTS-NOTICE.txt`.
