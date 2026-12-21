# Registro de cambios

## 1.5.94 - 21.12.2026

### Añadido

- Ahora las Opportunities de Salesforce también se pueden importar sin un
  archivo de proyecto de ProjectBuilder. Los artículos de la Opportunity se
  añaden de forma plana bajo un nuevo nivel de posición general `General`.
- Las Opportunities sin archivo de proyecto aparecen en la selección y se
  marcan para la importación directa de artículos. Los números de artículo se
  comprueban contra la base de artículos local antes de importar.
- La búsqueda de proyectos de Salesforce ahora indica que también busca procesos
  de cliente y muestra el nÃºmero de proceso en los resultados.

Aquí se documentan todos los cambios importantes de ProjectBuilder.

## 1.5.93 - 16.12.2026

### Añadido

- Ahora un proyecto puede seleccionar un proceso del cliente de Salesforce
  antes de que exista una Opportunity. La Cuenta vinculada se importa como
  cliente local y el ID estable del Case se guarda en el proyecto.
- La sincronización de la Opportunity establece `Case__c` automáticamente.
  Un número de proceso introducido manualmente se resuelve en Salesforce como
  alternativa.
- Los números de proceso del cliente aparecen en las cabeceras de exportación
  junto con el número de cliente.
- Los números de proceso modificados manualmente se validan; los clientes que
  faltan se importan y los clientes diferentes solo se sustituyen tras confirmar.
- Las métricas de precios y necesidades del proyecto ahora tienen un espaciado
  claro respecto al área de trabajo.

## 1.5.92 - 16.12.2026

### Añadido

- La búsqueda de clientes de Salesforce ahora permite buscar por el número de
  proceso de cliente del objeto Case de Salesforce. La Cuenta vinculada se
  importa como cliente, por lo que también se pueden encontrar interesados sin
  número de cliente.
- Los proyectos pueden guardar un número de proceso de cliente y mostrarlo en
  la vista general y en los detalles del proyecto. Las importaciones y
  sincronizaciones de Opportunities toman el número del Case relacionado.

### Modificado

- La hoja de Excel `Druck ohne Rabatte` ahora se llama `Druck effektive Preise`,
  para dejar claro que contiene precios con descuento y no precios de lista.

## 1.5.91 - 13.12.2026

### Añadido

- Las notificaciones remotas pueden incluir varias acciones seguras, como
  enlaces HTTPS y la acción interna permitida para actualizar artículos desde
  Salesforce.

### Modificado

- La notificación de Año Nuevo se muestra regularmente del 01.01.2027 al
  31.01.2027.

## 1.5.90 - 13.12.2026

### Añadido

- Las notificaciones remotas de `notification/notification.json` pueden incluir
  titulo, mensaje, imagen y periodo de validez.
- Las notificaciones de periodo pueden mostrarse en cada inicio y ocultarse
  durante el resto del periodo mediante una casilla especifica del mensaje.
- Se configuraron los primeros mensajes remotos de Navidad y Ano Nuevo.

## 1.5.89 - 04.12.2026

### Corregido

- Las pantallas remotas RD96 ya no requieren Items de GridVis ni puesta en marcha.
- Los equipos UMG 811 se clasifican como puesta en marcha de tipo 1.
- Las pruebas de regresion mantienen el calculo existente de un Item por modulo MF8.

## 1.5.88 - 04.12.2026

### Añadido

- La lista de artículos de la estructura del proyecto se carga ahora por
  páginas, manteniendo la búsqueda en todo el catálogo.
- Un icono de información azul y redondo unifica la apertura de los detalles
  de los artículos en el árbol, la lista, los favoritos y la gestión de
  artículos.

### Cambiado

- El cambio de "Buscar en todos los datos del artículo" actualiza los
  resultados inmediatamente y la configuración se conserva por proyecto.
- La columna del número de artículo en la estructura tiene más espacio.
- La exportación GAEB indica ahora que todavía no ha sido verificada.

## 1.5.87 - 03.12.2026

### Corregido

- El plano general y las exportaciones generadas por el servidor utilizan ahora
  el logotipo GridVis claro en lugar de la imagen oscura predeterminada.

## 1.5.86 - 03.12.2026

### Corregido

- Los artÃ­culos de software GridVis Standard y Expert ya no generan una
  puesta en marcha aunque sus descripciones mencionen contadores de energÃ­a.
- Todos los paquetes GridVis utilizan ahora de forma uniforme el logotipo
  GridVis claro.
- Los contadores de energÃ­a, EMD y B21/B23/B24 cuentan ahora tambiÃ©n como un
  elemento GridVis.

## 1.5.85 - 02.12.2026

### Nuevo

- La vista ahora se llama “Calidad de tension / distribucion de corriente” y
  muestra las corrientes RMS resultantes de L1, L2, L3 y el neutro.
- El calculo de la corriente del neutro utiliza ahora la suma fasorial de la
  fundamental y de todos los armonicos introducidos, por lo que tambien incluye
  las corrientes fundamentales desequilibradas.
- Se proporcionan automaticamente seis perfiles estandar para transformadores,
  controladores LED y escenarios de desequilibrio.

### Mejorado

- Las corrientes fundamentales se pueden introducir por separado para L1, L2 y
  L3. Los campos y la indicacion se ocultan cuando se desactiva esta opcion.
- Los perfiles estandar se agrupan en una seccion desplegable y se pueden
  restaurar con “Restablecer estandares”.
- Los perfiles propios se pueden eliminar con “×”; los perfiles estandar quedan
  protegidos. Al seleccionar un perfil estandar, la seccion permanece abierta.

## 1.5.84 - 02.12.2026

### Nuevo

- Los nuevos calculos de calidad de tension comienzan con 630 kVA, 400 V,
  15 % de tension de cortocircuito y el tercer armonico al 5 %.

### Mejorado

- Los nuevos armonicos utilizan por defecto valores relativos en % de la
  corriente fundamental I₁. Los valores absolutos en A se utilizan directamente;
  los porcentajes se calculan a partir de I₁ y cambian la forma de onda cuando
  cambia I₁.
- Las etiquetas y explicaciones de la corriente fundamental, la corriente
  armonica y su parte estan ahora completamente escritas. El indice de I₁ se
  muestra claramente.

## 1.5.83 - 02.12.2026

### Nuevo

- FAQ y datos tecnicos ahora incluye una pestana de calidad de tension con
  calculos trifasicos del transformador para corriente nominal, corriente de
  cortocircuito e impedancia del transformador.
- Los calculos de transformadores se pueden crear, cargar y duplicar con
  Guardar como en el perfil de base de datos local activo. Los calculos
  existentes se guardan automaticamente.
- Las corrientes armonicas se pueden mantener por orden como valores absolutos
  en A o relativos a la corriente fundamental I₁. Las nuevas filas seleccionan
  el siguiente orden impar libre desde 3; los ordenes pares siguen disponibles
  para introducirlos manualmente.
- La tension resultante se puede mostrar como diagrama de barras o forma de
  onda con una senal sinusoidal ideal para comparar.

### Mejorado

- Los diagramas conservan ahora su proporcion en ventanas muy anchas, por lo
  que las barras y las etiquetas ya no se deforman.

## 1.5.82 - 23.11.2026

### Corregido

- El botón para eliminar del editor de fuentes ahora se muestra claramente y
  queda centrado junto a su fila de fuente.

## 1.5.81 - 23.11.2026

### Nuevo

- Las fuentes de FAQ y datos técnicos ahora se pueden mantener con un texto
  mostrado y un enlace separados. Sin texto mostrado se muestra el propio enlace;
  sin enlace, el texto se mantiene como texto normal.

### Mejorado

- Las fuentes de texto y las URL existentes siguen siendo compatibles. Las
  fuentes enlazadas se muestran como enlaces externos seguros en las vistas
  activas y archivadas.

## 1.5.80 - 23.11.2026

### Nuevo

- Las celdas de comparación se pueden editar directamente después de confirmar.
  Para características ausentes, el editor se abre con el artículo y la
  característica ya rellenados.
