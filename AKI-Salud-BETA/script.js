/* ================================
   AKI - PLATAFORMA DE SALUD INTEGRAL
   Sistema completo de consultas médicas, gestión de documentos y recetas
   ================================ */

// ================================
// 1. CONFIGURACIÓN Y VARIABLES GLOBALES
// ================================

const ADMIN_PASSWORD = 'admin123456';
const ADMIN_EMAIL = 'admin@aki.com';

// Variables de estado del chat
let currentUser = null;
let currentConsultation = [];
let consultationData = {
    motivo: '',
    sintomas: [],
    medicamentos: [],
    alergias: '',
    historialMedico: '',
    documentos: [],
    fecha: new Date().toLocaleString('es-ES')
};
let uploadedDocuments = [];
let voiceEnabled = false;
let isSenior = false; // Para adultos mayores

// ================================
// 2. INICIALIZACIÓN DE localStorage
// ================================

function initializeLocalStorage() {
    if (!localStorage.getItem('usuarios')) {
        localStorage.setItem('usuarios', JSON.stringify([]));
    }
    if (!localStorage.getItem('consultas')) {
        localStorage.setItem('consultas', JSON.stringify([]));
    }
    if (!localStorage.getItem('recetas')) {
        const defaultRecetas = [
            {
                id: 1,
                nombre: 'Amoxicilina 500mg',
                descripcion: 'Antibiótico de amplio espectro',
                precio: 150.00,
                stock: 50,
                categoria: 'Antibióticos'
            },
            {
                id: 2,
                nombre: 'Ibuprofeno 400mg',
                descripcion: 'Analgésico y antiinflamatorio',
                precio: 80.00,
                stock: 100,
                categoria: 'Analgésicos'
            },
            {
                id: 3,
                nombre: 'Vitamina C 1000mg',
                descripcion: 'Suplemento vitamínico',
                precio: 120.00,
                stock: 75,
                categoria: 'Suplementos'
            }
        ];
        localStorage.setItem('recetas', JSON.stringify(defaultRecetas));
    }
    if (!localStorage.getItem('transacciones')) {
        localStorage.setItem('transacciones', JSON.stringify([]));
    }
}

// ================================
// 3. FUNCIONES DE USUARIOS
// ================================

async function registrarUsuario(nombre, dni, email, telefono, password, edad) {
    // Intentar registrar en backend
    try {
        const res = await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ nombre, dni, email, telefono, password, edad })
        });
        const data = await res.json();
        if (data.ok) {
            // Guardar currentUser en localStorage para compatibilidad con frontend
            localStorage.setItem('currentUser', JSON.stringify({ id: data.user.id, nombre: data.user.nombre, email: data.user.email }));
            return { success: true, message: 'Cuenta creada exitosamente' };
        } else {
            return { success: false, message: data.message || 'Error registrando usuario' };
        }
    } catch (err) {
        console.error('Error registrando en servidor:', err);
        // Fallback a almacenamiento local
        const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
        if (usuarios.find(u => u.email === email)) {
            return { success: false, message: 'El email ya está registrado' };
        }
        const nuevoUsuario = {
            id: Date.now(),
            nombre,
            dni,
            email,
            telefono,
            password: btoa(password),
            edad,
            fechaRegistro: new Date().toLocaleString('es-ES'),
            tipo: 'usuario'
        };
        usuarios.push(nuevoUsuario);
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
        localStorage.setItem('currentUser', JSON.stringify(nuevoUsuario));
        return { success: true, message: 'Cuenta creada localmente (modo offline)' };
    }
}

// ================================
// FUNCIONES DE RECUPERACIÓN DE CONTRASEÑA
// ================================

function generarCodigoVerificacion() {
    return Math.random().toString(36).substr(2, 9).toUpperCase();
}

