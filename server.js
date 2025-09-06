const express = require('express');

//crear un servidor basico con express que escuche en el puerto 3000
const app = express();
app.use(express.json());

// crear un array de tareas de ejemplo:
const tareas = [
    { id: 1, titulo: 'Tarea 1', completada: false },
    { id: 2, titulo: 'Tarea 2', completada: true },
    { id: 3, titulo: 'Tarea 3', completada: false }
];

app.get('/', (req, res) => {
    res.send('Hello, World!');
});

// crear una ruta GET para /tareas que retorne el array de tareas en formato json
app.get('/tareas', (req, res) => {
    res.json(tareas);
});

//crea ruta put /tarea/id: que actualice titulo y completada
app.put('/tareas/:id', (req, res) => {
    const { id } = req.params;
    const { titulo, completada } = req.body;

    const tarea = tareas.find(t => t.id === parseInt(id));
    if (!tarea) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }

    // Actualizar los campos de la tarea
    tarea.titulo = titulo !== undefined ? titulo : tarea.titulo;
    tarea.completada = completada !== undefined ? completada : tarea.completada;

    res.json(tarea);
});

//crear ruta delete /tareas/:id
app.delete('/tareas/:id', (req, res) => {
    const { id } = req.params;
    const tareaIndex = tareas.findIndex(t => t.id === parseInt(id));
    if (tareaIndex === -1) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    tareas.splice(tareaIndex, 1);
    res.status(204).send();
});

// ...existing code...
// Ruta POST para agregar tareas sin títulos repetidos
app.post('/tareas', (req, res) => {
    const { titulo, completada } = req.body;
    if (!titulo) {
        return res.status(400).json({ error: 'El título es requerido' });
    }
    // Verificar si ya existe una tarea con el mismo título
    const existe = tareas.some(t => t.titulo === titulo);
    if (existe) {
        return res.status(409).json({ error: 'Ya existe una tarea con ese título' });
    }
    const nuevaTarea = {
        id: tareas.length ? tareas[tareas.length - 1].id + 1 : 1,
        titulo,
        completada: !!completada
    };
    tareas.push(nuevaTarea);
    res.status(201).json(nuevaTarea);
});

//crear el middleware validatedid que valide que el id sera numerico y existente, si no retorna un error 404 en formato json
const validarId = (req, res, next) => {
    const { id } = req.params;
    if (!/^\d+$/.test(id)) {
        return res.status(404).json({ error: 'ID no válido' });
    }
    const tarea = tareas.find(t => t.id === parseInt(id));
    if (!tarea) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
    }
    next();
};

app.use('/tareas/:id', validarId);

//crear middleware logger que imprima metodo, url y timestamp
const logger = (req, res, next) => {
    const { method, url } = req;
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] ${method} ${url}`);
    next();
};

app.use(logger);

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

