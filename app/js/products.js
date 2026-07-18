// Catálogo inicial de 20 productos para pruebas de QA
const INITIAL_PRODUCTS = [
    {
        id: 101,
        name: "Auriculares Inalámbricos Pro-Test 2026",
        description: "Auriculares con cancelación de ruido activa perfectos para largas jornadas de debugging.",
        longDescription: "Los Pro-Test 2026 son la herramienta definitiva para QA Testers. Cuentan con cancelación de ruido híbrida de nivel profesional (ANC), una batería de hasta 40 horas para extensas jornadas de regresión y automatización, y almohadillas viscoelásticas ergonómicas.",
        price: 85000,
        stock: 5,
        imagePlaceholder: "🎧"
    },
    {
        id: 102,
        name: "Teclado Mecánico Clicky-QA",
        description: "Teclado compacto con switches mecánicos blue para máxima respuesta táctil al escribir reportes.",
        longDescription: "Sentí cada bug report con switches mecánicos ultra responsivos. Retroiluminación RGB configurable, layout ISO en español y cable mallado premium desmontable.",
        price: 120000,
        stock: 3,
        imagePlaceholder: "⌨️"
    },
    {
        id: 103,
        name: "Mouse Ergonómico Run-Test",
        description: "Mouse vertical diseñado para mitigar la fatiga durante sesiones maratónicas de automatización.",
        longDescription: "Ergonomía avanzada que reduce la tensión muscular en la muñeca. Sensor óptico ajustable de alta precisión hasta 4000 DPI y botones laterales completamente mapeables para tus scripts.",
        price: 45000,
        stock: 2,
        imagePlaceholder: "🖱️"
    },
    {
        id: 104,
        name: "Monitor UltraWide Debugger 34\"",
        description: "Pantalla IPS para ver el código, los logs y el navegador en paralelo sin perder detalle.",
        longDescription: "Resolución QHD con tasa de refresco de 144Hz. Ideal para no volverse loco alternando pestañas mientras Playwright corre tus tests en modo condicionado.",
        price: 380000,
        stock: 1,
        imagePlaceholder: "🖥️"
    },
    {
        id: 105,
        name: "Hub USB-C 8 en 1 Multi-Env",
        description: "Adaptador multifunción para conectar todos tus dispositivos de testeo simultáneamente.",
        longDescription: "Incluye salida HDMI 4K, 3 puertos USB 3.0, lector de tarjetas SD/MicroSD, puerto Ethernet Gigabit y entrada de carga USB-C Power Delivery de hasta 100W.",
        price: 32000,
        stock: 0,
        imagePlaceholder: "🎛️"
    },
    {
        id: 106,
        name: "Cámara Web Stream-Daily 4K",
        description: "Webcam con resolución UHD y micrófono dual para que te vean impecable en las Scrum.",
        longDescription: "Lente de cristal con corrección de luz automática y campo de visión de 90 grados. Tapa de privacidad física integrada para proteger tu entorno fuera de llamadas.",
        price: 75000,
        stock: 4,
        imagePlaceholder: "📷"
    },
    {
        id: 107,
        name: "Silla Ergonómica ScrumMaster Pro",
        description: "Silla con soporte lumbar dinámico para resistir largas reuniones de refinamiento.",
        longDescription: "Ajuste de altura, apoyabrazos 3D y reclinación sincronizada. Malla transpirable de alta resistencia que te mantiene fresco durante despliegues estresantes en producción.",
        price: 240000,
        stock: 2,
        imagePlaceholder: "🪑"
    },
    {
        id: 108,
        name: "Micrófono de Condensador Standup-Ready",
        description: "Micrófono USB con patrón cardiode ideal para explicar tus bloqueantes con total claridad.",
        longDescription: "Filtro antipop integrado, montura antivibración (shockmount) y botón táctil de muteo rápido con indicador LED de estado para evitar incidentes en vivo.",
        price: 68000,
        stock: 6,
        imagePlaceholder: "🎙️"
    },
    {
        id: 109,
        name: "Lámpara de Escritorio Anti-Stress",
        description: "Iluminación LED con temperatura regulable para programar de noche sin dañar tu vista.",
        longDescription: "Panel táctil con 5 modos de color y 6 niveles de brillo. Temporizador de apagado automático y brazo articulado para dirigir la luz exactamente donde la necesitás.",
        price: 18500,
        stock: 10,
        imagePlaceholder: "💡"
    },
    {
        id: 110,
        name: "Mochila Porta-Notebook Anti-Theft",
        description: "Mochila con candado de combinación y puerto USB externo para cargar tus dispositivos de prueba.",
        longDescription: "Compartimento acolchado para laptops de hasta 15.6 pulgadas. Material impermeable repelente al agua y bolsillos ocultos para documentación técnica o credenciales.",
        price: 39000,
        stock: 5,
        imagePlaceholder: "🎒"
    },
    {
        id: 111,
        name: "Pad de Escritorio XL Test-Suite",
        description: "Superficie de tela optimizada para un deslizamiento fluido del mouse y protección del setup.",
        longDescription: "Dimensiones de 900x400mm con bordes cosidos reforzados. Base de goma antideslizante y superficie resistente a salpicaduras de café.",
        price: 15000,
        stock: 12,
        imagePlaceholder: "🗺️"
    },
    {
        id: 112,
        name: "Soporte de Notebook Elevate-Code",
        description: "Soporte de aluminio plegable para mejorar tu postura frente a la pantalla de pruebas.",
        longDescription: "6 niveles de inclinación ajustables. Diseño abierto que favorece la ventilación pasiva de la notebook evitando sobrecalentamientos al compilar.",
        price: 22000,
        stock: 7,
        imagePlaceholder: "🪜"
    },
    {
        id: 113,
        name: "Disco Externo SSD Run-Time 1TB",
        description: "Unidad de estado sólido ultra veloz para transportar tus contenedores de Docker y ambientes.",
        longDescription: "Velocidades de lectura de hasta 1050 MB/s mediante USB 3.2 Gen 2. Carcasa resistente a caídas y protección contra polvo y agua IP55.",
        price: 115000,
        stock: 0,
        imagePlaceholder: "💾"
    },
    {
        id: 114,
        name: "Cargador Rápido GaN Multi-Port 65W",
        description: "Cargador compacto de pared para energizar tu cel de testeo y notebook a la vez.",
        longDescription: "Tecnología de nitruro de galio (GaN) que reduce el tamaño del cargador disipando menos calor. Cuenta con 2 salidas USB-C y una salida USB-A convencionales.",
        price: 27000,
        stock: 9,
        imagePlaceholder: "🔌"
    },
    {
        id: 115,
        name: "Extractor de Switches e Inyector Keycap",
        description: "Herramienta dual indispensable para los entusiastas del mantenimiento de teclados.",
        longDescription: "Pinzas de acero inoxidable diseñadas específicamente para remover las teclas y switches mecánicos sin rayar ni dañar la estructura del teclado.",
        price: 8500,
        stock: 15,
        imagePlaceholder: "🛠️"
    },
    {
        id: 116,
        name: "Enchufe Inteligente Smart-Deploy",
        description: "Enchufe Wi-Fi para apagar o encender tus servidores locales de prueba remotamente.",
        longDescription: "Monitoreo de consumo energético en tiempo real a través de App móvil. Compatible con comandos de voz y programaciones horarias automatizadas.",
        price: 14000,
        stock: 6,
        imagePlaceholder: "🧲"
    },
    {
        id: 117,
        name: "Cable Organizador Spiral-Wrap 3m",
        description: "Cinta espiralada ideal para domar el caos de cables detrás de tu monitor de testing.",
        longDescription: "Material plástico flexible y cortable a medida. Permite agrupar múltiples cables pesados manteniendo el setup visualmente limpio y ordenado.",
        price: 6500,
        stock: 20,
        imagePlaceholder: "🧬"
    },
    {
        id: 118,
        name: "Lentes con Filtro de Luz Azul Anti-Fatiga",
        description: "Lentes sin aumento para proteger tus ojos de la radiación de pantallas en jornadas largas.",
        longDescription: "Cristales orgánicos ligeros con tratamiento antirreflejo. Reducen notablemente el dolor de cabeza y el insomnio provocado por la exposición continua a pantallas.",
        price: 24500,
        stock: 4,
        imagePlaceholder: "👓"
    },
    {
        id: 119,
        name: "Termo de Acero Inoxidable Const-Java",
        description: "Termo de doble capa al vacío para mantener tu café caliente durante todo el sprint.",
        longDescription: "Capacidad de 1 litro. Conserva líquidos calientes hasta por 18 horas y fríos por 24 horas. Tapón cebador de precisión antiderrame.",
        price: 48000,
        stock: 5,
        imagePlaceholder: "🧉"
    },
    {
        id: 120,
        name: "Taza de Cerámica Code-Coffee",
        description: "Taza negra clásica con sintaxis de código destacada que cambia de color con la temperatura.",
        longDescription: "Al verter líquido caliente, el texto simula un despliegue exitoso pasando de rojo (failing) a verde (passing). Capacidad de 350ml.",
        price: 11000,
        stock: 11,
        imagePlaceholder: "☕"
    }
];

// Reemplazo dinámico: Si no existe el catálogo en el Storage, usamos la lista de arriba
// Mantenemos la variable PRODUCTS referenciando al Storage Manager para no romper compatibilidades
const PRODUCTS = StorageManager.getProducts();