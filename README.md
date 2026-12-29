<!-- mobile-factory:hero -->
<div align="center">
  <img src="docs/media/portada.jpg" alt="Pliego Listo, una guía con 15 etiquetas horizontales y 4 giradas en la misma hoja" width="850">
  <h1>Pliego Listo</h1>
  <p><strong>Cuenta las hojas antes de cortar.</strong></p>
  <p>
    <a href="https://github.com/GianSandoval5/pliego_listo/actions/workflows/ci.yml"><img alt="Estado de React Native CI en main" src="https://github.com/GianSandoval5/pliego_listo/actions/workflows/ci.yml/badge.svg?branch=main"></a>
    <a href="https://reactnative.dev/"><img alt="React Native 0.88.2" src="https://img.shields.io/badge/React_Native-0.88.2-30226E"></a>
    <a href="https://docs.expo.dev/"><img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK_58-4934B9"></a>
    <a href="LICENSE"><img alt="Licencia MIT" src="https://img.shields.io/badge/Licencia-MIT-145944"></a>
  </p>
  <p><a href="#taller">Taller</a> · <a href="#inicio">Instalación</a> · <a href="#datos">MobileLab</a> · <a href="#pruebas">Pruebas</a> · <a href="#estructura">Arquitectura</a> · <a href="#limites">Límites</a> · <a href="CONTRIBUTING.md">Contribuir</a></p>
</div>

<a id="taller"></a>
## ¿Dos hojas o tres?

Un taller recibe un pedido de **38 etiquetas de 60 × 40 mm**. En A4, con 8 mm de margen por lado y 3 mm entre piezas, caben 18 etiquetas sin girar. Haría falta abrir una tercera hoja para las dos últimas. Al girar solo cuatro piezas en la banda inferior caben 19 por hoja y el pedido sale en dos.

| Distribución | Piezas por hoja | Hojas necesarias | Piezas en la última |
| --- | ---: | ---: | ---: |
| Flexible | 19 | 2 | 19 |
| Sin giro | 18 | 3 | 2 |
| Giro 90° | 16 | 3 | 6 |

Prueba el pedido sintético **Mermelada de mango** o abre su [guía SVG de ejemplo](docs/media/A4-19-etiquetas.svg). Las marcas de color y los números sirven para revisar la vista previa. El archivo contiene únicamente los contornos.

### Cinco pantallas

<div align="center">
  <img src="docs/media/taller.png" width="18%" alt="Taller con filtros y cuatro hojas pendientes">
  <img src="docs/media/medidas.png" width="18%" alt="Formulario con medidas en milímetros">
  <img src="docs/media/planes.png" width="18%" alt="Comparación de tres distribuciones">
  <img src="docs/media/guia.png" width="18%" alt="Guía numerada para 19 piezas">
  <img src="docs/media/avance.png" width="18%" alt="Una de dos hojas completada">
</div>

Capturas reales de Expo Web en Chromium con MobileLab local. La portada es una composición promocional. [Registro y fuentes](docs/registro.md).

1. **Taller** muestra el trabajo pendiente. Filtra los pedidos por estado o actualiza desde el servicio.
2. **Medidas** acepta A5, A4 o A3 vertical, nombre de 2 a 48 caracteres y de 1 a 9999 piezas. Introduce milímetros enteros para ancho y alto (15–420), margen (1–35) y separación (0–20).
3. **Distribuciones** compara bandas horizontales y verticales. Elige una orientación fija si el diseño lo exige. La app desactiva las que no caben.
4. **Guía** permite revisar cada hoja y compartir su SVG en móvil o descargarlo en web. El último pliego incluye solo las piezas restantes.
5. **Avance** permite marcar y deshacer hojas o eliminar con confirmación. Para editar medidas con un pedido empezado, crea una copia o deshaz el avance.

La interfaz adapta filas y controles al ancho disponible. Los campos tienen etiquetas accesibles y las guías anuncian cuántas piezas están giradas. Un fallo de red permite reintentar y conserva el último estado confirmado en memoria.

