# Examen Final — Computación Visual 2026-I
**Diego Alberto Romero Olmos**

**Universidad Nacional de Colombia**

---

## Descripción general

Entrega práctica del examen final del curso de Computación Visual. Contiene dos ejercicios independientes que integran procesamiento de imágenes, visión por computador, gráficos 3D, materiales, animación e interacción.

---

## Estructura del repositorio

```
examen-final-computacion-visual-diego-romero/
├── README.md
├── ejercicio_1_procesamiento_visual/
│   ├── src/main.ipynb
│   ├── resultados/
│   │   ├── original.png
│   │   ├── grises.png
│   │   ├── hsv.png
│   │   ├── suavizado.png
│   │   ├── bordes.png
│   │   ├── deteccion_segmentacion.png
│   │   └── pipeline_comparativa.png
│   └── README.md
└── ejercicio_2_escena_3d_interactiva/
    ├── src/visor-3d
    ├── media/
    │   ├── captura_1.png
    │   ├── captura_2.png
    │   └── demo.gif
    └── README.md
```

---

## Ejercicios

### Ejercicio 1 — Procesamiento Visual e IA
Pipeline de procesamiento de imágenes en Python con OpenCV: escala de grises, espacio HSV, suavizado Gaussiano, detección de bordes con Canny y detección de objetos con YOLOv8n preentrenado en COCO. Ejecutable en Google Colab o localmente con Jupyter.

→ Ver [`ejercicio_1_procesamiento_visual/README.md`](./ejercicio_1_procesamiento_visual/README.md)

### Ejercicio 2 — Escena 3D Interactiva: Exploración Espacial
Escena 3D de una base lunar construida con React Three Fiber. Incluye jerarquía de objetos, materiales PBR, iluminación, animaciones de rover y astronautas, e interacción del usuario mediante HUD de control.

→ Ver [`ejercicio_2_escena_3d_interactiva/README.md`](./ejercicio_2_escena_3d_interactiva/README.md)

---
