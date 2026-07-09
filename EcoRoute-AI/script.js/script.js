/* ============================================
   ECOROUTE AI - DASHBOARD MODERNO
   ============================================ */

// Datos de zonas
const zonas = {
    Patio: {
        porcentaje: 18,
        actualizacion: new Date(),
        svgMapPercentId: 'patio-map-percent',
        svgMapStatusId: 'patio-map-status',
        detailPercentId: 'patio-detail-percent',
        detailStatusId: 'patio-detail-status',
        detailTimeId: 'patio-detail-time',
        priorityId: 'priority-patio',
        cardId: 'card-patio'
    },
    Andenes: {
        porcentaje: 80,
        actualizacion: new Date(),
        svgMapPercentId: 'andenes-map-percent',
        svgMapStatusId: 'andenes-map-status',
        detailPercentId: 'andenes-detail-percent',
        detailStatusId: 'andenes-detail-status',
        detailTimeId: 'andenes-detail-time',
        priorityId: 'priority-andenes',
        cardId: 'card-andenes'
    },
    Lobby: {
        porcentaje: 25,
        actualizacion: new Date(),
        svgMapPercentId: 'lobby-map-percent',
        svgMapStatusId: 'lobby-map-status',
        detailPercentId: 'lobby-detail-percent',
        detailStatusId: 'lobby-detail-status',
        detailTimeId: 'lobby-detail-time',
        priorityId: 'priority-lobby',
        cardId: 'card-lobby'
    },
    Cafetín: {
        porcentaje: 78,
        actualizacion: new Date(),
        svgMapPercentId: 'cafetin-map-percent',
        svgMapStatusId: 'cafetin-map-status',
        detailPercentId: 'cafetin-detail-percent',
        detailStatusId: 'cafetin-detail-status',
        detailTimeId: 'cafetin-detail-time',
        priorityId: 'priority-cafetin',
        cardId: 'card-cafetin'
    }
};

// Datos de limpiadoras
const limpiadoras = {
    L1: {
        nombre: 'Limpiadora 1',
        x: 220,
        y: 280,
        color: '#2563eb',
        zonaAsignada: null
    },
    L2: {
        nombre: 'Limpiadora 2',
        x: 780,
        y: 520,
        color: '#22c55e',
        zonaAsignada: 'Cafetín'  // Asignada a Cafetín por defecto
    }
};

// Coordenadas de centros de zonas para cálculos de distancia
const zonasCentros = {
    Patio: { x: 220, y: 180 },
    Lobby: { x: 780, y: 180 },
    Andenes: { x: 220, y: 520 },
    Cafetín: { x: 780, y: 520 }
};

// Variables globales
let zonesArray = Object.keys(zonas);
let updateInterval;
let timeInterval;

/* ============================================
   FUNCIONES PRINCIPALES
   ============================================ */

/**
 * Normaliza nombres de zonas para usar en IDs (elimina acentos)
 */
function normalizarZona(zona) {
    return zona
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, ''); // Elimina acentos
}

/**
 * Genera un valor aleatorio entre 0 y 100
 */
function generarValorAleatorio() {
    return Math.floor(Math.random() * 101);
}

/**
 * Determina el estado según el porcentaje
 * 0-34: Verde (Bajo)
 * 35-69: Amarillo (Medio)
 * 70-100: Rojo (Alto)
 */
function determinarEstado(porcentaje) {
    if (porcentaje <= 34) {
        return { estado: 'Bajo', clase: 'verde', icono: '🟢' };
    } else if (porcentaje <= 69) {
        return { estado: 'Medio', clase: 'amarillo', icono: '🟡' };
    } else {
        return { estado: 'Alto', clase: 'rojo', icono: '🔴' };
    }
}

/**
 * Determina la prioridad según el estado
 */
function determinarPrioridad(estado) {
    const prioridades = {
        'Bajo': 'Normal',
        'Medio': 'Alta',
        'Alto': 'Urgente'
    };
    return prioridades[estado];
}

/**
 * Actualiza los datos de todas las zonas
 */