- El libro de Excel registra `Tipo de cambio` y `Modificado por` para las filas
  nuevas, editadas y archivadas de FAQ/datos técnicos.

### Corregido

- Las ediciones paralelas desde varias pestañas también detectan ahora cambios
  de Salesforce cuando la segunda pestaña no modificó ningún campo local. En
  ese caso la versión de Salesforce queda preseleccionada y no se sobrescribe
  silenciosamente con una vista antigua.
- Los datos técnicos siguen sin mostrar la etiqueta `Nuevo` en la aplicación.

## 1.5.79 - 22.11.2026

### Corregido

- La selección confirmada de «Usar mi cambio» en el diálogo de conflictos se
  aplica ahora directamente y no vuelve a mostrarse como conflicto.
- Las notas de versión se guardan para el primer inicio de la nueva versión y
  se muestran una vez después del reinicio. El navegador se abre únicamente
  después de que la nueva aplicación se haya iniciado correctamente.

## 1.5.78 - 22.11.2026

### Corregido

- La combinación de FAQ conserva ahora también el estado de referencia cargado
  al abrir el editor durante la escritura real del libro. Un guardado posterior
  desde una ventana antigua ya no sobrescribe cambios de Salesforce cuando ese
  campo no fue modificado en la ventana antigua.

## 1.5.77 - 22.11.2026

### Corregido

- Los guardados paralelos utilizan ahora siempre el estado actual de Salesforce
  como base de combinación, incluso si la marca de tiempo del archivo no cambia
  durante modificaciones muy rápidas. Los cambios en otras preguntas o campos
  ya no se sobrescriben con una vista antigua del navegador.

## 1.5.76 - 22.11.2026

### Nuevo

- Parche de prueba para verificar la visualización de las notas de versión en
  el diálogo de actualización. Los cambios se muestran antes de la descarga y
  antes del reinicio.

## 1.5.75 - 22.11.2026

### Nuevo

- Las preguntas frecuentes y los datos técnicos se pueden editar, crear,
  archivar y restaurar. La hoja de archivo se crea automáticamente cuando es
  necesaria y se vuelve a guardar en Salesforce.
- Los valores múltiples, como números de artículo, dispositivos, términos de
  búsqueda y fuentes, se gestionan como chips en el editor.
- Los cambios paralelos en campos diferentes se combinan automáticamente. Solo
  las modificaciones realmente solapadas muestran una comparación entre la
  versión local y la de Salesforce.
- El libro de Excel guarda ahora las marcas de tiempo de creación y última
  modificación por fila; los archivos antiguos siguen siendo compatibles.
- Las actualizaciones disponibles muestran ahora las notas de versión en el
  diálogo de actualización.

### Mejorado

- Las preguntas frecuentes se ordenan por la última modificación y las nuevas
  reciben la etiqueta «Nuevo» durante cuatro semanas.
- Los datos técnicos muestran también el nombre del artículo y conservan el
  tipo de dispositivo original de Excel.
- Las fuentes también se muestran como chips en las características técnicas.
- El cálculo de renovación de elementos GridVis tiene en cuenta la cantidad de
  elementos del paquete de renovación.

## 1.5.74 - 20.11.2026

### Mejorado

- La búsqueda de artículos ahora incluye mensajes de estado, fechas de
  discontinuación y el texto visible de los paneles de estado.
- Los símbolos de estado de Salesforce conservan la información detallada del
  ciclo de vida y del canal de distribución para mostrarla y buscarla.

## 1.5.73 - 20.11.2026

### Mejorado

- Los articulos aprobados ahora muestran solo la insignia SF verde; las
  advertencias usan una insignia amarilla o roja y el panel correspondiente.
- Las imagenes de articulo ausentes siguen reservando su espacio, pero ya no
  muestran un marcador blanco visible.

## 1.5.72 - 20.11.2026

### Corregido

- Los articulos de Salesforce con estado de ventas `✅` o estado de material
  `Serie` ahora se reconocen correctamente como aprobados para la venta.

## 1.5.71 - 20.11.2026

### Nuevo

- El estado de ventas de Salesforce y la fecha de discontinuacion se importan
  con los articulos y se muestran en la lista con un icono de advertencia.
- La advertencia tambien aparece en proyectos, favoritos y comparaciones
  tecnicas.

### Corregido

- Las fechas de discontinuacion de los campos de validez de material y canal
  de distribucion ahora se guardan al actualizar articulos existentes.

## 1.5.70 - 19.11.2026

### Nuevo

- Las imagenes de producto de `MIME_Produktbild WEB_Dateiname` se muestran
  ahora en la lista de articulos y en los proyectos.
- Las imagenes identicas se comparten para mantener el instalador mas pequeno.

### Corregido

- Los folletos y otros articulos documentales ya no heredan automaticamente
  una imagen de la familia de productos.

## 1.5.69 - 17.11.2026

### Corregido

- El archivo de proyecto ProjectBuilder transferido a Salesforce ahora también
  incluye etiquetas, reglas de herencia, etiquetas ocultas y colores
  individuales de los elementos.

## 1.5.68 - 17.11.2026

### Corregido

- El plano general transferido a Salesforce ahora utiliza las mismas páginas
  actuales de resumen general y del edificio que la vista de impresión local.

## 1.5.67 - 17.11.2026

### Mejorado

- El resumen general agrupa muchos edificios en páginas compactas con hasta
  diez edificios por página.
- Ahora aparece un resumen compacto del edificio antes de las páginas de
  distribución y campo; las páginas de detalle muestran la ruta estructural
  completa.

## 1.5.66 - 17.11.2026

### Corregido

- La acción para cerrar sesión solo se muestra cuando Salesforce está
  disponible y la sesión es válida. ProjectBuilder sigue funcionando localmente
  sin conexión.
- Un token de Salesforce caducado vuelve a mostrar la pantalla normal de inicio
  de sesión.
- Una confirmación avisa de que la aplicación no estará disponible sin conexión
  después de cerrar sesión.

## 1.5.65 - 17.11.2026

### Nuevo

- Cada elemento del árbol de proyectos puede tener ahora un color individual
  para el plano general; los elementos secundarios permanecen independientes.
- Los colores se pueden copiar y pegar directamente como valores hexadecimales
  y los iconos del árbol usan el color efectivo.

### Mejorado

- El árbol de proyectos ofrece ahora las acciones **Contraer todo** y
  **Expandir todo**.
- Los planos generales grandes usan varias columnas para mantener compactos
  muchos edificios.
- Los cambios de color se muestran inmediatamente después de guardar, sin
  pulsar F5.

## 1.5.64 - 17.11.2026

### Mejorado

- La acción de Salesforce en el encabezado solo se muestra cuando existe una
  sesión local activa; la tarjeta central de inicio de sesión sigue siendo el
  acceso para usuarios no autenticados.
- El encabezado se adapta a ventanas de Electron más pequeñas para que el
  estado de Salesforce, el cierre de sesión y el selector de idioma no se
  superpongan.

## 1.5.63 - 16.11.2026

### Mejorado

- El inicio de sesión local de ProjectBuilder ahora se comparte entre Electron
  y el navegador externo. Un solo inicio de sesión desbloquea ambas aplicaciones.
- Varias cookies de sesión locales pueden permanecer válidas al mismo tiempo;
  iniciar sesión en una aplicación ya no bloquea la otra.

## 1.5.62 - 16.11.2026

### Corregido

- El registro de cambios ahora se abre correctamente desde el pie de página
  en lugar de dejar visible la vista anterior.
- La navegación gestiona correctamente las vistas sin un elemento principal
  activo en el menú.

## 1.5.61 - 16.11.2026

### Corregido

- El módulo **96-RCM-E** ya no requiere un elemento IBN/GridVis.
- Las etiquetas del plano general se muestran completas y se actualizan
  inmediatamente después de sustituir un artículo.
- La vista de impresión del plano general incluye ahora el logotipo de Janitza
  y elimina el borde de página no deseado.
