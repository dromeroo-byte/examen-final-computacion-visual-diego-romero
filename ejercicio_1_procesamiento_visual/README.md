# Ejercicio 1 — Procesamiento Visual e IA

**Examen Final · Computación Visual 2026-I**  
**Universidad Nacional de Colombia**

---

## ¿Qué problema o propósito aborda el ejercicio?

El ejercicio implementa una **pipeline secuencial de procesamiento de imágenes** que transforma una imagen de entrada pasando por seis etapas diferenciadas: conversión a escala de grises, cambio de espacio de color (HSV), suavizado, detección de bordes y detección de objetos mediante un modelo preentrenado. El propósito es demostrar cómo se articulan las técnicas clásicas de visión por computador con métodos modernos basados en aprendizaje profundo en un flujo reproducible y documentado.

---

## Herramientas, librerías y motores utilizados

| Herramienta | Versión mínima | Rol en la pipeline |
|---|---|---|
| Python | 3.9+ | Lenguaje base |
| OpenCV (`opencv-python-headless`) | 4.x | Carga, conversiones y filtros de imagen |
| NumPy | 1.23+ | Manipulación de arrays |
| Matplotlib | 3.6+ | Visualización y exportación de paneles |
| Ultralytics YOLOv8 | 8.x | Detección de objetos (modelo preentrenado COCO) |
| Pillow | 9.x | Soporte auxiliar de formatos de imagen |
| Jupyter Notebook / Google Colab | — | Entorno de ejecución interactivo |

---

## Cómo se ejecuta la solución

### Opción A — Google Colab (recomendado)

