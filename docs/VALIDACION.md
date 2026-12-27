# Validación funcional · Casa 3D v1.0.0

**Resultado del 26 de diciembre de 2026.** Instalación limpia con `npm ci`, comprobación de tipos, 6 pruebas de lógica, compilación y recorrido de navegador completados con código de salida 0. Se generaron 44 capturas, sin excepciones JavaScript, errores de consola ni solicitudes externas en las dos sesiones instrumentadas. Los 19 identificadores del [encargo](../ASTRA_PROMPT.md) agrupan comportamientos, no representan 19 pruebas unitarias independientes.

[Mediciones de la última ejecución](resultados.json) · [Lógica](../tests/state.test.mjs) · [Navegador](../tests/browser.mjs) · [Visor probado](../demo/ASCENZZO_Casa_3D.html)

## Cómo repetir

Ejecuta `npm ci`, `npx playwright install chromium` y `npm run verify` desde la raíz. El directorio local `artifacts/` recibe las capturas y el archivo de mediciones. Los nombres de las capturas en el JSON son rutas generadas en cada ejecución. Esta carpeta de documentación conserva una selección en JPEG. La versión de referencia se ejecutó localmente en Linux con Node 24.24, Playwright 1.59.1 y Chromium 147.0.7727.0 mediante SwiftShader. Se utilizó la variable CHROME_PATH para seleccionar el binario. No se ejecutó en GitHub Actions.

- Escritorio de 1440 × 900 píxeles CSS, ratón y teclado, escala de rasterización 0.5 para la prueba. Para obtener capturas de escritorio a resolución completa usa `DESKTOP_SCALE=1`.
- Vista móvil de 390 × 844 píxeles CSS con eventos táctiles simulados a escala 1. Las pruebas no incluyen hardware móvil, Safari ni Firefox.
- La aplicación se abrió desde el archivo HTML local. Las pruebas interceptaron y rechazaron solicitudes HTTP y HTTPS. El fragmento `#qa` habilitó una consulta de solo lectura del modelo. Se usaron controles de la interfaz para provocar los cambios. El deslizador se probó enviando el evento de entrada con valores exactos.
- Las comparaciones cuentan cambios RGB en la región central de las capturas, excluyendo las barras principales. Se contrastan también posiciones, materiales, geometría visible y retorno a la vista inicial. Los conteos varían con el hardware y el rasterizador.

## Matriz de aceptación

| Acción | Ejecución y resultado observado | Implementación |
| --- | --- | --- |
| O1 · Terreno | Cimentación presente, columnas y muros ocultos. Cambio de imagen respecto a casa equipada. | house.ts |
| O2 · Pilares | Dos grupos de pilares alcanzan su altura final. Las losas aparecen por nivel. | house.ts |
| O3 · Paredes | Ambos grupos de muros visibles. Revisión visual de huecos y acristalamiento. | house.ts |
| O4 · Tuberías | Se activa la vista alámbrica. Trazados sanitarios visibles y eléctricos ocultos. | house.ts |
| O5 · Electricidad | Se conservan las tuberías y se agrega cableado. Cambio de 5,785 píxeles en escritorio y 6,984 en móvil. | house.ts |
| O6 · Casa equipada | Vuelve la envolvente. La obra se reproduce, se pausa y llega al final en escritorio con el mismo número de triángulos que al inicio. | viewer.ts y house.ts |
| A1 · Muebles | Sala y recámaras responden al mismo selector. Al desactivarlo cambian 10,116 píxeles en escritorio. | house.ts |
| A2 · Piscina | El pavimento queda debajo del agua y los camastros. Cambian 12,264 píxeles. | house.ts |
| A3 · Jardín | Se conserva el estado al cambiar de capítulo. Cambian 21,181 píxeles. | house.ts |
| A4 · Barbacoa | La parrilla desaparece de forma independiente y se comprueba el acercamiento. Cambian 3,337 píxeles. | house.ts |
| R1 · Hora | Se comparan 15:05, 18:30 y 21:50. Cambian sol, lámparas y apariencia. Al restaurar 15:05 la región comparada vuelve a coincidir. | model.ts y viewer.ts |
| R2 · Plantas | Se separan los niveles sin cambiar las coordenadas horizontales. El siguiente modo devuelve las cotas originales. | house.ts |
| R3 · Corte | Se aplica el plano a 32 materiales con perfiles azules de sección. Al reensamblar no quedan materiales recortados. | house.ts |
| R4 · Giro | En escritorio se mide la posición intermedia, el giro acumulado de 360° y el regreso a la posición inicial. Se respetó la preferencia de movimiento reducido en ambas vistas. | viewer.ts |
| R5 · Interior | Se verifican avance, posiciones de sala y cocina, salida y límites. El recorrido guiado completo y la tecla W se prueban en escritorio. | model.ts y viewer.ts |
| E1 · Edificio | Se cambia de casa a torre de 12 niveles residenciales. La cámara exterior permite ver la torre. | tower.ts |
| E2 · Inventario | Los pisos 3, 6 y 9 figuran como vendidos. La selección azul, la leyenda y el texto informan el estado. | model.ts y main.tsx |
| E3 · Selección | Se selecciona el piso 3 por botón, se intenta acceder al 6 sobre la geometría y se entra al 7 por ratón y tacto. Los dos vendidos impiden la entrada. | viewer.ts |
| E4 · Vistas | Se comparan pisos 2 y 7 con orientación idéntica. El cambio vertical de 16.75 m altera 28,100 píxeles en escritorio y 20,069 en móvil. Al volver se conserva el piso. | tower.ts y viewer.ts |

Las 16 combinaciones de acabados se comprobaron en la lógica y en los grupos visibles del modelo de escritorio. En ambas vistas se comparó cada opción individual con la casa equipada. La ayuda se abrió y se cerró mediante Esc. Se comprobó la visibilidad de instrucciones sin JavaScript y se verificó que el centro de los controles comprobados fuera accesible.

**Límite de la comprobación.** La evidencia respalda los comportamientos observados y las condiciones descritas. No certifica exactitud constructiva, ausencia de defectos en cualquier dispositivo, fidelidad fotográfica, equivalencia del código original ni disponibilidad comercial.

SHA-256 del HTML probado

```text
6e21b8aad9f3565bf0d501f87b1565c29d2d15ee35149e0566c8a4b0c5a09987
```
