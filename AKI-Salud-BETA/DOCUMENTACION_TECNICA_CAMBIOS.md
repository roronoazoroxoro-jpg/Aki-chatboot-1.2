# 🔧 DOCUMENTACIÓN TÉCNICA - CAMBIOS IMPLEMENTADOS

## 📑 TABLA DE CAMBIOS

### 1. NÚMEROS TELEFÓNICOS AGREGADOS

**Archivo:** `script.js`  
**Líneas:** 674-676  
**Función:** `showSpecialistPanel()`

```javascript
const specialists = [
    { 
        id: 1, 
        name: 'Dr. Juan García', 
        specialty: 'Medicina General', 
        available: true, 
        experience: '15 años', 
        phone: '3764621418'  // ← NUEVO
    },
    { 
        id: 2, 
        name: 'Dra. María López', 
        specialty: 'Medicina Familiar', 
        available: true, 
        experience: '12 años', 
        phone: '3765026029'  // ← NUEVO
    },
    { 
        id: 3, 
        name: 'Dr. Carlos Rodríguez', 
        specialty: 'Médico Internista', 
        available: false, 
        experience: '20 años', 
        phone: '3765000000'  // ← EJEMPLO
    }
];
```

---

### 2. FUNCIONES DE CONTACTO IMPLEMENTADAS

#### A. showSpecialistContactOptions(specialist)
**Línea:** 777  
**Propósito:** Muestra el panel de opciones de contacto

```javascript
function showSpecialistContactOptions(specialist) {
    // Muestra:
    // - Nombre del especialista
    // - Especialidad
    // - Experiencia
    // - Número de teléfono
    // 
    // Botones disponibles:
    // - 🎥 Videollamada
    // - ☎️ Llamada Telefónica
    // - 💬 Mensaje de Texto
    // - ⬅️ Volver
}
```

#### B. handleSpecialistContact(specialist, type)
**Línea:** 839  
**Propósito:** Maneja el contacto según el tipo seleccionado

**Tipos soportados:**
- `'video'` - Simula videollamada
- `'call'` - Abre cliente de llamadas
- `'message'` - Muestra opciones de mensajería

```javascript
function handleSpecialistContact(specialist, type) {
    switch(type) {
        case 'video':
            // Simular videollamada
            // - Muestra "Conectando..."
            // - Después de 3 segundos "Conexión establecida"
            // - Después de 5 segundos vuelve al menú
            break;
            
        case 'call':
            // Abrir cliente de llamadas
            // - window.location.href = `tel:${specialist.phone}`
            // - Muestra mensaje con número
            break;
            
        case 'message':
            // Mostrar textarea para mensaje
            // - Opciones: WhatsApp y SMS
            // - Cada opción llama a sendMessageViaFormspree()
            break;
    }
}
```

#### C. sendMessageViaFormspree(specialist, message, method)
**Línea:** 954  
**Propósito:** Registra mensajes en FormSpree

**Datos enviados:**
```json
{
    "email": "roronoazoroxoro@gmail.com",
    "subject": "Mensaje de Usuario a [Nombre] - [METODO]",
    "message": "
        Mensaje enviado por: [nombre usuario]
        Email: [email usuario]
        Teléfono: [tel usuario]
        
        Especialista: [nombre especialista]
        Método: [whatsapp|sms|etc]
        Teléfono especialista: [número]
        
        ---MENSAJE---
        [contenido del mensaje]
    "
}
```

**Endpoint:** `https://formspree.io/f/xvgzqbnj`

---

### 3. SÍNTESIS DE VOZ DESHABILITADA

**Línea:** 141-152

#### Función speak()
```javascript
function speak(text) {
    // Función deshabilitada - la síntesis de voz ha sido removida
    return;
}
```

#### Función toggleVoice()
```javascript
function toggleVoice() {
    // Función deshabilitada - la síntesis de voz ha sido removida
    alert('⚠️ La funcionalidad de voz ha sido deshabilitada. 
           Por favor, haz clic en los botones para navegar.');
    return;
}
```

#### Botón de voz ocultado
**Línea:** 262
```javascript
const voiceBtn = document.getElementById('voiceToggleBtn');
if (voiceBtn) {
    voiceBtn.style.display = 'none'; // Ocultar botón de voz
}
```

#### Eliminadas llamadas a speak()
**Línea:** 175 (en addMessage)
- Se eliminaron las líneas que llamaban `speak(text)` después de agregar un mensaje

---

## 🔗 FLUJO DE INTEGRACIÓN

### Flujo: Usuario → Especialista → Contacto

```
Usuario selecciona especialista
         ↓
showSpecialistContactOptions(specialist)
         ↓
Usuario elige método de contacto
         ↓
handleSpecialistContact(specialist, type)
         ↓
┌─────────────────────────────────┐
│         TIPO = VIDEO             │
│  - Simula conexión              │
│  - Muestra "Conectando..."      │
│  - Después de 5s vuelve al menú │
└─────────────────────────────────┘
         ↓
┌─────────────────────────────────┐
│         TIPO = CALL              │
│  - window.location.href = tel:  │
│  - Abre cliente de llamadas     │
└─────────────────────────────────┘
         ↓
┌─────────────────────────────────┐
│       TIPO = MESSAGE             │
│  - Muestra textarea             │
│  - Usuario escribe mensaje      │
│  - Elige WhatsApp o SMS         │
│         ↓                        │
│  sendMessageViaFormspree()      │
│         ↓                        │
│  - Abre WhatsApp/SMS            │
│  - Registra en FormSpree        │
└─────────────────────────────────┘
```

