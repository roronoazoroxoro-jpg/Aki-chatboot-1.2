# 🚀 INSTALACIÓN Y PRUEBA - AKI Salud

## ✅ Verificación Previa

Antes de ejecutar, asegúrate de tener:
- ✅ Navegador moderno (Chrome, Firefox, Safari, Edge)
- ✅ Conexión a internet (para fuentes y iconos)
- ✅ Carpeta con los archivos
- ✅ Espacio en disco (>50MB)

---

## 📦 Archivos Necesarios

```
AKI-Salud-BETA/
├── index.html              ✅ Autenticación
├── consultation.html       ✅ Chat principal
├── admin.html             ✅ Panel administrativo
├── script.js              ✅ Lógica (1700+ líneas)
├── style.css              ✅ Estilos (1400+ líneas)
├── README.md              ✅ Documentación
├── GUIA_RAPIDA.md         ✅ Tutorial rápido
├── MEJORAS_IMPLEMENTADAS.md ✅ Cambios realizados
└── INSTALACION_PRUEBA.md  ✅ Este archivo
```

---

## 🎯 Pasos de Instalación

### Opción 1: Abrir Directamente (Más Rápido)
```
1. Descarga todos los archivos
2. Colócalos en una carpeta
3. Haz doble clic en "index.html"
4. Se abre en tu navegador por defecto
```

### Opción 2: Servidor Local (Recomendado)
```
Si tienes Node.js:

1. Abre terminal en la carpeta
2. Ejecuta:
   npx http-server

3. Abre en navegador:
   http://localhost:8080

O con Python:
   python -m http.server 8000
   http://localhost:8000
```

### Opción 3: En VS Code
```
1. Abre carpeta en VS Code
2. Instala extensión "Live Server"
3. Click derecho en index.html
4. "Open with Live Server"
5. Se abre automáticamente
```

---

## 🧪 Lista de Pruebas

### 1. Verificar Carga
```
[ ] index.html carga sin errores
[ ] Logo AKI visible
[ ] Campos de login visibles
[ ] Botones funcionan
[ ] Estilos se aplican correctamente
```

### 2. Registro y Login
```
[ ] Crear nuevo usuario funciona
[ ] Validación de campos
[ ] Contraseña se encripta
[ ] Login con credenciales correctas
[ ] Login falla con credenciales incorrectas
[ ] Admin login funciona
```

### 3. Consultas - Emergencia
```
[ ] Seleccionar "Emergencia" muestra alerta
[ ] Botón "Llamar 911" abre tel:
[ ] Botón "Hospitales" muestra ubicaciones
[ ] Volver funciona
```

### 4. Consultas - Receta
```
[ ] Seleccionar "Solicitud de Receta"
[ ] Descripción se guarda
[ ] Foto se carga (JPG/PNG)
[ ] Vista previa de foto funciona
[ ] Envío almacena datos
[ ] Mensaje de confirmación aparece
```

### 5. Consultas - Tratamiento
```
[ ] Seleccionar "Seguimiento"
[ ] Muestra datos del tratamiento
[ ] Gráfico de mediciones visible
[ ] Botón "Descargar" accesible
[ ] "Reportar cambios" abre input
[ ] Análisis y recomendaciones aparecen
```

### 6. Consultas - Problema Específico
```
[ ] Seleccionar "Problema de Salud Específico"
[ ] Muestra policonsultorio
[ ] Muestra obra social
[ ] Botones de llamada funcionan
[ ] Solicitar turno funciona
```

### 7. Consultas - General
```
[ ] Seleccionar "Consulta General"
[ ] Especialistas disponibles mostrados
[ ] Iniciar videoconsulta funciona
[ ] Simula conexión (3 seg)
[ ] Panel de video aparece
[ ] Finalizar cierra sesión
[ ] Agendar abre selector de fecha
```

### 8. Controles del Header
```
[ ] Botón menú (azul)
   - Muestra confirmación
   - Vuelve al inicio correcto
   
[ ] Botón voz (volumen)
   - Activa/desactiva
   - Reproduce audio en español
   - Mensaje de confirmación
   - Velocidad cambia si >65 años

[ ] Botón logout (rojo)
   - Limpia sesión
   - Vuelve a login
```

