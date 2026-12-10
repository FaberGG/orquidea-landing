---
layout: ../layouts/LegalLayout.astro
title: Política de tratamiento de datos personales
description: Cómo la app Orquídea recoge, usa y protege tus datos personales, conforme a la Ley 1581 de 2012.
version: "1.0"
vigencia: null
borrador: true
---

<!--
  Pendientes antes de publicar (ver Politica-datos-y-terminos-v1.0.docx):
  - Sección 1: responsable (Comité Ambiental La Orquídea, Universidad del Cauca o equipo Bachué),
    con NIT o cédula, dirección, teléfono y correo atendido por una persona concreta.
  - Sección 2: confirmar con el equipo de la app que el teléfono no guarda la ubicación en tiempo real.
  - Sección 4: confirmar que la app no usa servicios de Firebase o Google (Analytics, Crashlytics,
    notificaciones, mapas); si usa alguno, agregarlo a la tabla. Confirmar la ubicación del bucket de R2.
  - Sección 6: decidir si los menores de edad pueden registrarse. Hoy la app no pide la edad.
  - Sección 9: ruta exacta de "Eliminar cuenta" en la app.
  - Prueba de la autorización: hoy la app no guarda cuándo ni qué versión de la política aceptó
    cada usuario; falta una casilla en el registro y guardar esa aceptación.
  - Cuando el texto esté aprobado: completar `vigencia` (AAAA-MM-DD) y `borrador: false`.
-->

Esta política explica qué datos personales recoge Orquídea, la app móvil del Humedal La Orquídea (barrio La María Occidente, Popayán), para qué los usamos, con quién los compartimos y cómo puedes ejercer tus derechos. Se expide conforme a la Ley 1581 de 2012 y al Decreto 1377 de 2013, compilado en el Decreto 1074 de 2015.

## 1. Responsable del tratamiento

| **Dato** | **Valor** |
|----|----|
| Responsable | [Nombre o razón social] |
| Identificación | [NIT o cédula] |
| Dirección | [Dirección], Popayán, Cauca, Colombia |
| Correo para consultas y reclamos | [correo@dominio] |
| Teléfono | [Teléfono] |
| Persona o área que atiende las solicitudes | [Nombre o cargo] |

Las consultas, los reclamos y las solicitudes de supresión se reciben por ese correo. La cuenta también se puede eliminar directamente desde la app (sección 9).

## 2. Datos que recogemos

La app solo recoge los datos de esta tabla. No recoge datos sensibles.

| **Dato** | **Cuándo se recoge** | **Para qué** |
|----|----|----|
| Nombre y apellido | Registro | Identificar tu cuenta y mostrarte como autor de tus reportes aprobados |
| Correo electrónico | Registro e inicio de sesión | Iniciar sesión y enviarte los correos de la cuenta (sección 3). No se muestra a otros usuarios |
| Contraseña | Registro | Iniciar sesión. Se guarda en la base de datos de la app transformada con una función irreversible (hash): nadie, ni siquiera el equipo, puede leerla |
| Rol, estado y fecha de creación de la cuenta | Registro | Darte los permisos de usuario registrado o de administrador |
| Código de recuperación de contraseña | Cuando pides recuperar la contraseña | Comprobar que la solicitud es tuya. Se guarda como hash, vence a los 15 minutos y admite 5 intentos |
| Descripción y clasificación del avistamiento (reino y nombre común) | Al crear un reporte | Registrar la biodiversidad del humedal |
| Fotos de avistamientos | Al crear un reporte, si incluyes una | Servir de evidencia del avistamiento. Al subirla se le quitan los metadatos, incluidas la ubicación GPS, la fecha y el modelo del teléfono |
| Ubicación del avistamiento (coordenadas) | Al crear un reporte, si la incluyes. **Se muestra públicamente en la comunidad cuando el reporte se aprueba.** | Situar el avistamiento en el mapa del humedal |
| Ubicación en tiempo real | Al usar el mapa, si das el permiso | Mostrarte dónde estás en el mapa del sendero. Se usa solo en el teléfono: el servidor de la app no la recibe ni la guarda |
| Fechas de envío y de revisión del reporte | Al enviar un reporte y cuando un administrador lo revisa | Ordenar la revisión y la comunidad |
| Contenido guardado en el teléfono | Modo sin conexión | Usar la app sin Internet: el teléfono guarda una copia del contenido público y de los reportes que aún no has enviado. Esa copia queda en tu dispositivo y se borra al desinstalar la app |
| Datos técnicos de conexión (dirección IP, fecha y hora de cada petición) | Al usar la app | Seguridad y funcionamiento del servicio. Los registran los proveedores de alojamiento (sección 4) |

