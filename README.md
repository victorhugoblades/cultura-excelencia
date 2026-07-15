# Cultura de Excelencia

Página interna del Programa de Excelencia en Distribución de Sofía.

## Requisitos

- Windows 10 u 11.
- Node.js 22.13 o superior.
- Visual Studio Code.

## Abrir el proyecto

1. Descomprime la carpeta en `C:\Proyectos\cultura-excelencia`.
2. En VS Code, selecciona **File > Open Folder** y abre esa carpeta.
3. Abre **Terminal > New Terminal**.
4. Instala las dependencias:

```powershell
npm.cmd install --no-audit --no-fund
```

5. Inicia la página:

```powershell
npm.cmd run dev
```

6. Abre la dirección que muestre la terminal, normalmente `http://localhost:5173`.

## Archivos principales

- `app/page.tsx`: contenido, actividades, filtros y funcionamiento.
- `app/globals.css`: diseño, colores y adaptación móvil.
- `app/evidence-data.ts`: inventario de imágenes por actividad, ciudad, unidad y mes.
- `public/evidencias/todas`: imágenes optimizadas de las evidencias.
- `public/valores`: iconos institucionales.

## GitHub

Después de comprobar que funciona:

```powershell
git init
git add .
git commit -m "Version inicial de Cultura de Excelencia"
git branch -M main
git remote add origin https://github.com/victorhugoblades/cultura-excelencia.git
git push -u origin main
```

VS Code o GitHub solicitarán iniciar sesión. No compartas contraseñas ni tokens por chat.