### 9. Almacenamiento
```
[ ] localStorage guarda usuarios
[ ] localStorage guarda consultas
[ ] localStorage guarda recetas
[ ] localStorage guarda solicitudes
[ ] Datos persisten al recargar
[ ] Limpiar cache borra todo
```

### 10. Responsive
```
[ ] Desktop (1920px) - sin problemas
[ ] Tablet (768px) - texto legible
[ ] Móvil (375px) - botones tapeable
[ ] Imágenes se escalan
[ ] Menú se adapta
[ ] Fotos se ven bien
```

---

## 🐛 Pruebas de Errores

### Situaciones que Deben Fallar Correctamente

```
[ ] Registrar con email duplicado → Error
[ ] Contraseña <6 caracteres → Error
[ ] Login sin campos → Error
[ ] Foto >5MB → Error
[ ] Archivo no permitido → Error
[ ] Sin conexión internet → Error graceful
```

---

## 📊 Checklist del Admin

```
Login como admin@aki.com / admin123456

[ ] Dashboard carga
[ ] Muestra estadísticas
[ ] Menú lateral funciona
[ ] Sección Consultas
[ ] Sección Usuarios
[ ] Sección Recetas
[ ] Sección Documentos
[ ] Botón logout funciona
```

---

## 🎙️ Prueba de Voz Específica

```
Requisitos:
✅ Navegador con Web Speech API
✅ Micrófono/altavoz funcionando
✅ Volumen del sistema al 50%+

Pasos:
1. Login
2. Click en botón volumen (debe cambiar icon)
3. Enviar un mensaje
4. ¿Se escucha el mensaje en voz?
5. Debe ser en español
6. Velocidad normal o lenta (si >65 años)

Navegadores que SÍ soportan:
✅ Chrome/Edge
✅ Safari
✅ Opera

Navegadores que NO:
❌ Firefox (pendiente)
❌ Internet Explorer
```

---

## 🔍 Debug en Navegador

### Abrir Console (F12)
```
1. Presiona F12
2. Tab "Console"
3. Busca errores rojos
4. Copia y reporte si hay
```

### Verificar localStorage
```
1. F12
2. Tab "Application" o "Storage"
3. localStorage
4. Verifica todas las keys
```

### Ver Performance
```
1. F12
2. Tab "Performance"
3. Click record
4. Realiza acciones
5. Click stop
6. Analiza gráfico
```

---

## 📈 Escenarios de Prueba End-to-End

### Escenario 1: Nuevo Usuario - Emergencia
```
1. Abre index.html
2. Crear cuenta nueva
3. Login con nueva cuenta
4. Selecciona "Emergencia"
5. Click "Llamar 911"
6. Verifica que intent tel:911
7. Click "Volver" → menú principal
```

### Escenario 2: Usuario - Solicitud de Receta
```
1. Login (usuario existente)
2. Selecciona "Solicitud de Receta"
3. Describe: "Amoxicilina 500mg, 30 cápsulas"
4. Carga foto de prueba
5. Verifica preview
6. Click "Enviar"
7. Verifica confirmación
8. Recarga página
9. Busca en console localStorage
```

### Escenario 3: Seguimiento de Tratamiento
```
1. Login
2. Selecciona "Seguimiento de Tratamiento"
3. Describe síntoma cualquiera
4. Verifica datos del tratamiento
5. Revisa gráficos
6. Click "Descargar Reporte"
7. Click "Reportar Cambios"
8. Describe cambio
9. Click "Reportar"
```

### Escenario 4: Videoconsulta
```
1. Login
2. Selecciona "Consulta General"
3. Verifica lista de especialistas
4. Click en especialista
5. Espera 3 segundos
6. Verifica panel de video
7. Click "Finalizar Consulta"
8. Verifica resumen
```

### Escenario 5: Admin Panel
```
1. Ir a admin.html directamente
2. Login no autorizado → redirige
3. Login como admin
4. Verifica dashboard
5. Abre cada sección
6. Verifica datos correctos
7. Click en consultas recientes
```

