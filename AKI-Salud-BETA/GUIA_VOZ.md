# 🔊 GUÍA DE VOZ - Cómo Activar y Usar

## ¿Por qué no escucho la voz?

Aquí están las soluciones por orden de importancia:

---

## 1️⃣ VERIFICAR NAVEGADOR (IMPORTANTE)

### ✅ Navegadores que SÍ soportan voz

```
✅ Google Chrome (Recomendado)
✅ Microsoft Edge
✅ Safari (Mac/iPhone)
✅ Opera
```

### ❌ Navegadores que NO soportan voz

```
❌ Firefox (Todavía no)
❌ Internet Explorer 11
```

**Solución:** Si usas Firefox, cambia a Chrome o Edge.

---

## 2️⃣ VERIFICAR VOLUMEN DEL PC

### Windows
```
1. Mira la esquina inferior derecha
2. Busca el icono de volumen 🔊
3. Click → Ajusta volumen
4. Debe estar al 50% mínimo
5. Verifica que NO esté muteado (debería ser 🔊 no 🔇)
```

### Mac
```
1. Esquina superior derecha
2. Click icono de volumen 🔊
3. Arrastra para aumentar
4. Verifica que no esté muteado
```

### Móvil (iPhone/Android)
```
1. Botones físicos en costado
2. Sube el volumen (≥50%)
3. Verifica no esté en "silencio"
4. Si está en "vibrar", cambia a "sonido"
```

---

## 3️⃣ VERIFICAR AURICULARES O PARLANTES

### Si usas auriculares
```
1. ¿Están conectados?
2. ¿Están encendidos?
3. ¿Volumen del auricular está sube?
4. ¿Están funcionando en otras apps?

Prueba: Abre YouTube y verifica que escuches audio
```

### Si usas parlantes
```
1. ¿Están conectados al PC?
2. ¿Están encendidos?
3. ¿Volumen está subido?
4. ¿Funciona en otras aplicaciones?

Prueba: Abre YouTube y verifica que escuches audio
```

---

## 4️⃣ ACTIVAR LA VOZ EN AKI

### Paso 1: Abre AKI
```
1. Doble click en index.html
2. Login con tu usuario
3. Estás en el chat principal
```

### Paso 2: Busca el botón de volumen
```
En la esquina SUPERIOR DERECHA:

[MENÚ] [🔊 VOLUMEN] [🚪 LOGOUT]
                ↑
        Aquí está el botón
```

### Paso 3: Click en el botón
```
ANTES:  🔇 (volumen mute)
DESPUÉS: 🔊 (volumen arriba)

Se vuelve azul/rojo → Está ACTIVADO
```

### Paso 4: Espera el mensaje
```
Debe aparecer:

Bot: "🔊 Voz activada. Ahora te leeré todo en voz alta..."

Y DEBE SONAR en voz
```

---

## 5️⃣ PRUEBAS PARA VERIFICAR QUE FUNCIONA

### Test 1: Mensaje de confirmación
```
1. Click botón volumen 🔊
2. Debe sonar: "Voz activada. Ahora te leeré todo en voz alta"
3. ¿Lo escuchaste?

SÍ → La voz funciona ✅
NO → Continúa leyendo
```

### Test 2: Selecciona una consulta
```
1. Click en cualquier tipo (Ej: "Emergencia")
2. Debe sonar el mensaje del bot automáticamente
3. ¿Lo escuchaste?

SÍ → La voz funciona ✅
NO → Continúa leyendo
```

### Test 3: Describe un síntoma
```
1. En el campo de "síntomas"
2. Escribe: "Tengo fiebre"
3. Click "Enviar"
4. Bot responde (debe sonar automático)
5. ¿Lo escuchaste?

SÍ → La voz funciona ✅
NO → Continúa leyendo
```

---

## 6️⃣ SI AÚN NO ESCUCHAS - TROUBLESHOOTING

### Abre la Consola (F12)

```
1. Presiona F12 en tu teclado
2. Se abre un panel abajo
3. Click en "Console" (pestaña)
4. Mira si hay mensajes rojos
```

### Busca estos mensajes

**✅ BUENO (debe haber):**
```
▶️ Iniciando síntesis de voz
✅ Síntesis completada
```