1. Subir el archivo `procesamiento_visual.ipynb` a [colab.research.google.com](https://colab.research.google.com).
2. Ejecutar la celda **0** (instalación de dependencias).
3. Ejecutar la celda **2** (carga de imagen): aparecerá un botón para subir cualquier imagen local (JPG, PNG, BMP, etc.).
4. Ejecutar el resto de celdas en orden (`Ejecutar todo` o `Ctrl+F9`).
5. Los resultados quedan en la carpeta `resultados/` dentro del entorno de Colab y pueden descargarse al final.

### Opción B — Entorno local

```bash
# 1. Clonar el repositorio
git clone https://github.com/<usuario>/examen-final-computacion-visual-<nombre-apellido>.git
cd examen-final-computacion-visual-<nombre-apellido>/ejercicio_1_procesamiento_visual

# 2. Crear entorno virtual (opcional pero recomendado)
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate

# 3. Instalar dependencias
pip install opencv-python-headless ultralytics matplotlib numpy Pillow

# 4. Colocar la imagen de prueba en la carpeta raíz del ejercicio con el nombre imagen.jpg
#    (o ajustar la variable IMAGEN_PATH en la celda 2 del notebook)

# 5. Abrir el notebook
jupyter notebook procesamiento_visual.ipynb
```

> **Nota:** el modelo `yolov8n.pt` (~6 MB) se descarga automáticamente la primera vez que se ejecuta la celda de detección si no existe en el directorio.

---

## Estructura del ejercicio

```
ejercicio_1_procesamiento_visual/
├── src/main.ipynb   ← notebook principal
├── resultados/
│   ├── original.png
│   ├── grises.png
│   ├── hsv.png
│   ├── suavizado.png
│   ├── bordes.png
│   ├── deteccion_segmentacion.png
│   └── pipeline_comparativa.png ← mosaico de todas las etapas
└── README.md                    ← este archivo
```

---

## Pipeline de operaciones

A continuación se describe cada etapa del procesamiento con sus parámetros y la justificación técnica de las decisiones tomadas.

### Etapa 1 — Carga de imagen

- **Operación:** `cv2.imread()` → imagen en espacio BGR.
- **Decisión:** se usa OpenCV como librería principal por su madurez, velocidad y amplio soporte de formatos. La conversión posterior a RGB se hace solo para la visualización con Matplotlib, que usa el canal de color en orden RGB.

### Etapa 2 — Escala de grises

- **Operación:** `cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)`
- **Parámetros:** ninguno adicional; la fórmula interna aplica pesos perceptuales ITU-R BT.601: `Y = 0.114·B + 0.587·G + 0.299·R`.
- **Decisión:** los pesos no son iguales porque el ojo humano es más sensible al verde. Esta conversión es la entrada estándar para los filtros de la etapa siguiente.

### Etapa 3 — Espacio de color HSV

- **Operación:** `cv2.cvtColor(img, cv2.COLOR_BGR2HSV)`
- **Decisión:** se eligió HSV (Hue–Saturation–Value) sobre LAB porque separa explícitamente el **matiz** (H) de la **intensidad** (V), lo que permite construir máscaras de segmentación por rango de color de forma intuitiva. LAB sería preferible para tareas de colorimetría; HSV lo es para filtrado visual rápido.

### Etapa 4 — Suavizado Gaussiano

- **Operación:** `cv2.GaussianBlur(img, (9, 9), 0)`
- **Parámetros:**
  - Kernel `(9, 9)`: tamaño suficiente para eliminar ruido de alta frecuencia sin destruir bordes significativos. Kernels más pequeños (3×3, 5×5) dejan más ruido; más grandes (15×15+) borran demasiado detalle.
  - Sigma `0`: OpenCV lo calcula automáticamente a partir del tamaño del kernel (`σ = 0.3·((ksize−1)·0.5−1)+0.8`).
- **Decisión:** el suavizado previo a Canny es esencial; reduce falsos positivos en la detección de bordes causados por ruido de sensor o compresión JPEG.

### Etapa 5 — Detección de bordes (Canny)

- **Operación:** `cv2.Canny(gray_blur, 50, 150)`
- **Parámetros:**
  - `threshold1 = 50` (umbral bajo): píxeles con gradiente por debajo de este valor se descartan.
  - `threshold2 = 150` (umbral alto): píxeles por encima se aceptan como bordes.
  - Relación 1:3 entre umbrales: recomendada por el propio Canny para imágenes naturales; mantiene bordes fuertes y sigue conexiones débiles sin acumular ruido.
- **Decisión:** se aplica sobre la imagen en grises ya suavizada (no directamente sobre el original) para minimizar bordes espurios. Canny fue elegido sobre Sobel porque implementa supresión de no-máximos e histéresis, produciendo bordes más limpios y delgados (un píxel de ancho).

### Etapa 6 — Detección de objetos con YOLOv8n (preentrenado COCO)

- **Operación:** `YOLO("yolov8n.pt").predict(imagen, conf=0.40)`
- **Parámetros:**
  - Modelo `yolov8n` (nano): el más ligero de la familia YOLOv8 (~3.2 M parámetros, ~6 MB). Adecuado para entornos con recursos limitados.
  - Confianza mínima `0.40`: se descartan detecciones con score < 40 % para reducir falsos positivos sin ser demasiado restrictivo.
- **Decisión:** se optó por un modelo preentrenado en lugar de una técnica clásica (umbralización, watershed) porque generaliza mejor a imágenes arbitrarias sin requerir ajuste manual de parámetros por imagen. COCO cubre 80 clases de objetos cotidianos, lo que hace la solución funcional con cualquier fotografía.

---

## Resultados obtenidos

| Archivo | Descripción |
|---|---|
| ![Original](resultados/original.png) | Imagen de entrada sin modificar |
| ![Grises](resultados/grises.png) | Conversión a luminancia (1 canal) |
| ![HSV](resultados/hsv.png) | Representación en espacio HSV (3 canales) |
| ![Suavizado](resultados/suavizado.png) | Imagen desenfocada con filtro Gaussiano 9×9 |
| ![Bordes](resultados/bordes.png) | Mapa de bordes binario generado con Canny |
| ![Deteccion_Segmentacion](resultados/deteccion_segmentacion.png) | Imagen original con bounding boxes de YOLOv8n |
| ![pipeline_comparativa](resultados/pipeline_comparativa.png) | Mosaico comparativo de las 6 etapas |

> Las evidencias visuales se encuentran en la carpeta `resultados/`.

---

## Dificultades encontradas y cómo se resolvieron

| Dificultad | Solución |
|---|---|
| `cv2.imshow()` no funciona en Colab (no hay servidor de ventanas X) | Se reemplazó por `matplotlib.pyplot.imshow()` en todo el notebook |
| YOLOv8 no instala correctamente sin acceso a internet | Se documentó la descarga manual de `yolov8n.pt` y se colocó la instrucción de instalación en la celda 0 |
| Imágenes con mucho ruido JPEG producen bordes espurios en Canny | Se aplicó el suavizado Gaussiano previo a la conversión a grises antes de Canny |
| Visualización incorrecta de colores (azulado) en Matplotlib | Se agregó conversión explícita `BGR → RGB` antes de cada `imshow()` |

---

## Uso de IA

- **Claude (Anthropic)** fue utilizado para pedir asistencia sobre la estructura inicial del notebook. Todos los parámetros, justificaciones técnicas y decisiones de diseño fueron revisados y validados manualmente por mí.
- Los prompts empleados fueron de tipo instruccional: se describió la pipeline completa, los requerimientos del examen y el formato de entrega; el resultado fue revisado celda por celda.
- No se utilizó IA para ejecutar el código ni para generar los resultados visuales; esos fueron producidos en tiempo de ejecución sobre la imagen de prueba real.

---

## Partes verificadas manualmente por mí

- Corrección de la secuencia de operaciones y orden de celdas.
- Valores de parámetros de Canny (umbralización probada con distintos valores).
- Visualización correcta de los seis paneles comparativos.
- Guardado de todos los archivos de resultados en la ruta esperada.
- Funcionamiento del widget de carga de imagen en Google Colab.
- Que el modelo YOLOv8n detecta objetos coherentes con la imagen de prueba usada.