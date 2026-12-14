# EventosUSFA

Mi proyecto de practica para la materia PPS-320 de la USFA. Todos los eventos, lugares y fechas son inventados nomas.

## Que hay aqui

- `practica 1/index.html`: la pagina principal con la lista de eventos y un buscador.
- `practica 1/evento.html`: donde se ve el detalle de cada evento (y bota error si pones un id que no existe).
- `practica 1/css/eventos.css`: los estilos para que no se vea feo ni se rompa en celular.
- `practica 1/js/eventos-api.js`: el js que conecta la pagina con laravel.
- `EventosUSFA/api/`: la api hecha con laravel 13 y sqlite.

## Como abrirlo

1. Clona o descarga este repo (`https://github.com/alexticonaflores5-tech/EventoUsfa.git`).
2. Entra a `EventosUSFA/api/` y prende el servidor con `php artisan serve --host=127.0.0.1 --port=8000`.
3. En otra consola entra a `practica 1/` y corre `php -S 127.0.0.1:5500 -t .` porque si abres el html directo no jala por cors.
4. Abre `http://127.0.0.1:5500/index.html` en el navegador y ya deberia cargar.

## Lo que fui haciendo

- Arme el `css/eventos.css` para que se vea bien en celular (1 columna), tablet (2 columnas) y compu (3 columnas).
- Active las rutas de la api en `bootstrap/app.php` porque al principio me tiraba puro 404.
- Puse el cors en `config/cors.php` para que el navegador me deje hacer fetch.
- Hice el crud completo en `EventController` con sus validaciones (`StoreEventRequest` y `UpdateEventRequest`).
- Hice los tests en `tests/Feature/EventApiTest.php` probando cuando sale bien (200, 201), cuando no existe (404) y cuando mandas datos mal (422).

## Como revisar que funciona

1. Abre `http://127.0.0.1:5500/index.html` y dale a F12.
2. Pon el modo celular con Ctrl+Shift+M y prueba en 375, 768 y 1280 px para ver que no salga scroll horizontal.
3. Muevete con Tab para ver que se marque donde estas parado.
4. Mira en Network y Console que `/api/events` salga 200 en verde y sin letras rojas.
5. Entra a un evento y luego prueba poner `?id=99999` arriba para ver que salga el aviso de que no existe.

## Rutas de la API

La api esta en `EventosUSFA/api/` con sqlite y maneja `id`, `title`, `description`, `starts_at`, `venue`, `capacity` y `status`:

- `GET /api/events`: trae todos los eventos (200).
- `GET /api/events/{id}`: trae un evento (200) o avisa que no hay (404).
- `POST /api/events`: guarda un evento nuevo (201) o te rechaza si mandas algo vacio o mal (422).
- `PUT /api/events/{id}` y `PATCH /api/events/{id}`: edita el evento (200), da 404 si no existe o 422 si esta mal.
- `DELETE /api/events/{id}`: borra el evento (200) o da 404 si no existe.

## Que necesitas

PHP 8.3 para arriba con `pdo_sqlite` activado y Composer 2. No use xampp ni mysql.

## Como hacerlo correr desde cero

Entra a `EventosUSFA/api/` y tira estos comandos:

1. `composer install` para que baje la carpeta `vendor/`.
2. Copia `.env.example` y ponle `.env`.
3. `php artisan key:generate` para que genere la clave.
4. Crea un archivo vacio llamado `database/database.sqlite` si no esta.
5. `php artisan migrate:fresh --seed` para crear las tablas y meter datos de prueba.
6. `php artisan route:list --path=api/events` para ver que esten todas las rutas.
7. `php artisan test` para correr las pruebas (tiene que salir todo en verde).
8. `php artisan serve --host=127.0.0.1 --port=8000` y prueba en el navegador o con el archivo `api.http`.