- Los nombres de archivo de las exportaciones de Excel conservan correctamente
  las diéresis, como `ü`.

## 1.5.60 - 16.11.2026

### Nuevo

- **FAQ y datos técnicos** puede comprobar e importar automáticamente una
  versión más reciente de `FAQ-und-Technische-Daten` desde la oportunidad fija
  de Salesforce **FAQ und Technik** bajo **Janitza Technik Account**.
- También está disponible la acción manual **Actualizar desde Salesforce**.

### Corregido

- Los mensajes de estado y error de **FAQ y datos técnicos** aparecen ahora en
  una fila propia encima de la lista.

## 1.5.59 - 15.11.2026

### Nuevo

- **FAQ & Technik** ahora incluye una comparación para todos los artículos,
  incluidos los transformadores de corriente y los artículos sin datos técnicos.
- Los artículos seleccionados se muestran como chips que se pueden quitar; al
  pasar el ratón se muestra la tarjeta de detalles de artículo de la vista de proyecto.
- Las tablas de comparación se pueden copiar al portapapeles como datos separados por tabuladores.

### Mejorado

- Las filas técnicas de Excel con varios números de artículo se asignan
  automáticamente a cada artículo durante la importación.

## 1.5.58 - 14.11.2026

### Mejorado

- Las filas de artículos son transparentes de forma predeterminada y heredan
  el color de fondo de la tarjeta de campo o punto de medición superior.
- Los colores propios de los artículos siguen disponibles en **Colores de
  niveles**; los valores transparentes se conservan correctamente al restaurar
  y guardar.

## 1.5.57 - 14.11.2026

### Mejorado

- El plano general utiliza ahora una paleta de acentos más viva pero apagada
  para total, edificio, distribución, campo, punto de medición y artículo.
- El diálogo **Colores de niveles** sigue el orden de arriba abajo e incluye
  también **Total** y **Artículo**.
- Las etiquetas de artículos se muestran en columnas adaptativas a la izquierda
  o derecha sin desplazar hacia abajo las cantidades ni los números de artículo.

### Corregido

- El diálogo **Colores de niveles** se abre de forma fiable al hacer clic y
  aparece por encima del plano general.

## 1.5.56 - 14.11.2026

### Cambiado

- **FAQ y datos técnicos** ahora utiliza únicamente la importación manual normal
  de Excel.
- Se eliminaron la gestión innecesaria de ubicaciones de archivos/SharePoint/
  OneDrive y la carga automática al abrir esta sección.
- La configuración está agrupada en las áreas separadas **Perfiles de base de
  datos** e **Inicio de la aplicación**.

## 1.5.55 - 13.11.2026

### Nuevo

- Nueva sección **GridVis-Items** con tres calculadoras AZR/ítems para ampliar
  licencias, renovar con otra cantidad de ítems y reactivar ítems aparcados. La
  ampliación AZR permite seleccionar 1 o 3 años; internamente un año equivale a
  365 días.
- Nueva sección **FAQ y datos técnicos** para buscar preguntas frecuentes y
  datos estructurados de dispositivos. Ambos conjuntos se pueden importar desde
  una misma Excel con las hojas `FAQ` y `Technische Daten` y se incluyen en las
  copias de seguridad.
- La exportación de proyectos a Excel incluye ahora una hoja con formato
  **Inbetriebnahme**, con información del proyecto, logotipo Janitza y datos de
  los puntos de medida derivados de la estructura.

### Cambiado

- La comprobación de Salesforce al iniciar se ejecuta opcionalmente en segundo
  plano y no bloquea el inicio local/sin conexión. El inicio de sesión de
  Salesforce también protege la sesión local de ProjectBuilder.
- Las filas vacías preparadas de FAQ/datos técnicos con `Aktiv = Ja` se ignoran
  durante la importación si sus campos de contenido están vacíos.

## 1.5.54 - 13.11.2026

### Corregido

- Los contadores EMD ahora se clasifican como puesta en marcha de tipo 5.

## 1.5.53 - 12.11.2026

### Nuevo

- Los nodos de la estructura pueden tener varias etiquetas de colores. Las
  plantillas reutilizables se pueden crear, reemplazar, eliminar y aplicar
  directamente desde el menu de tres puntos.
- Las etiquetas se pueden heredar a los nodos inferiores y a los articulos.
  La herencia se puede desactivar por nivel y se pueden ocultar etiquetas
  heredadas individuales. Los articulos no continuan la herencia.
- Las etiquetas de articulo aparecen en el arbol del proyecto, el plano de
  resumen y las paginas de detalle. Las reglas tambien se conservan en archivos
  de proyecto, duplicados y documentos Salesforce generados en el servidor.

### Mejorado

- Las etiquetas heredadas se distinguen visualmente de las etiquetas locales.

## 1.5.52 - 12.11.2026

### Corregido

- Los módulos CON y de comunicación, como `Modul 800-CON-RJ45`, ya no se
  cuentan incorrectamente como puestas en marcha necesarias de tipo 2.

## 1.5.51 - 12.11.2026

### Nuevo

- Los artículos de la estructura del proyecto muestran ahora el tipo de puesta
  en marcha asignado junto al indicador de ítems de GridVis. UMG 800 se clasifica
  como tipo 1 y los módulos como tipo 2.
- La cabecera del proyecto muestra claramente las cantidades necesarias,
  separadas por los tipos 1 a 5.

## 1.5.50 - 12.11.2026

### Corregido

- Al enviar y cargar proyectos con Salesforce, la pantalla de carga compartida
  vuelve a mostrarse correctamente con el logotipo de Janitza, el indicador de
  progreso y el mensaje recurrente.

## 1.5.49 - 12.11.2026

### Mejorado

- El arrastrar y soltar en la estructura del proyecto muestra ahora un borde
  verde para colocar un elemento como subnivel y una línea azul para insertarlo
  antes o después en el mismo nivel.

### Corregido

- El orden de los niveles de posición y de los demás nodos de la estructura se
  mantiene después de ordenar y realizar cambios posteriores en los campos.
- Las imágenes y los archivos del proyecto se abren ahora únicamente en una
  pestaña nueva; la pestaña actual permanece sin cambios.

## 1.5.48 - 12.11.2026

### Nuevo

- Se pueden crear, cambiar, duplicar y eliminar varios perfiles de base de
  datos separados, excepto el perfil estándar y el activo. Los archivos de
  proyecto y las copias automáticas se mantienen separados por perfil.
- Las listas de clientes y proyectos se pueden vaciar por completo. Vaciar los
  clientes elimina sus registros y deja los proyectos sin cliente asignado;
  vaciar los proyectos elimina también su estructura, enlaces de Salesforce y
  archivos de proyecto.

### Mejorado

- La lista de artículos carga ahora 100 artículos por página, por lo que las
  listas de precios grandes siguen siendo rápidas. Las páginas de clientes y
  proyectos ya no cargan todo el catálogo durante la navegación normal.
- El guardado automático de clientes continúa en segundo plano al cambiar de
  página.
- Las acciones de Salesforce y la importación de listas de precios comparten
  una pantalla de carga con el logotipo de Janitza, “We love UMG” y “Coming
  soon”.
- Los niveles de posición, artículos y puntos de medición se pueden crear
  directamente en los niveles permitidos de la estructura y ordenar mediante
  arrastrar y soltar. El plano general incluye vistas adicionales de las
  distribuciones.

### Nota

- Los archivos de proyecto exportan números de artículo y datos de posición,
  pero no los datos maestros completos de los artículos. Por eso, los artículos
  deben existir en el perfil de base de datos activo antes de importar; los
  números que faltan se muestran y la importación se detiene.

## 1.5.47 - 10.11.2026

### Mejorado

- La opcion de inicio en el navegador ahora esta claramente disponible en
  "Configuracion > Inicio de la aplicacion".
- El puerto local del pie de pagina de Electron ahora es un enlace y abre la
  aplicacion en el navegador predeterminado.

## 1.5.46 - 09.11.2026