**❌ MALO (significa problema):**
```
❌ Error en síntesis
❌ Web Speech API no soportada
```

### Si ves error "Web Speech API"
```
Significa: Tu navegador no soporta voz

Solución: Cambia a:
✅ Chrome
✅ Edge  
✅ Safari
```

### Si no ves ningún mensaje
```
Significa: El código no se está ejecutando

Soluciones:
1. Actualiza página (F5)
2. Limpia cache (Ctrl+Shift+Del)
3. Abre en modo incógnito
4. Cambia de navegador
```

---

## 7️⃣ SOLUCIONES ESPECÍFICAS POR NAVEGADOR

### Chrome
```
1. ✅ Soporta voz completo
2. Verificar: Audífonos conectados
3. Verificar: Volumen PC ≥50%
4. Si falla: Ctrl+Shift+Del → Limpia cache
5. Reinicia Chrome
```

### Edge
```
1. ✅ Soporta voz completo
2. Igual a Chrome
3. Configuración → Privacidad → Micrófono (debe estar ON)
4. Si falla: Reinicia navegador
```

### Safari (Mac/iPhone)
```
1. ✅ Soporta voz completo
2. Verificar: Volumen Mac ≥50%
3. Verificar: No esté muteado
4. Configuración → Accesibilidad → Habla (activar)
5. Si falla: Reinicia Safari
```

### Firefox
```
❌ NO SOPORTA VOZ TODAVÍA
→ Usa Chrome, Edge o Safari en su lugar
```

---

## 8️⃣ CHECKLIST FINAL

```
ANTES DE CONCLUIR QUE NO FUNCIONA:

[ ] ¿Estoy en Chrome, Edge o Safari?
[ ] ¿Volumen del PC está ≥50%?
[ ] ¿Auriculares/parlantes funcionan en YouTube?
[ ] ¿Activé el botón de voz (se pone azul)?
[ ] ¿Espié a que complete el mensaje?
[ ] ¿Abrí F12 y revisé errores?
[ ] ¿Limpié cache (Ctrl+Shift+Del)?
[ ] ¿Reinicié el navegador?
[ ] ¿Intenté en otro navegador?

Si respondiste SÍ a todos → Debe funcionar ✅
```

---

## 🆘 ÚLTIMA OPCIÓN - CONTACTAR

Si nada funciona:

```
1. Abre F12
2. Copia TODO lo que ves en Console
3. Envía a: support@aki.com
4. Incluye:
   - Navegador (Chrome, Edge, Safari)
   - Sistema operativo (Windows, Mac, iPhone, Android)
   - Lo que copió de F12
```

---

## 📝 NOTA TÉCNICA

La voz funciona así:

```
1. Click botón 🔊
   ↓
2. Activa voiceEnabled = true
   ↓
3. Bot envía mensaje
   ↓
4. Función addMessage() detecta bot
   ↓
5. Llama speak(texto)
   ↓
6. Web Speech API sintetiza
   ↓
7. Tu navegador reproduce audio
   ↓
8. ¡Escuchas la voz! 🔊
```

---

## ✨ CONSEJOS ÚTILES

### Para mejor experiencia
```
✅ Usa auriculares (audio más claro)
✅ Pon volumen entre 60-80% (ni muy bajo, ni muy fuerte)
✅ Usa en lugar tranquilo (menos distracciones)
✅ Prueba con texto corto primero
```

### Para problemas
```
✅ Actualiza navegador a última versión
✅ Usa navegador incógnito (sin extensiones)
✅ Reinicia PC completamente
✅ Prueba en otro dispositivo (si tienes)
```

---

## 🎧 PRUEBA RÁPIDA AHORA MISMO

```
1. Abre AKI (index.html)
2. Login
3. Click botón volumen 🔊 (arriba derecha)
4. Deberías escuchar: "Voz activada..."

¿Escuchaste?
✅ SÍ → ¡Perfecto! La voz funciona
❌ NO → Sigue los pasos 1-7 arriba
```

---

**¡La voz debería funcionar ahora! 🔊**

Si tienes dudas, contacta a support@aki.com

Gracias por usar AKI Salud. 🏥❤️