async function enviarCodigoRecuperacion(email) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.email === email);

    if (!usuario) {
        return { success: false, message: 'El email no está registrado' };
    }

    const codigo = generarCodigoVerificacion();
    const timestamp = Date.now();
    const expiracion = timestamp + (15 * 60 * 1000); // 15 minutos

    // Guardar código temporal
    let codigosRecuperacion = JSON.parse(localStorage.getItem('codigosRecuperacion') || '{}');
    codigosRecuperacion[email] = { codigo, expiracion };
    localStorage.setItem('codigosRecuperacion', JSON.stringify(codigosRecuperacion));

    // Enviar email con código
    const contenidoEmail = `
RECUPERACIÓN DE CONTRASEÑA - AKI SALUD
=====================================

Hola ${usuario.nombre},

Recibimos una solicitud para restablecer tu contraseña. 
Si no fuiste tú, ignora este mensaje.

Tu código de verificación es:

█████████████████████████
█  ${codigo}  █
█████████████████████████

⏰ Este código expira en 15 minutos.

PASOS:
1. Copia el código anterior
2. Regresa a AKI Salud
3. Selecciona "Cambiar Contraseña"
4. Pega el código y establece tu nueva contraseña

Si tienes problemas, contacta con soporte.

=====================================
AKI Salud - Tu Asistente Médico Inteligente
`;

    try {
        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Código de Verificación - Recuperación de Contraseña para ${usuario.nombre}`,
                message: `EMAIL DESTINO: ${email}\n\n${contenidoEmail}`
            })
        });

        if (response.ok) {
            return { success: true, message: 'Código enviado a tu email. Revisa tu bandeja de entrada.' };
        } else {
            return { success: false, message: 'Error al enviar el código. Intenta más tarde.' };
        }
    } catch (error) {
        console.error('Error enviando código:', error);
        return { success: false, message: 'Error de conexión. Intenta más tarde.' };
    }
}

async function validarCodigoYCambiarPassword(email, codigo, nuevaPassword) {
    const codigosRecuperacion = JSON.parse(localStorage.getItem('codigosRecuperacion') || '{}');
    
    if (!codigosRecuperacion[email]) {
        return { success: false, message: 'No hay solicitud de recuperación para este email' };
    }

    const { codigo: codigoGuardado, expiracion } = codigosRecuperacion[email];

    if (Date.now() > expiracion) {
        delete codigosRecuperacion[email];
        localStorage.setItem('codigosRecuperacion', JSON.stringify(codigosRecuperacion));
        return { success: false, message: 'El código ha expirado. Solicita uno nuevo.' };
    }

    if (codigo.toUpperCase() !== codigoGuardado) {
        return { success: false, message: 'Código incorrecto' };
    }

    // Validar contraseña
    if (nuevaPassword.length < 6) {
        return { success: false, message: 'La contraseña debe tener al menos 6 caracteres' };
    }

    // Actualizar contraseña del usuario
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const usuario = usuarios.find(u => u.email === email);

    if (usuario) {
        usuario.password = btoa(nuevaPassword);
        localStorage.setItem('usuarios', JSON.stringify(usuarios));
        
        // Eliminar código de recuperación
        delete codigosRecuperacion[email];
        localStorage.setItem('codigosRecuperacion', JSON.stringify(codigosRecuperacion));

        // Enviar confirmación por email
        try {
            await fetch('https://formspree.io/f/mjggrpjv', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: 'roronoazoroxoro@gmail.com',
                    subject: `Contraseña Actualizada - ${usuario.nombre}`,
                    message: `EMAIL DESTINO: ${email}\n\nTu contraseña ha sido actualizada correctamente en AKI Salud.\n\nSi no realizaste este cambio, contacta inmediatamente con soporte.`
                })
            });
        } catch (err) {
            console.error('Error enviando confirmación:', err);
        }

        return { success: true, message: 'Contraseña actualizada exitosamente. Puedes iniciar sesión ahora.' };
    }

    return { success: false, message: 'Error actualizando contraseña' };
}

async function loginUsuario(email, password) {
    // Intentar login por email/password en backend
    try {
        const res = await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (data.ok) {
            const usuario = data.user;
            isSenior = usuario.edad && usuario.edad >= 65;
            localStorage.setItem('currentUser', JSON.stringify(usuario));
            return { success: true, message: 'Sesión iniciada', tipo: 'usuario' };
        }
    } catch (err) {
        console.error('Error autenticando en servidor:', err);
    }

    // Fallback local (offline)
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    // Verificar si es admin
    if (email === ADMIN_EMAIL && btoa(password) === btoa('admin123456')) {
        localStorage.setItem('currentUser', JSON.stringify({ id: 'admin', email: ADMIN_EMAIL, nombre: 'Administrador', tipo: 'admin' }));
        return { success: true, message: 'Bienvenido Admin', tipo: 'admin' };
    }
    const usuarioLocal = usuarios.find(u => u.email === email && u.password === btoa(password));
    if (usuarioLocal) {
        isSenior = usuarioLocal.edad && usuarioLocal.edad >= 65;
        localStorage.setItem('currentUser', JSON.stringify(usuarioLocal));
        return { success: true, message: 'Sesión iniciada (offline)', tipo: 'usuario' };
    }

    return { success: false, message: 'Email o contraseña incorrectos' };
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser') || 'null');
}

// ================================
// FUNCIONES DE HISTORIAL Y RESUMEN
// ================================

function guardarConsultaEnHistorial(consultationData) {
    const usuario = getCurrentUser();
    if (!usuario) return;

    let historial = JSON.parse(localStorage.getItem('historialConsultas') || '{}');
    if (!historial[usuario.id]) {
        historial[usuario.id] = [];
    }

    const consulta = {
        id: Date.now(),
        fecha: new Date().toLocaleString('es-ES'),
        motivo: consultationData.motivo,
        sintomas: consultationData.sintomas,
        medicamentos: consultationData.medicamentos,
        alergias: consultationData.alergias,
        especialista: consultationData.especialista || 'No asignado',
        estado: consultationData.estado || 'pendiente'
    };

    historial[usuario.id].push(consulta);
    localStorage.setItem('historialConsultas', JSON.stringify(historial));
}

function obtenerResumenSesionesAnteriores() {
    const usuario = getCurrentUser();
    if (!usuario) return null;

    let historial = JSON.parse(localStorage.getItem('historialConsultas') || '{}');
    const consultasUsuario = historial[usuario.id] || [];

    if (consultasUsuario.length === 0) {
        return {
            totalConsultas: 0,
            ultimaConsulta: null,
            motivosPrincipales: [],
            resumen: 'Esta es tu primera sesión. ¡Bienvenido a AKI Salud!'
        };
    }

    // Agrupar por motivos
    const motivosCuenta = {};
    consultasUsuario.forEach(c => {
        motivosCuenta[c.motivo] = (motivosCuenta[c.motivo] || 0) + 1;
    });

    const ultimaConsulta = consultasUsuario[consultasUsuario.length - 1];
    const motivosPrincipales = Object.entries(motivosCuenta)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([motivo, cantidad]) => `${motivo} (${cantidad}x)`);

    return {
        totalConsultas: consultasUsuario.length,
        ultimaConsulta: ultimaConsulta,
        motivosPrincipales: motivosPrincipales,
        resumen: `Tienes ${consultasUsuario.length} consulta(s) anterior(es). Tu última consulta fue por: ${ultimaConsulta.motivo}`
    };
}

function mostrarResumenSesionAnterior() {
    const resumen = obtenerResumenSesionesAnteriores();
    if (!resumen) return;

    if (resumen.totalConsultas === 0) {
        const mensaje = '🆕 PRIMERA SESIÓN\n✨ ¡Bienvenido a AKI Salud! Esta es tu primera consulta con nosotros.';
        addMessage('bot', mensaje);
    } else {
        let mensaje = `📋 RESUMEN DE SESIONES ANTERIORES\n\n`;
        mensaje += `Total de consultas: ${resumen.totalConsultas}\n`;
        mensaje += `Última consulta: ${resumen.ultimaConsulta.fecha}\n`;
        mensaje += `Motivo: ${resumen.ultimaConsulta.motivo}\n\n`;
        
        if (resumen.motivosPrincipales.length > 0) {
            mensaje += `Tus motivos principales:\n`;
            resumen.motivosPrincipales.forEach(m => {
                mensaje += `• ${m}\n`;
            });
        }
        
        mensaje += `\n¿Deseas continuar con un seguimiento o una nueva consulta?`;
        addMessage('bot', mensaje);
    }

    currentConsultation.push({
        sender: 'bot',
        mensaje: resumen.resumen,
        timestamp: new Date()
    });
}

function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// ================================
// 4. FUNCIONES DE VOZ
// ================================

function speak(text) {
    // Función deshabilitada - la síntesis de voz ha sido removida
    return;
}

function toggleVoice() {
    // Función deshabilitada - la síntesis de voz ha sido removida
    alert('⚠️ La funcionalidad de voz ha sido deshabilitada. Por favor, haz clic en los botones para navegar.');
    return;
}

// ================================
// 5. FUNCIONES DE CHAT
// ================================

function addMessage(sender, text) {
    const chatMessages = document.getElementById('chatMessages');
    if (!chatMessages) return;

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    contentDiv.textContent = text;
    
    const timestampDiv = document.createElement('div');
    timestampDiv.className = 'message-timestamp';
    timestampDiv.textContent = new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute:'2-digit'});
    
    messageDiv.appendChild(contentDiv);
    messageDiv.appendChild(timestampDiv);
    
    chatMessages.appendChild(messageDiv);

    setTimeout(() => {
        chatMessages.scrollTop = chatMessages.scrollHeight;
        if (window.innerWidth <= 768) {
            chatMessages.scrollTop = chatMessages.scrollHeight + 100;
        }
    }, 100);
}

function startConsultation() {
    const currentUser = getCurrentUser();
    if (!currentUser) {
        window.location.href = 'index.html';
        return;
    }

    document.getElementById('userGreeting').textContent = `Hola, ${currentUser.nombre}`;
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
        fecha: new Date().toLocaleString('es-ES')
    };

    currentConsultation = [];
    uploadedDocuments = [];

    // Configurar event listeners de controles
    setupConsultationControls();

    const welcomeMsg = `¡Hola ${currentUser.nombre}! 👋 Bienvenido a AKI, tu plataforma de salud integral. Ayúdame a entender tu situación médica respondiendo algunas preguntas. ¿Cuál es el motivo principal de tu consulta hoy?`;
    
    addMessage('bot', welcomeMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: welcomeMsg,
        timestamp: new Date()
    });

    // Mostrar resumen de sesiones anteriores
    setTimeout(() => {
        mostrarResumenSesionAnterior();
    }, 1500);

    setTimeout(() => {
        showConsultationMenu();
    }, 3000);
}

// ================================
// CONFIGURACIÓN DE CONTROLES
// ================================

function setupConsultationControls() {
    // Botón de menú
    const menuBtn = document.getElementById('menuBtn');
    if (menuBtn) {
        menuBtn.addEventListener('click', () => {
            const chatOptions = document.getElementById('chatOptions');
            chatOptions.innerHTML = '';
            chatOptions.style.display = 'flex';
            chatOptions.flexDirection = 'column';
            chatOptions.gap = '10px';

            const confirmMsg = `
                ¿Deseas volver al menú principal? Perderás el progreso de la consulta actual.
            `;
            addMessage('bot', confirmMsg);

            const confirmBtn = document.createElement('button');
            confirmBtn.className = 'option-button btn-danger';
            confirmBtn.innerHTML = '<i class="fas fa-check"></i> Sí, volver al menú';
            confirmBtn.addEventListener('click', startConsultation);

            const cancelBtn = document.createElement('button');
            cancelBtn.className = 'option-button';
            cancelBtn.innerHTML = '<i class="fas fa-times"></i> Cancelar';
            cancelBtn.addEventListener('click', () => {
                chatOptions.style.display = 'none';
            });

            chatOptions.appendChild(confirmBtn);
            chatOptions.appendChild(cancelBtn);
        });
    }

    // Botón de voz
    const voiceBtn = document.getElementById('voiceToggleBtn');
    if (voiceBtn) {
        voiceBtn.style.display = 'none'; // Ocultar botón de voz
    }

    // Botón de cerrar sesión
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
}



function showConsultationMenu() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';

    const opciones = [
        { label: 'Consulta General', icon: 'fa-stethoscope' },
        { label: 'Problema de Salud Específico', icon: 'fa-exclamation-circle' },
        { label: 'Seguimiento de Tratamiento', icon: 'fa-clipboard-check' },
        { label: 'Solicitud de Receta', icon: 'fa-prescription-bottle' },
        { label: 'Emergencia', icon: 'fa-ambulance' }
    ];

    opciones.forEach(opcion => {
        const btn = document.createElement('button');
        btn.className = 'option-button';
        btn.innerHTML = `<i class="fas ${opcion.icon}"></i> ${opcion.label}`;
        btn.addEventListener('click', () => selectConsultationType(opcion.label));
        optionsDiv.appendChild(btn);
    });
}

function selectConsultationType(tipo) {
    consultationData.motivo = tipo;
    
    addMessage('user', tipo);
    currentConsultation.push({
        sender: 'user',
        mensaje: tipo,
        timestamp: new Date()
    });

    // Manejar emergencia especialmente
    if (tipo === 'Emergencia') {
        handleEmergency();
        return;
    }

    const followUp = `Entendido. Registraré tu consulta como "${tipo}". ¿Podrías describir tus síntomas o la razón de tu consulta en detalle?`;
    addMessage('bot', followUp);
    currentConsultation.push({
        sender: 'bot',
        mensaje: followUp,
        timestamp: new Date()
    });

    showSymptomsInput();
}

// ================================
// FUNCIONES DE EMERGENCIA
// ================================

function handleEmergency() {
    const emergencyMsg = `
🚨 ¡EMERGENCIA!

📞 LÍNEA DE EMERGENCIA: 911

Te estamos redirigiendo a información de servicios de emergencia inmediatamente.

Por favor:
1. Mantén la calma
2. Llama al 911 de inmediato
3. Proporciona tu ubicación exacta
4. Describe brevemente tu situación médica

Si estás en una situación crítica, por favor CUELGA AHORA Y LLAMA AL 911.
    `;

    addMessage('bot', emergencyMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: emergencyMsg,
        timestamp: new Date()
    });

    setTimeout(() => {
        const optionsDiv = document.getElementById('chatOptions');
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.flexDirection = 'column';
        optionsDiv.gap = '10px';

        const callBtn = document.createElement('button');
        callBtn.className = 'option-button btn-emergency';
        callBtn.innerHTML = '<i class="fas fa-phone"></i> Llamar a 911';
        callBtn.addEventListener('click', () => {
            window.location.href = 'tel:911';
        });

        const infoBtn = document.createElement('button');
        infoBtn.className = 'option-button';
        infoBtn.innerHTML = '<i class="fas fa-hospital"></i> Hospitales Cercanos';
        infoBtn.addEventListener('click', showNearbyHospitals);

        const continueBtn = document.createElement('button');
        continueBtn.className = 'option-button';
        continueBtn.innerHTML = '<i class="fas fa-home"></i> Volver al Menú';
        continueBtn.addEventListener('click', startConsultation);

        optionsDiv.appendChild(callBtn);
        optionsDiv.appendChild(infoBtn);
        optionsDiv.appendChild(continueBtn);
    }, 1500);
}

function showNearbyHospitals() {
    const optionsDiv = document.getElementById('chatOptions');
    
    const hospitalsMsg = `
🏥 CENTROS DE EMERGENCIA RECOMENDADOS:

📍 Policonsultorio Principal
   Dirección: [Tu dirección de policonsultorio]
   Teléfono: [Tu teléfono]
   Distancia: Ubicación actual

📍 Obra Social - Sucursal Emergencias
   Dirección: [Tu dirección de obra social]
   Teléfono: [Tu teléfono]
   Horario: 24/7

⚠️ RECUERDA: En caso de EMERGENCIA CRÍTICA siempre llama al 911
    `;

    addMessage('bot', hospitalsMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: hospitalsMsg,
        timestamp: new Date()
    });

    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';
    optionsDiv.gap = '10px';

    const backBtn = document.createElement('button');
    backBtn.className = 'option-button';
    backBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Atrás';
    backBtn.addEventListener('click', handleEmergency);
    optionsDiv.appendChild(backBtn);

    const emailBtn = document.createElement('button');
    emailBtn.className = 'option-button';
    emailBtn.style.backgroundColor = '#28a745';
    emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Registrar Emergencia por Email';
    emailBtn.addEventListener('click', sendEmergencyEmail);
    optionsDiv.appendChild(emailBtn);
}

// ================================
// SEGUIMIENTO DE TRATAMIENTO
// ================================

function showTreatmentTracking() {
    const usuario = getCurrentUser();
    
    const trackingMsg = `
📊 SEGUIMIENTO DE TRATAMIENTO PERSONALIZADO

Analizando tus datos de tratamiento asignado...
    `;

    addMessage('bot', trackingMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: trackingMsg,
        timestamp: new Date()
    });

    // Datos de ejemplo - en producción serían de una BD
    const treatmentData = {
        nombreTratamiento: 'Control de Presión Arterial',
        fechaInicio: '2025-10-15',
        medicamentos: ['Losartán 50mg - 1 vez/día', 'Hidroclorotiazida 25mg - 1 vez/día'],
        avance: 75,
        proximoControl: '2026-02-20',
        mediciones: [
            { fecha: '2025-12-01', sistolica: 145, diastolica: 92 },
            { fecha: '2025-12-15', sistolica: 138, diastolica: 88 },
            { fecha: '2026-01-01', sistolica: 135, diastolica: 85 },
            { fecha: '2026-02-03', sistolica: 132, diastolica: 82 }
        ]
    };

    setTimeout(() => {
        const optionsDiv = document.getElementById('chatOptions');
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.flexDirection = 'column';
        optionsDiv.gap = '10px';

        const detailMsg = `
✅ PROGRESO DE TU TRATAMIENTO

🏥 Tratamiento: ${treatmentData.nombreTratamiento}
📅 Iniciado: ${treatmentData.fechaInicio}
📈 Avance: ${treatmentData.avance}%

💊 Medicamentos Asignados:
${treatmentData.medicamentos.map(m => `   • ${m}`).join('\n')}

📋 Tus Mediciones Recientes:
${treatmentData.mediciones.map(m => `   📅 ${m.fecha}: ${m.sistolica}/${m.diastolica} mmHg`).join('\n')}

📊 ANÁLISIS:
✨ ¡Excelente! Tu presión arterial está mejorando consistentemente.
   - Tendencia: En descenso (positivo)
   - Estabilidad: Muy buena
   - Próximo control: ${treatmentData.proximoControl}

💡 RECOMENDACIONES:
   • Mantén la medicación actual
   • Continúa con ejercicio moderado (30 min/día)
   • Reduce ingesta de sal
   • Mide tu presión 2 veces por semana

📞 ¿Necesitas ajustar algo en tu tratamiento? Puedo reportarlo al médico.
        `;

        addMessage('bot', detailMsg);
        currentConsultation.push({
            sender: 'bot',
            mensaje: detailMsg,
            timestamp: new Date()
        });

        // Botones de acción
        const downloadBtn = document.createElement('button');
        downloadBtn.className = 'option-button';
        downloadBtn.innerHTML = '<i class="fas fa-download"></i> Descargar Reporte';
        downloadBtn.addEventListener('click', () => {
            addMessage('bot', '📄 Reporte descargado a tu dispositivo.');
        });

        const adjustBtn = document.createElement('button');
        adjustBtn.className = 'option-button';
        adjustBtn.innerHTML = '<i class="fas fa-edit"></i> Reportar Cambios';
        adjustBtn.addEventListener('click', () => {
            const optDiv = document.getElementById('chatOptions');
            optDiv.innerHTML = '';
            optDiv.style.display = 'flex';
            optDiv.flexDirection = 'column';

            const changeDiv = document.createElement('div');
            changeDiv.className = 'consultation-input-group';
            changeDiv.innerHTML = `
                <label>¿Qué cambios deseas reportar?</label>
                <textarea id="treatmentChanges" placeholder="Describe cualquier síntoma nuevo o cambio que hayas notado..." rows="3"></textarea>
            `;
            optDiv.appendChild(changeDiv);

            const submitBtn = document.createElement('button');
            submitBtn.className = 'btn-primary';
            submitBtn.innerHTML = '<i class="fas fa-send"></i> Reportar';
            submitBtn.addEventListener('click', () => {
                const changes = document.getElementById('treatmentChanges').value;
                if (changes.trim()) {
                    addMessage('bot', '✅ Cambios reportados. Tu médico revisará esta información.');
                    startConsultation();
                }
            });
            optDiv.appendChild(submitBtn);
        });

        const emailBtn = document.createElement('button');
        emailBtn.className = 'option-button';
        emailBtn.style.backgroundColor = '#28a745';
        emailBtn.style.borderColor = '#28a745';
        emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Enviar por Email';
        emailBtn.addEventListener('click', sendTreatmentTrackingEmail);

        const backBtn = document.createElement('button');
        backBtn.className = 'option-button';
        backBtn.innerHTML = '<i class="fas fa-home"></i> Volver al Menú';
        backBtn.addEventListener('click', startConsultation);

        optionsDiv.appendChild(downloadBtn);
        optionsDiv.appendChild(adjustBtn);
        optionsDiv.appendChild(emailBtn);
        optionsDiv.appendChild(backBtn);
    }, 1500);
}

// ================================
// PROBLEMA DE SALUD ESPECÍFICO
// ================================

function showHealthProblemSolution() {
    const solutionMsg = `
🏥 CENTROS DE ATENCIÓN DISPONIBLES

Te mostraremos dónde puedes recibir atención especializada para tu problema.
    `;

    addMessage('bot', solutionMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: solutionMsg,
        timestamp: new Date()
    });

    setTimeout(() => {
        const optionsDiv = document.getElementById('chatOptions');
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.flexDirection = 'column';
        optionsDiv.gap = '10px';

        const detailMsg = `
📍 OPCIONES DE ATENCIÓN ESPECIALIZADA

🏥 POLICONSULTORIO PRINCIPAL
   Dirección: Av. Principal 1234, Esquina calle López
   Teléfono: (376) 4XX-XXXX
   Horario: Lunes a Viernes 8:00-18:00
                  Sábado 8:00-13:00
   Especialidades: Cardiología, Dermatología, Gastroenterología
   
   📞 Llamar para turno
   🌐 Web: [enlace]
   📧 Email: turnos@policonsultorio.com

🏥 OBRA SOCIAL - SUCURSAL ESPECIALIDADES
   Dirección: Calle Secundaria 5678
   Teléfono: (376) 5XX-XXXX
   Horario: Lunes a Viernes 8:00-20:00
   
   ✅ Cobertura: 100% (Afiliado)
   🎯 Especialista disponible
   
   📞 Llamar para turno
   🌐 Portal: [enlace]

⚠️ INFORMACIÓN IMPORTANTE:
   • Lleva tu DNI y carnet de afiliado
   • Llega 10 minutos antes
   • Trae todos tus estudios previos
   • Consulta con cobertura de tu obra social
        `;

        addMessage('bot', detailMsg);
        currentConsultation.push({
            sender: 'bot',
            mensaje: detailMsg,
            timestamp: new Date()
        });

        const callPoliconsultorioBtn = document.createElement('button');
        callPoliconsultorioBtn.className = 'option-button';
        callPoliconsultorioBtn.innerHTML = '<i class="fas fa-phone"></i> Llamar al Policonsultorio';
        callPoliconsultorioBtn.addEventListener('click', () => {
            window.location.href = 'tel:+543764xxxxx';
        });

        const callObraSocialBtn = document.createElement('button');
        callObraSocialBtn.className = 'option-button';
        callObraSocialBtn.innerHTML = '<i class="fas fa-phone"></i> Llamar a Obra Social';
        callObraSocialBtn.addEventListener('click', () => {
            window.location.href = 'tel:+543765xxxxx';
        });

        const bookBtn = document.createElement('button');
        bookBtn.className = 'option-button';
        bookBtn.innerHTML = '<i class="fas fa-calendar"></i> Solicitar Turno';
        bookBtn.addEventListener('click', () => {
            addMessage('bot', '📅 Turno solicitado. Te llamaremos en breve para confirmar.');
            // Enviar email de turno
            sendAppointmentEmail(consultationData);
            setTimeout(() => startConsultation(), 2000);
        });

        const emailBtn = document.createElement('button');
        emailBtn.className = 'option-button';
        emailBtn.style.backgroundColor = '#28a745';
        emailBtn.style.borderColor = '#28a745';
        emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Enviar por Email';
        emailBtn.addEventListener('click', sendHealthProblemEmail);

        const backBtn = document.createElement('button');
        backBtn.className = 'option-button';
        backBtn.innerHTML = '<i class="fas fa-home"></i> Volver al Menú';
        backBtn.addEventListener('click', startConsultation);

        optionsDiv.appendChild(callPoliconsultorioBtn);
        optionsDiv.appendChild(callObraSocialBtn);
        optionsDiv.appendChild(bookBtn);
        optionsDiv.appendChild(emailBtn);
        optionsDiv.appendChild(backBtn);
    }, 1200);
}

// ================================
// CONSULTA GENERAL CON ESPECIALISTA
// ================================

function showSpecialistPanel() {
    const specialistMsg = `
👨‍⚕️ CONECTA CON UN ESPECIALISTA

Te conectaremos con un doctor especialista disponible ahora mismo.
    `;

    addMessage('bot', specialistMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: specialistMsg,
        timestamp: new Date()
    });

    setTimeout(() => {
        const optionsDiv = document.getElementById('chatOptions');
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.flexDirection = 'column';
        optionsDiv.gap = '10px';

        // Simulación de especialistas disponibles
        const specialists = [
            { id: 1, name: 'Dr. Juan García', specialty: 'Medicina General', available: true, experience: '15 años', phone: '3764621418' },
            { id: 2, name: 'Dra. María López', specialty: 'Medicina Familiar', available: true, experience: '12 años', phone: '3765026029' },
            { id: 3, name: 'Dr. Carlos Rodríguez', specialty: 'Médico Internista', available: false, experience: '20 años', phone: '3765000000' }
        ];

        const availableMsg = `
👨‍⚕️ ESPECIALISTAS DISPONIBLES AHORA:

${specialists.filter(s => s.available).map((s, i) => `
${i + 1}. ${s.name}
   Especialidad: ${s.specialty}
   Experiencia: ${s.experience}
   ✅ En línea ahora
`).join('\n')}

Selecciona un especialista para iniciar la videoconsulta.
        `;

        addMessage('bot', availableMsg);
        currentConsultation.push({
            sender: 'bot',
            mensaje: availableMsg,
            timestamp: new Date()
        });

        specialists.filter(s => s.available).forEach((specialist, index) => {
            const btn = document.createElement('button');
            btn.className = 'option-button specialist-button';
            btn.innerHTML = `
                <div style="text-align: left;">
                    <strong>${specialist.name}</strong><br>
                    <small>${specialist.specialty} • ${specialist.experience}</small>
                </div>
            `;
            btn.addEventListener('click', () => startVideoConsultation(specialist));
            optionsDiv.appendChild(btn);
        });

        const scheduleBtn = document.createElement('button');
        scheduleBtn.className = 'option-button';
        scheduleBtn.innerHTML = '<i class="fas fa-calendar-plus"></i> Agendar para Otro Momento';
        scheduleBtn.addEventListener('click', () => {
            const optDiv = document.getElementById('chatOptions');
            optDiv.innerHTML = '';
            optDiv.style.display = 'flex';
            optDiv.flexDirection = 'column';

            const scheduleDiv = document.createElement('div');
            scheduleDiv.className = 'consultation-input-group';
            scheduleDiv.innerHTML = `
                <label for="consultationDate">Selecciona fecha y hora:</label>
                <input type="datetime-local" id="consultationDate">
                <label for="consultationReason">¿Qué deseas consultar?</label>
                <textarea id="consultationReason" placeholder="Describe brevemente tu consulta..." rows="3"></textarea>
            `;
            optDiv.appendChild(scheduleDiv);

            const scheduleSubmitBtn = document.createElement('button');
            scheduleSubmitBtn.className = 'btn-primary';
            scheduleSubmitBtn.innerHTML = '<i class="fas fa-check"></i> Agendar';
            scheduleSubmitBtn.addEventListener('click', () => {
                const date = document.getElementById('consultationDate').value;
                const reason = document.getElementById('consultationReason').value;
                
                if (date && reason.trim()) {
                    addMessage('bot', `
✅ CITA AGENDADA

📅 Fecha y Hora: ${new Date(date).toLocaleString('es-ES')}
📝 Motivo: ${reason}

📧 Te enviaremos un email de confirmación con:
   • Link para la videoconsulta
   • Datos del especialista
   • Recomendaciones previas

⏰ Te recordaremos 30 minutos antes de la cita.
                    `);
                    setTimeout(() => startConsultation(), 2000);
                }
            });
            optDiv.appendChild(scheduleSubmitBtn);
        });

        const emailBtn = document.createElement('button');
        emailBtn.className = 'option-button';
        emailBtn.style.backgroundColor = '#28a745';
        emailBtn.style.borderColor = '#28a745';
        emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Enviar por Email';
        emailBtn.addEventListener('click', sendConsultationDirectly);

        const backBtn = document.createElement('button');
        backBtn.className = 'option-button';
        backBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Volver';
        backBtn.addEventListener('click', startConsultation);

        optionsDiv.appendChild(scheduleBtn);
        optionsDiv.appendChild(emailBtn);
        optionsDiv.appendChild(backBtn);
    }, 1500);
}

function startVideoConsultation(specialist) {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    
    // Mostrar opciones de contacto con el especialista
    showSpecialistContactOptions(specialist);
}

// Mostrar opciones de contacto directo con especialista
function showSpecialistContactOptions(specialist) {
    const optionsDiv = document.getElementById('chatOptions');
    
    const contactMsg = `
👨‍⚕️ CONTACTAR CON ${specialist.name.toUpperCase()}

${specialist.specialty}
Experiencia: ${specialist.experience}
📞 ${specialist.phone}

Selecciona cómo deseas contactar al doctor:
    `;
    
    addMessage('bot', contactMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: contactMsg,
        timestamp: new Date()
    });
    
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';
    optionsDiv.gap = '10px';
    
    // Botón para videollamada
    const videoBtn = document.createElement('button');
    videoBtn.className = 'option-button';
    videoBtn.innerHTML = '<i class="fas fa-video"></i> Videollamada';
    videoBtn.addEventListener('click', () => {
        handleSpecialistContact(specialist, 'video');
    });
    
    // Botón para llamada telefónica
    const phoneBtn = document.createElement('button');
    phoneBtn.className = 'option-button';
    phoneBtn.innerHTML = '<i class="fas fa-phone"></i> Llamada Telefónica';
    phoneBtn.addEventListener('click', () => {
        handleSpecialistContact(specialist, 'call');
    });
    
    // Botón para WhatsApp/Mensaje
    const whatsappBtn = document.createElement('button');
    whatsappBtn.className = 'option-button';
    whatsappBtn.innerHTML = '<i class="fas fa-comment-dots"></i> Mensaje de Texto';
    whatsappBtn.addEventListener('click', () => {
        handleSpecialistContact(specialist, 'message');
    });
    
    // Botón para volver
    const backBtn = document.createElement('button');
    backBtn.className = 'option-button';
    backBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Volver';
    backBtn.addEventListener('click', showSpecialistPanel);
    
    optionsDiv.appendChild(videoBtn);
    optionsDiv.appendChild(phoneBtn);
    optionsDiv.appendChild(whatsappBtn);
    optionsDiv.appendChild(backBtn);
}

// Manejar contacto con especialista
function handleSpecialistContact(specialist, type) {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    
    switch(type) {
        case 'video':
            // Simular videollamada
            addMessage('bot', `📱 Iniciando videollamada con ${specialist.name}...\n\n⏳ Por favor espera, conectando con el especialista...\n\n(En una aplicación real, esto abrirá una plataforma de videollamada como Zoom, Google Meet, etc.)`);
            currentConsultation.push({
                sender: 'bot',
                mensaje: `Videollamada iniciada con ${specialist.name}`,
                timestamp: new Date()
            });
            
            setTimeout(() => {
                addMessage('bot', `✅ Conexión establecida. Ya estás en videollamada con ${specialist.name}. Por favor mantén la calma y describe tus síntomas.`);
                // Después de la llamada, mostrar opción de volver
                setTimeout(() => {
                    showPostConsultationOptions();
                }, 5000);
            }, 3000);
            break;
            
        case 'call':
            // Iniciar llamada telefónica
            addMessage('bot', `☎️ Llamando a ${specialist.name} al ${specialist.phone}...\n\n⏳ Por favor espera, conectando...`);
            currentConsultation.push({
                sender: 'bot',
                mensaje: `Llamada iniciada con ${specialist.name} - ${specialist.phone}`,
                timestamp: new Date()
            });
            
            // Abrir tel: link
            setTimeout(() => {
                window.location.href = `tel:${specialist.phone}`;
                addMessage('bot', `📞 Iniciando llamada al ${specialist.phone}. Si no se abre automáticamente, marca manualmente.`);
            }, 1500);
            break;
            
        case 'message':
            // Enviar mensaje vía WhatsApp o SMS
            addMessage('bot', `💬 Iniciando conversación con ${specialist.name}...`);
            currentConsultation.push({
                sender: 'bot',
                mensaje: `Mensaje iniciado con ${specialist.name}`,
                timestamp: new Date()
            });
            
            optionsDiv.innerHTML = '';
            optionsDiv.style.display = 'flex';
            optionsDiv.flexDirection = 'column';
            optionsDiv.gap = '10px';
            
            // Crear textarea para mensaje
            const msgDiv = document.createElement('div');
            msgDiv.className = 'consultation-input-group';
            msgDiv.innerHTML = `
                <label>Escribe tu mensaje para ${specialist.name}:</label>
                <textarea id="doctorMessage" placeholder="Describe tus síntomas o consulta..." rows="4"></textarea>
            `;
            optionsDiv.appendChild(msgDiv);
            
            const sendWhatsappBtn = document.createElement('button');
            sendWhatsappBtn.className = 'btn-primary';
            sendWhatsappBtn.innerHTML = '<i class="fab fa-whatsapp"></i> Enviar por WhatsApp';
            sendWhatsappBtn.addEventListener('click', () => {
                const message = document.getElementById('doctorMessage').value;
                if (message.trim()) {
                    const whatsappUrl = `https://wa.me/${specialist.phone}?text=${encodeURIComponent(`Hola Dr/Dra ${specialist.name},\n\n${message}`)}`;
                    window.open(whatsappUrl, '_blank');
                    
                    addMessage('bot', `✅ Abriendo WhatsApp para enviar mensaje a ${specialist.name}...`);
                    
                    // Guardar mensaje en consulta
                    consultationData.mensajeEspecialista = message;
                    
                    // Enviar también a FormSpree
                    sendMessageViaFormspree(specialist, message, 'whatsapp');
                }
            });
            
            const sendSmsBtn = document.createElement('button');
            sendSmsBtn.className = 'btn-primary';
            sendSmsBtn.style.backgroundColor = '#17a2b8';
            sendSmsBtn.innerHTML = '<i class="fas fa-sms"></i> Enviar SMS';
            sendSmsBtn.addEventListener('click', () => {
                const message = document.getElementById('doctorMessage').value;
                if (message.trim()) {
                    const smsUrl = `sms:${specialist.phone}?body=${encodeURIComponent(message)}`;
                    window.location.href = smsUrl;
                    
                    addMessage('bot', `✅ Abriendo SMS para enviar mensaje a ${specialist.name}...`);
                    
                    // Guardar mensaje en consulta
                    consultationData.mensajeEspecialista = message;
                    
                    // Enviar también a FormSpree
                    sendMessageViaFormspree(specialist, message, 'sms');
                }
            });
            
            optionsDiv.appendChild(sendWhatsappBtn);
            optionsDiv.appendChild(sendSmsBtn);
            
            const backContactBtn = document.createElement('button');
            backContactBtn.className = 'option-button';
            backContactBtn.innerHTML = '<i class="fas fa-arrow-left"></i> Volver';
            backContactBtn.addEventListener('click', () => showSpecialistContactOptions(specialist));
            optionsDiv.appendChild(backContactBtn);
            
            break;
    }
}

