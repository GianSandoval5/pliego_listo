# Contribuir a Pliego Listo

Lee el [README](README.md), la [licencia MIT](LICENSE) y el [código de conducta](CODE_OF_CONDUCT.md). Trabaja en una rama de tu fork. Con Node 24.24, Python 3 y Linux x64 puedes reproducir la validación de Expo así.

```sh
npm ci --ignore-scripts
npx prettier --check App.tsx src test tool
npx tsc --noEmit
npx eslint --config tool/eslint.config.mjs App.tsx src test tool/integration.ts
npx expo install --check
npx jest --ci --coverage --runInBand
npm audit --omit=dev --audit-level=high
npx expo export --platform android
python3 scripts/run_mobilelab_checks.py .
```

En otro sistema sustituye solo la última orden por `MOBILELAB_BIN=/ruta/al/cli/mobilelab python3 scripts/verify_mobilelab.py` con el binario 1.1.0 de tu plataforma. El verificador reserva su propio puerto. Formatea con `npx prettier --write App.tsx src test tool`.

Si cambias el cálculo, adjunta las dimensiones, el margen, el espacio y el total esperado, más una prueba sobre límites o solapamientos. Si cambias la interfaz, incluye una captura estrecha y otra con texto ampliado. Si modificas el contrato, actualiza DTO, semillas, guía y prueba de reinicio. En el PR identifica plataforma, pruebas realmente ejecutadas y limitaciones. Revisa el diff para excluir bases, claves y trabajos reales. Para vulnerabilidades aplica [SECURITY.md](SECURITY.md).
