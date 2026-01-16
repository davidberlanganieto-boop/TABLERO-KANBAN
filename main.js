const numeroColumnas = document.getElementById('numero');
const botonConfigurar = document.querySelector('.boton-canva');
const contenedorConfiguracion = document.getElementById('contenedor-configuracion');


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

        botonAñadir.addEventListener('click', function() {
            alert('Aqui añadiremos la tarea: ' + inputAñadir.value);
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
                    limite: parseInt(tamañoVal) || 0 //si no pone nada asumimos el 0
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


//crear funcion que guarde cosas en memoria y la llamemos todo el rato