## 3. Finalidades del tratamiento

Usamos tus datos solo para:

- Crear y administrar tu cuenta y comprobar tu identidad al iniciar sesión.
- Recibir tus reportes de avistamiento, revisarlos y publicar en la comunidad los que se aprueban.
- Construir un registro de la biodiversidad del humedal con fines educativos y de conservación.
- Enviarte correos sobre tu cuenta: el código de recuperación de contraseña, la confirmación de que eliminaste tu cuenta y, si eres administrador, los avisos de que se te dio o se te retiró ese acceso.
- Mantener la seguridad y el funcionamiento del servicio.

No vendemos tus datos, no los usamos para publicidad y no te enviamos correos publicitarios.

Al crear la cuenta aceptas esta política y autorizas el tratamiento de tus datos para estas finalidades, incluida la publicación de tu nombre en tus reportes aprobados. Puedes revocar esa autorización en cualquier momento (secciones 7 y 9).

## 4. Con quién compartimos los datos

No compartimos tus datos con terceros, salvo con estos proveedores, que guardan o procesan los datos por cuenta nuestra como encargados del tratamiento, y con las autoridades que los pidan conforme a la ley.

| **Proveedor** | **Qué guarda o procesa** | **Dónde** |
|----|----|----|
| Supabase | Base de datos: cuentas y reportes | Estados Unidos (Virginia) |
| Render | Servidor de la app: procesa cada petición y registra los datos técnicos de conexión | Estados Unidos (Virginia) |
| Cloudflare R2 | Fotos de los reportes | [Ubicación del bucket], fuera de Colombia |
| Resend | Envío de los correos de la cuenta: procesa tu nombre y tu correo electrónico | Estados Unidos |

Como esos servidores están fuera de Colombia, tus datos se transfieren a otros países. La Superintendencia de Industria y Comercio reconoce a Estados Unidos como país con un nivel adecuado de protección de datos (Circular Externa 005 de 2017). Al aceptar esta política autorizas de forma expresa esa transferencia. Los proveedores solo pueden usar los datos para prestar el servicio a la app.

## 5. Datos visibles para otras personas

La comunidad de la app muestra los reportes aprobados a cualquier persona, tenga cuenta o no. De cada reporte aprobado se ve:

- El nombre y apellido del autor, o "Anónimo" si el autor eliminó su cuenta.
- La descripción y la clasificación del avistamiento.
- Las coordenadas, si las incluiste.
- La foto, si la incluiste.
- Las fechas de envío y de aprobación.

Nadie más ve tu correo, tu contraseña ni tu rol. Los reportes pendientes y rechazados no aparecen en la comunidad: solo los ven los administradores que los revisan.

## 6. Menores de edad

Si eres menor de 18 años, solo puedes crear una cuenta con la autorización de tu padre, madre o representante legal, que puede ejercer en tu nombre los derechos de la sección 7. Si un representante nos informa que un menor a su cargo creó una cuenta sin su autorización, la eliminamos.

## 7. Tus derechos

Como titular de los datos, tienes derecho a (artículo 8 de la Ley 1581 de 2012):

- Conocer los datos personales que la app tiene sobre ti.
- Actualizarlos y rectificarlos cuando sean parciales, inexactos o incompletos.
- Pedir prueba de la autorización que diste para su tratamiento.
- Ser informado, si lo pides, del uso que se ha dado a tus datos.
- Pedir la supresión de tus datos y revocar la autorización, cuando no exista un deber legal o contractual de conservarlos.
- Presentar quejas ante la Superintendencia de Industria y Comercio (SIC), después de haber hecho la consulta o el reclamo ante el responsable.
- Acceder gratis a tus datos personales.

