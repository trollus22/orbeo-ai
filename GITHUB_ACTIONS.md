# Compilar el .ipa en la nube con GitHub Actions (sin Mac)

El workflow `.github/workflows/ios-build.yml` compila la app en un runner de macOS
de GitHub. Tú no necesitas Mac. Hay dos modos.

---

## Vía recomendada (sin Mac, sin cuenta de pago): CI + Sideloadly

Esta es la combinación que funciona con **Windows + iPhone + Apple ID gratis**:

### 1. Sube el proyecto a un repositorio de GitHub

- Crea un repo nuevo (privado vale) en github.com
- Sube todo el contenido de esta carpeta (incluida la carpeta `.github/`)

```bash
git init
git add .
git commit -m "Orbeo AI demo"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/orbeo-ai.git
git push -u origin main
```

### 2. Lanza el build sin firmar

- En GitHub, pestaña **Actions** → **Build iOS (Orbeo AI demo)** → **Run workflow**
- Déjalo en modo por defecto (sin firmar) y dale a Run
- Tarda ~5-10 min. Al terminar, descarga el artefacto **Orbeo-AI-unsigned-ipa**
  (abajo del todo, en la pantalla del run)

### 3. Instala en el iPhone desde Windows con Sideloadly

- Descarga **Sideloadly** (gratis) en Windows: https://sideloadly.io
- Instala **iTunes** (si no lo tienes) para que Sideloadly vea el iPhone
- Conecta el iPhone por USB
- Arrastra el `.ipa` a Sideloadly, pon tu **Apple ID** (uno gratis vale)
- Dale a **Start**. Sideloadly firma la app con tu Apple ID y la instala

En el iPhone: **Ajustes → General → VPN y gestión de dispositivos** → confía en tu
Apple ID de desarrollador. Abre la app.

> Con Apple ID gratis la app caduca a los **7 días** (repites el proceso para renovar).
> Alternativa similar: **AltStore** (altstore.io), que renueva solo por WiFi.

---

## Vía firmada (requiere cuenta Apple Developer, 99 $/año)

Si tienes cuenta de pago y quieres un `.ipa` firmado directamente desde CI (sin
Sideloadly), configura estos **secrets** en el repo
(Settings → Secrets and variables → Actions → New repository secret):

| Secret | Qué es |
|---|---|
| `BUILD_CERTIFICATE_BASE64` | Tu certificado de firma `.p12` en base64 |
| `P12_PASSWORD` | La contraseña del `.p12` |
| `PROVISIONING_PROFILE_BASE64` | El perfil `.mobileprovision` en base64 |
| `APPLE_TEAM_ID` | Tu Team ID (10 caracteres, en developer.apple.com) |
| `KEYCHAIN_PASSWORD` | Una contraseña que inventas (para el keychain temporal) |
| `EXPORT_METHOD` | `development`, `ad-hoc` o `app-store` |

Para convertir a base64 (en Mac/Linux):

```bash
base64 -i certificado.p12 -o cert.txt
base64 -i perfil.mobileprovision -o profile.txt
```

(En Windows PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("certificado.p12")) > cert.txt`)

Luego: Actions → Run workflow → marca **"Generar .ipa firmado"** → Run.
Descarga el artefacto **Orbeo-AI-signed-ipa**.

---

## Notas

- El bundle id es `com.orbeo.ai.demo` (en `capacitor.config.json`). Para la vía
  firmada, tu perfil de aprovisionamiento debe coincidir con ese id (o cámbialo en
  los dos sitios).
- El runner genera el proyecto iOS con `npx cap add ios` en cada ejecución, así que
  no hace falta subir la carpeta `ios/` al repo.
- El primer build puede fallar si CocoaPods tarda; relanza el workflow si pasa.
