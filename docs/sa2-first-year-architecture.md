# SA2 de 1º: arquitectura del recorrido

La SA2 conserva su estado de publicación. La vista docente `/profesor/sa2/estructura` permite revisar los seis pasos aunque esté oculta al alumnado. Esta vista no escribe datos.

La unidad empieza con **«El juego» (Documentos TV)**, antes de la elección de deportes. El botón de visionado abre el enlace de Documaniatv facilitado por el profesor en otra pestaña; después se continúa con la elección de deportes en la misma página. Se incluye la presentación de RTVE como referencia. Esta introducción no añade una entrega, nota ni marca automática de visionado.

1. **Mis deportes.** Siete opciones: Fútbol 7, voleibol, bádminton, tenis de mesa, pádel, baloncesto y atletismo. Elegir uno o dos; guardar y modificar sin crear intentos ni notas.
2. **Pretest.** Para cada deporte: conocimiento declarativo, conocimiento procedimental y fundamentos técnicos, en ese orden.
3. **Mi programa.** Espacio por deporte para el futuro programa de entrenamiento.
4. **Mi sesión.** Espacio para la consigna, planificación y realización/entrega de la sesión práctica.
5. **Postest.** Las mismas tres partes por deporte que en el pretest.
6. **Mi evolución.** Comparación personal pretest/postest, separada por deporte y por instrumento/unidad.

Se incluyen conocimiento declarativo y procedimental en ambos momentos para disponer de una comparación completa. No se asignan todavía preguntas, pruebas, fechas, baremos, tareas, pesos, ni porcentajes de realización. Los gráficos sin datos tienen un estado vacío explícito; no se rellenan con ceros o resultados de demostración.

## Datos y permisos

`first_year_sa2_choices`: una elección por alumno, vinculada a su curso, con uno o dos códigos de deporte y fecha de actualización. El servidor obtiene la identidad y el curso; el cliente solo envía códigos. Las restricciones y RLS impiden códigos desconocidos/repetidos, más de dos deportes, acceder a elecciones de compañeros o escribir desde otro curso/inactivo/SA2 oculta. El profesorado puede consultar las elecciones, no crear entregas desde la vista previa.

Los datos previos de deportes, pruebas técnicas, conocimiento procedimental, registros y calificaciones se conservan. Los códigos de elección son estables; al definir los instrumentos se asociarán las pruebas al deporte y al momento, reutilizando los contratos existentes cuando encajen. El registro y la corrección de pruebas todavía no están habilitados por esta arquitectura.

## Próximos contenidos

- Tests declarativos/procedimentales, pre y post, con versiones comparables y corrección en servidor.
- Pruebas de fundamentos, instrucciones, unidades, criterios y sentido de mejora por deporte.
- Programa: objetivos, tareas, progresión, organización, material y seguridad.
- Consigna y plantilla de la sesión, evidencia de realización y criterios de evaluación.
- Fuente de resultados reales para las series comparativas y reglas de publicación.

Las antiguas rutas de demostración de habilidades, decisiones, cuestionarios, contenidos y progreso dirigen al paso correspondiente. El marcador del antiguo diario mantiene su redirección ya existente al seguimiento de SA1; no se crea un diario de SA2.