// Enviar mensaje a FormSpree
async function sendMessageViaFormspree(specialist, message, method) {
    const usuario = getCurrentUser();
    
    try {
        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Mensaje de Usuario a ${specialist.name} - ${method.toUpperCase()}`,
                message: `
Mensaje enviado por: ${usuario?.nombre || 'Usuario'}
Email: ${usuario?.email}
Teléfono: ${usuario?.telefono}

Especialista: ${specialist.name}
Método de contacto: ${method.toUpperCase()}
Teléfono especialista: ${specialist.phone}

---MENSAJE---
${message}

---
Sistema AKI Salud BETA
                `
            })
        });
        
        if (response.ok) {
            console.log('Mensaje guardado en FormSpree');
        }
    } catch (error) {
        console.error('Error al guardar mensaje:', error);
    }
}

// Función antigua - mantener para compatibilidad
function startVideoConsultationOld(specialist) {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';

    const startMsg = `
🎥 INICIANDO VIDEOCONSULTA...

👨‍⚕️ Especialista: ${specialist.name}
📞 Especialidad: ${specialist.specialty}

⏳ Conectando... Por favor espera mientras se establece la conexión.

💡 CONSEJOS:
   • Asegúrate de estar en un lugar tranquilo
   • Verifica tu cámara y micrófono
   • Ten a mano tu documentación médica
   • La sesión será grabada con tu consentimiento
    `;

    addMessage('bot', startMsg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: startMsg,
        timestamp: new Date()
    });

    setTimeout(() => {
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.flexDirection = 'column';
        optionsDiv.gap = '10px';

        const connectedMsg = `
✅ ¡CONECTADO!

La videoconsulta con ${specialist.name} ha iniciado.

[Panel de video simulado]

Duración: Hasta 30 minutos
Grabación: Sí ✓
Chat privado: Disponible
        `;

        addMessage('bot', connectedMsg);

        const endBtn = document.createElement('button');
        endBtn.className = 'option-button btn-danger';
        endBtn.innerHTML = '<i class="fas fa-phone-slash"></i> Finalizar Consulta';
        endBtn.addEventListener('click', () => {
            addMessage('bot', `
✅ CONSULTA FINALIZADA

👨‍⚕️ Gracias por usar AKI
📋 Se guardó un registro de tu consulta
📧 Te enviaremos:
   • Resumen de la consulta
   • Recetas (si aplica)
   • Recomendaciones del especialista
   • Video grabado (opcional)

⭐ ¿Deseas calificar esta consulta?
            `);
            setTimeout(() => startConsultation(), 2000);
        });

        optionsDiv.appendChild(endBtn);
    }, 3000);
}

// ================================
// FUNCIONES DE RECETAS
// ================================

function showRecipeRequest() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'none';

    const msg = '📋 Perfecto. Ahora puedes describir la receta que necesitas y enviar una foto del medicamento o la receta prescrita.';
    addMessage('bot', msg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: msg,
        timestamp: new Date()
    });

    setTimeout(() => {
        const optDiv = document.getElementById('chatOptions');
        optDiv.innerHTML = '';
        optDiv.style.display = 'flex';
        optDiv.flexDirection = 'column';
        optDiv.gap = '10px';

        // Sección de descripción de receta
        const descDiv = document.createElement('div');
        descDiv.className = 'consultation-input-group';
        descDiv.innerHTML = `
            <label for="recipeDescription">Describe la receta o medicamento que necesitas:</label>
            <textarea id="recipeDescription" placeholder="Ej: Necesito Amoxicilina 500mg, 30 cápsulas..." rows="3"></textarea>
        `;
        optDiv.appendChild(descDiv);

        // Sección de carga de foto
        const photoDiv = document.createElement('div');
        photoDiv.className = 'consultation-input-group';
        photoDiv.innerHTML = `
            <label for="recipePhoto">Foto de la receta o medicamento (opcional):</label>
            <input type="file" id="recipePhoto" accept="image/*" />
            <label for="recipePhoto" class="btn-upload" style="display: inline-block; margin-top: 10px;">
                <i class="fas fa-camera"></i> Tomar/Seleccionar Foto
            </label>
            <div id="photoPreview" style="margin-top: 10px;"></div>
        `;
        optDiv.appendChild(photoDiv);

        // Botón de envío
        const submitBtn = document.createElement('button');
        submitBtn.className = 'btn-primary';
        submitBtn.innerHTML = '<i class="fas fa-paper-plane"></i> Enviar Solicitud de Receta';
        submitBtn.addEventListener('click', submitRecipeRequest);
        optDiv.appendChild(submitBtn);

        // Botón de envío por email
        const emailBtn = document.createElement('button');
        emailBtn.className = 'btn-primary';
        emailBtn.style.backgroundColor = '#28a745';
        emailBtn.style.marginTop = '5px';
        emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Enviar por Email';
        emailBtn.addEventListener('click', sendRecipeRequestEmail);
        optDiv.appendChild(emailBtn);

        // Vista previa de foto
        document.getElementById('recipePhoto').addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    const preview = document.getElementById('photoPreview');
                    preview.innerHTML = `
                        <div style="text-align: center;">
                            <img src="${event.target.result}" style="max-width: 200px; max-height: 200px; border-radius: 8px; margin-top: 10px;">
                            <p style="font-size: 12px; color: #666; margin-top: 5px;">Foto lista para enviar</p>
                        </div>
                    `;
                };
                reader.readAsDataURL(file);
            }
        });
    }, 1000);
}

function submitRecipeRequest() {
    const description = document.getElementById('recipeDescription').value;
    const photoInput = document.getElementById('recipePhoto');
    const photo = photoInput.files[0];

    if (!description.trim()) {
        addMessage('bot', '❌ Por favor describe la receta que necesitas.');
        return;
    }

    consultationData.motivo = 'Solicitud de Receta';
    consultationData.sintomas = [description];

    const usuario = getCurrentUser();
    const recipeRequest = {
        id: Date.now(),
        usuario: usuario.id,
        nombreUsuario: usuario.nombre,
        dniUsuario: usuario.dni,
        telefonoUsuario: usuario.telefono,
        descripcionReceta: description,
        tienePhoto: !!photo,
        photoName: photo ? photo.name : null,
        photoType: photo ? photo.type : null,
        fecha: new Date().toLocaleString('es-ES'),
        estado: 'pendiente'
    };

    // Guardar solicitud
    const requests = JSON.parse(localStorage.getItem('recipeRequests') || '[]');
    requests.push(recipeRequest);
    localStorage.setItem('recipeRequests', JSON.stringify(requests));

    // Si hay foto, guardarla
    if (photo) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const photoData = {
                requestId: recipeRequest.id,
                photoData: e.target.result
            };
            const photos = JSON.parse(localStorage.getItem('recipePhotos') || '[]');
            photos.push(photoData);
            localStorage.setItem('recipePhotos', JSON.stringify(photos));
            
            // Enviar email con la foto
            sendRecipeEmailWithAttachment(recipeRequest, photo.name, e.target.result);
        };
        reader.readAsDataURL(photo);
    } else {
        // Enviar email sin foto
        sendRecipeEmailWithAttachment(recipeRequest, null, null);
    }

    addMessage('bot', `
✅ ¡Solicitud de receta enviada!

📋 SOLICITUD REGISTRADA:
Medicamento: ${description}
${photo ? `Foto: ${photo.name}` : 'Sin foto adjunta'}
Fecha: ${recipeRequest.fecha}

📧 Te estamos enviando un resumen a tu correo...
Nuestros especialistas revisarán tu solicitud y se contactarán contigo en breve.
    `);

    setTimeout(() => {
        const optionsDiv = document.getElementById('chatOptions');
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.flexDirection = 'column';

        const continueBtn = document.createElement('button');
        continueBtn.className = 'option-button';
        continueBtn.innerHTML = '<i class="fas fa-home"></i> Volver al Menú';
        continueBtn.addEventListener('click', startConsultation);

        optionsDiv.appendChild(continueBtn);
    }, 2000);
}

function showSymptomsInput() {
    // Si es solicitud de receta, mostrar formulario especial
    if (consultationData.motivo === 'Solicitud de Receta') {
        showRecipeRequest();
        return;
    }

    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';

    const inputDiv = document.createElement('div');
    inputDiv.className = 'consultation-input-group';
    inputDiv.innerHTML = `
        <textarea id="symptomsInput" placeholder="Describe tus síntomas o problema..." rows="4"></textarea>
        <button class="btn-primary" id="submitSymptomsBtn">Enviar Descripción</button>
    `;
    
    optionsDiv.appendChild(inputDiv);

    document.getElementById('submitSymptomsBtn').addEventListener('click', () => {
        const symptoms = document.getElementById('symptomsInput').value;
        if (symptoms.trim()) {
            consultationData.sintomas = [symptoms];
            addMessage('user', symptoms);
            currentConsultation.push({
                sender: 'user',
                mensaje: symptoms,
                timestamp: new Date()
            });

            // Para seguimiento de tratamiento, mostrar opciones especiales
            if (consultationData.motivo === 'Seguimiento de Tratamiento') {
                showTreatmentTracking();
            } else if (consultationData.motivo === 'Problema de Salud Específico') {
                showHealthProblemSolution();
            } else if (consultationData.motivo === 'Consulta General') {
                showSpecialistPanel();
            } else {
                askFollowUp();
            }
        }
    });
}

function askFollowUp() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';

    const questions = [
        {
            question: '¿Estás tomando algún medicamento actualmente?',
            key: 'medicamentos',
            type: 'text'
        },
        {
            question: '¿Tienes alguna alergia conocida?',
            key: 'alergias',
            type: 'text'
        }
    ];

    let currentQuestionIndex = 0;

    function showQuestion() {
        if (currentQuestionIndex >= questions.length) {
            askForDocuments();
            return;
        }

        const q = questions[currentQuestionIndex];
        const msg = q.question;
        addMessage('bot', msg);
        currentConsultation.push({
            sender: 'bot',
            mensaje: msg,
            timestamp: new Date()
        });

        optionsDiv.innerHTML = '';
        const inputDiv = document.createElement('div');
        inputDiv.className = 'consultation-input-group';
        inputDiv.innerHTML = `
            <textarea id="answerInput" placeholder="Tu respuesta..." rows="3"></textarea>
            <button class="btn-primary" id="submitAnswerBtn">Siguiente</button>
        `;
        optionsDiv.appendChild(inputDiv);

        document.getElementById('submitAnswerBtn').addEventListener('click', () => {
            const answer = document.getElementById('answerInput').value || 'No especificado';
            consultationData[q.key] = answer;
            addMessage('user', answer);
            currentConsultation.push({
                sender: 'user',
                mensaje: answer,
                timestamp: new Date()
            });

            currentQuestionIndex++;
            showQuestion();
        });
    }

    showQuestion();
}

function askForDocuments() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'none';

    const msg = '📄 Perfecto. Ahora puedes cargar documentos médicos (análisis, informes, recetas previas, etc.). ¿Deseas cargar algún documento?';
    addMessage('bot', msg);
    currentConsultation.push({
        sender: 'bot',
        mensaje: msg,
        timestamp: new Date()
    });

    setTimeout(() => {
        const optDiv = document.getElementById('chatOptions');
        optDiv.innerHTML = '';
        optDiv.style.display = 'flex';
        optDiv.flexDirection = 'column';
        optDiv.gap = '10px';

        const uploadBtn = document.createElement('button');
        uploadBtn.className = 'option-button';
        uploadBtn.innerHTML = '<i class="fas fa-file-upload"></i> Cargar Documentos';
        uploadBtn.addEventListener('click', showDocumentsSection);

        const skipBtn = document.createElement('button');
        skipBtn.className = 'option-button';
        skipBtn.innerHTML = '<i class="fas fa-arrow-right"></i> Continuar sin Documentos';
        skipBtn.addEventListener('click', finalizarConsulta);

        optDiv.appendChild(uploadBtn);
        optDiv.appendChild(skipBtn);
    }, 500);
}

function showDocumentsSection() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.style.display = 'none';

    const docsSection = document.getElementById('documentsSection');
    docsSection.style.display = 'block';

    const documentInput = document.getElementById('documentInput');
    const continueBtn = document.getElementById('continueDocsBtn');

    documentInput.addEventListener('change', handleFileSelection);
    continueBtn.addEventListener('click', () => {
        docsSection.style.display = 'none';
        optionsDiv.style.display = 'flex';
        finalizarConsulta();
    });
}

function handleFileSelection(event) {
    const files = Array.from(event.target.files);
    const maxSize = 5 * 1024 * 1024; // 5MB

    files.forEach(file => {
        if (file.size > maxSize) {
            addMessage('bot', `❌ El archivo "${file.name}" es muy grande (máx 5MB)`);
            return;
        }

        const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
        if (!validTypes.includes(file.type)) {
            addMessage('bot', `❌ Tipo de archivo no válido: ${file.name}`);
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            const fileData = {
                name: file.name,
                type: file.type,
                size: file.size,
                data: e.target.result,
                uploadTime: new Date().toLocaleTimeString('es-ES')
            };

            uploadedDocuments.push(fileData);
            consultationData.documentos.push({
                nombre: file.name,
                tipo: file.type,
                tamaño: file.size,
                fecha: new Date().toLocaleString('es-ES')
            });

            displayDocument(fileData);
            addMessage('bot', `✅ Archivo "${file.name}" cargado correctamente`);
        };
        reader.readAsDataURL(file);
    });
}

function displayDocument(fileData) {
    const documentsList = document.getElementById('documentsList');
    const docItem = document.createElement('div');
    docItem.className = 'document-item';

    const icon = fileData.type.includes('pdf') ? 'fa-file-pdf' : 'fa-image';
    const size = (fileData.size / 1024).toFixed(2);

    docItem.innerHTML = `
        <div class="doc-info">
            <i class="fas ${icon}"></i>
            <div>
                <p class="doc-name">${fileData.name}</p>
                <p class="doc-size">${size} KB</p>
            </div>
        </div>
        <button class="btn-remove-doc" onclick="removeDocument('${fileData.name}')">
            <i class="fas fa-trash"></i>
        </button>
    `;

    documentsList.appendChild(docItem);
}

function removeDocument(fileName) {
    uploadedDocuments = uploadedDocuments.filter(doc => doc.name !== fileName);
    const documentsList = document.getElementById('documentsList');
    const items = documentsList.querySelectorAll('.document-item');
    items.forEach(item => {
        if (item.textContent.includes(fileName)) {
            item.remove();
        }
    });

    addMessage('bot', `🗑️ Archivo "${fileName}" eliminado`);
}

function finalizarConsulta() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';
    optionsDiv.gap = '10px';

    const msg = '📋 Resumen de tu consulta preparado. ¿Deseas revisarlo antes de enviar?';
    addMessage('bot', msg);

    const reviewBtn = document.createElement('button');
    reviewBtn.className = 'option-button';
    reviewBtn.innerHTML = '<i class="fas fa-eye"></i> Revisar Resumen';
    reviewBtn.addEventListener('click', showConsultationSummary);

    const submitBtn = document.createElement('button');
    submitBtn.className = 'option-button btn-finish-chat';
    submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Enviar Consulta';
    submitBtn.addEventListener('click', enviarConsulta);

    const emailBtn = document.createElement('button');
    emailBtn.className = 'option-button';
    emailBtn.style.backgroundColor = '#28a745';
    emailBtn.style.borderColor = '#28a745';
    emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Enviar por Email';
    emailBtn.addEventListener('click', sendConsultationDirectly);

    optionsDiv.appendChild(reviewBtn);
    optionsDiv.appendChild(submitBtn);
    optionsDiv.appendChild(emailBtn);
}

function showConsultationSummary() {
    const resumen = `
    📋 RESUMEN DE TU CONSULTA:
    
    👤 Usuario: ${consultationData.nombreUsuario}
    🆔 DNI: ${consultationData.dniUsuario}
    📞 Teléfono: ${consultationData.telefonoUsuario}
    📅 Fecha: ${consultationData.fecha}
    
    🏥 Motivo: ${consultationData.motivo}
    🔍 Síntomas: ${consultationData.sintomas.join(', ')}
    💊 Medicamentos: ${consultationData.medicamentos || 'No especificado'}
    ⚠️ Alergias: ${consultationData.alergias || 'No especificado'}
    📄 Documentos: ${consultationData.documentos.length} archivo(s)
    `;

    addMessage('bot', resumen);
    
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';

    const editBtn = document.createElement('button');
    editBtn.className = 'option-button';
    editBtn.innerHTML = '<i class="fas fa-edit"></i> Editar';
    editBtn.addEventListener('click', startConsultation);

    const submitBtn = document.createElement('button');
    submitBtn.className = 'option-button btn-finish-chat';
    submitBtn.innerHTML = '<i class="fas fa-check-circle"></i> Confirmar y Enviar';
    submitBtn.addEventListener('click', enviarConsulta);

    optionsDiv.appendChild(editBtn);
    optionsDiv.appendChild(submitBtn);
}

function enviarConsulta() {
    const consulta = {
        id: Date.now(),
        ...consultationData,
        estado: 'pendiente',
        fechaEnvio: new Date().toLocaleString('es-ES')
    };

    const consultas = JSON.parse(localStorage.getItem('consultas') || '[]');
    consultas.push(consulta);
    localStorage.setItem('consultas', JSON.stringify(consultas));

    // Guardar también en el historial personal del usuario
    guardarConsultaEnHistorial(consultationData);

    addMessage('bot', '✅ ¡Consulta guardada exitosamente!');
    
    setTimeout(() => {
        const optionsDiv = document.getElementById('chatOptions');
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.style.flexDirection = 'column';
        optionsDiv.style.gap = '10px';

        addMessage('bot', '📧 ¿Deseas enviar esta consulta por correo electrónico a roronoazoroxoro@gmail.com?');

        const emailBtn = document.createElement('button');
        emailBtn.className = 'option-button';
        emailBtn.style.backgroundColor = '#28a745';
        emailBtn.style.borderColor = '#28a745';
        emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Sí, Enviar por Email';
        emailBtn.addEventListener('click', sendConsultationEmail);

        const skipEmailBtn = document.createElement('button');
        skipEmailBtn.className = 'option-button';
        skipEmailBtn.innerHTML = '<i class="fas fa-times"></i> No, Continuar Sin Email';
        skipEmailBtn.addEventListener('click', showPostConsultationOptions);

        optionsDiv.appendChild(emailBtn);
        optionsDiv.appendChild(skipEmailBtn);
    }, 1000);
}

// Enviar consulta directamente por FormSpree sin guardar en localStorage
async function sendConsultationDirectly() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';

    const loadingMsg = '⏳ Enviando tu consulta a roronoazoroxoro@gmail.com...';
    addMessage('bot', loadingMsg);

    try {
        const consultationContent = `
CONSULTA MÉDICA - AKI SALUD
═══════════════════════════════════

👤 INFORMACIÓN DEL PACIENTE:
- Nombre: ${consultationData.nombreUsuario || 'No especificado'}
- DNI: ${consultationData.dniUsuario || 'No especificado'}
- Teléfono: ${consultationData.telefonoUsuario || 'No especificado'}
- Email: ${getCurrentUser()?.email || 'No especificado'}
- Fecha: ${consultationData.fecha}

🏥 TIPO DE CONSULTA:
- Motivo: ${consultationData.motivo}
- Síntomas: ${consultationData.sintomas && consultationData.sintomas.length > 0 ? consultationData.sintomas.join(', ') : 'No especificados'}

💊 INFORMACIÓN MÉDICA:
- Medicamentos actuales: ${consultationData.medicamentos || 'No especificados'}
- Alergias: ${consultationData.alergias || 'No especificadas'}
- Historial médico: ${consultationData.historialMedico || 'No especificado'}

📁 DOCUMENTOS:
- Cantidad de documentos adjuntos: ${uploadedDocuments.length}

═══════════════════════════════════
Plataforma: AKI Salud BETA
Fecha de envío: ${new Date().toLocaleString('es-ES')}
        `;

        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Nueva Consulta Médica - ${consultationData.nombreUsuario} - ${consultationData.motivo}`,
                message: consultationContent
            })
        });

        if (response.ok) {
            addMessage('bot', '✅ ¡Consulta enviada exitosamente a roronoazoroxoro@gmail.com!');
            
            setTimeout(() => {
                optionsDiv.innerHTML = '';
                optionsDiv.style.display = 'flex';
                optionsDiv.flexDirection = 'column';
                optionsDiv.gap = '10px';

                const continueBtn = document.createElement('button');
                continueBtn.className = 'option-button';
                continueBtn.innerHTML = '<i class="fas fa-arrow-right"></i> Continuar';
                continueBtn.addEventListener('click', startConsultation);

                optionsDiv.appendChild(continueBtn);
            }, 1500);
        } else {
            addMessage('bot', '⚠️ Hubo un problema al enviar. Por favor intenta de nuevo.');
        }
    } catch (error) {
        console.error('Error al enviar:', error);
        addMessage('bot', '❌ Error al enviar la consulta. Por favor verifica tu conexión a internet.');
    }
}

