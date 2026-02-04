// ================================
// RECONOCIMIENTO FACIAL CON FACE-API.JS
// ================================

try {
    // Cargar modelos de face-api
    const loadModels = async () => {
        const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model/';
        try {
            // Esperar a que la librería faceapi esté cargada (varios navegadores pueden retrasar carga)
            let attempts = 0;
            while (typeof faceapi === 'undefined' && attempts < 20) {
                await new Promise(r => setTimeout(r, 200));
                attempts++;
            }

            if (typeof faceapi === 'undefined') {
                throw new Error('faceapi no está disponible en la página. Verifica la carga del script.');
            }

            await Promise.all([
                faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
                faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
                faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
                faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
            ]);
            console.log('✅ Modelos de Face-API cargados exitosamente');
        } catch (error) {
            console.error('❌ Error cargando modelos:', error);
        }
    };

// Variables globales para face recognition
let capturedFaceDescriptor = null;
let capturedFaceImage = null;
let faceStream = null;

// Iniciar cámara para rostro
async function startFaceCamera() {
    try {
        const video = document.getElementById('faceVideo');
        const placeholder = document.getElementById('cameraPlaceholder');
        // Compatibilidad: verificar API y proveer fallback
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            // Intentar prefijos antiguos
            navigator.mediaDevices = navigator.mediaDevices || {};
            if (navigator.getUserMedia) {
                // no-op, pero preferimos usar promesas
            } else {
                updateFaceStatus('❌ getUserMedia no soportado en este navegador.', '#e74c3c');
                return;
            }
        }

        const constraints = { video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } };
        try {
            faceStream = await navigator.mediaDevices.getUserMedia(constraints);
        } catch (err) {
            // Fallback: intentar sin constraints
            faceStream = await navigator.mediaDevices.getUserMedia({ video: true });
        }
        
        video.srcObject = faceStream;
        video.style.display = 'block';
        placeholder.style.display = 'none';

        // Preparar canvas para la superposición
        const canvas = document.getElementById('faceCanvas');
        canvas.style.display = 'block';

        document.getElementById('startFaceBtn').style.display = 'none';
        document.getElementById('captureFaceBtn').style.display = 'block';

        // Esperar metadata para fijar dimensiones y reproducir (compatibilidad móvil)
        await video.play().catch(() => {});
        await new Promise(resolve => {
            if (video.readyState >= 2) return resolve();
            video.addEventListener('loadedmetadata', resolve, { once: true });
        });
        canvas.width = video.videoWidth || 640;
        canvas.height = video.videoHeight || 480;
        canvas.style.width = video.clientWidth + 'px';
        canvas.style.height = video.clientHeight + 'px';
        // Iniciar bucle de detección en tiempo real
        startFaceDetectionLoop();

        updateFaceStatus('Cámara iniciada. Posiciona tu rostro en el centro.', '#2196f3');
    } catch (error) {
        console.error('Error accediendo a la cámara:', error);
        updateFaceStatus('❌ No se pudo acceder a la cámara. Verifica los permisos.', '#e74c3c');
    }
}

// Capturar rostro
async function captureFace() {
    const video = document.getElementById('faceVideo');
    const canvas = document.getElementById('faceCanvas');
    
    try {
        updateFaceStatus('⏳ Analizando rostro...', '#f39c12');
        
        // Detectar rostro
        // Ajustar opciones del detector para mayor compatibilidad
        const tinyOptions = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 });
        const detections = await faceapi
            .detectSingleFace(video, tinyOptions)
            .withFaceLandmarks()
            .withFaceDescriptor();
        
        if (!detections) {
            updateFaceStatus('❌ No se detectó rostro. Intenta nuevamente.', '#e74c3c');
            return;
        }
        
        // Guardar descriptor facial
        capturedFaceDescriptor = detections.descriptor;
        
        // Dibujar en canvas
        const displaySize = { width: video.videoWidth || canvas.width, height: video.videoHeight || canvas.height };
        canvas.width = displaySize.width;
        canvas.height = displaySize.height;
        faceapi.matchDimensions(canvas, displaySize);

        const resizedDetections = faceapi.resizeResults(detections, displaySize);
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        faceapi.draw.drawDetections(canvas, resizedDetections);
        faceapi.draw.drawFaceLandmarks(canvas, resizedDetections);
        
        // Guardar imagen
        capturedFaceImage = canvas.toDataURL('image/jpeg');
        
        stopFaceCamera();
        // Guardar verificación facial del usuario (si está logueado)
        guardarVerificacionFacial();
        updateFaceStatus('✅ Rostro capturado exitosamente.', '#27ae60');
        // Mostrar resultado y cerrar modal
        setTimeout(() => {
            mostrarResultadoValidacion(true, 'Rostro registrado exitosamente');
        }, 800);
        
    } catch (error) {
        console.error('Error capturando rostro:', error);
        updateFaceStatus('❌ Error al capturar rostro. Intenta nuevamente.', '#e74c3c');
    }
}