### Corregido

- Los proyectos se pueden eliminar de forma fiable de nuevo. La transacción
  de eliminación utiliza una única conexión SQLite y también elimina los
  enlaces de Salesforce relacionados.
- El botón de eliminación está visible directamente en la cabecera del
  detalle del proyecto y los errores se muestran claramente.
- La lista de proyectos del cliente se vuelve a cargar tras los cambios para
  que los proyectos eliminados no permanezcan como filas obsoletas.

## 1.5.45 - 06.11.2026

### Mejorado

- La wiki de GitHub ahora está disponible directamente desde el pie de página
  de la aplicación.
- La documentación en línea ahora incluye páginas de funciones y un plan de
  capturas de pantalla para ProjectBuilder.

## 1.5.44 - 29.10.2026

### Nuevo

- Los proyectos ahora incluyen una pestaña "Datos / imágenes" para archivos e
  imágenes relacionados con el proyecto. Los archivos se pueden añadir,
  previsualizar, abrir, descargar, renombrar y eliminar mediante selección o
  arrastrar y soltar.
- Se admiten todos los tipos de archivo hasta 100 MB por archivo. Las imágenes,
  los PDF y los archivos de texto, audio y vídeo tienen vista previa directa.
- El diálogo de envío a Salesforce incluye ahora una selección independiente de
  "Archivos del proyecto". La selección se guarda por proyecto y los archivos
  eliminados se quitan automáticamente de la selección guardada.

## 1.5.43 - 05.10.2026

### Nuevo

- El formulario de clientes ahora admite todos los grupos de precios del nuevo
  modelo, incluidos PG13, PG15, PG16 y PG17. Los campos de descuento vacíos se
  muestran y guardan como 0 %.
- Las etiquetas de PG incluyen descripciones breves y localizadas en alemán,
  inglés y español.

### Mejorado

- Las posiciones históricas de Opportunities y ofertas ya no se utilizan para
  calcular descuentos de clientes mientras no estén disponibles los nuevos
  campos de Salesforce.
- Las importaciones de clientes desde Salesforce solo sobrescriben los grupos
  de descuento con valores realmente recibidos; los campos ausentes conservan
  los valores existentes.
- La selección de grupos, la base de datos, las copias de seguridad y el
  cálculo de precios de proyectos incluyen ahora los nuevos grupos. Los campos
  de descuento permanecen alineados en una cuadrícula compacta y fija.

## 1.5.42 - 02.10.2026

### Corregido

- Los favoritos se pueden volver a ordenar directamente entre las tarjetas y
  debajo de una fila mediante arrastrar y soltar. Los espacios de la cuadrícula
  ahora aceptan el destino sin mostrar el cursor de destino no válido.

## 1.5.41 - 02.10.2026

### Corregido

- El cambio de artículos mediante arrastrar y soltar funciona ahora de forma
  fiable en el modo de intercambio entre favoritos, búsqueda y posiciones del
  proyecto en ambas direcciones.

## 1.5.40 - 02.10.2026

### Corregido

- Los favoritos se pueden volver a ordenar verticalmente mediante arrastrar y
  soltar, también cuando se muestran en varias columnas de la cuadrícula.

## 1.5.39 - 02.10.2026

### Mejorado

- Los articulos se pueden insertar en una posicion exacta mediante arrastrar y
  soltar o sustituir directamente con el modo de intercambio activado.
- Los articulos se pueden arrastrar desde la estructura del proyecto al area
  de articulos para eliminarlos sin abrir el menu de tres puntos.
- Las tarjetas de informacion estan disponibles tambien para favoritos y
  resultados de busqueda y se colocan junto al puntero del raton.

### Corregido

- Los precios especiales se incluyen en el descuento del resumen del proyecto
  y no reciben un descuento de proyecto adicional.
- Los precios especiales y descuentos especificos se transfieren como precios
  concretos de posicion durante la sincronizacion con Salesforce.
- Las posiciones de Salesforce con condiciones especiales distintas ya no se
  agrupan en una sola posicion.

## 1.5.38 - 01.10.2026

### Nuevo

- Ahora se pueden cambiar los números de artículo desde el menú de tres puntos de la estructura del proyecto.
- Las posiciones admiten un descuento especial específico o un precio fijo por unidad.
- PG14 es ahora un grupo de descuento válido; PG2, PG9 y PG10 ya no se utilizan.

### Mejorado

- El plano general muestra con más claridad las conexiones de los puntos de medida y los textos largos.
- Los archivos del plano general en Salesforce utilizan el nombre del proyecto; el archivo técnico del proyecto conserva su nombre fijo.
- «Mostrar siempre el descuento adicional» está activado por defecto en proyectos nuevos o aún no configurados y recuerda una desactivación intencionada.
- Las sincronizaciones con Salesforce reintentan automáticamente los bloqueos temporales de registros.

### Corregido

- Los descuentos de clientes ya no se sobrescriben por un guardado automático retrasado al navegar.
- Los números de cliente vacíos ya no provocan un error de restricción única durante el guardado automático.
- Las Opportunities y ofertas de Salesforce creadas antes de una sincronización incompleta ahora también se muestran.

## 1.5.37 - 28.09.2026

## 1.5.37 - 28.09.2026

### Mejorado

- La carcasa de la aplicación inspirada en GridVis ahora tiene un pie fijo con un enlace visible al registro de cambios, un enlace de Janitza según el idioma, la versión y el estado de actualización.
- El encabezado ahora muestra Janitza, Project Builder y el icono de proyecto utilizado por la navegación principal en una misma línea de marca.
- Las listas de clientes, proyectos y artículos utilizan ahora tamaños coherentes para los encabezados y los encabezados de tabla.

### Corregido

- Se eliminó la franja azul decorativa sobre los indicadores de la sección «Año actual».
- La sección Info anterior se eliminó de la navegación desplegable sin perder el acceso a la versión, el registro de cambios ni el estado de actualización.

## 1.5.36 - 27.09.2026

### Nuevo

- ProjectBuilder utiliza ahora un símbolo unificado basado en la J blanca de Janitza con un distintivo de proyecto integrado para Electron, Windows y el favicon.

### Mejorado

- Las vistas de clientes, proyectos, artículos y ventas siguen ahora un diseño común inspirado en GridVis, con espacio de trabajo gris, áreas de contenido blancas, encabezados azul oscuro, pestañas contiguas y controles angulares uniformes.
- La estructura del proyecto, los favoritos, la búsqueda de artículos, la exportación, los proyectos del cliente y el desarrollo comercial están organizados con tablas y secciones coherentes.
- Las listas principales se sitúan ahora con un margen uniforme sobre el espacio de trabajo gris, manteniendo visible el contraste de GridVis en los cuatro lados.
- Las vistas de detalle de clientes utilizan ahora un margen gris exterior claramente visible para alinear los encabezados y el contenido como un solo diseño.
- La vista de desarrollo comercial vuelve a tener un marco exterior propio alrededor de toda la sección.
- Ahora también hay el mismo espacio gris entre el encabezado del desarrollo comercial y la sección del año actual que entre las demás secciones.
- Copias de seguridad y restauración, así como Apariencia, utilizan ahora también el espacio de trabajo gris común, áreas blancas y encabezados azul oscuro.
- Se eliminaron los marcos exteriores antiguos de las listas principales; el espacio de trabajo gris separa las áreas y se conservan las divisiones funcionales de tablas y columnas.

### Corregido

- Electron utiliza ahora de forma fiable la URL del servidor capturada al iniciarse, incluso cuando el puerto preferido está ocupado y se selecciona automáticamente un puerto alternativo libre.
- El favicon del navegador se carga ahora directamente desde el `icon.png` central y se muestra de forma fiable en Chromium.

## 1.5.35 - 21.09.2026

### Mejorado

- El contador de GridVis ahora aparece a la derecha de la fila del artículo, justo antes del menú de tres puntos.

## 1.5.34 - 21.09.2026

### Mejorado

