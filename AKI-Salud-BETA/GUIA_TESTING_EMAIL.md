# 🧪 GUÍA DE TESTING - EMAIL EN AKI SALUD

**Estado:** ✅ LISTO PARA PRUEBAS  
**Fecha:** 13 de Diciembre de 2024  
**Objetivo:** Verificar que el email funciona correctamente

---

## 🎯 Test Plan

### Test 1: Prueba Básica (SIN Configuración)
**Duración:** 5 minutos  
**Requisitos:** Navegador, conexión internet  
**Objetivo:** Verificar que funciona con Formspree automáticamente

#### Pasos:

1. **Abre index.html**
   ```
   Botón derecho → Abrir con → Chrome/Firefox
   O arrastra el archivo al navegador
   ```

2. **Registra un usuario**
   ```
   Nombre: Test User
   DNI: 99999999
   Email: test@example.com
   Teléfono: 1234567890
   Contraseña: test123
   ```

3. **Completa una consulta**
   ```
   Tipo: "Dolor general"
   Síntomas: Marcar al menos 3
   Medicamentos: Escribir "Paracetamol"
   Alergias: "Penicilina"
   ```

4. **Envía la consulta**
   ```
   Haz clic: "Confirmar y Enviar"
   ```

5. **Envía por email**
   ```
   Aparecerá: "¿Deseas enviar por email?"
   Haz clic: "SÍ, Enviar por Email"
   ```

6. **Verifica resultado**
   ```
   Debería aparecer: ✅ ¡Correo enviado exitosamente!
   
   RESULTADO ESPERADO: ✅ ÉXITO
   Si aparece error: ❌ REVISAR CONSOLA (F12)
   ```

---

### Test 2: Consulta Completa CON Documentos
**Duración:** 10 minutos  
**Requisitos:** Archivo PDF o imagen  
**Objetivo:** Verificar que los documentos se registran correctamente

#### Pasos:

1. **Repite Test 1** pero:

2. **En la sección de documentos:**
   ```
   Haz clic: "Seleccionar archivo"
   Sube: cualquier PDF o imagen
   Verifica: que aparezca en la lista
   ```

3. **Completa consulta y envía email**
   ```
   Igual que Test 1
   ```

4. **Abre el email recibido**
   ```
   Ve a: roronoazoroxoro@gmail.com
   Busca: "Nueva Consulta Médica" o similar
   Verifica: que incluya info del documento
   ```

#### Verificaciones:
- [x] Email llegó a roronoazoroxoro@gmail.com
- [x] Incluye nombre del documento
- [x] Incluye tamaño del documento
- [x] Incluye fecha de carga
- [x] El resto de la información es correcta

---

### Test 3: Múltiples Consultas
**Duración:** 15 minutos  
**Objetivo:** Verificar que múltiples emails se envían correctamente

#### Pasos:

1. **Envía 3 consultas diferentes:**
   ```
   Consulta 1: Dolor de cabeza
   Consulta 2: Fiebre
   Consulta 3: Alergia
   ```

2. **Para cada una:**
   ```
   - Completa los datos
   - Envía por email
   - Verifica confirmación
   ```

3. **Revisa los 3 emails:**
   ```
   Debería haber 3 emails en roronoazoroxoro@gmail.com
   Cada uno con información diferente y correcta
   ```

#### Verificaciones:
- [x] Se enviaron los 3 emails
- [x] Todos tienen información diferente
- [x] Todos tienen formato correcto
- [x] Todos llegaron a tiempo

---

### Test 4: Errores y Edge Cases
**Duración:** 10 minutos  
**Objetivo:** Verificar manejo de situaciones especiales

#### Case 4.1: Sin completar todos los datos
```
1. Intenta enviar consulta incompleta
2. Sistema debería mostrar error
3. No debería enviar email
```

#### Case 4.2: Navegador sin soporte
```
1. Prueba en navegador antiguo o Safari
2. Debería funcionar igual (fallback a Formspree)
3. Email debería llegar
```

#### Case 4.3: Sin conexión internet
```
1. Desactiva internet
2. Intenta enviar email
3. Debería mostrar error amable
4. Datos se guardan localmente
```

#### Case 4.4: Inyección de código
```
1. En "Síntomas" escribe: <script>alert('test')</script>
2. Envía email
3. Debería aparecer como texto, no ejecutarse
4. Email debería ser seguro
```

---

## 📊 Matriz de Testing

| Test | Entrada | Salida Esperada | Resultado |
|------|---------|-----------------|-----------|
| Básico | Consulta simple | Email enviado ✅ | ○ |
| Con docs | Consulta + PDF | Email con doc info ✅ | ○ |
| Múltiple | 3 consultas | 3 emails diferentes ✅ | ○ |
| Error | Incompleto | Error message ✅ | ○ |
| Offline | Sin internet | Error amable ✅ | ○ |
| Seguridad | Script injection | Se escapa correctamente ✅ | ○ |

---

## 🔍 Checklist de Verificación

### Visual
- [ ] Botón "SÍ, Enviar por Email" aparece
- [ ] Botón tiene color verde
- [ ] Tiene icono de sobre
- [ ] Texto es claro