// Capturar rostro y usarlo para login (envía descriptor al backend)
async function captureFaceForLogin() {
    const video = document.getElementById('faceVideo');
    const canvas = document.getElementById('faceCanvas');
    try {
        updateFaceStatus('⏳ Analizando rostro para login...', '#f39c12');
        const tinyOptions = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 });
        const detections = await faceapi
            .detectSingleFace(video, tinyOptions)
            .withFaceLandmarks()
            .withFaceDescriptor();

        if (!detections) {
            updateFaceStatus('❌ No se detectó rostro. Intenta nuevamente.', '#e74c3c');
            return;
        }

        const descriptor = detections.descriptor;
        // Enviar descriptor al backend para match
        const payload = { descriptor: Array.from(descriptor) };
        const res = await fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/face_login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (data.ok) {
            // Guardar usuario y redirigir
            const user = data.user;
            localStorage.setItem('currentUser', JSON.stringify(user));
            updateFaceStatus('✅ Usuario identificado. Redirigiendo...', '#27ae60');
            setTimeout(() => { window.location.href = 'consultation.html'; }, 900);
        } else {
            updateFaceStatus('❌ No se encontró coincidencia facial.', '#e74c3c');
            mostrarResultadoValidacion(false, 'No se encontró coincidencia facial. Intenta con email/contraseña.');
        }

    } catch (err) {
        console.error('Error en login facial:', err);
        updateFaceStatus('❌ Error en el proceso de login facial.', '#e74c3c');
    }
}

// Detener cámara de rostro
function stopFaceCamera() {
    if (faceStream) {
        faceStream.getTracks().forEach(track => track.stop());
    }
    const video = document.getElementById('faceVideo');
    video.style.display = 'none';
    const canvas = document.getElementById('faceCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        ctx && ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.style.display = 'none';
    }
    document.getElementById('cameraPlaceholder').style.display = 'flex';
    document.getElementById('captureFaceBtn').style.display = 'none';
    document.getElementById('startFaceBtn').style.display = 'block';
    // Detener bucle de detección
    stopFaceDetectionLoop();
}

// Bucle de detección en tiempo real
let faceDetectionRaf = null;
async function startFaceDetectionLoop() {
    const video = document.getElementById('faceVideo');
    const canvas = document.getElementById('faceCanvas');
    if (!video || !canvas) return;

    async function detectLoop() {
        try {
            const tinyOptions = new faceapi.TinyFaceDetectorOptions({ inputSize: 224, scoreThreshold: 0.45 });
            const detection = await faceapi
                .detectSingleFace(video, tinyOptions)
                .withFaceLandmarks();

            const ctx = canvas.getContext('2d');
            const displaySize = { width: video.videoWidth, height: video.videoHeight };
            canvas.width = displaySize.width;
            canvas.height = displaySize.height;
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            if (detection) {
                const resized = faceapi.resizeResults(detection, displaySize);
                faceapi.draw.drawDetections(canvas, resized);
                faceapi.draw.drawFaceLandmarks(canvas, resized);
                updateFaceStatus('Rostro detectado. Ajusta tu posición y presiona Capturar.', '#27ae60');
            } else {
                // Dibujar recuadro guía en el centro
                drawGuideBox(canvas);
                updateFaceStatus('Alinea tu rostro dentro del recuadro y presiona Capturar.', '#f39c12');
            }
        } catch (err) {
            // No bloquear bucle por errores momentáneos
            console.error('Detección en tiempo real error:', err);
        }
        faceDetectionRaf = requestAnimationFrame(detectLoop);
    }

    // iniciar
    if (!faceDetectionRaf) detectLoop();
}

function stopFaceDetectionLoop() {
    if (faceDetectionRaf) {
        cancelAnimationFrame(faceDetectionRaf);
        faceDetectionRaf = null;
    }
}

function drawGuideBox(canvas) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    // cuadro centrado que ocupa ~80% del ancho (más grande para facilitar alineación)
    const boxW = Math.floor(w * 0.8);
    // alto ligeramente mayor para acomodar el rostro en proporción vertical
    const boxH = Math.floor(boxW * 1.3);
    const x = Math.floor((w - boxW) / 2);
    const y = Math.floor((h - boxH) / 3);

    ctx.save();
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = Math.max(2, Math.round(w * 0.006));
    ctx.setLineDash([6, 4]);
    ctx.strokeRect(x, y, boxW, boxH);
    ctx.restore();

    // instrucción dentro del recuadro
    ctx.fillStyle = 'rgba(255, 213, 79, 0.08)';
    ctx.fillRect(x, y, boxW, boxH);
}

// Document validation removed — keeping recognition focused on face capture only

