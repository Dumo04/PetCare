# PetCare · Seguimiento de una reserva

## Propósito

Comprobar cuándo una solicitud se convierte en una cita y qué ocurre con la disponibilidad del prestador. El propietario debe poder interpretar el estado sin apoyarse únicamente en el color. El recorrido comprende HU-05, HU-06, HU-07 y HU-08.

## Casos de aceptación

| Caso | Acción | Resultado esperado | Evidencia |
| --- | --- | --- | --- |
| Reserva pendiente | María pide a Ana un paseo para Luna a las 09:30 del siguiente día hábil. | La solicitud aparece como pendiente y el horario se bloquea. La pantalla explica quién debe responder. | P05 y P08 |
| Confirmación | Ana responde desde la agenda. María vuelve a consultar la cita. | La cita indica Confirmada y conserva la mascota y la hora. Las 09:30 siguen ocupadas y las 10:15 quedan disponibles si no hay otro cruce. | P06, P07 y P08 |
| Rechazo | En una sesión nueva, se repite la petición. Ana intenta rechazarla sin motivo y luego escribe una explicación. | Se exige un motivo. María puede leerlo y el horario se libera. | P07 y P08 |
| Segunda petición | María vuelve a solicitar la hora liberada. | Se conserva el rechazo anterior y la nueva petición queda pendiente. | P05 y P08 |

## Comprobación técnica

Las pruebas de seguimiento del modelo verifican los dos desenlaces, la conservación de los datos de la cita, la liberación de la hora y la posibilidad de una nueva reserva. Para evaluar la comprensión del estado se necesita además revisar lo que explican los participantes al terminar M1 y M2.

## Comparación de diseño

En el prototipo de la actividad 2, la confirmación del envío ofrecía un acceso a la consulta de solicitudes. En la web, el envío abre directamente la consulta, con un aviso y el estado escrito. El criterio de éxito es que el propietario identifique si ya puede contar con el paseo y cuál es el siguiente paso.

[Aplicación](https://dumo04.github.io/PetCare/) · [Prueba guiada](https://dumo04.github.io/PetCare/prueba/) · [Versión de referencia](https://github.com/Dumo04/PetCare/commit/2001d71c715731a4cfe9c6bb1464ed7fb43b4f9c)