### Funcional
- [ ] Email se envía sin errores
- [ ] Aparece confirmación "✅ Correo enviado"
- [ ] Pueden completar consulta sin email
- [ ] Pueden intentar de nuevo si falla

### Datos
- [ ] Email incluye nombre del usuario
- [ ] Email incluye DNI
- [ ] Email incluye teléfono
- [ ] Email incluye conversación completa
- [ ] Email incluye síntomas
- [ ] Email incluye medicamentos
- [ ] Email incluye alergias
- [ ] Email incluye fecha
- [ ] Email incluye documentos (si hay)

### Formato
- [ ] Email tiene HTML bonito
- [ ] Email es legible
- [ ] Email tiene colores consistentes
- [ ] Email tiene información organizada
- [ ] Email tiene iconos
- [ ] Email tiene nota de seguridad

### Navegadores
- [ ] Funciona en Chrome ✅
- [ ] Funciona en Firefox ✅
- [ ] Funciona en Edge ✅
- [ ] Funciona en Safari ⚠️

### Dispositivos
- [ ] Funciona en Desktop
- [ ] Funciona en Tablet
- [ ] Funciona en Mobile

---

## 🐛 Troubleshooting

### Escenario 1: "Error al enviar email"

**Síntomas:**
- Aparece mensaje de error
- Email no llega
- Consola muestra errores

**Soluciones:**
1. ```
   Abre F12 → Console
   Copia el error exacto
   ```
2. ```
   Verifica conexión internet
   Intenta de nuevo
   ```
3. ```
   Borra cache (Ctrl+Shift+Del)
   Recarga página (Ctrl+F5)
   Intenta de nuevo
   ```

### Escenario 2: "Email no llega a bandeja"

**Síntomas:**
- Aparece "✅ Correo enviado"
- Pero el email no está en roronoazoroxoro@gmail.com

**Soluciones:**
1. ```
   Revisa carpeta SPAM
   Podría estar ahí filtrado
   ```
2. ```
   Espera 5-10 minutos
   A veces hay delay
   ```
3. ```
   Intenta enviar otro
   Compara con los anteriores
   ```

### Escenario 3: "Botón de email no aparece"

**Síntomas:**
- Terminas la consulta
- No ves el botón de email

**Soluciones:**
1. ```
   Asegúrate de completar TODOS los campos
   Nombre, síntomas, al menos uno
   ```
2. ```
   Recarga la página (Ctrl+F5)
   A veces hay glitch
   ```
3. ```
   Abre consola (F12)
   Revisa errores JavaScript
   ```

### Escenario 4: "El email llega vacío"

**Síntomas:**
- Email llega pero sin datos

**Soluciones:**
1. ```
   Verifica haber escrito en los campos
   Algunos campos son opcionales
   ```
2. ```
   Carga de nuevo la página
   Intenta de nuevo
   ```

---

## 📱 Testing Responsive

### Desktop (1920x1080)
```
✓ Botón visible
✓ Email se envía
✓ Confirmación clara
✓ No hay errores
```

### Tablet (768x1024)
```
✓ Botón visible
✓ Interfaz responsive
✓ Email se envía
✓ Funcional en modo vertical y horizontal
```

### Mobile (375x667)
```
✓ Botón visible y clickeable
✓ Interfaz adaptada
✓ Email se envía
✓ Sin problemas de scroll
```

---

## 🎬 Grabación de Sesión de Testing

### Script de prueba:

```
[00:00] Abrir index.html en Chrome
[00:05] Registrarse: "Test User"
[00:30] Hacer clic en "Comenzar Consulta"
[00:45] Seleccionar tipo: "Dolor de cabeza"
[01:00] Marcar síntomas
[01:30] Escribir medicamentos
[02:00] Hacer clic "Confirmar y Enviar"
[02:15] Hacer clic "Sí, Enviar por Email"
[02:30] Esperar confirmación ✅
[02:45] Abrir roronoazoroxoro@gmail.com
[03:00] Buscar email nuevo
[03:15] Verificar contenido
[03:30] FIN TEST ✓
```

---

## 📋 Reporte de Testing

Después de hacer los tests, completa esto:

```
═══════════════════════════════════════════════════════
REPORTE DE TESTING - EMAIL EN AKI SALUD
═══════════════════════════════════════════════════════

Fecha: ___/___/______
Navegador: Chrome / Firefox / Edge / Safari
Plataforma: Desktop / Tablet / Mobile

Test 1 - Básico:              ✓ ○ ✗
Test 2 - Con documentos:      ✓ ○ ✗
Test 3 - Múltiples:           ✓ ○ ✗
Test 4 - Errores:             ✓ ○ ✗

Responsividad:                ✓ ○ ✗
Validación de datos:          ✓ ○ ✗
Manejo de errores:            ✓ ○ ✗
Seguridad:                    ✓ ○ ✗

Problemas encontrados:
[Describe aquí cualquier problema]

Observaciones:
[Anota observaciones]

Tester: _______________
═══════════════════════════════════════════════════════
```

---

## ✅ CONCLUSIÓN

Si todos los tests pasan:

✅ **El sistema de email está funcionando correctamente**  
✅ **Listo para ser usado en producción**  
✅ **Documentado y probado**  

---

**¡Gracias por probar AKI Salud! 🙏**