// Actualizar estado de rostro
function updateFaceStatus(message, color = '#666') {
    const status = document.getElementById('faceStatus');
    status.textContent = message;
    status.style.color = color;
}

// ================================
// ESCANEO DE DOCUMENTOS
// ================================

// Document scanning removed: related functions deleted to keep only face capture

// ================================
// VALIDACIÓN FACIAL vs DOCUMENTO
// ================================

async function validarFaceMatchConDocumento(documentDescriptor = null) {
    // Function removed as it's no longer needed after removing document scanning.
}

// Mostrar resultado de validación
function mostrarResultadoValidacion(success, message) {
    const modal = document.getElementById('validationResultModal');
    const icon = document.getElementById('validationIcon');
    const title = document.getElementById('validationTitle');
    const msgElement = document.getElementById('validationMessage');
    
    if (success) {
        icon.textContent = '✅';
        icon.style.color = '#27ae60';
        title.textContent = 'Verificación Exitosa';
        title.style.color = '#27ae60';
    } else {
        icon.textContent = '❌';
        icon.style.color = '#e74c3c';
        title.textContent = 'Verificación Fallida';
        title.style.color = '#e74c3c';
    }
    
    msgElement.textContent = message;
    modal.style.display = 'flex';
    
    // Auto-cerrar después de 4 segundos si es exitoso
    if (success) {
        setTimeout(() => {
            cerrarTodosModales();
        }, 4000);
    }
}

// Guardar verificación facial
function guardarVerificacionFacial() {
    const usuario = getCurrentUser();
    if (!usuario) return;
    // Primero intentamos enviar al backend si está disponible
    const payload = {
        user_id: usuario.id,
        image_base64: capturedFaceImage,
        descriptor: capturedFaceDescriptor ? Array.from(capturedFaceDescriptor) : null
    };

    fetch('/AKI-Salud-BETA/AKI-Salud-BETA-api/upload_face.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }).then(r => r.json()).then(res => {
        if (res.ok) {
            updateFaceStatus('✅ Rostro guardado en servidor.', '#27ae60');
        } else {
            // Fallback a localStorage
            saveVerificacionLocal();
            updateFaceStatus('⚠️ No se pudo guardar en servidor. Guardado local.', '#f39c12');
        }
    }).catch(err => {
        console.error('Error subiendo verificación:', err);
        saveVerificacionLocal();
        updateFaceStatus('⚠️ Error de conexión. Guardado local.', '#f39c12');
    });

    function saveVerificacionLocal() {
        let verificaciones = JSON.parse(localStorage.getItem('verificacionesFaciales') || '{}');
        verificaciones[usuario.id] = {
            fecha: new Date().toLocaleString('es-ES'),
            faceImage: capturedFaceImage,
            faceDescriptor: capturedFaceDescriptor ? Array.from(capturedFaceDescriptor) : null,
            verificado: true
        };
        localStorage.setItem('verificacionesFaciales', JSON.stringify(verificaciones));
    }
}

// Obtener verificación facial del usuario
function obtenerVerificacionFacial() {
    const usuario = getCurrentUser();
    if (!usuario) return null;
    
    let verificaciones = JSON.parse(localStorage.getItem('verificacionesFaciales') || '{}');
    return verificaciones[usuario.id] || null;
}

// Cerrar todos los modales
function cerrarTodosModales() {
    stopFaceCamera();
    stopDocumentCamera();
    
    document.getElementById('faceRecognitionModal').style.display = 'none';
    document.getElementById('documentScanModal').style.display = 'none';
    document.getElementById('validationResultModal').style.display = 'none';
    
    capturedFaceDescriptor = null;
    capturedFaceImage = null;
    capturedDocumentImage = null;
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Face Recognition
    document.getElementById('startFaceBtn')?.addEventListener('click', startFaceCamera);
    document.getElementById('captureFaceBtn')?.addEventListener('click', captureFace);
    document.getElementById('captureFaceLoginBtn')?.addEventListener('click', captureFaceForLogin);
    document.getElementById('closeFaceModalBtn')?.addEventListener('click', () => {
        stopFaceCamera();
        cerrarTodosModales();
    });
    
    // Document Scanning
    document.getElementById('startDocBtn')?.addEventListener('click', startDocumentCamera);
    document.getElementById('captureDocBtn')?.addEventListener('click', captureDocument);
    document.getElementById('closeDocModalBtn')?.addEventListener('click', () => {
        stopDocumentCamera();
        document.getElementById('documentScanModal').style.display = 'none';
        document.getElementById('faceRecognitionModal').style.display = 'flex';
    });
    
    // Validation Result
    document.getElementById('closeValidationBtn')?.addEventListener('click', cerrarTodosModales);
});

// Inicializar modelos al cargar
window.addEventListener('load', loadModels);

} catch (err) {
    console.error('Error en face-recognition.js:', err);
    console.warn('El reconocimiento facial no está disponible. Continuando sin esta función.');
}
