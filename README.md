# Práctica Final DevOps CI/CD — Hola Mundo

Aplicación web ligera en Node.js (Express) con pruebas unitarias automatizadas, empaquetado en Docker y pipeline CI/CD con **GitHub Actions**, **Docker Hub** y **Render**.

## Arquitectura del flujo CI/CD

```mermaid
flowchart LR
    A[Push a main / workflow_dispatch] --> B[GitHub Actions: Checkout + npm ci]
    B --> C[Pruebas unitarias: npm test]
    C -->|Pasan| D[Docker Hub Login]
    C -->|Fallan| X[Flujo detenido]
    D --> E[Build & Push imagen: world:latest y world:sha]
    E --> F[Trigger Render Deploy Hook via curl]
    F --> G[Despliegue en producción en Render]
```

1. **Integración Continua (CI)**: Al hacer `push` a la rama `main` (o ejecutar manualmente `workflow_dispatch`), GitHub Actions descarga el código, instala dependencias con `npm ci` y ejecuta `npm test`. Si alguna prueba falla, el pipeline se detiene.
2. **Construcción y Publicación**: Si las pruebas pasan, el workflow inicia sesión en Docker Hub y construye la imagen Docker basada en `node:20-alpine`, etiquetándola como `<DOCKERHUB_USERNAME>/world:latest` y `<DOCKERHUB_USERNAME>/world:<github.sha>`.
3. **Despliegue Continuo (CD)**: Tras validar que el secreto `RENDER_DEPLOY_HOOK` no esté vacío, el workflow envía una petición `POST` al Deploy Hook de Render para actualizar el servicio en producción.

## Endpoints de la aplicación

- `GET /`: Responde `200 OK` con el texto `Hola Mundo`.
- `GET /health`: Responde `200 OK` con el JSON `{"status":"ok"}`.
- **Puerto**: Configurable mediante la variable de entorno `PORT` (por defecto `3000`).

## Ejecución local y pruebas

Requisitos previos: **Node.js >= 20**.

```bash
# Instalar dependencias
npm ci

# Ejecutar pruebas unitarias
npm test

# Iniciar la aplicación (puerto 3000 por defecto)
npm start
```

También puedes especificar un puerto personalizado:

```bash
PORT=8080 npm start
```

## Ejecución local con Docker

```bash
# Construir la imagen
docker build -t world:local .

# Ejecutar el contenedor exponiendo el puerto 3000
docker run --rm -p 3000:3000 -e PORT=3000 world:local
```

Luego verifica en el navegador o con `curl`:

```bash
curl http://localhost:3000/
curl http://localhost:3000/health
```

## Secretos requeridos en GitHub

Configura los siguientes secretos en **Settings → Secrets and variables → Actions** del repositorio en GitHub:

| Secreto | Descripción |
| :--- | :--- |
| `DOCKERHUB_USERNAME` | Nombre de usuario de tu cuenta en Docker Hub (se usa para login y como namespace `<DOCKERHUB_USERNAME>/world`). |
| `DOCKERHUB_TOKEN` | Access Token de Docker Hub con permisos de lectura/escritura (`Read & Write`). |
| `RENDER_DEPLOY_HOOK` | URL del Deploy Hook de tu servicio web en Render. |
