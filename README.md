# ASCENZZO · Casa 3D

Explora una vivienda en seis etapas de obra, decide qué equipamiento mostrar y entra a un departamento para comparar vistas. Todo se dibuja con geometría 3D en el navegador. Las dos propiedades, el paisaje y la disponibilidad son ejemplos.

[**Descargar el visor autónomo**](https://github.com/JesusX88/ascenzzo-casa-3d/raw/refs/heads/main/demo/ASCENZZO_Casa_3D.html) · [Prompt completo para Astra](ASTRA_PROMPT.md) · [Pruebas y cobertura](docs/VALIDACION.md)

Descarga el HTML y ábrelo en un navegador con WebGL 2. Si GitHub muestra código, utiliza **Download raw file**. El archivo incorpora las fuentes, la geometría y las librerías. Funciona sin internet después de descargarlo. No requiere cuenta ni clave de IA.

![Casa del Sol con los controles de obra](docs/casa.jpg)

## Prueba el recorrido

1. **Obra.** Pulsa **Ver construcción**. Detén la secuencia en las tuberías y en la electricidad. Arrastra el modelo para ver los trazos desde el otro lado.
2. **Acabados.** Activa y desactiva muebles, piscina, jardín y barbacoa. Los botones inferiores acercan la cámara al detalle elegido.
3. **Recorrido.** Desliza la hora de 15:05 a 21:50. Prueba la separación de niveles, el corte central, el giro de 360° y la visita interior. Si prefieres reducir el movimiento, inicia el giro o el paseo con el botón de reproducción.
4. **Edificio.** Elige un piso disponible en la torre o selecciónalo por número y pulsa **Entrar**. Compara los pisos 2 y 7. Los pisos vendidos se pueden identificar, pero no admiten entrada.

| Instalaciones | Corte central |
| --- | --- |
| ![Redes](docs/redes.jpg) | ![Sección](docs/corte.jpg) |
| **Disponibilidad simulada** | **Vista del piso 7** |
| ![Selector](docs/inventario.jpg) | ![Vista](docs/piso-7.jpg) |

Con el modelo enfocado, usa las flechas para mirar. Dentro de la casa, arrastra para mirar y usa W A S D o la cruceta para caminar. Esc devuelve al exterior. El botón de ayuda explica los controles y los colores.

## Desarrollo reproducible

Usa Node.js 24 y npm. La instalación utiliza el archivo de bloqueo. En un entorno Linux sin las bibliotecas nativas de Chromium, instala las dependencias del navegador antes de ejecutar Playwright.

```sh
git clone https://github.com/JesusX88/ascenzzo-casa-3d.git
cd ascenzzo-casa-3d
npm ci
npx playwright install chromium
npm run verify
npm start
```

Abre [127.0.0.1:4173](http://127.0.0.1:4173). El servidor solo expone el HTML compilado. Para usar una instalación existente de Chromium establece la variable de entorno `CHROME_PATH` con la ruta absoluta del ejecutable. El modo de diagnóstico de las pruebas se activa únicamente con el fragmento `#qa`.

| Comando | Qué hace |
| --- | --- |
| `npm run check` | Comprueba tipos sin emitir archivos. |
| `npm test` | Verifica las reglas de estado, navegación y disponibilidad. |
| `npm run build` | Genera `dist/index.html` e informa el tamaño sin compresión y con gzip. |
| `npm run test:browser` | Prueba el archivo compilado con Playwright y guarda capturas y mediciones en `artifacts/`. |
| `npm run verify` | Ejecuta en orden los cuatro pasos anteriores. |

Para distribuir otra revisión, copia `dist/index.html` a `demo/ASCENZZO_Casa_3D.html` después de pasar las pruebas. Vuelve a generar la evidencia si modificas el modelo.

## Adaptar un proyecto

- [Estado e inventario](src/model.ts) contiene `floors`, la altura entre pisos, el basamento, las posiciones del recorrido y los límites de circulación. Los datos de venta son locales y simulados. Para cambiar el número de niveles, sincroniza el texto, el encuadre y las pruebas de la torre.
- [Casa](src/house.ts) organiza losas, apoyos, cerramientos, carpinterías, equipamiento y redes en grupos separados. Los hijos usan coordenadas locales. Si cambias dimensiones, actualiza también los límites y la trayectoria de la cámara. El perfil azul de sección está calculado para los elementos ortogonales del ejemplo.
- [Edificio](src/tower.ts) crea un volumen de selección por planta. La terraza y la cámara del departamento utilizan la misma cota que el volumen seleccionado. El encuadre exterior e interior comparte el entorno.
- [Visor](src/viewer.ts) controla cámaras, animación, hora, luces, selección, recorrido y limpieza de recursos. [Geometría](src/geometry.ts) comparte mallas y genera texturas. [Interfaz](src/main.tsx) y [estilos](src/ui.css) contienen el panel en español.

## Alcance

La [demostración de N/IA](https://www.facebook.com/reel/1920668866015489) se consultó como referencia de comportamiento. La implementación, la identidad gráfica y los modelos son propios de esta demostración. No se redistribuyen el reel, su audio ni el código del autor. Los tiempos del reproductor son independientes de los cortes de edición del video.

Es una herramienta de visualización conceptual. Las instalaciones y los apoyos requieren diseño profesional antes de cualquier uso constructivo. La iluminación es artística, el entorno es sintético y la navegación interior de la casa recorre la planta baja. No existe conexión a inventario comercial ni levantamiento topográfico.

Los avisos de las dependencias están incluidos en el HTML compilado. Consulta las [decisiones de interfaz](docs/DISENO.md). No se ha asignado una licencia de código abierto al código propio.