- Los transformadores CT-AC RCM y el módulo 800-CON ahora tienen 0 ítems GridVis por defecto.
- Los artículos que requieren GridVis muestran un contador compacto con el total de la posición en el árbol del proyecto.

## 1.5.33 - 21.09.2026

### Mejorado

- La detección de dispositivos ahora reconoce modelos con sufijos de letras, como RCM202AB y UMG 96RM-E.

## 1.5.32 - 21.09.2026

### Mejorado

- Las sugerencias automáticas reconocen UMG, RCM y RogoTrand como dispositivos. Los artículos CT, RogoTrans y las bobinas Rogowski se sugieren como transformadores/sensores; los artículos sin una coincidencia clara quedan sin asignar.

## 1.5.31 - 21.09.2026

### Mejorado

- Los artículos ya no se clasifican como dispositivos únicamente por contener UMG, RCM o Rogo en el nombre. Los dispositivos deben asignarse manualmente; los artículos sin una coincidencia automática clara quedan sin asignar.

## 1.5.30 - 21.09.2026

### Mejorado

- La lista de artículos mantiene columnas legibles en pantallas grandes. En ventanas estrechas, las filas se muestran como tarjetas y la cabecera reorganiza el buscador y las acciones de forma adaptable.

## 1.5.29 - 21.09.2026

### Mejorado

- Los artículos reciben una categoría sugerida: dispositivo, transformador de corriente/sensor, accesorio/componente u otros. La categoría puede cambiarse en la lista de artículos y se conserva durante las importaciones.
- La clasificación de dispositivos utiliza la categoría guardada. CT24 se clasifica automáticamente como transformador de corriente, no como dispositivo.

## 1.5.28 - 21.09.2026

### Nuevo

- La página de ventas muestra los cinco artículos más comprados del año actual y de los últimos diez años. Un menú permite alternar entre dispositivos y todos los artículos; CT24 queda excluido de la vista de dispositivos.

## 1.5.27 - 18.09.2026

### Nuevo

- La vista general de proyectos ofrece ahora un menú de acciones ampliable con eliminar y acciones directas de Salesforce para enviar y cargar.
- La duplicación directa sigue disponible como acción rápida visible.

## 1.5.26 - 17.09.2026

### Mejorado

- El resumen de ventas presenta ahora las métricas, el resumen de diez años y la evolución de pedidos en secciones claramente separadas.
- La evolución de pedidos utiliza el ancho disponible y un área de gráfico más grande.
- El diseño se adapta a pantallas pequeñas y sigue optimizado para la exportación a PDF.

## 1.5.25 - 17.09.2026

### Nuevo

- El resumen de clientes muestra el propietario de la cuenta de Salesforce directamente después del nombre del cliente.

### Mejorado

- Los propietarios de cuenta se importan desde Salesforce y se pueden filtrar mediante la búsqueda de clientes y ordenar con el encabezado de la columna.

## 1.5.24 - 17.09.2026

### Nuevo

- La búsqueda de artículos de un proyecto puede buscar opcionalmente en todos los datos disponibles, en lugar de limitarse al número y al nombre del artículo.

### Mejorado

- Todas las columnas del resumen de clientes pueden ordenarse de forma ascendente o descendente.
- Las entradas de navegación Clientes y Proyectos siguen siendo accesos claramente clicables a sus páginas principales desde las vistas de detalle.

### Corregido

- El enlace directo a Salesforce vuelve a mostrarse para los clientes vinculados.
- Los descuentos de clientes también se calculan a partir de posiciones históricas de oportunidades de Salesforce que solo contienen el precio de lista y de venta, sin un descuento base separado.

## 1.5.23 - 16.09.2026

### Mejorado

- Los pedidos históricos de Salesforce se completan de forma fiable a partir de las posiciones netas reales, sin utilizar precios de lista.
- Los pedidos sin posiciones y los pedidos con un importe neto de cero se consideran completos y ya no bloquean las comparaciones anuales ni los promedios históricos.
- Para los años realmente incompletos, el resumen de ventas muestra claramente el total parcial conocido, la cobertura de datos y los números de pedido afectados.

## 1.5.22 - 16.09.2026

### Mejorado

- El resumen de ventas sigue utilizando los importes reales de pedido disponibles y completa de forma eficiente los importes de cabecera ausentes a partir de posiciones netas de pedido completamente disponibles.
- Los años con importes incompletos muestran su cobertura de datos y se excluyen de los cálculos de promedio, evolución y gráfico.

## 1.5.21 - 16.09.2026

### Mejorado

- Las sesiones de Salesforce ausentes o caducadas ofrecen ahora iniciar sesión directamente desde todas las acciones de Salesforce y vuelven a intentar automáticamente la operación original.
- La importación de clientes sigue disponible cuando solo los datos opcionales de descuentos no están disponibles debido a un mantenimiento temporal; se conservan los descuentos locales existentes.

### Corregido

- Las páginas HTML de mantenimiento de servicios externos ya no se muestran sin filtrar en el diálogo de clientes de Salesforce.

## 1.5.20 - 16.09.2026

### Nuevo

- Los proyectos vinculados pueden cargarse directamente desde el proyecto abierto utilizando el archivo de ProjectBuilder más reciente de su oportunidad de Salesforce. Se solicita confirmación antes de sustituir por completo el proyecto local.

### Mejorado

- Las acciones de Salesforce se muestran de forma uniforme una junto a otra en el área de exportación: «Enviar a Salesforce» a la izquierda y «Cargar desde Salesforce» a la derecha.

## 1.5.19 - 15.09.2026

### Nuevo

- Los proyectos pueden exportarse e importarse como archivos independientes `.projectbuilder.json`.
- Los envíos a Salesforce pueden adjuntar opcionalmente el archivo completo del proyecto a la oportunidad. La opción está activa de forma predeterminada, se guarda por proyecto y los envíos posteriores crean versiones del archivo.
- Los proyectos pueden restaurarse directamente desde el archivo de ProjectBuilder más reciente de una oportunidad de Salesforce. Los clientes locales que falten se importan desde Salesforce.

### Mejorado

- La importación de proyectos permite elegir entre «Desde archivo» y «Desde Salesforce». Se eliminó la importación heredada desde Excel y las nuevas exportaciones de Excel ya no contienen una hoja técnica de importación.
- Los vínculos de Salesforce se administran por proyecto y cliente. Al cambiar de cliente se utiliza otra oportunidad y, al volver al cliente original, puede reutilizarse la oportunidad anterior.
- El área de exportación organiza claramente cuatro acciones de documentos y destaca el envío a Salesforce como acción final.

## 1.5.18 - 15.09.2026

### Nuevo

- Al importar o actualizar clientes de Salesforce, se recuperan los descuentos disponibles de PG1 a PG8 a partir de las posiciones de oportunidad calculadas de forma inequívoca más recientes. Los grupos sin una coincidencia fiable permanecen sin cambios.

## 1.5.17 - 15.09.2026

### Mejorado

- Las importaciones de listas de precios de Salesforce ahora asignan automáticamente los grupos de precios de las líneas de distribución de la organización de ventas 1100 y el canal 10 a PG1–PG8.
- Los grupos de descuento pueden modificarse o eliminarse manualmente en la vista de artículos; las asignaciones manuales se conservan en futuras importaciones de Salesforce y se incluyen en las copias de seguridad.

## 1.5.16 - 15.09.2026

### Corregido

- Los descuentos del cliente se transfieren a Salesforce como descuentos base en lugar de descuentos adicionales y se muestran correctamente en el PDF de la oferta cuando está activada su visualización.
- Las ofertas ya sincronizadas se desvinculan de forma controlada antes de actualizarlas y se vuelven a sincronizar con todas las posiciones actualizadas.

### Mejorado

- “Mostrar descuento”, “Mostrar siempre el descuento adicional” y “Exportar oferta” pueden seleccionarse por separado y se guardan de forma permanente para cada proyecto.

## 1.5.15 - 15.09.2026

### Mejorado