// Enviar información de seguimiento de tratamiento por email
async function sendTreatmentTrackingEmail() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';

    addMessage('bot', '⏳ Enviando reporte de seguimiento a roronoazoroxoro@gmail.com...');

    try {
        const trackingContent = `
REPORTE DE SEGUIMIENTO DE TRATAMIENTO - AKI SALUD
═══════════════════════════════════

👤 INFORMACIÓN DEL PACIENTE:
- Nombre: ${consultationData.nombreUsuario || 'No especificado'}
- DNI: ${consultationData.dniUsuario || 'No especificado'}
- Teléfono: ${consultationData.telefonoUsuario || 'No especificado'}
- Email: ${getCurrentUser()?.email || 'No especificado'}
- Fecha de reporte: ${new Date().toLocaleString('es-ES')}

📊 TIPO DE CONSULTA:
Seguimiento de Tratamiento

🏥 INFORMACIÓN DEL TRATAMIENTO:
- Motivo: ${consultationData.motivo}
- Síntomas reportados: ${consultationData.sintomas && consultationData.sintomas.length > 0 ? consultationData.sintomas.join(', ') : 'No especificados'}

═══════════════════════════════════
Plataforma: AKI Salud BETA
Fecha de envío: ${new Date().toLocaleString('es-ES')}
        `;

        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Reporte de Seguimiento de Tratamiento - ${consultationData.nombreUsuario}`,
                message: trackingContent
            })
        });

        if (response.ok) {
            addMessage('bot', '✅ ¡Reporte enviado exitosamente a roronoazoroxoro@gmail.com!');
            setTimeout(() => {
                optionsDiv.innerHTML = '';
                optionsDiv.style.display = 'flex';
                optionsDiv.flexDirection = 'column';
                optionsDiv.gap = '10px';

                const continueBtn = document.createElement('button');
                continueBtn.className = 'option-button';
                continueBtn.innerHTML = '<i class="fas fa-arrow-right"></i> Continuar';
                continueBtn.addEventListener('click', startConsultation);

                optionsDiv.appendChild(continueBtn);
            }, 1500);
        } else {
            addMessage('bot', '⚠️ Hubo un problema al enviar. Por favor intenta de nuevo.');
        }
    } catch (error) {
        console.error('Error al enviar:', error);
        addMessage('bot', '❌ Error al enviar el reporte. Por favor verifica tu conexión a internet.');
    }
}

// Enviar información de problema de salud específico por email
async function sendHealthProblemEmail() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.flexDirection = 'column';

    addMessage('bot', '⏳ Enviando solicitud de atención especializada a roronoazoroxoro@gmail.com...');

    try {
        const healthContent = `
SOLICITUD DE ATENCIÓN PARA PROBLEMA DE SALUD - AKI SALUD
═══════════════════════════════════

👤 INFORMACIÓN DEL PACIENTE:
- Nombre: ${consultationData.nombreUsuario || 'No especificado'}
- DNI: ${consultationData.dniUsuario || 'No especificado'}
- Teléfono: ${consultationData.telefonoUsuario || 'No especificado'}
- Email: ${getCurrentUser()?.email || 'No especificado'}
- Fecha de solicitud: ${new Date().toLocaleString('es-ES')}

🏥 TIPO DE CONSULTA:
Problema de Salud Específico

📝 DETALLES:
- Problema reportado: ${consultationData.motivo}
- Síntomas: ${consultationData.sintomas && consultationData.sintomas.length > 0 ? consultationData.sintomas.join(', ') : 'No especificados'}
- Medicamentos actuales: ${consultationData.medicamentos || 'No especificados'}
- Alergias: ${consultationData.alergias || 'No especificadas'}

═══════════════════════════════════
Plataforma: AKI Salud BETA
Fecha de envío: ${new Date().toLocaleString('es-ES')}
        `;

        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Solicitud de Atención - Problema de Salud - ${consultationData.nombreUsuario}`,
                message: healthContent
            })
        });

        if (response.ok) {
            addMessage('bot', '✅ ¡Solicitud enviada exitosamente a roronoazoroxoro@gmail.com!');
            setTimeout(() => {
                optionsDiv.innerHTML = '';
                optionsDiv.style.display = 'flex';
                optionsDiv.flexDirection = 'column';
                optionsDiv.gap = '10px';

                const continueBtn = document.createElement('button');
                continueBtn.className = 'option-button';
                continueBtn.innerHTML = '<i class="fas fa-arrow-right"></i> Continuar';
                continueBtn.addEventListener('click', startConsultation);

                optionsDiv.appendChild(continueBtn);
            }, 1500);
        } else {
            addMessage('bot', '⚠️ Hubo un problema al enviar. Por favor intenta de nuevo.');
        }
    } catch (error) {
        console.error('Error al enviar:', error);
        addMessage('bot', '❌ Error al enviar la solicitud. Por favor verifica tu conexión a internet.');
    }
}