function actualizarDatos() {
    zonesArray.forEach(zona => {
        zonas[zona].porcentaje = generarValorAleatorio();
        zonas[zona].actualizacion = new Date();
    });

    actualizarUI();
}

/**
 * Actualiza la interfaz de usuario
 */
function actualizarUI() {
    zonesArray.forEach(zona => {
        const porcentaje = zonas[zona].porcentaje;
        const estadoObj = determinarEstado(porcentaje);
        const estado = estadoObj.estado;

        // Actualizar en el mapa SVG
        actualizarElementoSVG(zonas[zona].svgMapPercentId, porcentaje);
        actualizarElementoSVG(zonas[zona].svgMapStatusId, estado);
        actualizarZonaEnMapa(zona, estadoObj.clase);

        // Actualizar en el panel derecho
        actualizarElementoSVG(zonas[zona].detailPercentId, porcentaje);
        actualizarElementoSVG(zonas[zona].detailStatusId, estado);
        actualizarElementoSVG(zonas[zona].priorityId, determinarPrioridad(estado));

        // Actualizar tarjeta
        actualizarTarjetaZona(zona, estadoObj.clase);
    });

    actualizarEstadisticas();
    actualizarHoraActualizacion();
    actualizarLineasDistancia();
}

/**
 * Actualiza un elemento SVG por ID
 */
function actualizarElementoSVG(id, valor) {
    const elemento = document.getElementById(id);
    if (elemento) {
        elemento.textContent = valor;
    }
}

/**
 * Actualiza el color de una zona en el mapa SVG
 */
function actualizarZonaEnMapa(zona, clase) {
    const zoneBlock = document.querySelector(`.zone-group[data-zone="${zona}"] .zone-block`);
    if (zoneBlock) {
        zoneBlock.className.baseVal = `zone-block ${clase}`;
    }
}

/**
 * Actualiza la tarjeta de una zona
 */
function actualizarTarjetaZona(zona, clase) {
    const card = document.getElementById(zonas[zona].cardId);
    if (card) {
        card.className = `zone-card ${clase}`;
    }
}

/**
 * Actualiza las estadísticas generales
 */
function actualizarEstadisticas() {
    // Contar zonas críticas
    const zonasCriticas = zonesArray.filter(z => zonas[z].porcentaje >= 70).length;
    
    // Calcular promedio
    const promedio = Math.round(
        zonesArray.reduce((sum, z) => sum + zonas[z].porcentaje, 0) / zonesArray.length
    );

    const criticalZonesEl = document.getElementById('critical-zones');
    const avgTrashEl = document.getElementById('avg-trash');

    if (criticalZonesEl) criticalZonesEl.textContent = zonasCriticas;
    if (avgTrashEl) avgTrashEl.textContent = promedio + '%';
}

/**
 * Selecciona una zona y abre el modal
 */
function selectZone(zona) {
    const porcentaje = zonas[zona].porcentaje;
    const estadoObj = determinarEstado(porcentaje);
    const prioridad = determinarPrioridad(estadoObj.estado);

    document.getElementById('modal-title').textContent = zona;
    document.getElementById('modal-percentage').textContent = porcentaje;
    document.getElementById('modal-status').textContent = estadoObj.estado;
    document.getElementById('modal-priority').textContent = prioridad;

    const tiempoActualizacion = calcularTiempoDesdeActualizacion(zona);
    document.getElementById('modal-updated').textContent = tiempoActualizacion;

    const recomendacion = generarRecomendacion(porcentaje);
    document.getElementById('modal-recommendation').textContent = recomendacion;

    document.getElementById('zoneModal').style.display = 'block';
}

/**
 * Función wrapper para seleccionar desde el mapa SVG
 */
function selectZoneFromMap(zona) {
    selectZone(zona);
}

/**
 * Actualiza la hora de última actualización
 */
