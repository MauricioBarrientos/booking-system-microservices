# Sistema de Reservas en la Nube con Microservicios

Este proyecto implementa un sistema de reservas en la nube utilizando una arquitectura de microservicios. El sistema permite a los usuarios registrarse, iniciar sesión y realizar reservas de recursos como salas de reunión, equipos y otros espacios.

## 🏗️ Arquitectura

El sistema está compuesto por 5 microservicios principales:

1. **api-gateway**: Servicio de entrada que enruta las solicitudes a los demás servicios
2. **auth-service**: Maneja la autenticación y autorización con JWT
3. **user-service**: Gestiona los perfiles de usuario
4. **resource-service**: Administra los recursos disponibles y sus horarios
5. **reservation-service**: Controla la creación y cancelación de reservas

## 🛠️ Tecnologías utilizadas

- **Backend**: NestJS (TypeScript)
- **Base de datos**: PostgreSQL
- **ORM**: TypeORM
- **Infraestructura**: Docker + Docker Compose
- **Pruebas**: Jest (unitarias) + k6 (carga)
- **Autenticación**: JWT con tokens de acceso y refresco

## 🚀 Instalación y Ejecución

### Requisitos previos

- Node.js v18 o superior
- Docker y Docker Compose
- Git

### Pasos para ejecutar el proyecto

1. Clona este repositorio:
   ```bash
   git clone https://github.com/tu-usuario/booking-system-microservices.git
   cd booking-system-microservices
   ```

2. Copia el archivo de ejemplo de variables de entorno:
   ```bash
   cp .env.example .env
   ```

3. Navega al directorio de docker y levanta todos los servicios:
   ```bash
   cd docker
   docker-compose up --build
   ```

4. Todos los servicios se ejecutarán en los siguientes puertos:
   - API Gateway: http://localhost:3000
   - Auth Service: http://localhost:3001
   - User Service: http://localhost:3002
   - Resource Service: http://localhost:3003
   - Reservation Service: http://localhost:3004
   - PostgreSQL: Puerto 5432

## 🔐 Autenticación

El sistema utiliza JWT para la autenticación. Los tokens tienen una validez de 24 horas con opción de refresco.

### Registro de usuario
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Nombre Usuario",
    "email": "usuario@ejemplo.com",
    "password": "contraseña123"
  }'
```

### Inicio de sesión
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@ejemplo.com",
    "password": "contraseña123"
  }'
```

## 📅 Funcionalidades

### Ver recursos disponibles
```bash
curl -X GET http://localhost:3000/resources
```

### Crear una reserva
```bash
curl -X POST http://localhost:3000/reservations \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TU_TOKEN_JWT" \
  -d '{
    "resourceId": "id-del-recurso",
    "startTime": "2023-12-25T10:00:00.000Z",
    "endTime": "2023-12-25T11:00:00.000Z"
  }'
```

### Ver mis reservas
```bash
curl -X GET http://localhost:3000/reservations/my \
  -H "Authorization: Bearer TU_TOKEN_JWT"
```

### Cancelar una reserva
```bash
curl -X DELETE http://localhost:3000/reservations/ID_RESERVA \
  -H "Authorization: Bearer TU_TOKEN_JWT"
```

## 🧪 Pruebas

### Pruebas unitarias
Para ejecutar las pruebas unitarias con cobertura:
```bash
# En cada servicio
npm run test:cov
```

### Pruebas de carga
Para ejecutar las pruebas de carga con k6:
```bash
# Si tienes k6 instalado localmente
k6 run ../load-test.js

# O usando Docker
docker run --rm -i grafana/k6 run - <../load-test.js
```

## 📊 Variables de entorno

Las variables de entorno están definidas en el archivo `.env`. Las más importantes son:

- `JWT_SECRET`: Clave secreta para firmar los tokens JWT
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_NAME`: Configuración de la base de datos
- URLs de los servicios: Para la comunicación entre microservicios

## 📁 Estructura del proyecto

```
booking-system-microservices/
├── README.md
├── .env.example
├── dummy-data.md
├── load-test.js
├── docker/
│   └── docker-compose.yml
├── api-gateway/
├── auth-service/
├── user-service/
├── resource-service/
├── reservation-service/
└── docs/
    ├── api-documentation.md
    ├── pruebas-resultados.md
    ├── arquitectura-diagrama.md
    ├── clases-uml.md
    └── sequence-flow.md
```

## 🧩 Microservicios

### api-gateway
- Punto de entrada único para todas las solicitudes del cliente
- Enruta las solicitudes a los servicios correspondientes
- Maneja la autenticación JWT

### auth-service
- Registro e inicio de sesión de usuarios
- Generación y validación de tokens JWT
- Protección de rutas con middleware de autenticación

### user-service
- Gestión de perfiles de usuario
- Actualización de información personal

### resource-service
- Administración de recursos (salas, equipos, etc.)
- Gestión de horarios disponibles
- Validación de disponibilidad

### reservation-service
- Creación y cancelación de reservas
- Validación para evitar solapamientos
- Regla de negocio: cancelación hasta 2 horas antes

## 📈 Resultados de pruebas

- **Cobertura de pruebas unitarias**: >90%
- **Pruebas de carga**: 100 usuarios concurrentes
- **Latencia P95**: < 500ms
- **Tasa de errores**: < 1%

## 🔒 Seguridad

- Contraseñas almacenadas con hash bcrypt
- Tokens JWT con caducidad
- Validación de entradas en todos los endpoints
- Autorización basada en roles

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o envía un pull request para discutir los cambios que deseas hacer.

## 📄 Licencia

Este proyecto está licenciado bajo la Licencia MIT.