// ================================
// 6. FUNCIONES DE RECETAS
// ================================

function showRecipes() {
    const recetas = JSON.parse(localStorage.getItem('recetas') || '[]');
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'grid';
    optionsDiv.className = 'recipes-grid';

    addMessage('bot', '💊 Aquí puedes comprar recetas disponibles:');

    recetas.forEach(receta => {
        const btn = document.createElement('button');
        btn.className = 'recipe-card';
        btn.innerHTML = `
            <h4>${receta.nombre}</h4>
            <p>${receta.descripcion}</p>
            <div class="recipe-footer">
                <span class="price">$${receta.precio.toFixed(2)}</span>
                <button class="btn-buy">Comprar</button>
            </div>
        `;
        
        btn.querySelector('.btn-buy').addEventListener('click', (e) => {
            e.stopPropagation();
            comprarReceta(receta);
        });

        optionsDiv.appendChild(btn);
    });
}

function comprarReceta(receta) {
    const usuario = getCurrentUser();
    
    const transaccion = {
        id: Date.now(),
        usuario: usuario.id,
        nombreUsuario: usuario.nombre,
        dniUsuario: usuario.dni,
        telefonoUsuario: usuario.telefono,
        receta: receta.nombre,
        precio: receta.precio,
        fecha: new Date().toLocaleString('es-ES'),
        ticket: generateTicket(usuario, receta)
    };

    const transacciones = JSON.parse(localStorage.getItem('transacciones') || '[]');
    transacciones.push(transaccion);
    localStorage.setItem('transacciones', JSON.stringify(transacciones));

    addMessage('bot', `
✅ ¡Compra realizada!

📋 TICKET DE COMPRA:
${transaccion.ticket}
    `);

    setTimeout(() => {
        const optionsDiv = document.getElementById('chatOptions');
        optionsDiv.innerHTML = '';
        optionsDiv.style.display = 'flex';
        optionsDiv.flexDirection = 'column';

        const continueBtn = document.createElement('button');
        continueBtn.className = 'option-button';
        continueBtn.innerHTML = '<i class="fas fa-arrow-right"></i> Continuar';
        continueBtn.addEventListener('click', () => {
            optionsDiv.style.display = 'none';
            startConsultation();
        });

        optionsDiv.appendChild(continueBtn);
    }, 1500);
}

function generateTicket(usuario, receta) {
    const ticketId = `TKT-${Date.now()}`;
    const fecha = new Date().toLocaleString('es-ES');

    return `
ID Ticket: ${ticketId}
Usuario: ${usuario.nombre}
DNI: ${usuario.dni}
Teléfono: ${usuario.telefono}
Receta: ${receta.nombre}
Precio: $${receta.precio.toFixed(2)}
Fecha: ${fecha}

Este ticket es tu comprobante de compra.
    `;
}

// ================================
// 7. INICIALIZACIÓN PÁGINAS
// ================================

document.addEventListener('DOMContentLoaded', () => {
    initializeLocalStorage();
    // Inicializar EmailJS con la Public Key proporcionada
    if (window.emailjs) {
        try { initializeEmailJS(); } catch (e) { console.warn('No se pudo inicializar EmailJS', e); }
    }

    const path = window.location.pathname;

    if (path.includes('index.html') || path.endsWith('/')) {
        initAuthPage();
    } else if (path.includes('consultation.html')) {
        startConsultation();
    } else if (path.includes('admin.html')) {
        initAdminPage();
    }
});