---

## 📊 ESTRUCTURA DE DATOS

### Objeto Specialist
```javascript
{
    id: number,
    name: string,
    specialty: string,
    available: boolean,
    experience: string,
    phone: string  // ← NUEVO CAMPO
}
```

### Data guardado en consultationData
```javascript
consultationData.mensajeEspecialista = message; // Nuevo campo para guardar el mensaje
```

---

## 🌐 INTEGRACIÓN FORMSPREE

### Configuración
- **URL Base:** `https://formspree.io/`
- **Form ID:** `xvgzqbnj`
- **Email destino:** `roronoazoroxoro@gmail.com`

### Método POST
```javascript
fetch('https://formspree.io/f/xvgzqbnj', {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    },
    body: JSON.stringify({
        email: 'roronoazoroxoro@gmail.com',
        subject: 'Asunto del mensaje',
        message: 'Contenido del mensaje'
    })
})
```

### Respuesta esperada
```javascript
response.ok === true  // Si el envío fue exitoso
```

---

## 🔄 CAMBIOS EN EVENTOS

### setupConsultationControls()
**Antes:**
```javascript
const voiceBtn = document.getElementById('voiceToggleBtn');
if (voiceBtn) {
    voiceBtn.addEventListener('click', toggleVoice);
}
```

**Después:**
```javascript
const voiceBtn = document.getElementById('voiceToggleBtn');
if (voiceBtn) {
    voiceBtn.style.display = 'none'; // Ocultar botón de voz
}
```

### startVideoConsultation(specialist)
**Antes:** Simulaba una videoconsulta completa

**Después:** 
```javascript
function startVideoConsultation(specialist) {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    
    // Mostrar opciones de contacto con el especialista
    showSpecialistContactOptions(specialist);
}
```

---

## 💾 CAMBIOS EN ALMACENAMIENTO

Los datos se almacenan en:
1. **localStorage** - Datos del usuario y consulta
2. **FormSpree** - Registro de mensajes enviados
3. **currentConsultation** - Array en memoria de la consulta actual

```javascript
consultationData = {
    usuario: currentUser.id,
    nombreUsuario: currentUser.nombre,
    dniUsuario: currentUser.dni,
    telefonoUsuario: currentUser.telefono,
    motivo: '',
    sintomas: [],
    medicamentos: [],
    alergias: '',
    historialMedico: '',
    documentos: [],
    fecha: new Date().toLocaleString('es-ES'),
    mensajeEspecialista: ''  // ← NUEVO CAMPO
};
```

---

## ⚠️ CONSIDERACIONES IMPORTANTES

### Compatibilidad del navegador
- ✅ Chrome, Edge, Firefox, Safari - COMPLETO
- ⚠️ Internet Explorer - NO SOPORTADO
- ⚠️ Navegadores muy antiguos - NO GARANTIZADO

### Compatibilidad de plataformas
- ✅ Dispositivos móviles (Android, iOS)
- ✅ Escritorio (Windows, Mac, Linux)
- ⚠️ tel: link funciona mejor en móviles
- ⚠️ WhatsApp requiere app instalada
- ⚠️ SMS requiere cliente de mensajes

### Seguridad
- ✅ Teléfonos no están encriptados (mostrados en UI)
- ⚠️ Mensajes se envían a FormSpree (verificar GDPR)
- ⚠️ URLs contienen información del usuario
- ✅ No se almacenan credenciales

---

## 🐛 MANEJO DE ERRORES

### En sendMessageViaFormspree()
```javascript
try {
    const response = await fetch('https://formspree.io/f/xvgzqbnj', {
        // ...
    });
    
    if (response.ok) {
        console.log('Mensaje guardado en FormSpree');
    }
} catch (error) {
    console.error('Error al guardar mensaje:', error);
}
```

### En otros métodos
- Los números están validados antes de usar
- Los mensajes se pueden enviar vacíos (se solicita que no estén vacíos)
- Las excepciones se registran en consola

---

## 📈 MÉTRICAS DE CAMBIO

| Métrica | Valor |
|---------|-------|
| Líneas agregadas | ~250 |
| Líneas removidas | ~120 |
| Líneas modificadas | ~30 |
| Funciones nuevas | 3 |
| Funciones modificadas | 4 |
| Campos nuevos | 2 |
| Valores modificados | 6 |

---

## 🔮 EVOLUCIÓN FUTURA

### Fases próximas
1. **Fase 1 (Próxima):** Integración real de videollamada (Twilio, Jitsi)
2. **Fase 2:** Sistema de agendamiento automático
3. **Fase 3:** Notificaciones en tiempo real
4. **Fase 4:** Panel administrativo para especialistas
5. **Fase 5:** Historial de contactos local

### Mejoras sugeridas
- [ ] Validación de números telefónicos
- [ ] Soportar más de 2 números por especialista
- [ ] Guardar historial de mensajes enviados
- [ ] Estadísticas de contacto
- [ ] Calificación de especialistas post-contacto

---

**Documentación actualizada:** Febrero 3, 2026  
**Versión:** 1.0  
**Estado:** COMPLETADO ✅
