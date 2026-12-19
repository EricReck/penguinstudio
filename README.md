# Penguin Studio

Repositorio de **Penguin Studio**: aquí viven la web, las instancias de **Penguin Launcher** y sus actualizaciones.

```text
penguinstudio/
├── web/                     → Web pública (GitHub Pages)
│   ├── index.html           · web del estudio
│   ├── eventos.html, equipo.html, 404.html
│   └── launcher/            · web de descarga del launcher
├── instancias/              → Instancias que lee el launcher
│   ├── index.json           · lista de instancias públicas (la genera el conversor)
│   └── navidad/
│       ├── config.json
│       ├── instance.ppack   · modpack cifrado (Penguin Pack)
│       ├── logo.png         · opcional
│       └── banner.jpg       · opcional
├── .github/workflows/pages.yml  → publica web/ automáticamente
└── Releases                 → instaladores del launcher (actualizaciones automáticas)
```

---

## 1. Configuración inicial (una sola vez)

### 1.1 Subir estos archivos al repositorio

En PowerShell, dentro de esta carpeta (`F:\penguin studio\penguinstudio-repo`):

```powershell
git init -b main
git remote add origin https://github.com/EricReck/penguinstudio.git
git pull origin main --allow-unrelated-histories
git add .
git commit -m "Estructura de Penguin Studio: web, instancias y Pages"
git push -u origin main
```

> Si el repositorio ya tiene archivos con el mismo nombre (por ejemplo un `README.md`), Git te pedirá resolver el conflicto antes del commit.
> La rama debe llamarse **main**. Si usas otra, cámbiala en `main.js` del launcher (`PENGUIN_GITHUB_BRANCH`) y en `web/js/studio.js` / `web/launcher/js/launcher.js` (`BRANCH`).

### 1.2 El repositorio debe ser **público**

El launcher descarga instancias y actualizaciones sin iniciar sesión en GitHub. Con un repositorio privado no funcionaría ninguna de las dos cosas.

### 1.3 Activar GitHub Pages

1. **Settings → Pages → Build and deployment → Source: GitHub Actions**.
2. Haz cualquier `push` que toque `web/` (o lanza a mano **Actions → Publicar web → Run workflow**).
3. La web queda en `https://ericreck.github.io/penguinstudio/` y la del launcher en `https://ericreck.github.io/penguinstudio/launcher/`.

**Dominio propio (opcional, p. ej. `penguinstudio.es`)**: en **Settings → Pages → Custom domain** escribe el dominio y, en tu proveedor DNS, crea un `CNAME` de `www` a `ericreck.github.io` (o los registros `A` que indica GitHub para el dominio raíz). Si usas dominio propio, en `web/404.html` cambia `<base href="/penguinstudio/">` por `<base href="/">`.

### 1.4 Token para publicar versiones del launcher

1. GitHub → **Settings (de tu cuenta) → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. *Repository access*: solo `EricReck/penguinstudio`. *Permissions → Repository → Contents*: **Read and write**.
3. Guarda el token en tu PC (solo hace falta una vez):

```powershell
[Environment]::SetEnvironmentVariable('GH_TOKEN', 'PEGA_AQUI_TU_TOKEN', 'User')
```

Cierra y vuelve a abrir PowerShell para que se aplique. **No subas nunca el token al repositorio.**

---

## 2. Instancias

### 2.1 Convertir un `.mrpack` en `.ppack`