function initAuthPage() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const loginToggle = document.getElementById('loginToggle');
    const registerToggle = document.getElementById('registerToggle');

    loginToggle?.addEventListener('click', () => {
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
        loginToggle.classList.add('active');
        registerToggle.classList.remove('active');
    });

    registerToggle?.addEventListener('click', () => {
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
        registerToggle.classList.add('active');
        loginToggle.classList.remove('active');
    });

    loginForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        const result = await loginUsuario(email, password);
        if (result.success) {
            window.location.href = result.tipo === 'admin' ? 'admin.html' : 'consultation.html';
        } else {
            alert(result.message);
        }
    });

    registerForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const nombre = document.getElementById('regName').value;
        const dni = document.getElementById('regDNI').value;
        const email = document.getElementById('regEmail').value;
        const telefono = document.getElementById('regPhone').value;
        const password = document.getElementById('regPassword').value;
        const edad = parseInt(document.getElementById('regAge').value) || 0;

        if (password.length < 6) {
            alert('La contraseña debe tener mínimo 6 caracteres');
            return;
        }

        const result = await registrarUsuario(nombre, dni, email, telefono, password, edad);
        if (result.success) {
            alert('Cuenta creada. Ahora inicia sesión.');
            loginToggle.click();
            registerForm.reset();
            // Mostrar opción de enrolar reconocimiento facial después del registro
            const offerEl = document.getElementById('faceEnrollOffer');
            if (offerEl) offerEl.style.display = 'block';
        } else {
            alert(result.message);
        }
    });

    // Toggle de password visibility
    const loginTogglePwd = document.getElementById('loginTogglePassword');
    if (loginTogglePwd) loginTogglePwd.addEventListener('click', (e) => {
        e.preventDefault();
        const input = document.getElementById('loginPassword');
        const btn = e.target.closest('button');
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.innerHTML = input.type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });

    const regTogglePwd = document.getElementById('regTogglePassword');
    if (regTogglePwd) regTogglePwd.addEventListener('click', (e) => {
        e.preventDefault();
        const input = document.getElementById('regPassword');
        const btn = e.target.closest('button');
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.innerHTML = input.type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });

    // ================================
    // EVENT LISTENERS PARA RECUPERACIÓN DE CONTRASEÑA
    // ================================
    
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const backToLoginLink = document.getElementById('backToLoginLink');
    const backToForgotLink = document.getElementById('backToForgotLink');
    const forgotPasswordForm = document.getElementById('forgotPasswordForm');
    const changePasswordForm = document.getElementById('changePasswordForm');

    // Link para ir a formulario de recuperación
    forgotPasswordLink?.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        forgotPasswordForm.classList.add('active');
        registerForm.style.display = 'none';
        registerToggle.style.display = 'none';
        loginToggle.style.display = 'none';
    });

    // Link para volver a login
    backToLoginLink?.addEventListener('click', (e) => {
        e.preventDefault();
        forgotPasswordForm.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.style.display = '';
        registerToggle.style.display = '';
        loginToggle.style.display = '';
        changePasswordForm.style.display = 'none';
    });

    // Link para volver a solicitar código
    backToForgotLink?.addEventListener('click', (e) => {
        e.preventDefault();
        changePasswordForm.style.display = 'none';
        forgotPasswordForm.style.display = '';
        document.getElementById('forgotEmail').focus();
    });

    // Enviar código de verificación
    forgotPasswordForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('forgotEmail').value;
        const btn = forgotPasswordForm.querySelector('button[type="submit"]');
        
        btn.disabled = true;
        btn.textContent = 'Enviando...';

        const result = await enviarCodigoRecuperacion(email);
        
        if (result.success) {
            alert(result.message);
            forgotPasswordForm.style.display = 'none';
            changePasswordForm.style.display = '';
            document.getElementById('verificationCode').focus();
            // Guardar email en sesión temporal
            sessionStorage.setItem('recoveryEmail', email);
        } else {
            alert(result.message);
        }

        btn.disabled = false;
        btn.textContent = 'Enviar Código de Verificación';
    });

    // Cambiar contraseña con código
    changePasswordForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const codigo = document.getElementById('verificationCode').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const email = sessionStorage.getItem('recoveryEmail');

        if (newPassword !== confirmPassword) {
            alert('Las contraseñas no coinciden');
            return;
        }

        if (newPassword.length < 6) {
            alert('La contraseña debe tener mínimo 6 caracteres');
            return;
        }

        const btn = changePasswordForm.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Actualizando...';

        const result = await validarCodigoYCambiarPassword(email, codigo, newPassword);
        
        if (result.success) {
            alert(result.message);
            sessionStorage.removeItem('recoveryEmail');
            changePasswordForm.style.display = 'none';
            forgotPasswordForm.style.display = '';
            loginForm.classList.add('active');
            changePasswordForm.reset();
            forgotPasswordForm.reset();
            registerForm.style.display = '';
            registerToggle.style.display = '';
            loginToggle.style.display = '';
        } else {
            alert(result.message);
        }

        btn.disabled = false;
        btn.textContent = 'Actualizar Contraseña';
    });

    // Toggle para password visibility - Nueva contraseña
    document.getElementById('newPasswordToggle')?.addEventListener('click', (e) => {
        e.preventDefault();
        const input = document.getElementById('newPassword');
        const btn = e.target.closest('button');
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.innerHTML = input.type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });

    // Toggle para password visibility - Confirmar contraseña
    document.getElementById('confirmPasswordToggle')?.addEventListener('click', (e) => {
        e.preventDefault();
        const input = document.getElementById('confirmPassword');
        const btn = e.target.closest('button');
        input.type = input.type === 'password' ? 'text' : 'password';
        btn.innerHTML = input.type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
    });

    // ================================
    // EVENT LISTENERS PARA RECONOCIMIENTO FACIAL
    // ================================

    // Wrapper por compatibilidad con nombres antiguos en HTML
    window.cerrarTodosFaceModales = function() {
        const faceModal = document.getElementById('faceRecognitionModal');
        const valModal = document.getElementById('validationResultModal');
        if (faceModal) faceModal.style.display = 'none';
        if (valModal) valModal.style.display = 'none';
        if (typeof stopFaceCamera === 'function') stopFaceCamera();
    };

    // Botón para intentar login con rostro desde la pantalla de auth
    document.getElementById('useFacialLogin')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('faceRecognitionModal').style.display = 'flex';
        // Mostrar el botón de captura para login y ocultar el de enrolamiento
        const capBtn = document.getElementById('captureFaceBtn');
        const loginBtn = document.getElementById('captureFaceLoginBtn');
        if (capBtn) capBtn.style.display = 'none';
        if (loginBtn) loginBtn.style.display = 'block';
        if (typeof startFaceCamera === 'function') startFaceCamera();
    });

    // Botones de control dentro de los modales
    document.getElementById('startFaceBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof startFaceCamera === 'function') startFaceCamera();
    });

    document.getElementById('captureFaceBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof captureFace === 'function') captureFace();
    });

    document.getElementById('cancelFaceBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        if (typeof cerrarTodosModales === 'function') cerrarTodosModales();
        else window.cerrarTodosFaceModales();
    });

    // Document scanning removed — listeners omitted

    document.getElementById('closeFaceModalBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.cerrarTodosFaceModales();
    });

    document.getElementById('closeDocModalBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.cerrarTodosFaceModales();
    });

    document.getElementById('closeValidationBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.cerrarTodosFaceModales();
    });

    document.getElementById('validationConfirmBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        window.cerrarTodosFaceModales();
    });

    document.getElementById('validationRetryBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        document.getElementById('validationResultModal').style.display = 'none';
        document.getElementById('faceRecognitionModal').style.display = 'flex';
        if (typeof startFaceCamera === 'function') startFaceCamera();
    });

    document.getElementById('startFacialEnrollBtn')?.addEventListener('click', (e) => {
        e.preventDefault();
        const offerEl = document.getElementById('faceEnrollOffer');
        if (offerEl) offerEl.style.display = 'none';
        document.getElementById('faceRecognitionModal').style.display = 'flex';
        // Mostrar el botón de captura normal para enrolamiento
        const capBtn = document.getElementById('captureFaceBtn');
        const loginBtn = document.getElementById('captureFaceLoginBtn');
        if (capBtn) capBtn.style.display = 'block';
        if (loginBtn) loginBtn.style.display = 'none';
        if (typeof startFaceCamera === 'function') startFaceCamera();
    });

    // Migrar datos locales al servidor (si el usuario es admin)
    document.getElementById('migrateLocalBtn')?.addEventListener('click', async (e) => {
        e.preventDefault();
        if (!confirm('¿Deseas migrar los datos locales (usuarios, consultas, verificaciones) al servidor?')) return;
        const payload = {
            usuarios: JSON.parse(localStorage.getItem('usuarios') || '[]'),
            consultas: JSON.parse(localStorage.getItem('consultas') || '[]'),
            verificaciones: JSON.parse(localStorage.getItem('verificacionesFaciales') || '{}')
        };
        try {
            const res = await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/migrate_local.php', {
                method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
            });
            const data = await res.json();
            if (data.ok) {
                alert('Migración completada. Se han importado los datos en el servidor.');
            } else {
                alert('Error en migración: ' + (data.error || JSON.stringify(data)));
            }
        } catch (err) {
            console.error('Error migrando:', err);
            alert('Error de conexión durante la migración.');
        }
    });

}
function initAdminPage() {
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.tipo !== 'admin') {
        window.location.href = 'index.html';
        return;
    }

    loadAdminDashboard();
    setupAdminMenuHandlers();
}

function loadAdminDashboard() {
    const consultas = JSON.parse(localStorage.getItem('consultas') || '[]');
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const transacciones = JSON.parse(localStorage.getItem('transacciones') || '[]');
    let documentosTotal = 0;

    consultas.forEach(c => {
        documentosTotal += c.documentos.length;
    });

    document.getElementById('totalConsultations').textContent = consultas.length;
    document.getElementById('totalUsers').textContent = usuarios.length;
    document.getElementById('totalDocuments').textContent = documentosTotal;
    document.getElementById('totalRecipes').textContent = transacciones.length;

    // Cargar consultas recientes
    const recentConsultations = document.getElementById('recentConsultations');
    recentConsultations.innerHTML = '';

    consultas.slice(-5).reverse().forEach(consulta => {
        const item = document.createElement('div');
        item.className = 'recent-item';
        item.innerHTML = `
            <div class="recent-info">
                <h4>${consulta.nombreUsuario}</h4>
                <p>${consulta.motivo}</p>
                <small>${consulta.fecha}</small>
            </div>
            <span class="status-badge pending">${consulta.estado}</span>
        `;
        recentConsultations.appendChild(item);
    });
}

function setupAdminMenuHandlers() {
    const menuItems = document.querySelectorAll('.menu-item');

    menuItems.forEach(item => {
        item.addEventListener('click', () => {
            menuItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            const section = item.dataset.section;
            document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
            document.getElementById(`${section}-section`).classList.add('active');

            loadSectionData(section);
        });
    });

    document.getElementById('logoutBtn')?.addEventListener('click', logout);
}

function loadSectionData(section) {
    const consultas = JSON.parse(localStorage.getItem('consultas') || '[]');
    const usuarios = JSON.parse(localStorage.getItem('usuarios') || '[]');
    const recetas = JSON.parse(localStorage.getItem('recetas') || '[]');

    switch(section) {
        case 'consultations':
            loadConsultations(consultas);
            break;
        case 'users':
            loadUsers(usuarios);
            break;
        case 'recipes':
            loadRecipes(recetas);
            break;
        case 'documents':
            loadDocuments(consultas);
            break;
        case 'verifications':
            loadVerifications();
            break;
    }
}

// Cargar verificaciones desde el servidor
async function loadVerifications() {
    const tbody = document.getElementById('verificationsTableBody');
    tbody.innerHTML = '<tr><td colspan="7">Cargando...</td></tr>';
    try {
        const res = await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/list_verifications.php');
        const data = await res.json();
        if (!data.ok) {
            tbody.innerHTML = `<tr><td colspan="7">Error cargando datos</td></tr>`;
            return;
        }
        const rows = data.data || [];
        if (rows.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7">No hay verificaciones</td></tr>';
            return;
        }
        tbody.innerHTML = '';
        rows.forEach(r => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${r.id}</td>
                <td>${r.nombre || ''}</td>
                <td>${r.email || ''}</td>
                <td>${r.face_image_path ? `<img src="/${r.face_image_path}" style="height:48px;border-radius:6px;">` : '—'}</td>
                <td>${r.verificado ? 'Sí' : 'No'}</td>
                <td>${r.created_at}</td>
                <td>
                    <button class="btn-secondary btn-small" data-id="${r.id}" data-action="delete">Eliminar</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
        // attach listeners
        tbody.querySelectorAll('button[data-action="delete"]').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const id = btn.dataset.id;
                if (!confirm('Eliminar verificación #' + id + '?')) return;
                try {
                    const resp = await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/delete_verification.php', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({id: id}) });
                    const j = await resp.json();
                    if (j.ok) {
                        btn.closest('tr').remove();
                    } else { alert('Error eliminando'); }
                } catch (err) { console.error(err); alert('Error eliminando'); }
            });
        });
    } catch (err) {
        console.error('Error cargando verificaciones:', err);
        tbody.innerHTML = '<tr><td colspan="7">Error de conexión</td></tr>';
    }
}

// Botones de refresco/eliminar todo
document.addEventListener('click', (e) => {
    if (e.target && e.target.id === 'refreshVerifications') { loadVerifications(); }
    if (e.target && e.target.id === 'deleteAllVerifications') {
        if (!confirm('Eliminar todas las verificaciones (archivos también)?')) return;
        // listar y eliminar una por una
        (async () => {
            try {
                const res = await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/list_verifications.php');
                const data = await res.json();
                for (const r of (data.data || [])) {
                    await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/delete_verification.php', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id: r.id}) });
                }
                alert('Eliminadas. Actualizando lista.');
                loadVerifications();
            } catch (err) { console.error(err); alert('Error eliminando todo'); }
        })();
    }
});

function loadConsultations(consultas) {
    const consultationsList = document.getElementById('consultationsList');
    consultationsList.innerHTML = '';

    consultas.forEach(consulta => {
        const item = document.createElement('div');
        item.className = 'consultation-item';
        item.innerHTML = `
            <div class="consultation-header">
                <h4>${consulta.nombreUsuario}</h4>
                <span class="status-badge ${consulta.estado}">${consulta.estado}</span>
            </div>
            <div class="consultation-body">
                <p><strong>Motivo:</strong> ${consulta.motivo}</p>
                <p><strong>DNI:</strong> ${consulta.dniUsuario}</p>
                <p><strong>Teléfono:</strong> ${consulta.telefonoUsuario}</p>
                <p><strong>Síntomas:</strong> ${consulta.sintomas.join(', ')}</p>
                <p><strong>Documentos:</strong> ${consulta.documentos.length}</p>
            </div>
            <div class="consultation-footer">
                <small>${consulta.fecha}</small>
                <button class="btn-view">Ver Detalles</button>
            </div>
        `;
        consultationsList.appendChild(item);
    });
}

