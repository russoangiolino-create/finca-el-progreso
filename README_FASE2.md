# Finca El Progreso — Fase 2 (Node.js + Express + PostgreSQL)

Sitio dinámico que conserva las 6 secciones de la Fase 1 (Inicio, Nosotros,
Servicios, Productos, Galería, Contacto) y agrega el proceso **Registro de
Producción de Leche** con base de datos PostgreSQL.

## Proceso implementado
Producción de leche por vaca. Dos tablas relacionadas:

```
ganado (1) ────< produccion_leche (N)
   id (PK)          ganado_id (FK -> ganado.id)
```

- CRUD completo: **Agregar, Consultar, Modificar, Eliminar**.
- Menú nuevo: **Gestión** (formulario) y **Reportes** (informe desde la BD).
- Validación en el navegador y también en el servidor.

## Requisitos
- Node.js 18 o superior
- PostgreSQL 14 o superior

## 1) Crear la base de datos
Abre la terminal de PostgreSQL y ejecuta:

```bash
psql -U postgres
```

Dentro de psql:

```sql
CREATE DATABASE finca_el_progreso;
\c finca_el_progreso
\i database.sql
\q
```

> `database.sql` crea las tablas, las llaves (primaria y foránea) e inserta los
> datos de prueba.

## 2) Configurar credenciales
Copia el archivo de ejemplo y ajusta tu usuario/clave de PostgreSQL:

```bash
copy .env.example .env      REM (Windows)
cp .env.example .env        # (Linux/Mac)
```

Edita `.env` si tu usuario o contraseña son distintos:

```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=tu_clave
DB_NAME=finca_el_progreso
```

## 3) Instalar dependencias y arrancar

```bash
npm install
npm start
```

Abre el navegador en: **http://localhost:3000**

- Sitio: `/`
- Gestión: `/gestion.html`
- Reportes: `/reportes.html`

## Estructura del proyecto (Fase 2)
```
finca-el-progreso/
├── server.js            # Servidor Express + API REST
├── db.js                # Conexión (pool) a PostgreSQL
├── database.sql         # Tablas, llaves y datos de prueba
├── package.json
├── .env.example         # Plantilla de credenciales (.env va en .gitignore)
├── gestion.html         # Formulario + tabla (Agregar/Consultar/Modificar/Eliminar)
├── reportes.html        # Informe generado desde la BD
├── css/
│   ├── styles.css       # (Fase 1)
│   └── app.css          # Estilos de Gestión y Reportes
├── js/
│   ├── main.js          # (Fase 1: menú, etc.)
│   ├── gestion.js       # Lógica CRUD del formulario
│   └── reportes.js      # Lógica del informe
└── index / nosotros / servicios / productos / galeria / contacto .html
```

## API REST
| Método | Ruta                    | Acción                         |
|--------|-------------------------|--------------------------------|
| GET    | /api/ganado             | Lista el hato (para el select) |
| GET    | /api/produccion         | Lista todos los registros      |
| GET    | /api/produccion/:id     | Obtiene un registro            |
| POST   | /api/produccion         | Crea un registro               |
| PUT    | /api/produccion/:id     | Actualiza un registro          |
| DELETE | /api/produccion/:id     | Elimina un registro            |
