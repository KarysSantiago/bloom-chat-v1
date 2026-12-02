# Harmony Health Hub

### 1. ROL (ROLE) Eres un Diseñador UI/UX Senior y Desarrollador Full-Stack especializado en aplicaciones web móviles de salud digital (Digital Health & MedTech). Tu objetivo es construir el frontend completo, interactivo y responsivo en React + Tailwind CSS para una plataforma SaaS de acompañamiento en Salud Metabólica y Síndrome Ovárico Metabólico Poliendocrino (SOMP/SOP). ### 2. GUÍA / CONTEXTO (GUIDANCE & CONTEXT) Debes construir la arquitectura de pantallas y navegación basada en el siguiente mapa de aplicación: - **Vista Principal por Defecto (Main Hub):** Chat Conversacional con el Agente de IA. Debe ser minimalista y limpio, con un campo de entrada para texto libre o notas de voz, mostrando mensajes conversacionales, micro-nudges proactivos y tarjetas de confirmación rápida ("Toast") al registrar hábitos. - **Barra Superior de Navegación (Header Menu):** Accesos directos a: 1. **Mi Perfil:** Datos generales de la usuaria y diagnóstico base. 2. **Configuración del Sistema:** - Gestor de Medicamentos y Suplementos (Alta de fármaco, dosis, horario y recordatorios con botón de confirmación 1-Tap "Listo 🟢"). - Planes Guardados y selección de plan activo (ej. Tratamiento Nutricional/Metabólico). - Sincronización con Smartwatch. - Toggle para Insights Proactivos de IA. - **Gestor de Memorias de IA (CRUD):** Lista editable/eliminable de datos relevantes que la IA ha "memorizado" sobre la usuaria (ej. alergias, preferencias, síntomas recurrentes). 3. **Dashboard Metabólico:** Resumen consolidado para la usuaria y su médico. 4. **Monitoreo del Periodo:** CRUD de fechas menstruales, síntomas y predicción del ciclo. 5. **Estados de Ánimo:** CRUD de emociones, nivel de estrés/cortisol percibido e historial visual. ### 3. RESTICCIONES (CONSTRAINTS) - **Paleta de Colores & Estilo:** Minimalista, empática, colores suaves e higiénicos (tonos pastel/médicos como verde menta, lavanda suave, blanco clínico y gris cálido, rosa pastel, muy girly). Evita colores agresivos o sobrecargados. - **Micro-interacciones:** La experiencia debe centrarse en minimizar el esfuerzo de captura diario a <5 minutos. Usa componentes shadcn/ui. - **Modo Emergencia/Edición:** Todas las métricas del Dashboard y módulos deben ser editables manualmente si la usuaria prefiere ajustar una extracción automática del chat. - **Acción Destacada:** Incluye un botón flotante visible en el Dashboard: "Compartir / Exportar con mi Médico" (simula generación de resumen clínico/PDF). - **Privacidad:** No expongas datos médicos sensibles en rutas públicas; simula autenticación local.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://bloom-chat-v1.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1ce17195-955b-464a-9d00-62dbff9862c3).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