- Al enviar ofertas a Salesforce, se puede seleccionar el código fiscal aplicable; Salesforce calcula a partir de él el porcentaje y el importe del impuesto.
- ProjectBuilder copia las funciones de interlocutor, las direcciones de facturación y envío y el idioma desde la cuenta de Salesforce.
- El grupo de clientes, la lista de precios, las condiciones de pago, los Incoterms y las condiciones de envío se copian de los datos del área de ventas de SAP para la organización de ventas 1100 y el canal de distribución 10.
- La condición del plazo de entrega se completa con el valor de Salesforce “after receipt of order”.

## 1.5.14 - 15.09.2026
### Corregido
- Los descuentos de grupos de precios específicos del cliente vuelven a cargarse correctamente en los proyectos y se aplican al cálculo de precios.
- Los proyectos vacíos vuelven a mostrar 0 elementos GridVis necesarios en lugar de 1.
- Al enviar una oferta a Salesforce se puede seleccionar «Mostrar descuento»; se transfiere el código del país de facturación para que Salesforce calcule correctamente «Exportar oferta» para clientes extranjeros y lo muestre como vista previa automática.

## 1.5.13 - 15.09.2026
### Nuevo
- El análisis de ventas específico del cliente se puede exportar como un archivo PDF completo en la aplicación de escritorio.
- Una nueva página de configuración ofrece un puerto local preferido y un modo de navegador que abre ProjectBuilder en el navegador predeterminado después de comprobar las actualizaciones y minimiza Electron.
- La vista del proyecto se divide en Datos del proyecto, Estructura del proyecto y Exportar.

### Mejorado
- Si el puerto preferido está ocupado, ProjectBuilder se inicia automáticamente en un puerto disponible; el puerto realmente utilizado aparece en la navegación y la configuración.
- Las pestañas de clientes y proyectos permanecen accesibles al desplazarse y utilizan una transición visual uniforme hacia el contenido.
- La estructura del proyecto mantiene juntos el árbol, los favoritos, la búsqueda y la lista de artículos en un único espacio de trabajo.
- En el navegador se ocultan los botones internos duplicados de atrás y adelante; Electron utiliza flechas de navegación más claras.
- La lista de precios, las copias de seguridad y la configuración están agrupadas claramente en la navegación inferior.

## 1.5.12 - 14.09.2026
### Nuevo
- La vista detallada del cliente se divide en las secciones General, Proyectos y Ventas.
- El resumen de ventas específico del cliente añade comparaciones de cinco años, valores medios de pedido y un gráfico de diez años etiquetado.

### Mejorado
- Los proyectos y los datos de ventas de Salesforce solo se cargan al abrir su pestaña y no se vuelven a consultar durante cambios normales de pestaña.
- Las secciones desplegadas y la pestaña activa del cliente se conservan al actualizar la vista.

## 1.5.11 - 14.09.2026
### Nuevo
- La vista del cliente muestra la entrada de pedidos de Salesforce de los últimos cinco años, incluida la cantidad de pedidos y la variación porcentual respecto al año anterior.
- “Más detalles” ofrece cinco años adicionales y un gráfico interactivo de diez años.
- Al pasar el puntero sobre los puntos del gráfico se muestran el año, la cantidad de pedidos, la entrada de pedidos y la variación interanual.

### Modificado
- El resumen de entrada de pedidos utiliza tarjetas compactas de dos líneas y distingue por color el crecimiento y la disminución.

## 1.5.10 - 14.09.2026
### Modificado
- El espaciado de las tarjetas del proyecto ahora coincide con la vista compacta del cliente.
- Las insignias de Salesforce y los botones de acción, así como los botones de edición de elementos GridVis y precios, están alineados de forma uniforme en la tabla de artículos.
- La tarjeta informativa del artículo permanece abierta al mover el puntero desde el texto de la posición hasta la tarjeta; el menú de posición sigue sin activarla.

### Mejorado
- Los datos del proyecto, cliente, estructura y artículos se cargan en paralelo. Los enlaces de Salesforce se añaden después y ya no bloquean el cambio de página.
- Solo se transfieren las posiciones del proyecto abierto. Los artículos de búsqueda no visibles y sus imágenes requieren considerablemente menos trabajo de diseño al redimensionar las columnas.

## 1.5.9 - 14.09.2026
### Modificado
- La tarjeta informativa del artículo ahora se abre solo sobre el área de texto y se cierra inmediatamente en el menú de posición, evitando que se superponga con la estela de la burbuja.

### Corregido
- Los cambios de cantidad en artículos recién añadidos ahora se registran y guardan correctamente sin tener que volver a abrir el proyecto.

## 1.5.8 - 14.09.2026
### Nuevo
- Los artículos añadidos muestran, tras una breve pausa, una tarjeta estructurada con los datos maestros, precios, descuentos, GridVis y texto largo disponibles.
- Una sutil estela de burbuja de pensamiento, alineada automáticamente, conecta visualmente la tarjeta informativa con la posición del artículo.

## 1.5.7 - 14.09.2026
### Modificado
- Se muestran nuevos iconos de producto para el módulo 800-MF8 y los transformadores CT-AC-RCM y CT24.
- Los cables CT24 y otros accesorios de transformadores vuelven a utilizar el icono predeterminado neutro.

## 1.5.6 - 14.09.2026
### Añadido
- El encabezado ahora incluye botones de retroceso y avance similares a los del navegador para recorrer las vistas visitadas. Las direcciones no disponibles se desactivan automáticamente.

## 1.5.5 - 14.09.2026
### Cambiado
- El formulario «Añadir proyecto» ahora utiliza un diseño compacto en una sola fila. El nombre del proyecto, el cliente, la descripción y el botón de guardar tienen una altura uniforme y se reorganizan de forma adaptable en ventanas pequeñas.

## 1.5.4 - 14.09.2026
### Nuevo
- Los proyectos se pueden crear directamente desde la vista del cliente y el cliente abierto se asigna automáticamente.
- La vista general de proyectos se puede ordenar de forma ascendente o descendente por nombre de proyecto y cliente mediante ratón o teclado. El orden se conserva durante la búsqueda.

### Modificado
- La vista del cliente utiliza espacios y campos más compactos para mostrar los proyectos asignados sin desplazamiento innecesario.
- La información adicional es plegable, permanece cerrada inicialmente si está vacía y crece con el contenido hasta una altura limitada.
- La vista del proyecto utiliza una tipografía compacta y uniforme. Los nombres largos se acortan de forma adaptable y el nombre completo permanece disponible como ayuda emergente.
- El nombre del proyecto, el cliente y el descuento utilizan la misma altura compacta que los datos maestros del cliente.

### Corregido
- Las reglas CSS del formulario de la vista general de proyectos ya no afectan a campos con los mismos identificadores dentro de un proyecto abierto.

## 1.5.3 - 14.09.2026
### Modificado
- Cuando una acción de Salesforce requiere iniciar sesión, el usuario puede conectarse directamente desde el aviso y la acción original se repite automáticamente.
- La detección del plazo de entrega reconoce más nombres de campo en alemán e inglés y valores de tiempo habituales.
- El plazo de entrega permanece visible en el diálogo de sincronización. La falta de acceso al campo o de valores seleccionables se explica en lugar de ocultar el campo.

## 1.5.2 - 14.09.2026
### Nuevo
- Los clientes, oportunidades y ofertas vinculados se pueden abrir directamente en Salesforce. Los enlaces solo aparecen para registros sincronizados correctamente que siguen existiendo en Salesforce.
- El diálogo de confirmación de Salesforce ofrece enlaces directos a la oportunidad y la oferta e incluye el número de oferta.

### Modificado
- La navegación izquierda es más estrecha y mantiene completamente visible «Importar lista de precios».
- La sincronización con Salesforce reutiliza metadatos almacenados, obtiene en paralelo los datos de ofertas nuevas y genera conjuntamente los documentos seleccionados para reducir la espera.

### Corregido
- Los guardados automáticos retardados conservan los valores de su vista original y ya no pueden vaciar datos de clientes ni asignaciones de proyectos al navegar mediante la búsqueda global.

