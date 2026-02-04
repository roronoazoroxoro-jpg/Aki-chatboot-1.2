# 📧 CONFIGURACIÓN DE EMAIL - AKI Salud BETA

## ¿Qué es la nueva funcionalidad de Email?

Ahora el sistema puede enviar automáticamente un resumen completo de la consulta médica al correo especificado (**roronoazoroxoro@gmail.com**) incluyendo:

✅ Información del paciente (nombre, DNI, teléfono)  
✅ Motivo y síntomas de la consulta  
✅ Conversación completa con el chatbot  
✅ Medicamentos y alergias  
✅ Historial médico  
✅ Documentos cargados (PDFs, imágenes)  
✅ Fecha y hora de la consulta  

---

## 🚀 OPCIÓN 1: Usar Formspree (RECOMENDADO - Más Fácil)

**Formspree es la opción más simple porque NO requiere ninguna configuración adicional.**

El sistema ya está configurado para usar Formspree automáticamente. Solo necesitas hacer prueba:

### Pasos:

1. **Abre la aplicación** en tu navegador
2. **Completa una consulta** de principio a fin
3. **Cuando la consulta esté lista**, te aparecerá un botón: "Sí, Enviar por Email"
4. **Haz clic** en ese botón
5. **El email se enviará** automáticamente a `roronoazoroxoro@gmail.com`

### ¿Por qué Formspree?
- ✅ No requiere configuración
- ✅ Funciona en navegadores
- ✅ Gratis (hasta cierto límite)
- ✅ Seguro y confiable
- ✅ Ya está integrado en el código

---

## 🔧 OPCIÓN 2: Usar EmailJS (Más Profesional)

**EmailJS es mejor para producción. Requiere un poco más de configuración pero es muy profesional.**

### Paso 1: Crear cuenta en EmailJS

