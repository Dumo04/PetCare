# PetCare

Plataforma web para encontrar servicios de cuidado de mascotas, comparar la información del proveedor y solicitar reservas.

## Sitio web de la Actividad 3

[Abrir PetCare](https://dumo04.github.io/PetCare/) · [Participar en la prueba guiada](https://dumo04.github.io/PetCare/prueba/)

La prueba guiada propone dos tareas por perfil sobre los componentes del sitio. Cada tarea utiliza datos de ejemplo independientes. El cronómetro mide desde Empezar hasta el primer evento que cumple la tarea o hasta la salida si no se cumple. La apertura de la consulta no demuestra por sí sola que se haya entendido el estado. Se revisa también la explicación del participante.

El resumen contiene un código aleatorio, perfil, dispositivo, tiempos, vistas visitadas y respuestas. Se conserva temporalmente en la pestaña. Cada persona decide si lo comparte con el equipo por el canal de la invitación. Usa exclusivamente datos de ejemplo. Para el análisis de la primera solicitud se separan los reinicios, las repeticiones y la ayuda declarada. El informe de cobertura de Vitest mide el código del MVP en `src`. El instrumento externo en `prueba` se valida en navegador.

El MVP se ejecuta con React y Vite. Para reproducirlo con Node 24 y npm, ejecuta `npm ci` y `npm run dev` y abre la dirección indicada por Vite. Usa `npm run coverage` para ejecutar Vitest y consultar `coverage/index.html`. El umbral global es del 85 % para líneas, funciones, ramas y sentencias. Genera los archivos de distribución con `npm run build` y revísalos con `npm run preview`.

### Recorrido de la reserva

1. Entra como María Pérez, filtra por perros y abre la ficha de Ana Rivera. Elige un servicio, una fecha hábil futura y una hora disponible. Al enviar la solicitud, el estado es pendiente.
2. Sal y entra como proveedora Ana Rivera en el mismo navegador. Abre la solicitud de la agenda. Confirma o rechaza indicando el motivo.
3. Vuelve al perfil de María y abre Mis solicitudes. Comprueba la respuesta después de recargar. Al confirmar se conserva el turno ocupado. Al rechazar se libera y el propietario puede leer la razón.
4. Para probar una publicación, entra con Elena Castro, abre Nuevo servicio y ofrece una visita para gatos. Comprueba su visibilidad desde el catálogo del propietario.

Los perfiles son locales y de demostración. Utiliza alias y datos de ejemplo. La clave `petcare.a3.1` conserva los datos en el almacenamiento del navegador para el origen del sitio. Los perfiles comparten esta información únicamente dentro del mismo contexto de navegación. El acceso por rol representa una sesión de demostración. Una instalación con usuarios independientes requiere autenticación, autorización y almacenamiento compartido.

### Estructura

- `src/model.js` aplica las reglas de disponibilidad y respuesta. Cada turno ocupa 45 minutos. Las solicitudes pendientes y confirmadas bloquean horarios superpuestos del mismo proveedor.
- `src/App.jsx` organiza el acceso, los servicios, el catálogo, la reserva y las agendas. Las vistas comparten un único conjunto de datos.
- `tests/` comprueba las reglas, el montaje y las interacciones entre componentes.
- La guía visual conserva Inter y la paleta de A2. La licencia de Inter se incluye en `src/inter.css`. [Fotografía de Kyle McLeod en Unsplash](https://unsplash.com/photos/Brl_nIVPkb0).

## Antecedentes por componente

Cada componente tiene un README distinto en una rama independiente:

| Componente | Rama | Documento |
| --- | --- | --- |
| Frontend: HTML, CSS y JavaScript | `frontend` | [Leer README del frontend](https://github.com/Dumo04/PetCare/blob/frontend/README.md) |
| Backend: Node.js, Express y MySQL | `backend` | [Leer README del backend](https://github.com/Dumo04/PetCare/blob/backend/README.md) |

La documentación comprende objetivos, alcance del MVP, requisitos funcionales y no funcionales, historias de usuario, tecnologías, responsabilidades de cada componente y criterios de validación. El seguimiento temporal del proyecto se administra en Jira.

## Equipo

- Ariana Calderón Fuentes: Product Owner y equipo de desarrollo.
- Santiago Duque Mora: Scrum Master y equipo de desarrollo.

## Seguimiento

[Tablero PetCare en Jira](https://santiagosworkspace-32817046.atlassian.net/jira/software/projects/PET/boards/1).

Las ramas `frontend` y `backend` conservan los antecedentes de diseño y la propuesta de arquitectura de las etapas anteriores.