## 1.5.1 - 13.09.2026
### Modificado
- Los elementos GridVis y los precios tienen columnas suficientemente anchas para mostrar los valores y botones de edición sin saltos de línea.
- El diálogo de sincronización con Salesforce es más ancho y denomina la opción GAEB «Pliego en GAEB».

## 1.5.0 - 13.09.2026
### Nuevo
- Los proyectos se pueden duplicar con toda su estructura y posiciones tanto desde la vista general de proyectos como desde la vista de un cliente abierto.
- La sincronización con Salesforce ofrece ajustes persistentes para el contacto, el plazo de entrega, la agrupación de artículos y el envío solo de la oportunidad o junto con una oferta.
- El plano general, Excel, el pliego en Word y GAEB pueden enviarse individualmente a la oportunidad; los reenvíos crean versiones y los archivos desmarcados se conservan.
- El plano general está seleccionado por defecto; GAEB usa por defecto una estimación de costes X82 con precios de lista.
- El plano general enviado a Salesforce es un PDF A4 horizontal completo con la primera página general y todas las páginas detalladas; muestra los precios descontados.
- El plano general en PDF utiliza los mismos nombres de nodos, rutas de estructura e imágenes de artículos que la vista del proyecto.

## 1.4.4 - 13.09.2026
### Corregido
- Se reutiliza el borrador sincronizado. Si la oferta sincronizada tiene otro estado, se crea un borrador nuevo; si no hay oferta sincronizada, se utiliza automáticamente el borrador más reciente.

## 1.4.3 - 13.09.2026
### Nuevo
- Si hay varios borradores de oferta en la oportunidad, se puede seleccionar por número la oferta que se sincronizará; si solo hay uno, se utiliza automáticamente.

### Corregido
- La eliminación de la última oferta utilizada ya no impide volver a sincronizar una oferta anterior que haya regresado al estado de borrador.
- El mensaje de éxito de la sincronización con Salesforce indica el número de oferta utilizado.

## 1.4.2 - 13.09.2026
### Nuevo
- Antes de transferir a Salesforce, se pueden seleccionar el contacto y el plazo de entrega entre los valores disponibles en Salesforce.

### Corregido
- Al cambiar a un nuevo borrador se desvincula correctamente la oferta sincronizada anteriormente; una oferta que vuelva a borrador puede reutilizarse.
- Los errores estructurados de Salesforce muestran su mensaje real en lugar de `[object Object]`.

## 1.4.1 - 13.09.2026
### Corregido
- Tras la transferencia a Salesforce, la oferta se establece ahora como oferta sincronizada de la oportunidad para que pueda enviarse a aprobación.

## 1.4.0 - 13.09.2026
### Nuevo
- Los proyectos pueden sincronizar sus posiciones de artículos regulares, opcionales y alternativos con Salesforce como oportunidad y oferta.
- La vista de artículos puede comprobar todos los números de artículo en la lista de precios activa de Salesforce y muestra la disponibilidad junto a cada número.
- Al vaciar la lista se pueden eliminar todos los artículos no utilizados mientras se protegen los artículos referenciados por proyectos.
- Los indicadores de disponibilidad de Salesforce se conservan tras reiniciar junto con la fecha de comprobación y las monedas; los artículos importados se marcan inmediatamente como disponibles.
- Al cambiar la lista de precios de Salesforce seleccionada se crean, cuando es necesario, una nueva oportunidad y una nueva oferta en lugar de modificar registros existentes con una lista incompatible.
- Los artículos activos pueden importarse directamente desde una lista de precios de Salesforce y en una moneda seleccionables.
- La interfaz alemana utiliza por defecto «Janitza Electronics (1100)» y EUR cuando no hay una selección guardada; una combinación elegida previamente en la interfaz inglesa o española se conserva al cambiar de idioma.
- Las importaciones de Salesforce y Excel combinan los artículos existentes por campo; los valores vacíos de Excel no eliminan datos y los textos detallados de Excel se conservan al actualizar desde Salesforce.
- La importación de Excel identifica claramente los precios vacíos y cero protegidos como ignorados en lugar de describirlos de forma ambigua como conservados.
- ProjectBuilder calcula y suma los ítems de GridVis necesarios para medidores y módulos. Los valores automáticos se guardan y pueden sobrescribirse por artículo.
- La vista del proyecto ofrece un acceso directo al cliente asignado debajo del nombre del proyecto.
### Modificado
- Los datos maestros de clientes y productos permanecen en modo de solo lectura; los productos de oportunidad y las posiciones de oferta se sincronizan mediante la lista de precios alemana de Janitza.
- Las ofertas en borrador se actualizan; si una oferta ya ha avanzado, se crea automáticamente un nuevo borrador.
- Las posiciones de oferta siguen el orden del resumen comercial de Excel y reciben una posición consecutiva en Salesforce.
- Los descuentos de cliente se guardan en los productos de oportunidad y se reflejan en el precio de venta de las posiciones; el descuento del proyecto se guarda por separado en la cabecera de la oferta.
- Las posiciones de Salesforce se transfieren por lotes, reduciendo considerablemente el número de solicitudes API.
- Las consultas independientes de Salesforce se ejecutan en paralelo y las ofertas sincronizadas utilizan la transferencia automática de posiciones a la oportunidad para reducir aún más las solicitudes API.
- El resumen del proyecto aprovecha el espacio horizontal y muestra por separado los ítems de GridVis necesarios.
- La búsqueda, los metadatos y las acciones de clientes permanecen compactos en ventanas pequeñas.
### Corregido
- Los accesorios CT24, transformadores de corriente pasivos, fuentes de alimentación, módulos de comunicación y el UMG 800 ya no se contabilizan incorrectamente como ítems de GridVis.

## 1.3.0 - 12.09.2026
### Nuevo
- Los clientes pueden buscarse por número, nombre, código postal y ciudad mediante el acceso SSO existente de Salesforce e importarse selectivamente en ProjectBuilder.
- Los clientes vinculados con Salesforce pueden actualizarse individualmente o en conjunto desde Salesforce.
- Los datos del cliente incluyen ahora campos separados para dirección, código postal y ciudad, además de la fecha de la última actualización desde Salesforce.
### Modificado
- La integración accede a Salesforce en modo de solo lectura; los grupos de descuento y las notas locales se conservan durante las actualizaciones.
- Si Salesforce no contiene un número de cliente, también se vacía el número local sin provocar conflictos entre clientes sin número.
- Las conexiones de Salesforce se preparan en segundo plano y se reutilizan para acelerar las consultas posteriores.
- Los botones de búsqueda y actualización muestran el progreso mientras se ejecutan consultas de Salesforce.
### Corregido
- Los diálogos de selección de Salesforce solo se cierran cuando tanto la pulsación como la liberación del ratón ocurren fuera del diálogo.
- Las acciones de la lista de clientes mantienen espacios consistentes y ya no quedan pegadas al borde derecho.

## 1.2.12 - 25.08.2026
### Corregido
- Los cambios de cantidad activos se guardan antes de mover, duplicar, eliminar o recargar, evitando que las cantidades de artículos vuelvan a `1`.

## 1.2.11 - 14.08.2026
### Modificado
- Las vistas detalladas utilizan una página independiente por campo para mantener legibles las distribuciones grandes.
- Cada fila muestra como máximo seis puntos de medición; los puntos adicionales pasan automáticamente a filas nuevas.
- Las distribuciones sin campos siguen utilizando su propia página detallada.

## 1.2.10 - 11.08.2026
### Modificado
- Los botones, menús, encabezados de tablas, formularios y mensajes de las vistas de artículos, clientes, proyectos y listas de precios están completamente traducidos al alemán, inglés y español.
- Los diálogos estándar y los diálogos nativos de actualización y selección de carpetas también utilizan ahora el idioma seleccionado.
### Corregido
- Las interfaces en inglés y español ya no muestran etiquetas fijas en alemán.

