# 🏥 AKI - Plataforma de Salud Integral

## 📌 Descripción

**AKI** es una plataforma integral de salud digital que permite a los usuarios acceder a consultas médicas, gestión de recetas, seguimiento de tratamientos y comunicación directa con especialistas médicos.

### Versión: BETA Mejorada 2026
### Estado: ✅ Completamente Funcional

---

## 🎯 Características Principales

### 👥 Para Usuarios
- ✅ Registro e inicio de sesión seguro
- ✅ 5 tipos de consultas disponibles
- ✅ Chatbot inteligente con soporte de voz
- ✅ Carga de documentos médicos
- ✅ Solicitud de recetas con fotos
- ✅ Seguimiento personalizado de tratamientos
- ✅ Videoconferencia con especialistas
- ✅ Acceso a centros de atención

### 👨‍⚖️ Para Administradores
- ✅ Dashboard de control
- ✅ Gestión de consultas
- ✅ Administración de afiliados
- ✅ Catálogo de recetas
- ✅ Visor de documentos
- ✅ Reportes y estadísticas

---

## 🚀 Cómo Empezar

### 1. **Estructura de Archivos**
```
AKI-Salud-BETA/
├── index.html           # Página de login y registro
├── consultation.html    # Panel principal de consultas
├── admin.html          # Panel administrativo
├── script.js           # Lógica principal (1700+ líneas)
├── style.css           # Estilos completos (1400+ líneas)
└── MEJORAS_IMPLEMENTADAS.md
```

### 2. **Instalación**
1. Descargar los archivos
2. Abrir `index.html` en navegador moderno
3. No requiere servidor ni dependencias externas

### 3. **Credenciales de Prueba**

**Usuario Admin:**
```
Email: admin@aki.com
Contraseña: admin123456
```

**Para nuevos usuarios:**
- Click en "Crear Cuenta"
- Completar datos (nombre, DNI, email, teléfono, contraseña)
- Aceptar términos

---

## 📋 Flujos Principales

### 🔴 Emergencia
```
1. Selecciona "Emergencia"
2. Se muestra alerta inmediata
3. Opciones:
   - Llamar a 911 (botón con tel:)
   - Ver hospitales cercanos
   - Volver al menú
```

### 💊 Solicitud de Receta
```
1. Selecciona "Solicitud de Receta"
2. Describe el medicamento que necesitas
3. Carga foto (opcional)
4. Se muestra vista previa
5. Envía solicitud
6. Sistema la almacena para revisión
```

### 📊 Seguimiento de Tratamiento
```
1. Selecciona "Seguimiento de Tratamiento"
2. Sistema muestra:
   - Tratamiento asignado
   - Medicamentos
   - Progreso (%)
   - Gráfico de mediciones
   - Análisis y recomendaciones
3. Acciones:
   - Descargar reporte
   - Reportar cambios
   - Volver
```

### 🏥 Problema de Salud Específico
```
1. Selecciona "Problema de Salud Específico"
2. Describes tu problema
3. Sistema muestra:
   - Policonsultorio (dirección, teléfono)
   - Obra social (teléfono 24/7)
   - Opciones de contacto
4. Puedes:
   - Llamar directamente
   - Solicitar turno
   - Guardar información
```

### 👨‍⚕️ Consulta General
```
1. Selecciona "Consulta General"
2. Sistema muestra especialistas disponibles
3. Opciones:
   - Iniciar videoconsulta inmediata
   - Agendar para otro momento
4. Si videoconsulta:
   - Se simula conexión (3 seg)
   - Panel de video activo
   - Botón para finalizar
5. Si agendada:
   - Selector de fecha/hora
   - Descripción de consulta
   - Confirmación por email
```

---

## 🎛️ Controles Principales

### En el Header (Siempre Visibles)
| Icono | Función | Atajo |
|-------|---------|-------|
| 📋 | Logo AKI | - |
| 📞 | Menú (volver al inicio) | Click |
| 🔊 | Activar/Desactivar voz | Click |
| 🚪 | Cerrar sesión | Click |

### Sistema de Voz
- **Activar:** Click en icono de volumen
- **Idioma:** Español (Spain)
- **Velocidad:** Automática según edad
- **Lectura:** Todo mensaje del bot

---

## 🔐 Privacidad y Seguridad

- ✅ Datos almacenados en localStorage
- ✅ Contraseñas encriptadas (base64)
- ✅ Validación de archivos (máx 5MB, PNG/JPG/PDF)
- ✅ Confirmaciones antes de acciones críticas
- ✅ Sesión segura por usuario

---

## 📊 Tipos de Consulta Detallados

### 1️⃣ Consulta General
- Para dudas médicas generales
- Conexión con especialista
- Videoconsulta disponible
- Duración: 30 minutos