1. Ve a [https://www.emailjs.com/](https://www.emailjs.com/)
2. Haz clic en "Sign Up" (Registrarse)
3. Rellena con tu email y contraseña
4. Verifica tu email
5. Inicia sesión

### Paso 2: Conectar Gmail

1. En el panel de EmailJS, ve a **Email Services**
2. Haz clic en **Add Service**
3. Selecciona **Gmail**
4. Te pedirá autorizar el acceso a tu Gmail
5. Autoriza y confirma
6. Copia el **Service ID** (se verá algo como `service_xxxxxxxxxxxxx`)

### Paso 3: Crear Plantilla

1. Ve a **Email Templates**
2. Haz clic en **Create New Template**
3. Nombra la plantilla: `template_consulta_html`
4. En el campo **To Email**, escribe: `{{to_email}}`
5. En **Subject**, escribe:
   ```
   Nueva Consulta Médica - {{user_name}}
   ```
6. En **HTML Content**, pega esto:
   ```html
   <h2>📋 Nueva Consulta Médica</h2>
   
   <h3>Información del Paciente</h3>
   <p><strong>Nombre:</strong> {{user_name}}</p>
   <p><strong>DNI:</strong> {{user_dni}}</p>
   <p><strong>Teléfono:</strong> {{user_phone}}</p>
   <p><strong>Email:</strong> {{user_email}}</p>
   <p><strong>Fecha:</strong> {{consultation_date}}</p>
   
   <h3>Motivo de Consulta</h3>
   <p>{{consultation_reason}}</p>
   
   <h3>Documentos</h3>
   <p>Documentos adjuntos: {{documents_count}}</p>
   
   <hr>
   <p>Este es un correo automático de AKI Salud BETA</p>
   ```
7. Haz clic en **Save**
8. Copia el **Template ID** que aparece

### Paso 4: Obtener Public Key

1. En el panel de EmailJS, ve a **Account** (esquina superior derecha)
2. En **API Keys**, copia tu **Public Key**

### Paso 5: Actualizar el código

En `script.js`, busca esta línea (alrededor de línea 1796):

```javascript
function initializeEmailJS() {
    emailjs.init({
        publicKey: 'YOUR_PUBLIC_KEY_HERE' // Se reemplazará con la clave real
    });
}
```

Reemplázala con:

```javascript
function initializeEmailJS() {
    emailjs.init({
        publicKey: 'TU_PUBLIC_KEY_AQUI' // Reemplaza con tu key de EmailJS
    });
}
```

Ejemplo (con datos ficticios):
```javascript
function initializeEmailJS() {
    emailjs.init({
        publicKey: 'abc123def456ghi789'
    });
}
```

### Paso 6: Actualizar Service ID y Template ID

En `script.js`, busca esta línea (alrededor de línea 1924):

```javascript
await emailjs.send('service_aki_consultas', 'template_consulta_html', templateParams);
```

Reemplázala con:

```javascript
await emailjs.send('YOUR_SERVICE_ID', 'template_consulta_html', templateParams);
```

Ejemplo:
```javascript
await emailjs.send('service_abc123def456', 'template_consulta_html', templateParams);
```

### Paso 7: Probar

1. Abre la aplicación en el navegador
2. Completa una consulta
3. Cuando aparezca "¿Deseas enviar esta consulta por correo?", haz clic en "Sí, Enviar por Email"
4. Revisa tu Gmail - ¡Debería llegar el email!

---

## 📊 Comparación de Opciones

| Aspecto | Formspree | EmailJS |
|--------|-----------|---------|
| **Configuración** | Automática ✅ | Manual 📝 |
| **Complejidad** | Muy fácil | Moderada |
| **Límite gratis** | Bueno | Excelente |
| **Personalización** | Básica | Avanzada |
| **Gmail directo** | No | Sí |
| **Archivos adjuntos** | No (fácil workaround) | Sí |
| **Recomendación** | Para pruebas rápidas | Para producción |

---

## 🐛 Solución de Problemas

### "El email no se envía"

**Solución 1:** Verifica que todos los campos requeridos estén completos:
- Nombre del usuario
- DNI
- Teléfono
- Motivo de consulta
- Al menos un síntoma

**Solución 2:** Abre la consola del navegador (F12) y revisa los errores.

**Solución 3:** Si usas EmailJS, verifica:
- Public Key correcta
- Service ID correcto
- Template ID correcto
- Gmail está conectado

### "Dice que se envió pero no llega"

1. Revisa la carpeta de SPAM en Gmail
2. Espera unos minutos (a veces tarda)
3. Verifica que el email esté correctamente configurado

### "No aparece el botón de email"

Asegúrate de que:
1. Estés usando Chrome, Firefox o Edge (navegadores modernos)
2. La consulta se completó correctamente
3. Recargues la página (Ctrl+F5)

---

## 📝 Flujo Completo del Email

```
Usuario completa consulta
        ↓
Se guarda en localStorage
        ↓
Aparece: "¿Deseas enviar por email?"
        ↓
Usuario hace clic en "Sí, Enviar"
        ↓
Sistema compila toda la información
        ↓
Envía a roronoazoroxoro@gmail.com
        ↓
Aparece confirmación ✅
        ↓
Usuario puede continuar navegando
```

---

## 💻 Información Técnica

### Datos que se envían en el email:

```javascript
{
    to_email: "roronoazoroxoro@gmail.com",
    user_name: "Nombre del paciente",
    user_email: "email@usuario.com",
    user_phone: "1234567890",
    user_dni: "12345678",
    consultation_date: "13/12/2024 14:30",
    consultation_reason: "Dolor de cabeza",
    conversation_html: "... conversación completa en HTML...",
    documents_count: 2
}
```

### Métodos de envío (en orden de preferencia):

1. **EmailJS** (si está configurado)
2. **Formspree** (fallback automático)

---

## 🔐 Seguridad

⚠️ **Nota Importante:** 
- Los Public Keys de EmailJS son públicos (por diseño)
- NO coloques contraseñas o tokens secretos en el navegador
- EmailJS y Formspree manejan los datos de forma segura
- SIEMPRE verifica que el email vaya al destinatario correcto

---

## 📞 Soporte

Si tienes problemas:

1. **Abre la consola** (F12 → Console)
2. **Completa una consulta** y trata de enviar el email
3. **Toma un screenshot** de cualquier error
4. **Envía el error** para soporte técnico

---

## ✅ Checklist de Implementación

- [ ] Función `compileConversationHTML()` agregada ✅
- [ ] Función `sendConsultationEmail()` agregada ✅
- [ ] Función `sendEmailViaFormspree()` agregada ✅
- [ ] Función `showPostConsultationOptions()` actualizada ✅
- [ ] Botón de email en el flujo de consulta ✅
- [ ] EmailJS CDN agregado a index.html ✅
- [ ] Formspree configurado como fallback ✅
- [ ] Correo destino: roronoazoroxoro@gmail.com ✅

---

## 🎯 Próximos Pasos

1. **Prueba el sistema** completando una consulta
2. **Verifica el email** en la bandeja de entrada
3. **Personaliza la plantilla** según necesites
4. **Configura EmailJS** si quieres más control
5. **Comparte el acceso** con el equipo administrativo

---

**¡Tu sistema de email ya está operativo! 🎉**