<a id="inicio"></a>
## Instalación desde cero

### Herramientas

- [Node.js](https://nodejs.org/) 24.24.0 y npm 11.21.3 usados en desarrollo. CI usa Node 22 actualizado, compatible con la versión de Expo declarada. Python 3.10+ para integración y la vista web local.
- [Expo SDK 58](https://docs.expo.dev/), paquete Expo 58.1.5, React Native 0.88.2, React 19.3.0 y TypeScript 6.0.3. Dependencias en [package.json](package.json) y resoluciones en [package-lock.json](package-lock.json).
- [MobileLab 1.1.0](https://github.com/GianSandoval5/MobileLab/releases/tag/v1.1.0) en la computadora. Para móvil usa Expo Go compatible con SDK 58 o un cliente de desarrollo compatible, un emulador Android o un simulador iOS en macOS.

Abre una terminal en la carpeta donde guardas tus proyectos y clona el repositorio. Ejecuta el resto de los comandos en la raíz del proyecto, donde está [App.tsx](App.tsx).

```sh
git clone https://github.com/GianSandoval5/pliego_listo.git
cd pliego_listo
npm ci --ignore-scripts
npx expo install --check
```

### Terminal 1 · servicio de datos

Continúa en la misma terminal, en la raíz de `pliego_listo`.

En Linux x64 puedes instalar el binario publicado y verificar sus bytes antes de ejecutarlo.

```sh
mkdir -p "$HOME/.local/bin"
curl -fL https://github.com/GianSandoval5/MobileLab/releases/download/v1.1.0/mobilelab-linux-amd64 -o "$HOME/.local/bin/mobilelab"
echo "263305e2a0168d01af3334b5a62029e85bf0b319c20d343b35f4b3573459f953  $HOME/.local/bin/mobilelab" | sha256sum -c - &&
  chmod +x "$HOME/.local/bin/mobilelab"
export PATH="$HOME/.local/bin:$PATH"
mobilelab version
mobilelab start --headless
```

Para macOS, Windows u otra arquitectura elige el archivo correspondiente de [Releases](https://github.com/GianSandoval5/MobileLab/releases/tag/v1.1.0), compara su SHA-256 con el de ese archivo usando `shasum -a 256` o `Get-FileHash -Algorithm SHA256`, dale permiso de ejecución si procede y agrégalo al PATH como `mobilelab`. Ejecuta `mobilelab start` en la raíz para usar el modo interactivo. Mantén activo un solo proceso.

### Terminal 2 · aplicación

Abre otra terminal en la raíz de `pliego_listo` y deja MobileLab en ejecución en la primera.

```sh
curl -fsS http://127.0.0.1:4566/api/jobs
npx expo start --clear
```

Pulsa `a` para Android o `i` para iOS. Para otro host configura la variable **antes** de iniciar Expo y recarga la aplicación. Solo incluye el origen, sin `/api/jobs`. Es una variable pública, nunca pongas secretos en ella.

| Entorno | EXPO_PUBLIC_MOBILELAB_URL | Preparación |
| --- | --- | --- |
| Android Emulator | `http://10.0.2.2:4566` | Predeterminado de Android |
| Simulador iOS | `http://127.0.0.1:4566` | Predeterminado de iOS |
| Android físico por USB | `http://127.0.0.1:4566` | Ejecuta `adb reverse tcp:4566 tcp:4566` y configura la URL |
| Dispositivo por Wi-Fi | `http://IP_LAN_DEL_EQUIPO:4566` | Misma red privada, host accesible y firewall limitado al equipo de prueba |

En Wi-Fi reemplaza `127.0.0.1` en `server.host` de [mobilelab.yaml](mobilelab.yaml) por la IP privada de la computadora, reinicia MobileLab y usa esa misma dirección en Expo. Restaura el valor al terminar. Comprueba que tu cliente de desarrollo permita HTTP local y el acceso a la red local. Evita exponer el puerto a Internet.

```sh
# Ejemplo para Android conectado por USB con adb reverse
EXPO_PUBLIC_MOBILELAB_URL=http://127.0.0.1:4566 npx expo start --clear
```

### Probar en el navegador

Conserva el servicio en `127.0.0.1:4566`. El [servidor local](scripts/preview.py) publica la exportación y reenvía solo el recurso de pedidos para evitar peticiones entre orígenes. Abre `http://127.0.0.1:8088` y vuelve a exportar si cambias el código.

```sh
EXPO_PUBLIC_MOBILELAB_URL=http://127.0.0.1:8088 npx expo export --platform web --output-dir web-preview
python3 scripts/preview.py
```

<a id="datos"></a>
## Datos y persistencia con MobileLab

[MobileLab](https://github.com/GianSandoval5/MobileLab) es un sandbox de desarrollo y CI. Su [Data API](https://github.com/GianSandoval5/MobileLab/blob/master/docs/data-api.md) sirve JSON por HTTP y conserva los documentos en SQLite en la computadora. Necesita el proceso local en ejecución. Este ejemplo no usa cuentas, nube, Hive ni SDK de eventos.

- [mobilelab.yaml](mobilelab.yaml) configura el servidor y deja desactivada la autenticación.
- [mobilelab/data.yaml](mobilelab/data.yaml) declara `jobs` con clave `id`. En el primer arranque se crea `mobilelab/data.db` con [tres pedidos sintéticos](mobilelab/seeds/jobs.json). Al reiniciar desde la misma carpeta se mantienen los cambios.
- El [adaptador](src/features/cuts/data/lab.ts) convierte un pedido en un documento plano con medidas en mm, cantidad, patrón, hojas terminadas y fecha ISO UTC. Rechaza IDs repetidos y respuestas incompletas.

| Operación | Petición utilizada | Resultado |
| --- | --- | --- |
| Leer y actualizar la lista | `GET /api/jobs` | Lista de pedidos |
| Crear, editar, avanzar o deshacer | `PUT /api/jobs/{id}` | Documento completo creado o reemplazado con ID estable |
| Eliminar | `DELETE /api/jobs/{id}` | Eliminación por ID |

Prueba a marcar una hoja, detener el CLI, reiniciarlo y pulsar **Actualizar pedidos**. Ante un error revisa primero el puerto, el host y la respuesta del `curl`. Nunca subas `*.db`, `*.db-*`, `.state.json`, claves o datos reales.

<a id="pruebas"></a>
## Pruebas y CI

Tras instalar las dependencias, [GitHub Actions](.github/workflows/ci.yml) reproduce las comprobaciones principales en Linux. Cuando terminan correctamente, puedes descargar `android-expo-bundle` desde la [ejecución de CI](https://github.com/GianSandoval5/pliego_listo/actions/workflows/ci.yml). El archivo contiene la exportación de Expo para Android y requiere un entorno nativo compatible.

```sh
npx prettier --check App.tsx index.ts src test tool
npx tsc --noEmit
npx eslint --config tool/eslint.config.mjs App.tsx src test tool/integration.ts
npx expo install --check
npx jest --ci --coverage --runInBand
npm audit --omit=dev --audit-level=high
npx expo export --platform android
python3 scripts/run_mobilelab_checks.py .
```

[Jest](test/) usa repositorios en memoria, HTTP simulado y dobles de los diálogos del sistema. Cubre márgenes, solapamientos, rotación, páginas parciales, DTO, estados, errores HTTP, tiempos de espera y flujos de usuario. La cobertura de `src` queda en `coverage/lcov.info`. Los códigos 401 y 403 se tratan como errores HTTP. No existe flujo de login en este contrato.

El último comando descarga en Linux x64 el CLI fijado y comprueba su SHA-256. Con el binario instalado puedes ejecutar directamente el verificador multiplataforma.

```sh
MOBILELAB_BIN="$(command -v mobilelab)" python3 scripts/verify_mobilelab.py
```

[El script](scripts/verify_mobilelab.py) copia semillas y configuración a una carpeta temporal, reserva un puerto y compila el [cliente de integración](tool/integration.ts). Usa el mismo adaptador de la app para crear, consultar y actualizar un pedido. Tras reiniciar recupera el avance, elimina el pedido y vuelve a reiniciar para comprobar su ausencia. La base del taller queda intacta.

La exportación de Android produce un **bundle JavaScript compilado para Hermes** con metadatos. Para instalar un APK se necesita una compilación nativa adicional.

<a id="estructura"></a>
## Arquitectura

| Ubicación | Responsabilidad |
| --- | --- |
| [App.tsx](App.tsx) | Elige la URL, inyecta repositorio y función de exportación |
| [domain](src/features/cuts/domain/plan.ts) | Pedido, contrato `Repository`, validación, coordenadas, progreso y SVG |
| [data](src/features/cuts/data/) | Cliente HTTP inyectable, DTO y salida por plataforma |
| [presentation](src/features/cuts/presentation/) | Pantallas, navegación, accesibilidad y estado observable |
| [test](test/) · [tool](tool/) · [scripts](scripts/) | Pruebas, integración y automatización |

### Sustituir el sandbox por un backend

1. Define con el servicio HTTPS los esquemas, autorización por taller, paginación, asignación de IDs e idempotencia de escrituras. Define qué hacer si dos personas marcan la misma hoja.
2. Implementa `Repository` con `list`, `save` y `remove`. Mapea su respuesta a `Order` con validación, traduce errores a `DataError` y distingue conflictos de versión. Si hay paginación, reúne todas las páginas antes de calcular los totales.
3. Inyecta el nuevo cliente en `App.tsx` al construir `Store`. Si requiere sesión, almacena credenciales en el almacén seguro del dispositivo, renueva tokens fuera del dominio y prueba expiración y acceso denegado.
4. Ejecuta las mismas pruebas de contrato y añade pruebas sobre un entorno de integración separado. Desactiva HTTP de desarrollo y retira las semillas. Esta entrega solo conecta a MobileLab.

<a id="limites"></a>
## Límites y próximos pasos

El cálculo enumera filas o columnas de orientación uniforme por banda y conserva la mejor capacidad encontrada. No prueba todas las combinaciones geométricas posibles. Cada pedido usa un solo rectángulo. El SVG omite arte, sangrado y calibración de impresora. Imprime al 100 % sin ajuste y mide una pieza antes de producir el lote. La escala física y el diálogo de compartir en hardware quedan por validar.

El taller está pensado para una persona. No hay sincronización fuera de línea, resolución de conflictos ni protección de acceso en la red local. Para mantener el SDK 58, [package.json](package.json) fija `minimatch` 11.0.19 solo para `@expo/fingerprint`. Al actualizar Expo, comprueba si ese ajuste sigue siendo necesario. El control de CI audita las dependencias de producción. Usa `npm audit` para revisar también las herramientas de desarrollo.

- [ ] Perfiles de márgenes por impresora y hoja de calibración.
- [ ] Exportación de pedidos completos en PDF multipágina.
- [ ] Ensayos de impresión y accesibilidad con lectores de pantalla en equipos reales.

## Licencia y comunidad

[MIT](LICENSE) para el código original. Las dependencias conservan sus [licencias y avisos de terceros](THIRD_PARTY_NOTICES.md). Consulta [cambios](CHANGELOG.md), [contribución](CONTRIBUTING.md), [conducta](CODE_OF_CONDUCT.md) y [seguridad](SECURITY.md).

## Conecta con Gian Sandoval

**Gian Sandoval — Arquitecto Mobile**

[GitHub](https://github.com/GianSandoval5) · [LinkedIn](https://www.linkedin.com/in/giansandoval/) · [Web](https://giansandoval.com)

Si Pliego Listo te ayudó a planear un corte o a probar una integración móvil, te invito a dejar una ⭐ en el repositorio.
