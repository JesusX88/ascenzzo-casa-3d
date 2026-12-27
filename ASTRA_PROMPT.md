# Encargo para Ingeniería Astra · ASCENZZO Casa 3D

Actúen como responsables de ingeniería gráfica, producto y pruebas de ASCENZZO. Entreguen en GitHub un visor web 3D interactivo en español para demostrar una vivienda y elegir un piso en una torre. Ejecuten, prueben, corrijan y vuelvan a probar. Si reciben una implementación previa, audítenla contra esta especificación y completen solo las brechas. No entreguen únicamente una propuesta.

## Referencia funcional única

Estudien el [reel de N/IA · Automatización e IA, niapartners.ai](https://www.facebook.com/reel/1920668866015489), duración aproximada 34.8 segundos. La finalidad es que un comprador vea cómo se construye la casa, cambie sus elementos, la recorra y compare vistas del edificio. El primer tramo anticipa el resultado. Los rótulos y acciones de los cuatro capítulos mandan. Excluyan los textos promocionales, la interfaz de Facebook, las marcas del autor y la afirmación sobre el tiempo de producción. Usen geometría, código y materiales originales. No deduzcan del video medidas, inventario real, geolocalización, costos, lenguaje ni motor originales.

## Contrato de comportamiento y pruebas de aceptación

Cada identificador debe apuntar a implementación, prueba ejecutable y evidencia verificable. Los segundos son aproximados. La referencia muestra cortes de edición. Permitan al usuario detenerse e inspeccionar cada acción sin límite de tiempo.

### 01 · Obra (00:00–00:09 y 00:09–00:15.5)

- **O1 · Terreno.** Comiencen con un lote despejado. Al reproducir, hagan aparecer la cimentación con zapatas y vigas visibles. Señalen el elemento en su posición 3D. Verifiquen que el lote antecede a la cimentación y que los muros todavía están ocultos.
- **O2 · Pilares.** Levanten los pilares de concreto y las losas de una estructura de dos plantas. Mantengan el registro con la cimentación. Prueben que la altura y los elementos visibles cambian progresivamente.
- **O3 · Paredes.** Construyan los cerramientos, los vanos, las divisiones y el ala lateral de piedra. Conserven exactamente la misma casa y el mismo terreno. Comprueben visualmente los vanos.
- **O4 · Tuberías.** Pasen a una vista técnica azul con arquitectura transparente o alámbrica. Revelen los recorridos de agua y desagüe en 3D, con montantes y ramales. Deben verse a través de la envolvente y conservar el registro al girar.
- **O5 · Electricidad.** Incorporen trazos eléctricos diferenciados, con origen, ramales y puntos de consumo. Prueben que el cableado no es visible en O4, que las tuberías se conservan en O5 y que se distinguen ambos sistemas. Identifiquen los trazos como ilustrativos.
- **O6 · Casa equipada.** Restituyan materiales opacos, ventanales de piso a techo, equipo de azotea, paneles solares, terraza e interior equipado. Finalicen con los elementos exteriores. Incluyan llamadas ancladas al modelo para explicar detalles como los paneles solares. Prueben reproducción completa sin intervención, pausa, reanudación, repetición y selección manual de etapas. Al repetir no se deben duplicar mallas.

### 02 · Acabados (00:15.5–00:18.5)

- **A1–A4.** Ofrezcan cuatro interruptores independientes, en este orden, para muebles, piscina, jardín y barbacoa. La sala debe incluir asientos y mesa. Incluyan agua y camastros, vegetación y sendero, así como una parrilla reconocible con encimera. Permitan ver la sala y la parrilla de cerca. La cámara debe volver al conjunto sin perder selecciones.
- Prueben las 16 combinaciones. Comparen la geometría visible y los píxeles antes y después de cada cambio. Ocultar la piscina debe dejar una superficie continua. Conserven la selección al cambiar de capítulo y volver.

### 03 · Recorrido (00:18.5–00:27)

- **R1 · Hora del día.** Incorporen un deslizador continuo con lectura HH:MM. Reproduzcan 15:05, atardecer y 21:50. Deben cambiar cielo, dirección e intensidad de la luz, sombras e iluminación interior, del jardín y del agua. Verifiquen los dos horarios con la misma cámara y comprueben la reversibilidad. Es una simulación visual.
- **R2 · Planta por planta.** Separen verticalmente planta baja, planta alta y cubierta, con rótulos asociados al nivel. Comprueben que no se desplazan lateralmente, que el equipamiento viaja con su nivel y que se recupera el ensamble.
- **R3 · Corte por la mitad.** Seccionen de verdad la casa por un plano vertical central. Resalten los bordes del corte en azul y muestren ambas plantas amuebladas. La prueba debe descartar ocultar solo la fachada. Al salir, eliminen todo recorte.
- **R4 · Giro 360°.** Orbiten una vuelta completa en torno al modelo ensamblado y permitan control manual. Midan la rotación acumulada, el regreso al punto inicial y el funcionamiento de pausa o cancelación.
- **R5 · Recorrido por dentro.** Entren por el frente acristalado a altura de ojos. Pasen por la sala y la cocina con isla, bancos y lámparas. Ofrezcan recorrido guiado y navegación con teclado y tacto. Comprueben el cambio de posición, los límites de muros y el retorno al exterior.

### 04 · Edificio (00:27–00:32.5)

- **E1 · Edificio.** Cambien a una torre de vidrio con balcones, basamento, entorno y amenidades. Mantengan el contexto espacial entre la vista general y la vista interior.
- **E2 · ¿Qué piso compro?** Pasen a una envolvente translúcida con pisos disponibles en verde y vendidos en rojo. Incluyan leyenda y estado escrito. Separen los datos de la escena. Señalen que el inventario es de demostración.
- **E3 · Selección.** Al apuntar o tocar una planta, identifíquenla, destaquen la elegida en azul y muestren número y disponibilidad. La séptima debe estar disponible. Al activarla, entren en ella. Permitan la misma operación desde teclado. Impidan presentar un nivel vendido como disponible.
- **E4 · Las vistas desde dentro.** Sitúen la cámara dentro del piso elegido frente al ventanal con terraza amueblada, agua y relieve al fondo. La altura debe responder al nivel real del modelo. Comparen dos plantas disponibles desde la misma orientación y comprueben el cambio de perspectiva. Vuelvan al selector sin perder el contexto. No usen una misma fotografía para todas las vistas.
- El final promocional de 00:32.5 a 00:34.8 no añade funciones al visor.

## Implementación y entrega

1. Trabajen con geometría 3D real, escala en metros, jerarquías por nivel, etapa y capa, cámara y reloj únicos. Pueden usar Three.js, TypeScript y React. Los modelos de muestra son conceptuales. No ofrezcan cálculo estructural, diseño ejecutivo de instalaciones, estudio solar certificado ni una vista garantizada de un inmueble real.
2. Usen una interfaz propia de ASCENZZO. Evalúen shadcn/ui, Base UI, Sonner, cmdk, Magic UI, Aceternity y NumberFlow antes de elegir componentes. Documenten la selección, licencia y coste. Den prioridad al modelo y a los controles accesibles en español. Incluyan foco visible, reducción de movimiento, reinicio y una explicación si falta WebGL 2.
3. Verifiquen en una instalación limpia con versiones fijadas. Ejecuten comprobación de tipos, pruebas de lógica, compilación y pruebas de navegador con WebGL real o por software. Prueben escritorio y móvil, sin depender de conexiones externas al ejecutar. Registren errores de consola, excepciones, recursos fallidos, recortes de controles y resultados. Comprueben tanto la escena renderizada como el estado. Un botón que cambia de color sin modificar el modelo falla.
4. Mantengan el código fuente, el archivo de bloqueo, las pruebas, la matriz de cobertura, la forma de sustituir los datos y los comandos de reproducción en Git. Excluyan secretos, dependencias instaladas y el video de terceros. Entreguen una demo autónoma generada desde el mismo código.
5. El destino autorizado es el repositorio **nuevo y público** [JesusX88/ascenzzo-casa-3d](https://github.com/JesusX88/ascenzzo-casa-3d). Si ya existe, comprueben su identidad y continúen allí. Revisen el contenido antes de subirlo. Si ya tiene una entrega, propongan las mejoras en una rama separada para revisión. No alteren otros repositorios, no fuercen cambios de historial ni activen un sitio público adicional. Verifiquen el SHA remoto y que los archivos coincidan con los probados.
6. Devuelvan el enlace al código y al commit, cómo ejecutar el visor, resultados por ID y límites pendientes. Distingan las pruebas ejecutadas localmente de las ejecutadas por GitHub Actions. No declaren equivalencia total si queda alguna función sin probar.
