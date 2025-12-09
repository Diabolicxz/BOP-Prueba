#  Prueba Técnica Node.js - Módulo Gestiones BPO (CRUD + MVC)

Este proyecto implementa una API REST para el módulo de Gestiones de un Contact Center/BPO, siguiendo la arquitectura MVC, utilizando Node.js, Express, Sequelize y MySQL.

##  Stack Tecnológico

* **Lenguaje:** Node.js 18+
* **Framework:** Express 4+
* **ORM:** Sequelize 6+
* **Base de Datos:** MySQL 8+
* **Arquitectura:** MVC (Modelo, Servicio, Controlador)
* **Validación:** Joi
* **Pruebas:** Jest & Supertest

##  Requisitos Previos

* Node.js (v18+)
* MySQL 8 (Administrado preferiblemente con MySQL Workbench)

## Setup Rápido (MySQL 8 + Workbench) [cite: 52]

Sigue estos pasos para levantar la base de datos y la aplicación.

### 1. Configuración de MySQL

Utiliza MySQL Workbench o la CLI para crear la base de datos y el usuario: [cite: 53]

```sql
CREATE DATABASE bpo_prueba CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'bpo_user'@'%' IDENTIFIED BY 'bpo_pass';
GRANT ALL PRIVILEGES ON bpo_prueba.* TO 'bpo_user'@'%';
FLUSH PRIVILEGES;