La herramienta está en `F:\penguin studio\launcher\zest-client-pro\tools\ppack-converter\`.

- **Fácil**: arrastra el `.mrpack` encima de **`Convertir mrpack a ppack.bat`** y responde a las preguntas (nombre, clave privada, descripción, versión).
- **Comando**:

```powershell
cd "F:\penguin studio\launcher\zest-client-pro"
npm run ppack -- "F:\ruta\mipack.mrpack" --id navidad --name "Navidad" --logo logo.png --banner banner.jpg
```

La herramienta escribe directamente en `instancias/` de este repositorio (ruta configurada en `tools/ppack-converter/converter.config.json`), crea `config.json`, calcula el hash y regenera `index.json`. Después:

```powershell
cd "F:\penguin studio\penguinstudio-repo"
git add instancias
git commit -m "Actualizar instancia navidad"
git push
```

Los jugadores reciben la nueva versión la próxima vez que pulsen **Jugar** (GitHub puede tardar hasta ~5 minutos en servir el archivo nuevo).

### 2.2 Instancias públicas y privadas

| Tipo | Cómo se crea | Cómo se añade en el launcher |
|---|---|---|
| Pública | Sin clave. Carpeta = ID (`instancias/navidad/`) | Pestaña **Descubrir**, o con su ID como clave |
| Privada | Con `--private <clave>` (o respondiendo la clave en el .bat) | **Añadir instancia** → escribir la clave |

Las privadas se guardan en una carpeta con el **hash** de la clave (`instancias/p-3f9a…/`), así la clave no aparece en el repositorio y no salen en Descubrir. Escribir el nombre de esa carpeta en el launcher no sirve: una privada solo se añade con su clave. Para saber la carpeta de una clave: `npm run ppack -- --key miclave`.

### 2.3 Lista de jugadores de una instancia privada

Al convertir una privada, el conversor pregunta qué jugadores pueden usarla (o usa `--players`):

```powershell
npm run ppack -- "evento.mrpack" --private miclave --players "Pingu, Zest, EricReck"
```

- **Con lista**: solo esos nombres de jugador pueden añadir la instancia con la clave y jugarla. Al resto el launcher le dice que la clave es correcta pero no está en la lista.
- **Sin lista** (respuesta vacía o `--players "*"`): cualquiera con la clave puede usarla.
- Si quitas a alguien de la lista y subes el cambio, la próxima vez que pulse **Jugar** el launcher se lo impide.
- Cambiar solo la lista, sin volver a convertir el pack:
  `npm run ppack -- --players "Pingu, Zest" --private miclave`
- En `config.json` la lista se guarda como hashes (`allowedPlayers`) mezclados con la clave, así que en el repositorio público no se ve quién está invitado. El conversor anota claves y nombres en `tools/ppack-converter/registro-instancias-privadas.json`, en tu PC. **No subas ese archivo a GitHub.**

**Cuentas no premium.** El launcher no deja entrar en modo no premium con un nombre que pertenezca a una cuenta premium de Minecraft (lo consulta a Mojang), ni con un nombre que ya se haya usado con una cuenta Microsoft en ese mismo launcher. Así nadie puede hacerse pasar por un jugador premium de la lista.

Límite: dos personas no premium distintas pueden elegir el mismo nombre libre en PCs diferentes. Detectarlo exigiría un registro central de nombres, y GitHub no ofrece uno que el launcher pueda escribir sin una credencial. Si te importa, usa para eventos privados nombres que solo conozcan los invitados, o pide cuentas premium.

### 2.4 Los .ppack solo se instalan desde GitHub

El launcher no importa archivos `.ppack` sueltos: solo instala las instancias publicadas en `instancias/` de este repositorio. Un `.ppack` que circule por ahí no sirve ni en otros launchers ni para añadirlo a mano en Penguin Launcher.

> El repositorio es público: cualquiera puede descargar un `.ppack`. Pero va cifrado y solo Penguin Launcher sabe abrirlo, y sin la clave nadie sabe a qué evento corresponde una carpeta `p-…`.

### 2.5 `config.json`

El conversor lo genera; puedes editar los textos a mano.

```json
{
  "id": "navidad",
  "name": "Navidad",
  "description": "Instancia de Navidad de Penguin Studio.",
  "studio": "Penguin Studio",
  "visibility": "public",
  "version": "1.0.0",
  "minecraft": "1.21.1",
  "loader": "Fabric 0.20.1",
  "package": "instance.ppack",
  "packageSha256": "…lo calcula el conversor…",
  "logo": "logo.png",
  "banner": "banner.jpg",
  "updatedAt": "2026-12-19T10:00:00.000Z"
}
```

- `allowedPlayers` (solo privadas): la lista de jugadores en hashes. No la edites a mano, usa el conversor.
- `id` debe coincidir con el nombre de la carpeta (2-49 caracteres: minúsculas, números y guiones).
- Si cambias el `.ppack` a mano, `packageSha256` debe coincidir o el launcher lo rechazará. Lo más sencillo es volver a pasar el `.mrpack` por el conversor.
- **Packs de más de 100 MB**: GitHub no los admite en el repositorio. Crea una release con etiqueta `instancias`, márcala como **pre-release** (importante, para que el launcher no la confunda con una actualización), sube el `.ppack` como asset y añade a `config.json`:
  `"packageUrl": "https://github.com/EricReck/penguinstudio/releases/download/instancias/navidad.ppack"`
  (actualiza `packageSha256` con el hash del archivo subido: `Get-FileHash archivo.ppack -Algorithm SHA256`).

### 2.6 Quitar una instancia

Borra su carpeta, ejecuta `npm run ppack -- --index "F:\penguin studio\penguinstudio-repo"` para regenerar `index.json`, y haz commit + push.

---

## 3. Actualizaciones del launcher (Releases)

1. Sube el número de `version` en `F:\penguin studio\launcher\zest-client-pro\package.json` (p. ej. `13.1.0` → `13.1.1`).
2. Con el `GH_TOKEN` configurado:

```powershell
cd "F:\penguin studio\launcher\zest-client-pro"
npm install
npm run release
```

electron-builder compila el instalador y crea la release `v13.1.1` en GitHub con `Penguin-Launcher-Setup-13.1.1.exe`, su `.blockmap` y `latest.yml`. Los launchers instalados la detectan al abrirse, la descargan, comprueban su SHA-512 y se reinician actualizados. La web de descarga enlaza sola a la última versión.

**Reglas importantes**
- No borres `latest.yml` de la release: es lo que leen los launchers.
- No marques como *Latest* ninguna release que no sea del launcher (la de `instancias`, si existe, siempre como **pre-release**).
- Para compilar sin publicar (pruebas): `npm run build:win` (deja el instalador en `dist/`).

> **Primera vez:** los launchers antiguos (13.0.x) buscan actualizaciones en el servidor viejo (`64.176.213.30`). Para pasarlos a GitHub, publica también una última vez el instalador nuevo (13.1.0) en ese servidor viejo, o pide a los jugadores que lo descarguen de la web nueva. A partir de 13.1.0 todo sale de GitHub.

---

## 4. Comprobaciones rápidas

- Lista de instancias: `https://raw.githubusercontent.com/EricReck/penguinstudio/main/instancias/index.json`
- Una instancia: `https://raw.githubusercontent.com/EricReck/penguinstudio/main/instancias/navidad/config.json`
- Última versión del launcher: `https://github.com/EricReck/penguinstudio/releases/latest`
- Web: `https://ericreck.github.io/penguinstudio/`
- Comprobar un `.ppack`: arrastrarlo sobre `Comprobar ppack.bat` (en la carpeta del conversor).

## 5. Editar la web

Las webs se editan en `F:\penguin studio\web` (estudio) y `F:\penguin studio\launcher\zest-client-pro\weblauncher` (launcher). Son HTML, CSS y JS estáticos, sin compilación. Para copiarlas al repositorio:

```powershell
powershell -ExecutionPolicy Bypass -File .\sincronizar-webs.ps1
git add web
git commit -m "Actualizar web"
git push
```
