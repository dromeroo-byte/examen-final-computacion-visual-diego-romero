# Ejercicio 2 — Escena 3D Interactiva: Exploración Espacial

**Examen Final · Computación Visual 2026-I**  
**Universidad Nacional de Colombia**

---

## ¿Qué problema o propósito aborda el ejercicio?

Se construye una **escena 3D interactiva temática** ambientada en una base lunar, integrando jerarquías de objetos, transformaciones, materiales PBR, iluminación, animaciones de personajes y elementos, e interacción del usuario en tiempo real. El propósito es demostrar dominio de los conceptos fundamentales de gráficos 3D en un entorno web usando React Three Fiber.

**Tema elegido:** Exploración espacial — Base lunar con rover autónomo, astronautas en EVA, paneles solares, antena giratoria y planeta distante.

---

## Herramientas, librerías y motores utilizados

| Herramienta | Versión | Rol |
|---|---|---|
| React | 18+ | Framework de UI y gestión de estado |
| Three.js | r160+ | Motor de renderizado 3D WebGL |
| React Three Fiber (`@react-three/fiber`) | 8+ | Binding declarativo de Three.js para React |
| `@react-three/drei` | 9+ | Helpers: `OrbitControls`, `Stars`, `Text` |
| Vite | 5+ | Bundler y servidor de desarrollo |

---

## Cómo se ejecuta la solución

```bash
# 1. Entrar a la carpeta del ejercicio
cd ejercicio_2_escena_3d_interactiva\src\visor-3d

# 2. Instalar dependencias
npm install

# 3. Agregar las dependencias de Three.js si no están en package.json
npm install three @react-three/fiber @react-three/drei --legacy-peer-deps

# 4. Ejecutar en modo desarrollo
npm run dev

# 5. Abrir en el navegador
# → http://localhost:5173
```

> La escena requiere un navegador con soporte WebGL 2 (Chrome, Firefox, Edge recientes). Se recomienda Chrome para mejor rendimiento de sombras.

---

## Estructura del ejercicio

```
ejercicio_2_escena_3d_interactiva/
├── src/visor-3d
├── media/
│   ├── captura_1.png
│   ├── captura_2.png
│   └── demo.gif
└── README.md
```

## Arquitectura y jerarquías de objetos

La escena se organiza en componentes React jerárquicos que mapean directamente a la jerarquía de objetos 3D:

```
<Scene>
├── <Lighting>                  # Luz solar + relleno + ambiente
├── <Stars>                     # Campo estelar (4000 partículas)
├── <DistantPlanet>             # Planeta en el fondo (rotación lenta)
├── <LunarSurface>              # Plano con bump map procedural
├── <Crater> × 3               # Cráteres decorativos
├── <Rock> × 10                # Rocas esparcidas
├── <LunarBase>                 # Módulo habitacional principal
│   ├── Cúpula + base cilíndrica + ventanas + túnel
│   ├── <SolarPanel> × 2       # Paneles del módulo
│   └── <Antenna>              # Antena giratoria
├── <SolarPanel> × 2           # Paneles adicionales en el terreno
├── <LunarRover>               # Rover autónomo en órbita circular
│   ├── Chasis + panel solar
│   ├── Mástil + cámara
│   └── Ruedas × 4 (animadas)
├── <Astronaut> × 2            # Astronautas en EVA caminando
│   ├── Torso + mochila
│   ├── Casco + visor
│   ├── Brazos × 2 (animados)
│   └── Piernas × 2 (animadas)
└── <Text>                     # Etiqueta flotante "BASE LUNAR ALPHA-1"
```

---

## Requerimientos cubiertos

| Requerimiento | Implementación |
|---|---|
| Escena 3D completa temática | Base lunar con múltiples elementos cohesivos |
| Jerarquía de objetos 3D | Rover, astronauta, base y paneles son grupos jerárquicos (`<group>`) |
| Transformaciones (traslación, rotación, escala) | `position`, `rotation`, `scale` en todos los elementos; transformaciones animadas en `useFrame` |
| Cámara interactiva | `OrbitControls` con límites de polar angle, zoom y paneo |
| Materiales PBR | `meshStandardMaterial` con `roughness`, `metalness`, `emissive` en todos los objetos |
| Iluminación coherente | Luz direccional solar dura + relleno de reflexión terrestre + ambiente azulado |
| Animaciones de personajes/elementos | Rover en órbita circular; astronautas con ciclo de caminata (brazos y piernas); antena girando; paneles oscilando; planeta rotando |
| Interacción entre personajes/elementos | Los astronautas orbitan alrededor de la base; el rover patrulla el perímetro |
| Interacción del usuario | Botones para activar/detener rover y astronautas; slider de intensidad de luz ambiente; botón de toggle del HUD |