## 1.2.9 - 11.08.2026
### Nuevo
- La importación reconoce automáticamente nombres de columnas en alemán e inglés, además de variantes habituales de formato.
- Las listas en EUR, GBP, USD y AUD conservan la moneda indicada en la columna correspondiente de cada archivo.
### Modificado
- Las listas no compatibles muestran un mensaje claro cuando no se encuentra una columna reconocida de número de artículo.

## 1.2.8 - 11.08.2026
### Modificado
- Versión de prueba para verificar la actualización automática desde la versión 1.2.7 sin verificación adicional del editor.

## 1.2.7 - 11.08.2026
### Modificado
- La verificación adicional del editor del actualizador automático se desactiva temporalmente para permitir actualizaciones mientras el certificado firmado internamente aún no sea de confianza central en los equipos de destino.
- El instalador y la aplicación siguen estando firmados digitalmente; Windows SmartScreen y el software de seguridad continúan comprobándolos sin cambios.

## 1.2.6 - 11.08.2026
### Modificado
- Versión de prueba para verificar la descarga automática de actualizaciones y la barra de progreso introducida en la versión 1.2.5.

## 1.2.5 - 11.08.2026
### Nuevo
- Las descargas de actualizaciones muestran su estado, una barra de progreso y el porcentaje actual en la parte inferior izquierda.
- La interfaz indica cuándo una actualización está lista para instalarse y muestra los errores de descarga.

## 1.2.4 - 11.08.2026
### Nuevo
- Los artículos se pueden eliminar individualmente o borrar por completo de la lista de artículos.
- Antes de eliminarlos, ProjectBuilder muestra los proyectos que utilizan el artículo y permite saltar directamente a cada posición del proyecto.
- Se pueden crear copias manuales de artículos, clientes y proyectos y restaurar áreas seleccionadas.
- Las copias automáticas pueden ejecutarse diaria, semanal o mensualmente; las copias pendientes se realizan al iniciar la aplicación y se conservan las diez más recientes.
### Modificado
- Importar lista de precios y Copia y restauración están agrupados directamente encima de la información de versión.
- El selector de idioma siempre muestra los nombres nativos “Deutsch”, “English” y “Español”, independientemente del idioma activo.
### Corregido
- Los artículos B21, B23 y B24 usan sus imágenes de producto correspondientes en lugar del icono genérico de medidor de energía.
- La navegación directa desde clientes, resultados de búsqueda y avisos de uso actualiza correctamente la sección activa de la barra lateral.

## 1.2.3 - 11.08.2026
### Modificado
- La aplicación de Windows y el instalador se firman digitalmente con el certificado de firma de código de ProjectBuilder.
- El certificado público se adjunta a la versión para su revisión y distribución controlada por el departamento de TI.

## 1.2.2 - 07.08.2026
### Modificado
- La exportación de licitaciones a Word sigue ahora la plantilla oficial de Janitza, con tipografía Arial compacta, numeración estructurada y sangrías uniformes.
- El fabricante, tipo, número de artículo, cantidad, precio unitario y precio total aparecen claramente alineados a la izquierda debajo del texto técnico.
- Una introducción compacta complementa la descripción del proyecto con indicaciones técnicas y la base de precios seleccionada.
- Se ajustaron los espacios entre la introducción, las posiciones y los datos comerciales para mejorar la estructura del documento.

## 1.2.1 - 20.07.2026
### Modificado
- La versión mostrada, la interfaz del registro y la eliminación de proyectos están completamente localizadas en alemán, inglés y español.
- El registro de cambios completo está disponible en los tres idiomas y se carga según el idioma activo.
### Corregido
- La búsqueda global encuentra posiciones en todas las estructuras sin tener que abrir antes el proyecto correspondiente.
- Los resultados de otros proyectos muestran el proyecto y la ruta completa y abren directamente la posición encontrada.

## 1.2.0 - 20.07.2026
### Nuevo
- Búsqueda global de clientes, proyectos, artículos y posiciones en las estructuras de proyecto.
- Resultados agrupados manejables con ratón, flechas y `Ctrl + K`; las posiciones se abren, despliegan y resaltan automáticamente.
- Interfaz en alemán, inglés y español con selección gráfica de idioma persistente.
### Modificado
- El título redundante fue sustituido por el logotipo de Janitza y el encabezado es más compacto.
- La búsqueda global está en la barra lateral y muestra los resultados a su derecha sin desplazar el contenido.
- El alemán es el idioma de reserva; los proyectos también se encuentran por el cliente asignado.

## 1.1.1 - 18.07.2026
### Modificado
- La estructura del proyecto es un diez por ciento más ancha de forma predeterminada, puede redimensionarse y guarda su ancho por proyecto.

## 1.1.0 - 18.07.2026
### Nuevo
- Los detalles del cliente muestran sus proyectos con navegación directa.
- Los proyectos permiten exportar licitaciones Word y GAEB, con fases X81–X84 y precios configurables.
- Los artículos manuales incluyen un campo específico para el texto largo de licitación.
### Modificado
- Word utiliza tipografía técnica compacta e información estructurada de posición, fabricante, tipo y artículo.
- Las posiciones opcionales y alternativas tienen totales separados; las filas navegables muestran mejor su interacción.
### Corregido
- Las tablas son DOCX válidos, las descargas se verifican como DOCX y las rutas de exportación desconocidas ya no devuelven la aplicación HTML.

## 1.0.9 - 17.07.2026
### Nuevo
- Los puntos de medición admiten propiedades de recopilación; las posiciones pueden ser opcionales o alternativas y quedan fuera del total normal.
### Modificado
- Los planos y exportaciones incluyen las nuevas propiedades.

## 1.0.8 - 16.07.2026
### Corregido
- Las cantidades editadas se conservan al duplicar, eliminar o recargar inmediatamente la estructura.

## 1.0.7 - 13.07.2026
### Nuevo
- Plano SVG generado con zoom, desplazamiento, impresión, páginas generales/detalladas y visualización opcional de precios.
### Modificado
- La estructura alterna entre precios de lista y descontados; las etiquetas largas se ajustan y las páginas detalladas arrancan con precios descontados y artículos visibles.
### Corregido
- Los totales del encabezado solo incluyen posiciones del proyecto abierto.

## 1.0.6 - 13.07.2026
### Corregido
- Los subtotales de la vista de impresión inicial usan precios descontados sin alterar las vistas de precios separadas.

## 1.0.5 - 13.07.2026
### Corregido
- Los iconos se localizan independientemente del directorio de trabajo y vuelven a incluirse en las exportaciones Excel de Electron.

## 1.0.4 - 11.07.2026
### Modificado
- El resumen compacto de precios pasó al encabezado y dejó más espacio para la estructura.
### Corregido
- El resumen de precios responde correctamente en ventanas estrechas.

## 1.0.3 - 11.07.2026
### Modificado
- El registro usa toda la vista; los inicios Electron y Node reconstruyen los módulos SQLite para su entorno.
### Corregido
- El registro ya no queda comprimido y Electron no falla por incompatibilidad ABI después de pruebas Node.

## 1.0.2 - 11.07.2026
### Nuevo
- Registro integrado accesible mediante el icono de libro; la versión mostrada procede de `package.json`.
### Modificado
- La versión de navegación ya no está codificada de forma fija.

## 1.0.1 - 11.07.2026
### Nuevo
- Favoritos, orden, estado plegado y descripciones persisten en SQLite; los ajustes compatibles del navegador se migran una vez.
### Corregido
- Los favoritos sobreviven al cambio de puerto Express y el flujo publica instalador, blockmap y metadatos de actualización.

## 1.0.0 - 11.07.2026
### Nuevo
- Primera versión instalable para Windows con Electron, servidor Express interno, NSIS, actualizaciones, base de datos persistente, icono y accesos directos.
### Modificado
- Se eliminó el menú Electron y los datos de usuario se separaron del directorio de instalación.
### Incluido
- Gestión de clientes, artículos, listas y proyectos, estructuras jerárquicas, favoritos, cálculos y exportación Excel.