function actualizarHoraActualizacion() {
    const timeElement = document.getElementById('updateTime');
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');

    if (timeElement) {
        timeElement.textContent = `${hours}:${minutes}:${seconds}`;
    }

    // Actualizar tiempos en tarjetas
    zonesArray.forEach(zona => {
        const timeId = zonas[zona].detailTimeId;
        const timeEl = document.getElementById(timeId);
        if (timeEl) {
            const diff = Math.floor((now - zonas[zona].actualizacion) / 1000);
            timeEl.textContent = diff;
        }
    });
}

/**
 * Actualiza las líneas de distancia a zonas priorizadas
 */
/**
 * Calcula distancia en píxeles y la convierte a metros y minutos
 */
function calcularDistanciaMetrosMinutos(x1, y1, x2, y2) {
    // Distancia en píxeles
    const distPixeles = Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
    
    // Conversion: 1 píxel SVG = 0.5 metros (aproximado para colegio)
    const metros = Math.round(distPixeles * 0.5);
    
    // Velocidad promedio de limpieza: 2 metros/minuto
    const minutos = Math.round(metros / 2);
    
    return { metros, minutos };
}

/**
 * Asigna limpiadoras a zonas críticas
 */
function asignarLimpiadoras() {
    const zonasCriticas = zonesArray.filter(zona => determinarEstado(zonas[zona].porcentaje).clase === 'rojo');
    const limpiadoresArray = Object.keys(limpiadoras);
    
    // Resetear asignaciones (excepto asignaciones fijas)
    limpiadoras.L1.zonaAsignada = null;
    
    // Asignar limpiadoras a zonas críticas
    zonasCriticas.forEach((zona, idx) => {
        if (idx === 0 && limpiadoresArray[0]) {
            limpiadoras.L1.zonaAsignada = zona;
        }
        if (idx === 1 && limpiadoresArray[1]) {
            limpiadoras.L2.zonaAsignada = zona;
        }
    });
}

/**
 * Actualiza las líneas de distancia a zonas priorizadas
 */
function actualizarLineasDistancia() {
    // Asignar limpiadoras a zonas críticas
    asignarLimpiadoras();
    
    zonesArray.forEach(zona => {
        const estadoObj = determinarEstado(zonas[zona].porcentaje);
        const zonaId = normalizarZona(zona);
        const linea = document.getElementById(`distance-${zonaId}`);
        const label = document.getElementById(`label-${zonaId}`);
        const labelDist = document.getElementById(`label-${zonaId}-dist`);
        
        if (linea && label) {
            const centro = zonasCentros[zona];
            
            // Mostrar línea si es zona de alta prioridad (independientemente de limpiadoras)
            if (estadoObj.clase === 'rojo') {
                linea.setAttribute('opacity', '1');
                linea.classList.add('activa');
                label.setAttribute('opacity', '1');
                
                // Calcular distancia desde la limpiadora más cercana
                let distanciaMinima = Infinity;
                let limpiadoraMasCercana = null;
                
                Object.entries(limpiadoras).forEach(([idL, limpiadora]) => {
                    const dist = Math.sqrt(Math.pow(centro.x - limpiadora.x, 2) + Math.pow(centro.y - limpiadora.y, 2));
                    if (dist < distanciaMinima) {
                        distanciaMinima = dist;
                        limpiadoraMasCercana = limpiadora;
                    }
                });
                
                if (limpiadoraMasCercana) {
                    const { metros, minutos } = calcularDistanciaMetrosMinutos(
                        limpiadoraMasCercana.x, 
                        limpiadoraMasCercana.y, 
                        centro.x, 
                        centro.y
                    );
                    
                    // Actualizar línea
                    linea.setAttribute('x1', limpiadoraMasCercana.x);
                    linea.setAttribute('y1', limpiadoraMasCercana.y);
                    linea.setAttribute('x2', centro.x);
                    linea.setAttribute('y2', centro.y);
                    
                    // Actualizar etiqueta con distancia
                    if (labelDist) {
                        labelDist.textContent = `${minutos}min • ${metros}m`;
                    }
                }
            } else {
                linea.setAttribute('opacity', '0');
                linea.classList.remove('activa');
                label.setAttribute('opacity', '0');
            }
        }
    });
}

