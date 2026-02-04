# 🧪 GUÍA DE PRUEBA RÁPIDA - NUEVAS FUNCIONALIDADES

## ✅ CÓMO PROBAR LOS CAMBIOS

### 1. **Acceder a la Plataforma**
```
1. Abre: http://localhost (o la URL de tu servidor)
2. Ingresa con tu usuario registrado
3. Haz clic en "Iniciar Consulta" o similar
4. Selecciona "Consulta General"
```

### 2. **Probar el Panel de Especialistas**
```
1. En el menú de consulta, selecciona:
   - "Conectar con Especialista" O
   - "Consulta General" → "Especialista Disponible"
   
2. Verás una lista de 2 especialistas disponibles:
   ✅ Dr. Juan García (Medicina General) - 3764621418
   ✅ Dra. María López (Medicina Familiar) - 3765026029
   ❌ Dr. Carlos Rodríguez (Internista) - No disponible
```

### 3. **Probar Contacto por VIDEOLLAMADA**
```
1. Haz clic en cualquier especialista disponible
2. Verás opciones de contacto:
   - 🎥 Videollamada
   - ☎️ Llamada Telefónica
   - 💬 Mensaje de Texto

3. Selecciona "Videollamada"
4. Verás mensajes de simulación:
   - "Iniciando videollamada con [Dr/Dra]..."
   - "Conectando..."
   - "Conexión establecida"
```

### 4. **Probar Contacto por LLAMADA TELEFÓNICA**
```
1. Selecciona un especialista
2. Haz clic en "☎️ Llamada Telefónica"
3. En un dispositivo móvil:
   - Se abrirá automáticamente el marcador telefónico
   - El número será: 3765026029 o 3764621418
   
4. En una computadora:
   - Verás un mensaje indicando el número
   - El navegador intentará abrir tel:3765026029
```

### 5. **Probar Contacto por MENSAJE (WhatsApp)**
```
1. Selecciona un especialista
2. Haz clic en "💬 Mensaje de Texto"
3. Verás un campo de texto para escribir
4. Escribe tu mensaje, por ejemplo:
   "Hola, tengo dolor de cabeza crónico desde hace una semana"
   
5. Haz clic en "✅ Enviar por WhatsApp"
6. Se abrirá WhatsApp (si está instalado) con:
   - Contacto: Dr/Dra [especialista]
   - Número: El del especialista
   - Mensaje: El que escribiste
   
7. El mensaje se registra automáticamente en FormSpree
```

### 6. **Probar Contacto por MENSAJE (SMS)**
```
1. Selecciona un especialista
2. Haz clic en "💬 Mensaje de Texto"
3. Escribe tu mensaje
4. Haz clic en "📱 Enviar SMS"
5. Se abrirá la aplicación de mensajes con:
   - Número: del especialista
   - Mensaje: el que escribiste
   
6. El mensaje se registra automáticamente en FormSpree
```

### 7. **Verificar que VOZ está DESHABILITADA**
```
1. En la interfaz superior del chat, verás que el botón de "🔊 Voz" desaparece
2. Si intentas acceder a través de la consola:
   - speak("test") → No hace nada
   - toggleVoice() → Muestra alerta "Voz deshabilitada"
3. Ningún mensaje será leído en voz alta
```

### 8. **Verificar Registro en FormSpree**
```
1. Crea mensajes a través de WhatsApp o SMS
2. Ve a: https://formspree.io/f/xvgzqbnj
3. Verifica que los mensajes aparezcan con:
   - Datos del usuario
   - Nombre del especialista
   - Contenido del mensaje
   - Hora de envío
```

---

## 📋 CHECKLIST DE PRUEBA

```
☐ Los números de teléfono aparecen correctamente:
  ☐ Dr. Juan García: 3764621418
  ☐ Dra. María López: 3765026029

☐ El panel de opciones muestra 3 botones:
  ☐ 🎥 Videollamada
  ☐ ☎️ Llamada Telefónica
  ☐ 💬 Mensaje de Texto

☐ Videollamada:
  ☐ Muestra mensaje de "Iniciando videollamada..."
  ☐ Muestra mensaje de "Conectando..."
  ☐ Muestra mensaje de "Conexión establecida"

☐ Llamada Telefónica:
  ☐ Intenta abrir el cliente de llamadas (móvil)
  ☐ Muestra el número correcto
  ☐ Mostrará mensaje "Iniciando llamada..."

☐ Mensaje de Texto (WhatsApp):
  ☐ Abre el textarea para escribir
  ☐ Botón "Enviar por WhatsApp" funciona
  ☐ Se abre WhatsApp con el mensaje y contacto
  ☐ Se registra en FormSpree

☐ Mensaje de Texto (SMS):
  ☐ Abre el textarea para escribir
  ☐ Botón "Enviar SMS" funciona
  ☐ Se abre app de mensajes
  ☐ Se registra en FormSpree

☐ Voz deshabilitada:
  ☐ Botón de voz no está visible
  ☐ No hay reproducción de audio
  ☐ toggleVoice() muestra alerta

☐ FormSpree:
  ☐ Los mensajes se registran correctamente
  ☐ Aparecen todos los datos del usuario
  ☐ El contenido es legible
```

---

## 🐛 POSIBLES PROBLEMAS Y SOLUCIONES

### Problema: El botón de voz sigue visible
**Solución:** Limpiar caché del navegador (Ctrl+Shift+Delete)

### Problema: WhatsApp no abre
**Solución:** 
- Asegúrate de tener WhatsApp instalado
- Verifica que el URL sea correcto: `https://wa.me/NUMERO`
- Prueba directamente en un navegador móvil

### Problema: El número no aparece en el tel: link
**Solución:** 
- Algunos navegadores de escritorio no soportan tel:
- Prueba en móvil o usa un emulador
- Los números están en el formato correcto

### Problema: FormSpree no recibe los mensajes
**Solución:**
- Verifica tu conexión a internet
- Verifica que FormSpree esté disponible
- Abre la consola (F12) para ver errores
- Usa el ID correcto: `f/xvgzqbnj`

---

## 📞 NÚMEROS DE PRUEBA

Para pruebas, puedes usar:
- **WhatsApp:** 3765026029 (Dra. María López)
- **SMS:** 3764621418 (Dr. Juan García)

---

## 🎯 PRÓXIMA ACTUALIZACIÓN

Después de verificar que todo funciona, puedes:
1. ✅ Agregar más especialistas
2. ✅ Personalizacionar horarios de disponibilidad
3. ✅ Integrar una verdadera plataforma de videollamada
4. ✅ Crear panel administrativo para ver los mensajes

---

**Versión de prueba:** AKI Salud BETA - Febrero 2026
**Última actualización:** Hoy