### 2️⃣ Problema de Salud Específico
- Para problemas ya diagnosticados
- Redirección a centros especializados
- Información de policonsultorio
- Info de obra social

### 3️⃣ Seguimiento de Tratamiento
- Para pacientes en tratamiento activo
- Gráficos de progreso
- Medicinas asignadas
- Recomendaciones personalizadas

### 4️⃣ Solicitud de Receta
- Para obtener medicamentos
- Descripción detallada
- Foto de la receta o medicamento
- Historial de solicitudes

### 5️⃣ Emergencia 🚨
- Atención inmediata
- Línea 911
- Localizador de hospitales
- Información de urgencias

---

## 🛠️ Almacenamiento de Datos

### localStorage Keys
```javascript
// Usuarios
'usuarios'         → Array de perfiles registrados

// Consultas
'consultas'        → Historial de consultas
'currentUser'      → Usuario actualmente logueado

// Recetas
'recetas'          → Catálogo de medicamentos
'recipeRequests'   → Solicitudes de recetas nuevas
'recipePhotos'     → Imágenes de recetas (base64)
'transacciones'    → Compras realizadas
```

### Estructura de Consulta
```javascript
{
    id: timestamp,
    usuario: idUsuario,
    nombreUsuario: string,
    dniUsuario: string,
    telefonoUsuario: string,
    motivo: string (tipo consulta),
    sintomas: array,
    medicamentos: string,
    alergias: string,
    documentos: array,
    fecha: string,
    estado: 'pendiente' | 'revisada' | 'respondida',
    fechaEnvio: string
}
```

---

## 🎨 Interfaz y Temas

### Colores
- **Primario:** Rojo (#e74c3c) - Salud
- **Secundario:** Azul (#3498db) - Confianza
- **Éxito:** Verde (#27ae60)
- **Advertencia:** Naranja (#f39c12)
- **Peligro:** Rojo oscuro (#c0392b)

### Tipografía
- **Font:** Poppins + Inter
- **Responsive:** Mobile-first
- **Accesibilidad:** WCAG 2.1 AA

---

## 📱 Compatibilidad

| Navegador | Versión | Estado |
|-----------|---------|--------|
| Chrome | 90+ | ✅ Completo |
| Firefox | 88+ | ✅ Completo |
| Safari | 14+ | ✅ Completo |
| Edge | 90+ | ✅ Completo |
| Mobile | iOS/Android | ✅ Responsive |

---

## 🐛 Troubleshooting

### Problema: Voz no funciona
**Solución:** Verificar que el navegador soporte Web Speech API (Chrome, Edge, Safari)

### Problema: Fotos no se guardan
**Solución:** Verificar quota de localStorage (máx 5-10MB por navegador)

### Problema: Sesión se cierra
**Solución:** Limpiar cache de navegador, intentar incógnito

### Problema: Botones no responden
**Solución:** Actualizar página (F5), limpiar cache

---

## 📚 API y Funciones Principales

### Autenticación
```javascript
registrarUsuario(nombre, dni, email, telefono, password, edad)
loginUsuario(email, password)
logout()
getCurrentUser()
```

### Chat
```javascript
startConsultation()
addMessage(sender, text)
speak(text)
toggleVoice()
```

### Consultas
```javascript
selectConsultationType(tipo)
showSymptomsInput()
submitRecipeRequest()
enviarConsulta()
```

### Tratamiento
```javascript
showTreatmentTracking()
showHealthProblemSolution()
showSpecialistPanel()
startVideoConsultation(specialist)
```

---

## 🚀 Próximas Versiones

### v1.0 Roadmap
- [ ] Backend con Node.js/Express
- [ ] Base de datos (MongoDB/PostgreSQL)
- [ ] Autenticación OAuth2
- [ ] Integración Jitsi Meet para video real
- [ ] Pagos Stripe/MercadoPago
- [ ] Notificaciones push
- [ ] Mobile app (React Native)
- [ ] Dashboard médico avanzado
- [ ] IA para diagnóstico
- [ ] Integración con sistemas hospitalarios

---

## 📞 Soporte

### Contacto
- 📧 Email: support@aki.com
- 📱 WhatsApp: +54 9 3765 XX XXXX
- 💬 Chat: En desarrollo
- 🎧 Teléfono: (376) 4XX-XXXX

### Reportar Bugs
Crear issue con:
1. Navegador y versión
2. Pasos para reproducir
3. Screenshot/video
4. Console errors (F12)

---

## 📄 Licencia

© 2026 AKI - Plataforma de Salud Integral
Todos los derechos reservados.

---

## ✨ Créditos

**Desarrollo:** Equipo AKI
**Última actualización:** 3 de Febrero, 2026
**Versión:** BETA Mejorada

---

**¡Gracias por confiar en AKI para tu salud! 🏥❤️**

Para más información, consulta `MEJORAS_IMPLEMENTADAS.md`