Para eliminar tu cuenta puedes usar la app (sección 9). Para todo lo demás, escribe al correo de la sección 1 siguiendo el procedimiento de la sección 8. Estos derechos los puedes ejercer tú, tus causahabientes o tu representante, acreditando la identidad o la representación.

## 8. Consultas y reclamos

Las solicitudes se envían al correo de la sección 1 con el nombre del titular, el correo de la cuenta, lo que se pide y una dirección de respuesta.

| **Tipo** | **Para qué** | **Plazo de respuesta** | **Prórroga** |
|----|----|----|----|
| Consulta (artículo 14) | Conocer qué datos se tienen y cómo se usan | 10 días hábiles desde que se recibe | Hasta 5 días hábiles más, avisando antes del vencimiento el motivo y la nueva fecha |
| Reclamo (artículo 15) | Corregir, actualizar o suprimir datos, revocar la autorización o denunciar un incumplimiento | 15 días hábiles desde el día siguiente a su recibo | Hasta 8 días hábiles más, avisando antes del vencimiento el motivo y la nueva fecha |

En los reclamos, además:

1. El reclamo describe los hechos y adjunta los documentos que quieras hacer valer.
2. Si está incompleto, te pedimos completarlo dentro de los 5 días siguientes a su recibo. Si pasan 2 meses sin que lo completes, se entiende que desististe.
3. Si quien lo recibe no es competente para resolverlo, lo traslada a quien corresponda en máximo 2 días hábiles y te lo informa.
4. Dentro de los 2 días hábiles siguientes a recibir el reclamo completo, el dato se marca como "reclamo en trámite" hasta que se resuelva.

Si la respuesta no te satisface, puedes acudir a la Superintendencia de Industria y Comercio.

## 9. Conservación y eliminación

Tus datos se conservan mientras tu cuenta exista. Puedes eliminarla en cualquier momento desde la app [Pendiente: ruta exacta en la app, por ejemplo Perfil → Eliminar cuenta]. En la página [Eliminar mi cuenta](/eliminar-cuenta) explicamos cómo hacerlo y cómo pedirlo por correo si ya no tienes acceso a la app.

Para confirmar, la app te pide tu contraseña actual. Al terminar te enviamos un correo de confirmación, ya no puedes iniciar sesión con esa cuenta y tu correo queda libre para crear una cuenta nueva.

| **Qué** | **Qué pasa al eliminar la cuenta** |
|----|----|
| Nombre, apellido, correo, contraseña, rol y fecha de creación | Se borran |
| Código de recuperación de contraseña | Se borra |
| Tus reportes de avistamiento, en cualquier estado | Se conservan sin vínculo con tu cuenta: la comunidad muestra "Anónimo" como autor. Se conservan la descripción, la clasificación, la ubicación, la foto y las fechas, porque son registros de la biodiversidad del humedal |
| Si eres administrador, los reportes que revisaste | Conservan su estado (aprobado o rechazado), sin indicar quién los revisó |

Si también quieres que se borren tus reportes o sus fotos, pídelo por el correo de la sección 1 como un reclamo de supresión (sección 8).

Los datos borrados pueden permanecer en las copias de seguridad de los proveedores hasta que estas se renueven en su ciclo normal; no se usan para ningún fin.

Para que la app no quede sin quien la administre, no se puede eliminar la cuenta del único superadministrador activo hasta que otra persona tenga ese rol.

## 10. Seguridad

- La app se comunica con el servidor por conexiones cifradas (HTTPS).
- Las contraseñas y los códigos de recuperación se guardan como hash, nunca en texto legible.
- Cada función exige iniciar sesión con el rol adecuado; solo los administradores ven los reportes pendientes.
- La base de datos solo acepta conexiones con las credenciales del servidor y bloquea la lectura directa desde Internet.
- A las fotos se les quitan los metadatos al subirlas. Se sirven desde direcciones públicas difíciles de adivinar y la app solo muestra las de reportes aprobados; por eso no conviene incluir en ellas personas ni información privada.
- Si ocurre un incidente de seguridad que afecte tus datos, lo informaremos a la Superintendencia de Industria y Comercio, como exige la ley.

## 11. Cambios a esta política

Los cambios se publican en esta página con su número de versión y su fecha. Si cambian las finalidades o los datos que se recogen, te avisaremos en la app antes de aplicarlos y te pediremos de nuevo tu autorización.