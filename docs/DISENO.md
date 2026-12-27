# Decisiones de diseño

**Objetivo de la visita.** Un comprador puede observar la obra, personalizar la casa, recorrerla y comparar la vista de varios departamentos. La escena ocupa el centro. Los cuatro capítulos mantienen el orden de la referencia. Una sola bandeja inferior cambia de controles para dejar espacio para girar el modelo. El verde oscuro indica selección de un control. La torre conserva los colores semánticos de la demostración y refuerza el estado con texto y números.

**Procedencia.** Las escenas y texturas se generan en el navegador con geometría y semillas locales. No se necesitan imágenes remotas ni credenciales. El símbolo geométrico de cabecera es un recurso de la demo. Las referencias temporales y criterios funcionales están en [el encargo](../ASTRA_PROMPT.md). Las imágenes de esta documentación proceden de la ejecución del propio visor.

## Elección de bibliotecas

| Opción revisada | Uso | Tamaño de prueba con gzip |
| --- | --- | ---: |
| shadcn/ui · MIT | Se valoraron Button Group y Toggle Group. El panel adapta la agrupación de herramientas usando directamente Base UI y CSS para evitar una segunda capa de estilos. | 0 B |
| Base UI · MIT | Botones con foco y estados. El control horario usa el rango nativo y la ayuda usa un diálogo modal nativo. | 3,003 B |
| Sonner · MIT | Avisos de restauración y fallos de gráficos. El estado de venta queda fijo en el panel. | 9,524 B |
| cmdk · MIT | Los capítulos y las acciones son siempre visibles. No se incluye paleta adicional. | 0 B |
| Magic UI y Aceternity | Se revisaron efectos de interfaz. El movimiento significativo está en las cámaras y los grupos de Three.js. No se copian componentes ni se redistribuyen plantillas de estos catálogos. | 0 B |
| NumberFlow · MIT | Indica el cambio de piso activo. | 6,070 B |
| Lucide · ISC y avisos incluidos | Controles con iconos y nombres accesibles. | 4,200 B |

El tamaño por pieza procede de una compilación aislada de producción en formato ESM, con React y React DOM externos. No es aditivo. El HTML completo contiene React, Three.js, las fuentes Manrope y Newsreader (OFL), texturas procedurales y avisos de licencias. La compilación de referencia generó 985,224 bytes, 319,417 con gzip. El comando de compilación calcula el tamaño exacto en cada revisión.

## Interacción y accesibilidad

- El visitante decide cuándo iniciar la construcción. Con movimiento reducido, el giro y la visita guiada esperan una orden. Se puede interrumpir el movimiento desde el visor.
- Los botones numéricos permiten elegir una planta sin acertar sobre una cara del modelo. Su nombre accesible indica disponibilidad. El guardado de selecciones dura la sesión abierta.
- El renderizado se solicita al cambiar la vista o el estado. Los objetos repetidos comparten geometría. El mapa de sombras se actualiza al modificar la iluminación, los niveles o las capas.
- El lector de pantalla puede identificar botones, estados y la sección activa. La escena en sí es una experiencia visual. No se ha realizado auditoría de accesibilidad certificada.