function loadUsers(usuarios) {
    const usersGrid = document.getElementById('usersGrid');
    usersGrid.innerHTML = '';

    usuarios.forEach(usuario => {
        const card = document.createElement('div');
        card.className = 'user-card';
        card.innerHTML = `
            <h4>${usuario.nombre}</h4>
            <p><strong>Email:</strong> ${usuario.email}</p>
            <p><strong>DNI:</strong> ${usuario.dni}</p>
            <p><strong>Teléfono:</strong> ${usuario.telefono}</p>
            <p><strong>Edad:</strong> ${usuario.edad || 'N/A'}</p>
            <small>Registrado: ${usuario.fechaRegistro}</small>
        `;
        usersGrid.appendChild(card);
    });
}

function loadRecipes(recetas) {
    const recipesGrid = document.getElementById('recipesGrid');
    recipesGrid.innerHTML = '';

    recetas.forEach(receta => {
        const card = document.createElement('div');
        card.className = 'recipe-item';
        card.innerHTML = `
            <h4>${receta.nombre}</h4>
            <p>${receta.descripcion}</p>
            <p><strong>Precio:</strong> $${receta.precio.toFixed(2)}</p>
            <p><strong>Stock:</strong> ${receta.stock}</p>
            <p><strong>Categoría:</strong> ${receta.categoria}</p>
        `;
        recipesGrid.appendChild(card);
    });
}

function loadDocuments(consultas) {
    const documentsGrid = document.getElementById('documentsGrid');
    documentsGrid.innerHTML = '';

    consultas.forEach(consulta => {
        consulta.documentos.forEach(doc => {
            const card = document.createElement('div');
            card.className = 'document-card';
            card.innerHTML = `
                <i class="fas fa-file"></i>
                <h4>${doc.nombre}</h4>
                <p><strong>Usuario:</strong> ${consulta.nombreUsuario}</p>
                <p><strong>Tamaño:</strong> ${(doc.tamaño / 1024).toFixed(2)} KB</p>
                <p><strong>Fecha:</strong> ${doc.fecha}</p>
            `;
            documentsGrid.appendChild(card);
        });
    });
}

// ================================
// FUNCIONES DE EMAIL (EmailJS)
// ================================

// Inicializar EmailJS
function initializeEmailJS() {
    emailjs.init({
        publicKey: 'VM73R5R-8GvrtzF8k' // Public Key proporcionada por el usuario
    });
}

// Configuración: reemplaza estos valores con los IDs de tu cuenta EmailJS
const EMAILJS_SERVICE_ID = 'service_zed5c0c';
const EMAILJS_TEMPLATE_CONSULTA = 'template_consulta_html';
const EMAILJS_TEMPLATE_RECETA = 'template_receta';
const EMAILJS_TEMPLATE_TURNO = 'template_turno';

// Compilar conversación en HTML
function compileConversationHTML() {
    let conversationHTML = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #007bff; border-bottom: 3px solid #007bff; padding-bottom: 10px;">
            📋 Consulta Médica - AKI Salud BETA
        </h2>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Información del Paciente</h3>
            <p><strong>👤 Nombre:</strong> ${consultationData.nombreUsuario || 'No especificado'}</p>
            <p><strong>🆔 DNI:</strong> ${consultationData.dniUsuario || 'No especificado'}</p>
            <p><strong>📞 Teléfono:</strong> ${consultationData.telefonoUsuario || 'No especificado'}</p>
            <p><strong>📧 Email:</strong> ${currentUser?.email || 'No especificado'}</p>
            <p><strong>📅 Fecha de Consulta:</strong> ${consultationData.fecha}</p>
        </div>

        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Motivo y Síntomas</h3>
            <p><strong>🏥 Motivo de Consulta:</strong> ${consultationData.motivo || 'No especificado'}</p>
            <p><strong>🔍 Síntomas:</strong> ${consultationData.sintomas && consultationData.sintomas.length > 0 ? consultationData.sintomas.join(', ') : 'No especificados'}</p>
            <p><strong>💊 Medicamentos Actuales:</strong> ${consultationData.medicamentos || 'No especificado'}</p>
            <p><strong>⚠️ Alergias:</strong> ${consultationData.alergias || 'No especificadas'}</p>
            <p><strong>📄 Historial Médico:</strong> ${consultationData.historialMedico || 'No especificado'}</p>
        </div>

        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #007bff; margin-top: 0;">Conversación con el Chatbot</h3>
            <div style="background-color: #fff; padding: 10px; border-radius: 5px; border-left: 4px solid #007bff;">
    `;

    // Agregar mensajes de la conversación
    currentConsultation.forEach((msg, index) => {
        const isBot = msg.sender === 'bot';
        const bgColor = isBot ? '#e7f3ff' : '#f0f0f0';
        const textColor = isBot ? '#0066cc' : '#333';
        const alignment = isBot ? 'left' : 'right';
        
        conversationHTML += `
            <div style="margin: 10px 0; padding: 8px; background-color: ${bgColor}; border-radius: 5px; text-align: ${alignment};">
                <strong style="color: ${textColor};">${isBot ? '🤖 Chatbot' : '👤 Tú'}:</strong><br>
                <span style="color: ${textColor};">${msg.text}</span>
            </div>
        `;
    });

    conversationHTML += `
            </div>
        </div>
    `;

    // Agregar información de documentos si existen
    if (uploadedDocuments && uploadedDocuments.length > 0) {
        conversationHTML += `
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #007bff; margin-top: 0;">📁 Documentos Adjuntos (${uploadedDocuments.length})</h3>
            <ul style="margin: 10px 0;">
        `;
        
        uploadedDocuments.forEach(doc => {
            conversationHTML += `
                <li><strong>${doc.nombre}</strong> (${(doc.tamaño / 1024).toFixed(2)} KB) - ${doc.fecha}</li>
            `;
        });
        
        conversationHTML += `
            </ul>
            <p style="color: #666; font-size: 12px; margin-top: 10px;">
                <em>Nota: Los documentos están disponibles en el panel administrativo de AKI Salud</em>
            </p>
        </div>
        `;
    }

    conversationHTML += `
        <div style="background-color: #e8f5e9; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #4caf50;">
            <h3 style="color: #2e7d32; margin-top: 0;">✅ Estado de Consulta</h3>
            <p><strong>Estado:</strong> Pendiente de revisión médica</p>
            <p><strong>Próximos pasos:</strong> Un médico administrativo revisará tu consulta y se pondrá en contacto contigo pronto.</p>
        </div>

        <div style="background-color: #fff3e0; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #ff9800;">
            <p style="margin: 0; color: #e65100;">
                <strong>⚠️ Nota Importante:</strong> Este es un sistema de teleconsulta en fase BETA. No reemplaza una consulta médica presencial. 
                Si experimentas una emergencia médica, llama al 911 inmediatamente.
            </p>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p>Plataforma: AKI Salud BETA | Enviado automáticamente | ${new Date().toLocaleString('es-ES')}</p>
        </div>
    </div>
    `;

    return conversationHTML;
}

// Mostrar botón para enviar por email
function showEmailOption() {
    const optionsDiv = document.getElementById('chatOptions');
    
    // Crear contenedor para opciones de email
    const emailContainer = document.createElement('div');
    emailContainer.style.display = 'flex';
    emailContainer.style.flexDirection = 'column';
    emailContainer.style.gap = '10px';
    emailContainer.style.marginTop = '10px';

    const emailBtn = document.createElement('button');
    emailBtn.className = 'option-button';
    emailBtn.style.backgroundColor = '#28a745';
    emailBtn.style.borderColor = '#28a745';
    emailBtn.innerHTML = '<i class="fas fa-envelope"></i> Enviar Consulta por Email';
    emailBtn.addEventListener('click', sendConsultationEmail);

    const skipEmailBtn = document.createElement('button');
    skipEmailBtn.className = 'option-button';
    skipEmailBtn.innerHTML = '<i class="fas fa-times"></i> No Enviar Email';
    skipEmailBtn.addEventListener('click', () => {
        optionsDiv.innerHTML = '';
        startConsultation();
    });

    emailContainer.appendChild(emailBtn);
    emailContainer.appendChild(skipEmailBtn);

    if (optionsDiv.lastChild) {
        optionsDiv.insertBefore(emailContainer, optionsDiv.lastChild);
    } else {
        optionsDiv.appendChild(emailContainer);
    }
}

// Enviar consulta por email
async function sendConsultationEmail() {
    const optionsDiv = document.getElementById('chatOptions');
    const emailBtn = optionsDiv.querySelector('button');
    
    if (emailBtn) {
        emailBtn.disabled = true;
        emailBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Enviando...';
    }

    try {
        // Compilar conversación en HTML
        const conversationHTML = compileConversationHTML();

        // Crear el email a roronoazoroxoro@gmail.com
        const templateParams = {
            to_email: 'roronoazoroxoro@gmail.com',
            user_name: consultationData.nombreUsuario || 'Usuario',
            user_email: currentUser?.email || 'No especificado',
            user_phone: consultationData.telefonoUsuario || 'No especificado',
            user_dni: consultationData.dniUsuario || 'No especificado',
            consultation_date: consultationData.fecha,
            consultation_reason: consultationData.motivo,
            conversation_html: conversationHTML,
            documents_count: uploadedDocuments.length,
            consultation_summary: `${consultationData.nombreUsuario} - ${consultationData.motivo}`
        };

        // Usar endpoint de Formspree como alternativa si EmailJS no está configurado
        // O enviar a un endpoint local del servidor
        
        // Intentar EmailJS si está configurado (recomendado). Si no, fallback a Formspree
        if (window.emailjs && EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID') {
            try {
                await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_CONSULTA, templateParams);
                addMessage('bot', '✅ ¡Correo enviado exitosamente a roronoazoroxoro@gmail.com!');
                console.log('Email enviado por EmailJS');
            } catch (emailjsError) {
                console.warn('Fallo EmailJS, intentando Formspree...', emailjsError);
                await sendEmailViaFormspree(templateParams);
            }
        } else {
            await sendEmailViaFormspree(templateParams);
        }

        // Mostrar confirmación
        if (emailBtn) {
            emailBtn.disabled = false;
            emailBtn.innerHTML = '<i class="fas fa-check-circle"></i> Correo Enviado';
        }

        // Continuar con opciones post-consulta
        setTimeout(() => {
            showPostConsultationOptions();
        }, 1500);

    } catch (error) {
        console.error('Error al enviar email:', error);
        addMessage('bot', '⚠️ Hubo un problema al enviar el correo. Tu consulta se guardó correctamente en el sistema. Los médicos la revisarán pronto.');
        
        if (emailBtn) {
            emailBtn.disabled = false;
            emailBtn.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error al Enviar';
        }

        // Continuar con opciones post-consulta igualmente
        setTimeout(() => {
            showPostConsultationOptions();
        }, 1500);
    }
}

// Enviar email vía Formspree (alternativa sin configuración)
async function sendEmailViaFormspree(params) {
    try {
        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: params.to_email,
                subject: `Nueva Consulta Médica - ${params.user_name}`,
                message: `
Información del Paciente:
- Nombre: ${params.user_name}
- DNI: ${params.user_dni}
- Teléfono: ${params.user_phone}
- Email: ${params.user_email}
- Fecha: ${params.consultation_date}

Motivo de Consulta: ${params.consultation_reason}

Documentos Adjuntos: ${params.documents_count}

La consulta completa está disponible en el panel administrativo de AKI Salud.

---
Este es un correo automático del sistema AKI Salud BETA
                `
            })
        });

        if (response.ok) {
            addMessage('bot', '✅ ¡Correo enviado exitosamente a roronoazoroxoro@gmail.com!');
            console.log('Email enviado por Formspree');
        } else {
            addMessage('bot', '⚠️ La consulta se guardó pero el correo podría no haber sido enviado. Por favor intenta más tarde.');
        }
    } catch (error) {
        console.error('Error con Formspree:', error);
        addMessage('bot', '⚠️ Tu consulta se guardó correctamente. El correo se enviará pronto.');
    }
}

// Mostrar opciones después de la consulta
function showPostConsultationOptions() {
    const optionsDiv = document.getElementById('chatOptions');
    optionsDiv.innerHTML = '';
    optionsDiv.style.display = 'flex';
    optionsDiv.style.flexDirection = 'column';

    const continueBtn = document.createElement('button');
    continueBtn.className = 'option-button';
    continueBtn.innerHTML = '<i class="fas fa-arrow-right"></i> Continuar Navegando';
    continueBtn.addEventListener('click', startConsultation);

    const recetasBtn = document.createElement('button');
    recetasBtn.className = 'option-button';
    recetasBtn.innerHTML = '<i class="fas fa-prescription-bottle"></i> Ver Recetas Disponibles';
    recetasBtn.addEventListener('click', showRecipes);

    const logoutBtn = document.createElement('button');
    logoutBtn.className = 'option-button btn-logout';
    logoutBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> Cerrar Sesión';
    logoutBtn.addEventListener('click', logout);

    optionsDiv.appendChild(continueBtn);
    optionsDiv.appendChild(recetasBtn);
    optionsDiv.appendChild(logoutBtn);
}

// ================================
// ENVIAR EMAIL DE RECETA CON DOCUMENTOS
// ================================

async function sendEmergencyEmail() {
    const optionsDiv = document.getElementById('chatOptions');
    addMessage('bot', '⏳ Registrando tu reporte de emergencia en roronoazoroxoro@gmail.com...');

    try {
        const usuario = getCurrentUser();
        const timestamp = new Date().toLocaleString('es-ES');
        
        const emergencyContent = `REPORTE DE EMERGENCIA MÉDICA - AKI SALUD
=====================================

INFORMACIÓN CRÍTICA:
⏰ Hora del Reporte: ${timestamp}
👤 Paciente: ${usuario.nombre}
🆔 DNI: ${usuario.dni}
📞 Teléfono: ${usuario.telefono}

🚨 ESTADO: EMERGENCIA MÉDICA REGISTRADA

ACCIONES INMEDIATAS RECOMENDADAS:
1. Si es una situación crítica: LLAMA AL 911 AHORA
2. Si necesitas ambulancia: COMUNÍCATE CON EMERGENCIAS
3. Dirige a la persona al hospital más cercano

INFORMACIÓN DE EMERGENCIA:
${consultationData.sintomas && consultationData.sintomas.length > 0 ? 'Síntomas reportados: ' + consultationData.sintomas[0] : 'Emergencia reportada por el usuario'}

=====================================
Este reporte ha sido registrado automáticamente en el sistema de AKI Salud.
Los especialistas fueron notificados del caso de emergencia.
IMPORTANTE: Para emergencias críticas, el contacto telefónico es PRIORITARIO al email.`;

        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `🚨 EMERGENCIA MÉDICA REPORTADA - ${usuario.nombre} - URGENT`,
                message: emergencyContent
            })
        });

        if (response.ok) {
            addMessage('bot', `
✅ ¡Reporte de emergencia registrado!

📧 Se ha enviado notificación a roronoazoroxoro@gmail.com
⏰ Timestamp: ${timestamp}
👤 Paciente: ${usuario.nombre}

🚨 RECUERDA:
- Para emergencias CRÍTICAS: Llama al 911 INMEDIATAMENTE
- Nuestro equipo fue notificado automáticamente
- Los especialistas revisarán tu caso con MÁXIMA PRIORIDAD
            `);

            setTimeout(() => {
                const optDiv = document.getElementById('chatOptions');
                optDiv.innerHTML = '';
                optDiv.style.display = 'flex';
                optDiv.flexDirection = 'column';
                optDiv.gap = '10px';

                const homeBtn = document.createElement('button');
                homeBtn.className = 'option-button';
                homeBtn.innerHTML = '<i class="fas fa-home"></i> Volver al Menú';
                homeBtn.addEventListener('click', startConsultation);
                optDiv.appendChild(homeBtn);
            }, 2000);
        } else {
            addMessage('bot', '⚠️ Hubo un error al registrar la emergencia. Para emergencias críticas, llama al 911 AHORA.');
        }
    } catch (error) {
        console.error('Error registrando emergencia:', error);
        addMessage('bot', '❌ Error al registrar. Para emergencias CRÍTICAS, llama al 911 INMEDIATAMENTE.');
    }
}

async function sendRecipeRequestEmail() {
    const description = document.getElementById('recipeDescription').value;
    const photoInput = document.getElementById('recipePhoto');
    const photo = photoInput.files[0];

    if (!description.trim()) {
        addMessage('bot', '❌ Por favor describe la receta que necesitas antes de enviar.');
        return;
    }

    const optionsDiv = document.getElementById('chatOptions');
    addMessage('bot', '⏳ Enviando tu solicitud de receta a roronoazoroxoro@gmail.com...');

    try {
        const usuario = getCurrentUser();
        
        const recipeContent = `SOLICITUD DE RECETA - AKI SALUD
=====================================

INFORMACIÓN DEL PACIENTE:
Nombre: ${usuario.nombre}
DNI: ${usuario.dni}
Teléfono: ${usuario.telefono}

DESCRIPCIÓN DE LA RECETA:
${description}

DOCUMENTO ADJUNTO:
${photo ? `Sí - ${photo.name}` : 'No'}

FECHA: ${new Date().toLocaleString('es-ES')}

=====================================
Esta solicitud será revisada por nuestros especialistas.`;

        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Solicitud de Receta - ${usuario.nombre}`,
                message: recipeContent
            })
        });

        if (response.ok) {
            addMessage('bot', `
✅ ¡Solicitud de receta enviada exitosamente!

📧 Se ha enviado tu solicitud a roronoazoroxoro@gmail.com
📋 Descripción: ${description}
${photo ? `📎 Documento: ${photo.name}` : '📎 Sin documento adjunto'}

Nuestros especialistas revisarán tu solicitud y se contactarán contigo en breve.
            `);

            // Limpiar formulario
            document.getElementById('recipeDescription').value = '';
            document.getElementById('recipePhoto').value = '';
            document.getElementById('photoPreview').innerHTML = '';

            // Mostrar opciones para continuar
            setTimeout(() => {
                const optDiv = document.getElementById('chatOptions');
                optDiv.innerHTML = '';
                optDiv.style.display = 'flex';
                optDiv.flexDirection = 'column';
                optDiv.gap = '10px';

                const continueBtn = document.createElement('button');
                continueBtn.className = 'option-button';
                continueBtn.innerHTML = '<i class="fas fa-home"></i> Volver al Menú';
                continueBtn.addEventListener('click', startConsultation);
                optDiv.appendChild(continueBtn);
            }, 2000);
        } else {
            addMessage('bot', '⚠️ Hubo un error al enviar la solicitud. Por favor, intenta de nuevo.');
        }
    } catch (error) {
        console.error('Error enviando solicitud de receta:', error);
        addMessage('bot', '❌ Error al enviar la solicitud. Por favor, verifica tu conexión e intenta de nuevo.');
    }
}

