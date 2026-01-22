const numeroColumnas = document.getElementById('numero');
const botonConfigurar = document.querySelector('.boton-canva');
const contenedorConfiguracion = document.getElementById('contenedor-configuracion');
const botonReiniciar = document.getElementById('boton-reiniciar')

let tareaArrastrada = null;
let columnaOrigen = null;


function guardarConfiguracion(datosColumnas) {
    localStorage.setItem('kanban_config', JSON.stringify(datosColumnas));   
}

function generarTablero(columnas) {

    const formulario = document.querySelector('.formulario-cuadro');

    if (formulario) {
        formulario.style.display = 'none';
    }
    

    const tablero = document.getElementById('tablero');
    tablero.innerHTML = '';

    if (!document.getElementById('boton-reiniciar-dinamico')) {
        let btnReiniciar = document.createElement('button');
        btnReiniciar.id = 'boton-reiniciar-dinamico';
        btnReiniciar.textContent = '🗑️ Reiniciar Tablero';
        btnReiniciar.className = 'boton-canva';
        
        
        btnReiniciar.style.backgroundColor = '#d9534f'; 
        btnReiniciar.style.marginBottom = '20px';
        btnReiniciar.style.display = 'block';
        btnReiniciar.style.marginLeft = 'auto'; 
        btnReiniciar.style.marginRight = 'auto';

        
        btnReiniciar.addEventListener('click', () => {
            if (confirm("Estas seguro de reinicar el tablero?")) {
                localStorage.removeItem('kanban_config');
                location.reload();
            }
        });

        
        tablero.parentNode.insertBefore(btnReiniciar, tablero);
    }

    columnas.forEach(columna => {
        let divColumna = document.createElement('div');
        divColumna.className = 'div-columna';
        tablero.appendChild(divColumna);

        let titulo = document.createElement('h3');
        titulo.textContent = `${columna.nombre} (Máx: ${columna.limite || '∞'})`;
        titulo.style.color = '#4a3b32'; 
        titulo.style.marginTop = '0';

        let divTareas = document.createElement('div');
        divTareas.className = 'lista-tareas'
        divTareas.id = `columna-${columna.id}`;
        divTareas.style.minHeight = '50px';

        divTareas.addEventListener('dragover', (e) => {
            e.preventDefault();
        })

        divTareas.addEventListener('drop', (e) => {
            e.preventDefault();

            if (columnaOrigen === columna) {
                return;
            }

            columna.tareas.push(tareaArrastrada);

            let indice = columnaOrigen.tareas.indexOf(tareaArrastrada);
            if (indice > -1) {
                columnaOrigen.tareas.splice(indice, 1);
                
            }
            guardarConfiguracion(columnas);
            generarTablero(columnas);

        })
        
        let inputAñadir = document.createElement('input');
        inputAñadir.type = 'text';
        inputAñadir.placeholder = 'Añadir nuevas tareas'
        inputAñadir.className = 'input-tarea-nuevo';

        let botonAñadir = document.createElement('button');
        botonAñadir.textContent = 'Añadir';
        botonAñadir.id = 'boton-añadir';
        botonAñadir.type = 'button';
        botonAñadir.className = 'boton-canva';
        botonAñadir.style.width = '100%';

        function pintarTarea(texto) {
            let nuevaTarea = document.createElement('div');
            nuevaTarea.className = 'tarea-kanban'
            nuevaTarea.textContent = texto;
            nuevaTarea.draggable = true;

            nuevaTarea.addEventListener('dragstart', (e) => {
                tareaArrastrada = texto;
                columnaOrigen = columna;
            })

            nuevaTarea.addEventListener('dblclick', (e) => {
                nuevaTarea.remove();
                const indice = columna.tareas.indexOf(texto);
                if (indice > -1) {
                    columna.tareas.splice(indice, 1);
                    guardarConfiguracion(columnas);
                }
            })

            divTareas.appendChild(nuevaTarea);
        }

        if (columna.tareas.length > 0) {
            columna.tareas.forEach(textoGuardado => {
                pintarTarea(textoGuardado);
            })
        }

        botonAñadir.addEventListener('click', function() {
            let textoTarea = inputAñadir.value;
            if (textoTarea === '') {
                alert('No puedes añadir una tarea vacia.');
                return;
            }

            if (columna.limite > 0 && divTareas.children.length >= columna.limite ) {
                alert ('Has alcanzado el limite de tareas en esta columna (' + columna.limite + ').')
                return;
            }

            columna.tareas.push(inputAñadir.value); //GUARDAR EN MEMORIA

            guardarConfiguracion(columnas); //GUARDAR EN LOCALSTORAGE

            pintarTarea(inputAñadir.value); 

            inputAñadir.value = '';
            
        });

        divColumna.appendChild(titulo);
        divColumna.appendChild(divTareas);
        divColumna.appendChild(inputAñadir);
        divColumna.appendChild(botonAñadir);
    
    })
}

botonConfigurar.addEventListener('click', (e) => {
    e.preventDefault();
    let numero = parseInt(numeroColumnas.value);
    contenedorConfiguracion.innerHTML = '';

    if (parseInt(numeroColumnas.value) < 2 || parseInt(numeroColumnas.value) > 10) {
        const advertencia = document.createElement('p');
        advertencia.textContent = 'El minimo de columnas son dos(2) y el maximo diez(10).'
        advertencia.className = 'advertencia'
        contenedorConfiguracion.appendChild(advertencia);
    } else {

        for (let i = 0; i < numero; i++) {
            const inputNombre = document.createElement('input');
            inputNombre.type = 'text';
            inputNombre.placeholder = `Nombre columna ${i + 1}`;
            inputNombre.className = `nombre-columna`;

            const inputTamaño = document.createElement('input');
            inputTamaño.type = 'number';
            inputTamaño.placeholder = `Tamaño columna ${i + 1}`;
            inputTamaño.className = `tamaño-columna`;
            inputTamaño.min = '0';

            contenedorConfiguracion.appendChild(inputNombre);
            contenedorConfiguracion.appendChild(inputTamaño);
        }

        const botonCrear = document.createElement('button');
        botonCrear.textContent = 'Crear kanban';
        botonCrear.id = 'boton-crear';
        botonCrear.type = 'button';
        botonCrear.className = 'boton-canva';
        
        contenedorConfiguracion.appendChild(botonCrear);

        botonCrear.addEventListener('click', (e) => {

            const tamaños = document.querySelectorAll('.tamaño-columna');
            const nombres = document.querySelectorAll('.nombre-columna');

            let columnasConfig = [];
            let todoCorrecto = true;

            nombres.forEach((input, index) => {
                const nombreVal = input.value;
                const tamañoVal = tamaños[index].value;

                if (nombreVal === '') {
                    alert('La columna ' + (index + 1) + ' no tiene nombre.')
                    todoCorrecto = false;
                }

                columnasConfig.push ({
                    id: index,
                    nombre: nombreVal,
                    limite: parseInt(tamañoVal) || 0, //si no pone nada asumimos el 0
                    tareas: []
                });
            });

            if (todoCorrecto) {
                console.log("Datos capturados:", columnasConfig);

                guardarConfiguracion(columnasConfig)

                generarTablero(columnasConfig)
            }


        })
    }
});



document.addEventListener('DOMContentLoaded', () => {
    const datosGuardados = localStorage.getItem('kanban_config');

    if (datosGuardados) {
        const columnasRecuperadas =JSON.parse(datosGuardados);
        generarTablero(columnasRecuperadas);
    }
})