/**
 * Selecciona una zona y abre el modal
 */
function selectZone(zona) {
    const porcentaje = zonas[zona].porcentaje;
    const estadoObj = determinarEstado(porcentaje);
    const prioridad = determinarPrioridad(estadoObj.estado);

    document.getElementById('modal-title').textContent = zona;
    document.getElementById('modal-percentage').textContent = porcentaje;
    document.getElementById('modal-status').textContent = estadoObj.estado;
    document.getElementById('modal-priority').textContent = prioridad;

    const tiempoActualizacion = calcularTiempoDesdeActualizacion(zona);
    document.getElementById('modal-updated').textContent = tiempoActualizacion;

    const recomendacion = generarRecomendacion(porcentaje);
    document.getElementById('modal-recommendation').textContent = recomendacion;

    document.getElementById('zoneModal').style.display = 'block';
}

/**
 * Calcula el tiempo desde la última actualización
 */
function calcularTiempoDesdeActualizacion(zona) {
    const ahora = new Date();
    const diferencia = Math.floor((ahora - zonas[zona].actualizacion) / 1000);

    if (diferencia < 60) {
        return `Hace ${diferencia} segundos`;
    } else if (diferencia < 3600) {
        const minutos = Math.floor(diferencia / 60);
        return `Hace ${minutos} minuto${minutos > 1 ? 's' : ''}`;
    } else {
        const horas = Math.floor(diferencia / 3600);
        return `Hace ${horas} hora${horas > 1 ? 's' : ''}`;
    }
}

/**
 * Genera una recomendación según el nivel de basura
 */
function generarRecomendacion(porcentaje) {
    if (porcentaje <= 34) {
        return 'Sin acción requerida. Monitorear regularmente.';
    } else if (porcentaje <= 69) {
        return 'Realizar limpieza dentro de las próximas 2 horas.';
    } else {
        return 'URGENTE: Limpiar inmediatamente para prevenir plagas.';
    }
}

/**
 * Cierra el modal
 */
function closeModal() {
    document.getElementById('zoneModal').style.display = 'none';
}

/**
 * Muestra una notificación temporal
 */
function mostrarNotificacion(mensaje) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background: #22c55e;
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 999;
        animation: slideInUp 0.3s ease;
        font-weight: 600;
    `;
    notification.textContent = mensaje;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

/* ============================================
   INICIALIZACIÓN
   ============================================ */

/**
 * Inicializa la aplicación
 */
function inicializar() {
    console.log('🌱 EcoRoute AI - Dashboard iniciado');

    // Actualizar UI inicial
    actualizarUI();

    // Actualizar datos cada 8 segundos
    updateInterval = setInterval(() => {
        actualizarDatos();
    }, 1200000); // 20 minutos

    // Actualizar hora cada segundo
    timeInterval = setInterval(() => {
        actualizarHoraActualizacion();
    }, 1000);

    // Event listeners para tarjetas del panel derecho
    zonesArray.forEach(zona => {
        const card = document.getElementById(zonas[zona].cardId);
        if (card) {
            card.addEventListener('click', () => selectZone(zona));
        }
    });

    // Event listener para cerrar el modal
    const modalClose = document.querySelector('.modal-close');
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (event) => {
        const modal = document.getElementById('zoneModal');
        if (event.target === modal) {
            closeModal();
        }
    });

    // Event listener para el botón de actualización
    const updateBtn = document.querySelector('.update-btn');
    if (updateBtn) {
        updateBtn.addEventListener('click', () => {
            actualizarDatos();
            mostrarNotificacion('✅ Datos actualizados');
        });
    }

    mostrarNotificacion('🌱 Sistema EcoRoute AI activado');
}

// Iniciar aplicación cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inicializar);
} else {
    inicializar();
}

/* ============================================
   ESTILOS DINÁMICOS PARA ANIMACIONES
   ============================================ */

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInUp {
        from {
            transform: translateY(100px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);