async function sendRecipeEmailWithAttachment(recipeRequest, photoName, photoData) {
    try {
        // Compilar información de la receta en HTML
        const recipeHTML = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #28a745; border-bottom: 3px solid #28a745; padding-bottom: 10px;">
            💊 Solicitud de Receta - AKI Salud BETA
        </h2>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #28a745; margin-top: 0;">Información del Paciente</h3>
            <p><strong>👤 Nombre:</strong> ${recipeRequest.nombreUsuario}</p>
            <p><strong>🆔 DNI:</strong> ${recipeRequest.dniUsuario}</p>
            <p><strong>📞 Teléfono:</strong> ${recipeRequest.telefonoUsuario}</p>
            <p><strong>📅 Fecha de Solicitud:</strong> ${recipeRequest.fecha}</p>
        </div>

        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #28a745; margin-top: 0;">Solicitud de Medicamento</h3>
            <p><strong>💊 Descripción:</strong> ${recipeRequest.descripcionReceta}</p>
            <p><strong>📎 Documento Adjunto:</strong> ${photoName ? '✅ Sí - ' + photoName : '❌ No'}</p>
            ${photoName ? `<p><strong>📷 Tipo:</strong> ${photoName.includes('.pdf') ? 'PDF' : 'Imagen'}</p>` : ''}
        </div>

        <div style="background-color: #fff3e0; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #ff9800;">
            <h3 style="color: #e65100; margin-top: 0;">⏳ Próximos Pasos</h3>
            <p>Nuestros especialistas revisarán tu solicitud de receta y se contactarán contigo en breve para confirmar los detalles.</p>
            <p>Estado: <strong>Pendiente de Revisión</strong></p>
        </div>

        ${photoData ? `
        <div style="background-color: #e3f2fd; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #2196f3;">
            <h3 style="color: #1565c0; margin-top: 0;">📎 Documento Adjunto Incluido</h3>
            <p>Se incluyó ${photoName} como adjunto para tu referencia.</p>
            ${recipeRequest.photoType && recipeRequest.photoType.startsWith('image/') ? `<p><img src="${photoData}" alt="${photoName}" style="max-width:420px; border:1px solid #ddd; border-radius:4px;"/></p>` : `<p style="font-size: 12px; color: #666;">El documento está disponible en el sistema administrativo de AKI Salud.</p>`}
        </div>
        ` : ''}

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p>AKI Salud BETA | Correo automático generado | ${new Date().toLocaleString('es-ES')}</p>
        </div>
    </div>
        `;

        // Parámetros para el email
        const templateParams = {
            to_email: 'roronoazoroxoro@gmail.com',
            user_name: recipeRequest.nombreUsuario,
            user_dni: recipeRequest.dniUsuario,
            user_phone: recipeRequest.telefonoUsuario,
            recipe_description: recipeRequest.descripcionReceta,
            recipe_date: recipeRequest.fecha,
            has_attachment: photoName ? 'Sí' : 'No',
            attachment_name: photoName || 'Sin adjunto',
            recipe_html: recipeHTML,
            attachment_data: photoData || null,
            subject: `Solicitud de Receta - ${recipeRequest.nombreUsuario}`
        };
        // Intentar enviar vía EmailJS si está configurado
        if (window.emailjs && EMAILJS_SERVICE_ID !== 'YOUR_SERVICE_ID') {
            try {
                await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_RECETA, templateParams);
                console.log('Email de receta enviado exitosamente vía EmailJS');
                addMessage('bot', '✅ Correo enviado a roronoazoroxoro@gmail.com con la solicitud de receta.');
                return;
            } catch (err) {
                console.warn('Fallo EmailJS, se usará Formspree como fallback', err);
            }
        }

        // Fallback: Enviar vía Formspree
        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Solicitud de Receta - ${recipeRequest.nombreUsuario}`,
                message: `
SOLICITUD DE RECETA - AKI SALUD

Paciente: ${recipeRequest.nombreUsuario}
DNI: ${recipeRequest.dniUsuario}
Teléfono: ${recipeRequest.telefonoUsuario}
Fecha: ${recipeRequest.fecha}

DESCRIPCIÓN DE MEDICAMENTO:
${recipeRequest.descripcionReceta}

DOCUMENTO ADJUNTO: ${photoName ? 'Sí - ' + photoName : 'No'}

Status: Pendiente de revisión

---
Este es un correo automático del sistema AKI Salud BETA
                `
            })
        });

        if (response.ok) {
            console.log('Email de receta enviado exitosamente a roronoazoroxoro@gmail.com (Formspree)');
            addMessage('bot', '✅ Correo enviado a roronoazoroxoro@gmail.com con la solicitud de receta.');
        } else {
            console.log('Error enviando email, pero la solicitud se guardó correctamente.');
            addMessage('bot', '✅ Solicitud guardada. Estamos procesando tu pedido.');
        }
    } catch (error) {
        console.error('Error al enviar email de receta:', error);
        addMessage('bot', '✅ Tu solicitud se guardó correctamente. Los especialistas la revisarán pronto.');
    }
}

// ================================
// ENVIAR EMAIL DE SOLICITUD DE TURNO
// ================================

async function sendAppointmentEmail(data) {
    try {
        const usuario = getCurrentUser();
        
        const appointmentHTML = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
        <h2 style="color: #2196f3; border-bottom: 3px solid #2196f3; padding-bottom: 10px;">
            📅 Solicitud de Turno - AKI Salud BETA
        </h2>
        
        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #2196f3; margin-top: 0;">Información del Paciente</h3>
            <p><strong>👤 Nombre:</strong> ${usuario.nombre}</p>
            <p><strong>🆔 DNI:</strong> ${usuario.dni}</p>
            <p><strong>📞 Teléfono:</strong> ${usuario.telefono}</p>
            <p><strong>📧 Email:</strong> ${usuario.email}</p>
            <p><strong>📅 Fecha de Solicitud:</strong> ${new Date().toLocaleString('es-ES')}</p>
        </div>

        <div style="background-color: #f8f9fa; padding: 15px; border-radius: 8px; margin: 15px 0;">
            <h3 style="color: #2196f3; margin-top: 0;">Detalles de la Consulta</h3>
            <p><strong>🏥 Motivo:</strong> ${data.motivo || 'Consulta General'}</p>
            <p><strong>🔍 Síntomas:</strong> ${data.sintomas && data.sintomas.length > 0 ? data.sintomas.join(', ') : 'No especificados'}</p>
            <p><strong>💊 Medicamentos:</strong> ${data.medicamentos || 'No especificado'}</p>
            <p><strong>⚠️ Alergias:</strong> ${data.alergias || 'No especificadas'}</p>
        </div>

        <div style="background-color: #e8f5e9; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #4caf50;">
            <h3 style="color: #2e7d32; margin-top: 0;">✅ Estado de Solicitud</h3>
            <p><strong>Estado:</strong> ✅ CONFIRMADA</p>
            <p>Tu solicitud de turno ha sido registrada. Nos contactaremos contigo pronto en el teléfono ${usuario.telefono} para confirmar la fecha y hora.</p>
        </div>

        <div style="background-color: #fff3e0; padding: 15px; border-radius: 8px; margin: 15px 0; border-left: 4px solid #ff9800;">
            <h3 style="color: #e65100; margin-top: 0;">📞 Importante</h3>
            <p>Mantén tu teléfono disponible. Te llamaremos en las próximas 24 horas para confirmar tu turno.</p>
        </div>

        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; color: #666; font-size: 12px;">
            <p>AKI Salud BETA | Correo automático generado | ${new Date().toLocaleString('es-ES')}</p>
        </div>
    </div>
        `;

        const response = await fetch('https://formspree.io/f/mjggrpjv', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                email: 'roronoazoroxoro@gmail.com',
                subject: `Solicitud de Turno - ${usuario.nombre}`,
                message: `
SOLICITUD DE TURNO - AKI SALUD

Paciente: ${usuario.nombre}
DNI: ${usuario.dni}
Teléfono: ${usuario.telefono}
Email: ${usuario.email}
Fecha: ${new Date().toLocaleString('es-ES')}

MOTIVO DE CONSULTA:
${data.motivo || 'Consulta General'}

SÍNTOMAS:
${data.sintomas && data.sintomas.length > 0 ? data.sintomas.join(', ') : 'No especificados'}

MEDICAMENTOS ACTUALES:
${data.medicamentos || 'No especificado'}

ALERGIAS:
${data.alergias || 'No especificadas'}

Status: CONFIRMADA - Pendiente de llamada para confirmar fecha y hora

---
Este es un correo automático del sistema AKI Salud BETA
                `
            })
        });

        if (response.ok) {
            console.log('Email de turno enviado a roronoazoroxoro@gmail.com');
        }
    } catch (error) {
        console.error('Error al enviar email de turno:', error);
    }
}
