# MiniShop QA Practice

## 📌 Descripción

MiniShop QA Practice es un proyecto de práctica creado para simular un entorno real de trabajo de Quality Assurance.

El proyecto consiste en una aplicación web de e-commerce frontend junto con una suite de pruebas manuales y automatizadas utilizando Playwright + TypeScript.

El objetivo es practicar el ciclo completo de QA:

* Análisis de requerimientos
* Creación de casos de prueba
* Reporte de bugs
* Automatización de pruebas UI
* Uso de buenas prácticas de organización de código

---

## 🏗️ Estructura del proyecto

```
MiniShop-QA-Practice
│
├── app/                    # Aplicación web bajo prueba
│   ├── html files
│   ├── css/
│   └── js/
│
├── qa/                     # Automatización y documentación QA
│   ├── tests/              # Tests automatizados con Playwright
│   ├── pages/              # Page Object Model
│   ├── docs/               # Documentación QA
│   ├── playwright.config.ts
│   └── package.json
│
└── README.md
```

---

## 🧪 Tecnologías utilizadas

### Aplicación

* HTML
* CSS
* JavaScript
* LocalStorage

### QA Automation

* Playwright
* TypeScript
* ESLint

### Testing Manual

* Test Cases
* Bug Reports
* Documentación de pruebas

---

## 🚀 Ejecución de la aplicación

1. Abrir la carpeta `app`
2. Ejecutar la aplicación utilizando Live Server u otro servidor local.

---

## 🤖 Ejecución de pruebas automatizadas

Ingresar a la carpeta:

```bash
cd qa
```

Instalar dependencias:

```bash
npm install
```

Ejecutar pruebas:

```bash
npx playwright test
```

Ejecutar pruebas con navegador visible:

```bash
npx playwright test --headed
```

Abrir reporte de Playwright:

```bash
npx playwright show-report
```

---

## 🎯 Objetivo del proyecto

Este proyecto fue creado como práctica de QA Manual y Automation Testing, aplicando conceptos utilizados en equipos reales de desarrollo:

* Diseño de casos de prueba
* Automatización con Page Object Model
* Organización de suites de pruebas
* Control de versiones con Git
* Buenas prácticas de código

---

## 👤 Autor

Pablo Zalazar

GitHub:
https://github.com/pablog-zalazar