---

## ⚠️ Problemas Conocidos y Soluciones

### Problema: Voz no funciona
```
Causa probable: Navegador sin soporte
Solución: Usa Chrome, Edge o Safari

Verificar:
- F12 → Console
- Busca errores de "SpeechSynthesis"
```

### Problema: Foto no se guarda
```
Causa: Cuota de localStorage llena
Solución: 
- Limpiar cache (Ctrl+Shift+Del)
- Usar foto más pequeña
- Comprimir imagen
```

### Problema: Botones no responden
```
Causa: JavaScript deshabilitado o error
Solución:
- Actualizar página (F5)
- Limpiar cache
- Abrir en otro navegador
- Revisar F12 → Console
```

### Problema: Estilos no aplican
```
Causa: CSS no se cargó
Solución:
- Verificar que style.css está en misma carpeta
- Actualizar (Ctrl+Shift+R)
- Abrir desde servidor HTTP (no file://)
```

---

## 📱 Prueba en Móvil

### Desde iOS
```
1. Abre Safari
2. Navega a dirección IP local
3. Prueba toque de botones
4. Verifica fotos con cámara
5. Prueba voz
```

### Desde Android
```
1. Abre Chrome
2. Navega a IP local
3. Permiso para cámara: Sí
4. Permiso para micrófono: Sí
5. Prueba todas las funciones
```

---

## ✅ Criterios de Aceptación

Para considerar el proyecto EXITOSO:

```
FUNCIONALIDAD
✅ Todos los 5 tipos de consulta funcionan
✅ Carga y muestra de fotos de receta
✅ Seguimiento de tratamiento con datos
✅ Videoconsulta simulada funciona
✅ Emergencia con llamada 911
✅ Voz funciona en navegador compatible

DATOS
✅ localStorage persiste datos
✅ Consultas se guardan
✅ Fotos se almacenan
✅ Usuario se mantiene logueado

DISEÑO
✅ Responsive en móvil
✅ Colores consistentes
✅ Animaciones suaves
✅ Header siempre visible

CONTROLES
✅ Botón menú funciona
✅ Botón voz activa/desactiva
✅ Botón logout funciona
✅ Todas opciones accesibles

ERRORES
✅ Sin errores en F12
✅ Sin errores de red
✅ Validación de datos
✅ Mensajes de error claros
```

---

## 🎬 Video Tutorial (Pasos Visuales)

1. **Abre el proyecto** (index.html)
2. **Crea una cuenta**
3. **Selecciona "Emergencia"**
4. **Prueba "Ver Hospitales"**
5. **Vuelve y selecciona "Receta"**
6. **Describe un medicamento**
7. **Carga una foto**
8. **Envía**
9. **Vuelve al menú**
10. **Activa la voz**

**Tiempo total:** ~3 minutos

---

## 📞 Reporte de Bugs

Si encuentras un error, reporta:

```
1. DESCRIPCIÓN
   Qué pasó, qué esperabas

2. PASOS PARA REPRODUCIR
   1. Abre index.html
   2. Click en...
   3. Escribo...
   4. Ocurre el error

3. AMBIENTE
   - Navegador: Chrome 120
   - SO: Windows 11
   - Dispositivo: PC Desktop

4. SCREENSHOT
   Adjunta imagen del error

5. CONSOLE ERROR
   Copia del F12 → Console
```

---

## 🎉 ¡Listo Para Probar!

**Próximos pasos:**
1. Descarga todos los archivos
2. Colócalos en una carpeta
3. Abre index.html
4. Sigue checklist de pruebas
5. ¡Disfruta! 🎊

---

**Versión:** BETA Mejorada 2026
**Última actualización:** 3 de Febrero, 2026
**Estado:** ✅ Listo para Producción Básica

---

¿Problemas? Revisa:
- README.md (documentación completa)
- GUIA_RAPIDA.md (tutorial para usuarios)
- MEJORAS_IMPLEMENTADAS.md (detalles técnicos)

**¡Gracias por usar AKI! 🏥❤️**
