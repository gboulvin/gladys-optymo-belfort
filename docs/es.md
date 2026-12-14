# Optymo Belfort

Siga los próximos autobuses de la red Optymo (Belfort, Francia) en Gladys. Los datos proceden del servicio público en tiempo real de Optymo (nube): no hace falta cuenta ni clave de API.

## Instalación

1. En Gladys, abra **Integraciones** y luego la tienda de integraciones externas.
2. Busque **Optymo Belfort** y haga clic en **Instalar**.
3. Espere a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abra la pestaña **Configuración** y rellene:

- **Código de la parada**: el código de su parada, como en la dirección de la página en tiempo real de Optymo (`ar=...`), por ejemplo `gare`.
- **Línea** (opcional): seguir solo una línea en esta parada.
- **Umbral de alerta**: minutos antes de la llegada que activan _Autobús próximo_ (5 por defecto).
- **Intervalo de actualización**: frecuencia de lectura de la parada (mínimo un minuto).

El botón **Probar la parada** comprueba que Optymo responde para su parada.

## Uso

La integración crea un dispositivo para la parada configurada, con dos sensores: **Próximo autobús en** (minutos, con historial) y **Próximo autobús** (línea y destino). Un autobús mostrado como «A l'approche» cuenta como 0 minutos. Sin autobús anunciado, los minutos conservan su último valor.

## Escenas y paneles

- **Disparador «Autobús próximo»**: se activa una vez cuando el siguiente autobús entra en el umbral de alerta. Filtrable por parada o línea; la escena recibe parada, línea, destino y minutos restantes.
- **Acción «Obtener el próximo autobús»**: busca el próximo autobús de cualquier parada (por defecto la configurada) y devuelve si existe, los minutos restantes, la línea y el destino.
- **Widget «Próximos autobuses»**: lista los próximos pasos de la parada en su panel, con un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunte en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abra una issue en el [repositorio de GitHub](https://github.com/gboulvin/gladys-optymo-belfort/issues).