---

## Decisiones técnicas

**Materiales PBR (`meshStandardMaterial`):** se usó este material en lugar de `meshBasicMaterial` o `meshPhongMaterial` porque respeta el modelo de iluminación físicamente basado de Three.js, lo que produce reflexiones y sombras coherentes con el entorno.

**Bump map procedural:** la textura de irregularidades de la superficie lunar se genera en un `<canvas>` en tiempo de ejecución via `useEffect`, evitando archivos externos pesados en el repositorio.

**Animaciones con `useFrame`:** todas las animaciones usan el hook `useFrame` de React Three Fiber, que sincroniza con el loop de render de Three.js sin crear timers JavaScript externos, garantizando suavidad y evitando memory leaks.

**`OrbitControls` con límites:** `maxPolarAngle = Math.PI / 2.1` evita que el usuario pase por debajo de la superficie lunar, manteniendo la ilusión espacial.

**Cámara inicial:** posicionada a `[12, 8, 18]` para que la base lunar y el rover sean visibles inmediatamente al cargar, sin necesidad de que el usuario navegue primero.

**Shader de visor del astronauta:** el visor usa `transparent` + `opacity: 0.7` + `emissive` para simular la reflexión dorada característica de los cascos EMU, con efecto de luz interior.

---

## Resultados obtenidos

La escena renderiza en tiempo real a 60 fps en hardware moderno e incluye:

- Superficie lunar con bump map procedural y tres cráteres.
- Base lunar modular con cúpula, ventanas emisivas, túnel de acceso, paneles solares oscilantes y antena giratoria.
- Rover lunar con ruedas que giran sincronizadas con el avance, patrullando en círculo.
- Dos astronautas con ciclo de caminata completo (8 segmentos articulados animados).
- Campo estelar de 4000 partículas con parallax.
- Planeta distante con atmósfera semitransparente rotando lentamente.
- HUD de control de misión con estética de consola espacial.

| Archivo | Descripción |
|---|---|
| ![Escena Completa](media/escena_completa.png) | Imagen de la escena completa incluyendo la base lunar y el planeta de fondo |
| ![UI](media/imagen_UI.png) | Imagen de la interfaz gráfica par detener el movimiento de los astronautas o el rover y modificar la luz ambiente en tiempo real |
| ![Demo](media/demo.gif) | Demo de la escena en movimiento |

> Las evidencias visuales se encuentran en `media/`.

---

## Dificultades encontradas y cómo se resolvieron

| Dificultad | Solución |
|---|---|
| `CapsuleGeometry` no disponible en Three.js r128 | Se usó `capsuleGeometry` que sí está disponible en versiones recientes de R3F; en entornos con Three.js antiguo se puede reemplazar por `CylinderGeometry` + `SphereGeometry` |
| Sombras incorrectas en la superficie plana | Se configuró manualmente el `shadow-camera` de la `directionalLight` con `left/right/top/bottom = ±40` para cubrir toda la escena |
| HUD visible sobre el botón toggle | Se usaron capas z-index (10 para HUD, 11 para toggle) y el toggle cambia de posición y estilo según si el HUD está visible |
| Bump map no aplicando al montar el componente | Se guardó la textura en `useRef` y se aplicó dentro del `useEffect` accediendo directamente a `meshRef.current.material` |
| Colores HSV del panel solar (visor) con apariencia plástica | Se ajustó `roughness` a 0.05 y se añadió `emissive` para simular la reflexión característica del visor dorado |

---

## Uso de IA

- **Claude (Anthropic)** Asistencia para la creación de la estructura base de `App.jsx` y `App.css`. Todas las decisiones de jerarquía de objetos, parámetros de materiales, diseño del HUD y justificaciones técnicas fueron revisadas y ajustadas manualmente.
- Se verificó manualmente que cada componente renderiza correctamente y que las animaciones son fluidas.

## Partes verificadas manualmente

- Jerarquía de grupos y que los objetos hijos transforman correctamente respecto al padre.
- Funcionamiento de `OrbitControls` (zoom, rotación, paneo y límites angulares).
- Que las sombras cubren toda la escena (configuración del frustum de la luz).
- Que el rover y los astronautas se detienen y reanudan correctamente con los botones del HUD.
- Que el slider de luz ambiente produce cambios visibles sin artefactos.
- Que el botón toggle del HUD funciona correctamente y no se superpone visualmente de forma incorrecta.
- Que la escena es navegable y la cámara no atraviesa la superficie.