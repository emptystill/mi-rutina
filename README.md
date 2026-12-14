# Mi Rutina 💪

App gratuita para el celular que genera rutinas de gimnasio y un plan de nutrición según tu altura, peso, edad, sexo, objetivo, experiencia, equipo disponible y lesiones.

Funciona **sin internet** una vez instalada y **tus datos se guardan solo en tu teléfono**.

## Qué hace

- **Rutina personalizada**: de 2 a 6 días, según el tiempo que tengas, tu nivel y el equipo (gimnasio, mancuernas o sin equipo).
- **Más de 140 ejercicios** (todos con foto o animación propia) con instrucciones paso a paso y el error más común de cada uno.
- **Adaptación por lesiones**: rodilla, espalda baja y hombro (quita los ejercicios de riesgo).
- **Series, repeticiones, descanso y RIR** según tu objetivo (fuerza, músculo, perder grasa o salud).
- **Modo Entrenar** paso a paso: un ejercicio a la vez, anotas peso y repeticiones de cada serie, el descanso arranca solo y la pantalla no se apaga.
- **Peso sugerido** cada sesión (doble progresión: primero más repeticiones, luego más peso; baja en semanas de descarga).
- **Gráficas de fuerza** por ejercicio (1RM estimado), récords personales y gráfica de peso corporal.
- **Vuelta a la calma** con estiramientos animados, y **versión rápida** del día para cuando hay poco tiempo.
- **Racha y calendario** de entrenamientos, **medidas corporales** con gráficas y **contador diario** de agua y proteína.
- Botón **Cambiar** para cambiar un ejercicio por una alternativa y **temporizador de descanso** con vibración.
- **Registro del peso** que usas en cada ejercicio y de las sesiones completadas.
- **Nutrición**: calorías, proteína, carbohidratos, grasas y agua. También IMC, rango de peso saludable, % de grasa estimado e índice cintura/altura.
- **Progreso**: registro de tu peso corporal y copia de seguridad (exportar/importar).

## Cómo probarla en tu computadora

```bash
cd "Gym App"
python -m http.server 8000
```

Abre http://localhost:8000 en el navegador.

## Dónde está publicada

**https://emptystill.github.io/mi-rutina/**

La publica GitHub Pages automáticamente: cada cambio que se sube a la rama `main`
ejecuta `build.py` (ver `.github/workflows/publicar.yml`) y publica la carpeta resultante.
Sin límites de publicaciones ni costos.

Para publicar cambios desde esta computadora basta con `publicar.bat` (o `git push`).
El celular muestra el aviso **"Nueva versión disponible – Actualizar"**.

## Cómo instalarla en tu celular

- **Android (Chrome)**: abre el enlace → menú ⋮ → *Instalar aplicación*.
- **iPhone (Safari)**: abre el enlace → botón Compartir → *Añadir a pantalla de inicio*.

Quedará con su propio ícono, como cualquier otra app, y funciona sin conexión.

## Estructura

| Archivo | Qué contiene |
|---|---|
| `index.html` | Estructura de la app |
| `css/styles.css` | Diseño |
| `js/exercises.js` | Base de datos de ejercicios (puedes añadir los tuyos) |
| `js/logic.js` | Cálculo de rutinas y nutrición |
| `js/app.js` | Interfaz, guardado y temporizador |
| `js/figures.js` | Animaciones propias de los ejercicios sin foto (2D de respaldo y carga del 3D) |
| `src3d/fig3d.js` | Código de las figuras 3D (usa Three.js) |
| `vendor/fig3d.js` | Figuras 3D ya empaquetadas (se cargan solo cuando hacen falta) |
| `sw.js` | Funcionamiento sin conexión |
| `build.py` | Junta todo en `publicar/` (lo ejecuta GitHub al publicar) |

> Si cambias `src3d/fig3d.js`, vuelve a empaquetarlo con
> `npx esbuild src3d/fig3d.js --bundle --format=esm --minify --target=es2020 --legal-comments=eof --outfile=vendor/fig3d.js`
> (necesita `npm i three@0.187.0 esbuild`). Si el teléfono no admite 3D, se ven las figuras 2D.

> `build.py` cambia la versión en cada publicación, así los celulares detectan la nueva automáticamente.

## Aviso

Las recomendaciones son generales y no sustituyen a un médico, nutricionista o entrenador.
