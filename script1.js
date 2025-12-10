const texto = "y había un color de aroma hereje tan sobre mí caía el cielo amarilleaba su piel verde yo sé que labro joya oscura sólo por vos que me la entiendes porque a vos te hablo en esta piedra enrumorada de caldenes quién sino vos me la naciste y en quién sin vos ellas se mece te di en la tierra qué colores sonorositos magamente remotas gemas de collares ascuas de piedras de otras gentes besos de piedras recobradas entre tus manos vieja fiebre alegría vieja o amoríos de aquella aquel que están sin frente te regalé gualicheríos piedras de dulces redondeles";
const textoEnglish = "and there was a color of heretical aroma so upon me was falling the sky yellowed its green skin I know that I carve dark jewel only for you who understands me because I speak to you in this rosy stone of caldenes who else but you gave birth to it and in whom without you they rock me I gave you on the earth what sonorous colors are magically remote gems of necklaces embers of stones of other peoples kisses of stones recovered between your hands old fever joy old or love affairs of that one who are without front I gave you gualicheríos stones of sweet roundels";

let generateButton;
let exclamationButton;
let questionButton;
let ellipsisButton;
let paragraphLines = [];
let allWords = [];
let fullWords = []; // Almacenar todas las palabras del texto
let fullWordsEng = []; // Almacenar todas las palabras del texto en inglés
let theInstances = []; // Array para almacenar múltiples instancias de THE
let lastJumpTime = 0;
let jumpInterval = 1000; // 1 segundo
let lastSpawnTime = 0;
let spawnInterval = 5000; // 5 segundos
let baseSpawnInterval = 5000; // Intervalo base de aparición
let insertMode = null; // null, '!', '?', o '...'
let deletedCount = 0; // Rastrear instancias de THE eliminadas
let gameWon = false; // Rastrear si el juego se ganó
let gameLost = false; // Rastrear si el juego se perdió
let defaultFontSize = 30; // Tamaño de fuente predeterminado para palabras
let isAnimating = false; // Rastrear si las palabras se están revelando
let currentWordIndex = 0; // Rastrear la palabra actual que se está revelando
let lastWordTime = 0; // Rastrear el tiempo de la última revelación de palabra
let wordRevealInterval = 100; // Tiempo entre revelaciones de palabras en milisegundos
let animationComplete = false; // Rastrear si la animación está completa
let isReplacingWithEnglish = false; // Rastrear si se está reemplazando con inglés
let replacementIndex = 0; // Rastrear el índice de reemplazo actual
let middleIndex = 0; // Almacenar el índice medio para el reemplazo
let replacementComplete = false; // Rastrear si el reemplazo a inglés está completo
let englishWordIndices = []; // Rastrear qué palabras están en inglés
let isRevertingToSpanish = false; // Rastrear si se está revirtiendo a español
let isRevertingToEnglish = false; // Rastrear si se está revirtiendo el español restante a inglés (condición de pérdida)
let revertIndex = 0; // Rastrear el índice de reversión actual
let boldWordIndices = []; // Rastrear qué palabras españolas deben estar en negrita
let playButtonPressed = false; // Rastrear si el botón Play ha sido presionado antes

// Variables de seguimiento de tiempo
let isDaytimeBuenosAires = true;
let isDaytimeNewYork = true;
let lastTimeCheck = 0;
let timeCheckInterval = 60000; // Verificar cada minuto

async function fetchTimeData() {
    try {
        // Obtener hora de Buenos Aires (America/Argentina/Buenos_Aires)
        const buenosAiresResponse = await fetch('https://worldtimeapi.org/api/timezone/America/Argentina/Buenos_Aires');
        const buenosAiresData = await buenosAiresResponse.json();
        
        // Obtener hora de Nueva York (America/New_York)
        const newYorkResponse = await fetch('https://worldtimeapi.org/api/timezone/America/New_York');
        const newYorkData = await newYorkResponse.json();
        
        // Parsear tiempos
        const baTime = new Date(buenosAiresData.datetime);
        const nyTime = new Date(newYorkData.datetime);
        
        // Verificar si es de día (07:00 - 18:00)
        const baHour = baTime.getHours();
        const nyHour = nyTime.getHours();
        
        isDaytimeBuenosAires = baHour >= 7 && baHour < 18;
        isDaytimeNewYork = nyHour >= 7 && nyHour < 18;
        
        // Actualizar intervalo de aparición basado en condiciones
        updateSpawnSpeed();
        
        console.log(`Buenos Aires: ${baHour}:${baTime.getMinutes()} - Día: ${isDaytimeBuenosAires}`);
        console.log(`Nueva York: ${nyHour}:${nyTime.getMinutes()} - Día: ${isDaytimeNewYork}`);
        console.log(`Intervalo de aparición: ${spawnInterval}ms`);
        
    } catch (error) {
        console.error('Error al obtener datos de tiempo:', error);
        // Por defecto ambos de día si la API falla
        isDaytimeBuenosAires = true;
        isDaytimeNewYork = true;
        updateSpawnSpeed();
    }
}

function updateSpawnSpeed() {
    if (isDaytimeBuenosAires && isDaytimeNewYork) {
        // Ambos de día - velocidad normal
        spawnInterval = baseSpawnInterval;
    } else if (!isDaytimeBuenosAires && isDaytimeNewYork) {
        // Solo Nueva York de día - el doble de rápido
        spawnInterval = baseSpawnInterval / 2;
    } else if (isDaytimeBuenosAires && !isDaytimeNewYork) {
        // Solo Buenos Aires de día - la mitad de rápido
        spawnInterval = baseSpawnInterval * 2;
    } else {
        // Ambos de noche - mantener velocidad normal
        spawnInterval = baseSpawnInterval;
    }
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    
    // Obtener datos de tiempo iniciales
    fetchTimeData();
    
    // Crear botón Play
    generateButton = createButton('Jugar');
    generateButton.mousePressed(startEnglishReplacement);
    generateButton.style('padding', '12px 24px');
    generateButton.style('font-size', '16px');
    generateButton.style('font-family', 'UnifrakturMaguntia');
    generateButton.style('background-color', '#f0f0f0');
    generateButton.style('color', '#000000');
    generateButton.style('border', '1px solid #000000');
    generateButton.style('border-radius', '5px');
    generateButton.style('cursor', 'pointer');
    
    // Crear botón de Exclamación
    exclamationButton = createButton('!');
    exclamationButton.mousePressed(() => toggleInsertMode('!'));
    exclamationButton.style('padding', '12px 24px');
    exclamationButton.style('font-size', '16px');
    exclamationButton.style('font-family', 'UnifrakturMaguntia');
    exclamationButton.style('background-color', '#f0f0f0');
    exclamationButton.style('color', '#000000');
    exclamationButton.style('border', '1px solid #000000');
    exclamationButton.style('border-radius', '5px');
    exclamationButton.style('cursor', 'pointer');

    // Crear botón de Pregunta
    questionButton = createButton('?');
    questionButton.mousePressed(() => toggleInsertMode('?'));
    questionButton.style('padding', '12px 24px');
    questionButton.style('font-size', '16px');
    questionButton.style('font-family', 'UnifrakturMaguntia');
    questionButton.style('background-color', '#f0f0f0');
    questionButton.style('color', '#000000');
    questionButton.style('border', '1px solid #000000');
    questionButton.style('border-radius', '5px');
    questionButton.style('cursor', 'pointer');
    
    // Crear botón de Puntos suspensivos
    ellipsisButton = createButton('...');
    ellipsisButton.mousePressed(() => toggleInsertMode('...'));
    ellipsisButton.style('padding', '12px 24px');
    ellipsisButton.style('font-size', '16px');
    ellipsisButton.style('font-family', 'UnifrakturMaguntia');
    ellipsisButton.style('background-color', '#f0f0f0');
    ellipsisButton.style('color', '#000000');
    ellipsisButton.style('border', '1px solid #000000');
    ellipsisButton.style('border-radius', '5px');
    ellipsisButton.style('cursor', 'pointer');
    
    // Posicionar botones inicialmente
    positionButton();
    
    // Iniciar animación de párrafo inicial automáticamente
    generateParagraph();
}

function draw() {
    background(240);
    
    // Verificar tiempo periódicamente
    if (millis() - lastTimeCheck >= timeCheckInterval) {
        fetchTimeData();
        lastTimeCheck = millis();
    }
    
    // Animar revelación de palabras (texto inicial en español)
    if (isAnimating && !isReplacingWithEnglish && millis() - lastWordTime >= wordRevealInterval) {
        if (currentWordIndex < fullWords.length) {
            allWords[currentWordIndex] = fullWords[currentWordIndex];
            currentWordIndex++;
            lastWordTime = millis();
            updateParagraphLines();
        } else {
            // Animación completa
            isAnimating = false;
            animationComplete = true;
        }
    }
    
    // Animar reemplazo a inglés (del último al medio)
    if (isReplacingWithEnglish && millis() - lastWordTime >= wordRevealInterval) {
        if (replacementIndex >= middleIndex) {
            allWords[replacementIndex] = fullWordsEng[replacementIndex];
            englishWordIndices.push(replacementIndex);
            replacementIndex--;
            lastWordTime = millis();
            updateParagraphLines();
        } else {
            // Reemplazo completo
            isReplacingWithEnglish = false;
            replacementComplete = true;
            lastSpawnTime = millis();
        }
    }
    
    // Animar reversión a español (condición de victoria)
    if (isRevertingToSpanish && millis() - lastWordTime >= wordRevealInterval) {
        if (revertIndex < allWords.length) {
            if (englishWordIndices.includes(revertIndex)) {
                allWords[revertIndex] = fullWords[revertIndex];
                // Eliminar de índices ingleses
                let indexPos = englishWordIndices.indexOf(revertIndex);
                if (indexPos > -1) {
                    englishWordIndices.splice(indexPos, 1);
                }
            }
            revertIndex++;
            lastWordTime = millis();
            updateParagraphLines();
        } else {
            // Reversión completa
            isRevertingToSpanish = false;
            gameWon = true;
        }
    }
    
    // Animar reversión a inglés (condición de pérdida)
    if (isRevertingToEnglish && millis() - lastWordTime >= wordRevealInterval) {
        if (revertIndex >= 0) {
            if (!englishWordIndices.includes(revertIndex)) {
                allWords[revertIndex] = fullWordsEng[revertIndex];
                englishWordIndices.push(revertIndex);
                // Eliminar de índices en negrita si está presente
                let boldPos = boldWordIndices.indexOf(revertIndex);
                if (boldPos > -1) {
                    boldWordIndices.splice(boldPos, 1);
                }
            }
            revertIndex--;
            lastWordTime = millis();
            updateParagraphLines();
        } else {
            // Reversión completa
            isRevertingToEnglish = false;
            gameLost = true;
        }
    }
    
    // Generar nueva instancia de THE cada X segundos (solo después de que el reemplazo esté completo y el juego no esté ganado/perdido)
    if (replacementComplete && !isRevertingToSpanish && !isRevertingToEnglish && !gameWon && !gameLost && allWords.length > 0 && millis() - lastSpawnTime >= spawnInterval) {
        spawnNewThe();
        lastSpawnTime = millis();
    }
    
    // Actualizar todas las instancias de THE cada segundo (solo si el reemplazo está completo y no está revirtiendo)
    if (replacementComplete && !isRevertingToSpanish && !isRevertingToEnglish && theInstances.length > 0 && millis() - lastJumpTime >= jumpInterval) {
        let instancesToRemove = [];
        
        for (let i = 0; i < theInstances.length; i++) {
            let theInstance = theInstances[i];
            
            // Verificar si el contador llegó a 0
            if (theInstance.counter <= 0) {
                instancesToRemove.push({ index: i, reason: 'counter', position: theInstance.position });
                allWords[theInstance.position] = theInstance.originalWord;
                continue;
            }
            
            let newPosition = theInstance.position - 1;
            
            // Verificar si THE alcanzó el primer índice (posición 0)
            if (newPosition < 0) {
                instancesToRemove.push({ index: i, reason: 'boundary', position: theInstance.position });
                allWords[theInstance.position] = theInstance.originalWord;
                continue;
            }
            
            // Obtener la palabra en la nueva posición
            let wordAtNewPosition = allWords[newPosition];
            
            // Verificar si reemplaza un signo de exclamación
            if (wordAtNewPosition === '!') {
                theInstance.counter -= 15;
            }
            
            // Verificar si THE alcanzó una palabra española (no inglés, no símbolo, no otro THE)
            let isSpanishWord = !englishWordIndices.includes(newPosition) && 
                               wordAtNewPosition !== '!' && 
                               wordAtNewPosition !== '?' && 
                               wordAtNewPosition !== '...' &&
                               wordAtNewPosition !== 'THE';
            
            if (isSpanishWord) {
                // Eliminar THE e intercambiar palabra española con inglés
                instancesToRemove.push({ index: i, reason: 'spanish', position: theInstance.position, spanishPosition: newPosition });
                allWords[theInstance.position] = theInstance.originalWord;
                allWords[newPosition] = fullWordsEng[newPosition];
                englishWordIndices.push(newPosition);
                // Eliminar de índices en negrita si está presente
                let boldPos = boldWordIndices.indexOf(newPosition);
                if (boldPos > -1) {
                    boldWordIndices.splice(boldPos, 1);
                }
                updateParagraphLines();
                continue;
            }
            
            // Intercambiar THE con la palabra en la nueva posición
            let temp = allWords[newPosition];
            allWords[newPosition] = allWords[theInstance.position];
            allWords[theInstance.position] = temp;
            
            // Actualizar la palabra original si se intercambia con otro THE
            let isTheAtNewPos = false;
            for (let j = 0; j < theInstances.length; j++) {
                let otherInstance = theInstances[j];
                if (i !== j && otherInstance.position === newPosition) {
                    isTheAtNewPos = true;
                    // Intercambiar sus palabras originales
                    let tempOriginal = theInstance.originalWord;
                    theInstance.originalWord = otherInstance.originalWord;
                    otherInstance.originalWord = tempOriginal;
                    otherInstance.position = theInstance.position;
                    break;
                }
            }
            
            if (!isTheAtNewPos) {
                theInstance.originalWord = temp;
            }
            
            theInstance.position = newPosition;
            
            // Decrementar contador en 1 por movimiento normal
            theInstance.counter--;
        }
        
        // Eliminar instancias que necesitan ser borradas
        for (let i = instancesToRemove.length - 1; i >= 0; i--) {
            let removal = instancesToRemove[i];
            theInstances.splice(removal.index, 1);
            
            // Manejar diferentes razones de eliminación
            if (removal.reason === 'counter' || removal.reason === 'boundary') {
                // THE eliminado por contador o límite - intercambiar primera palabra inglesa de vuelta a español
                deletedCount++;
                
                // Intercambiar primera palabra inglesa de vuelta a español
                if (englishWordIndices.length > 0) {
                    // Ordenar para obtener el primer índice de palabra inglesa
                    englishWordIndices.sort((a, b) => a - b);
                    let firstEnglishIndex = englishWordIndices[0];
                    
                    // Reemplazar con palabra española y hacerla negrita
                    allWords[firstEnglishIndex] = fullWords[firstEnglishIndex];
                    boldWordIndices.push(firstEnglishIndex);
                    
                    // Eliminar de índices ingleses
                    englishWordIndices.shift();
                    
                    updateParagraphLines();
                }
                
                // Verificar si necesitamos disminuir el intervalo de aparición (cada 3 eliminaciones)
                if (deletedCount % 3 === 0) {
                    baseSpawnInterval = max(500, baseSpawnInterval - 500); // Mínimo 0.5 segundos
                    updateSpawnSpeed(); // Recalcular basado en zonas horarias
                }
            } else if (removal.reason === 'spanish') {
                // THE eliminado por alcanzar palabra española - no se necesita acción adicional
                // La palabra española ya fue intercambiada a inglés en la lógica de movimiento
            }
        }
        
        // Verificar condiciones de victoria/derrota después de procesar todas las eliminaciones
        checkWinLoseConditions();
        
        lastJumpTime = millis();
    }
    
    // Dibujar líneas de párrafo con THE
    if (paragraphLines.length > 0) {
        fill(0);
        textAlign(LEFT, CENTER);
        
        let displayText = getDisplayText();
        let totalHeight = displayText.length * 35;
        let yStart = height / 2 - totalHeight / 2;
        let xStart = width * 0.2;
        
        // Dibujar cada línea
        let wordIndex = 0;
        for (let i = 0; i < displayText.length; i++) {
            let lineWords = displayText[i].split(' ');
            let currentX = xStart;
            
            for (let word of lineWords) {
                if (word === '') continue;
                
                // Verificar si esta posición de palabra tiene una instancia de THE
                let theInstance = null;
                for (let instance of theInstances) {
                    if (instance.position === wordIndex) {
                        theInstance = instance;
                        break;
                    }
                }
                
                // Verificar si esta palabra es una palabra inglesa
                let isEnglishWord = englishWordIndices.includes(wordIndex);
                
                // Verificar si esta palabra debe estar en negrita
                let isBoldWord = boldWordIndices.includes(wordIndex);
                
                // Establecer fuente y tamaño basado en el tipo de palabra
                if (theInstance && word === 'THE') {
                    textFont('UnifrakturMaguntia');
                    textSize(theInstance.counter * 0.6);
                    textStyle(NORMAL);
                } else if (isEnglishWord) {
                    textFont('Astloch');
                    textSize(defaultFontSize);
                    textStyle(NORMAL);
                } else {
                    textFont('Arial');
                    textSize(defaultFontSize);
                    textStyle(isBoldWord ? BOLD : NORMAL);
                }
                
                text(word + ' ', currentX, yStart + (i * 35));
                currentX += textWidth(word + ' ');
                wordIndex++;
            }
        }
    }
}

function checkWinLoseConditions() {
    if (gameWon || gameLost || isRevertingToSpanish || isRevertingToEnglish) return;
    
    // Contar palabras totales (excluyendo símbolos e instancias de THE)
    let totalWords = 0;
    let spanishCount = 0;
    let englishCount = 0;
    
    for (let i = 0; i < allWords.length; i++) {
        let word = allWords[i];
        // Saltar símbolos y THE
        if (word === '!' || word === '?' || word === '...' || word === 'THE' || word === ' ') continue;
        
        totalWords++;
        if (englishWordIndices.includes(i)) {
            englishCount++;
        } else {
            spanishCount++;
        }
    }
    
    let spanishPercentage = (spanishCount / totalWords) * 100;
    let englishPercentage = (englishCount / totalWords) * 100;
    
    // Verificar condición de victoria: 75% o más en español
    if (spanishPercentage >= 75) {
        // Comenzar a revertir palabras inglesas restantes a español
        revertIndex = 0;
        isRevertingToSpanish = true;
        lastWordTime = millis();
    }
    
    // Verificar condición de derrota: 75% o más en inglés
    if (englishPercentage >= 75) {
        // Comenzar a revertir palabras españolas restantes a inglés (hacia atrás)
        revertIndex = allWords.length - 1;
        isRevertingToEnglish = true;
        lastWordTime = millis();
    }
}

function startEnglishReplacement() {
    // Si no es la primera vez presionando el botón Play y el programa está corriendo, reiniciar
    if (playButtonPressed && (isReplacingWithEnglish || replacementComplete)) {
        generateParagraph();
        playButtonPressed = false; // Reiniciar la bandera
        return;
    }
    
    if (!animationComplete || isReplacingWithEnglish) return;
    
    // Calcular índice medio
    middleIndex = floor(allWords.length / 2);
    
    // Comenzar desde el último índice
    replacementIndex = allWords.length - 1;
    
    // Limpiar seguimiento de índices de palabras inglesas
    englishWordIndices = [];
    
    // Comenzar animación de reemplazo
    isReplacingWithEnglish = true;
    lastWordTime = millis();
    
    // Marcar que el botón Play ha sido presionado
    playButtonPressed = true;
}

function spawnNewThe() {
    // Agregar una nueva instancia de THE en la última posición
    let newPosition = allWords.length - 1;
    
    // Almacenar la palabra original en esta posición
    let originalWord = allWords[newPosition];
    
    // Reemplazar palabra en la última posición con THE
    allWords[newPosition] = 'THE';
    
    // Agregar al array de instancias con contador de 100
    theInstances.push({
        position: newPosition,
        counter: 100,
        originalWord: originalWord
    });
}

function mousePressed() {
    if (insertMode && allWords.length > 0 && !gameWon && !gameLost && animationComplete && !isReplacingWithEnglish && !isRevertingToSpanish && !isRevertingToEnglish) {
        let displayText = getDisplayText();
        let totalHeight = displayText.length * 35;
        let yStart = height / 2 - totalHeight / 2;
        let xStart = width * 0.2;
        
        // Verificar si el clic está dentro del área del párrafo
        if (mouseX >= xStart && mouseX <= xStart + width * 0.6 &&
            mouseY >= yStart - 15 && mouseY <= yStart + totalHeight + 15) {
            
            let clickedWordIndex = getClickedWordIndex(mouseX, mouseY, xStart, yStart);
            if (clickedWordIndex !== -1) {
                insertSymbol(clickedWordIndex, insertMode);
            }
        }
    }
}

function getClickedWordIndex(mx, my, xStart, yStart) {
    textFont('Arial');
    textSize(defaultFontSize);
    let wordIndex = 0;
    let currentX = xStart;
    let currentY = yStart;
    
    let displayText = getDisplayText();
    
    for (let line of displayText) {
        let lineWords = line.split(' ');
        currentX = xStart;
        
        for (let word of lineWords) {
            if (word === '') continue;
            
            let wordWidth = textWidth(word + ' ');
            
            if (mx >= currentX && mx <= currentX + wordWidth &&
                my >= currentY - 15 && my <= currentY + 15) {
                return wordIndex;
            }
            
            currentX += wordWidth;
            wordIndex++;
        }
        
        currentY += 35;
    }
    
    return -1;
}

function insertSymbol(index, symbol) {
    // Insertar símbolo en el índice especificado
    allWords.splice(index, 0, symbol);
    
    // Ajustar todas las posiciones de THE si es necesario
    for (let theInstance of theInstances) {
        if (index <= theInstance.position) {
            theInstance.position++;
        }
    }
    
    // Ajustar índices de palabras inglesas
    for (let i = 0; i < englishWordIndices.length; i++) {
        if (index <= englishWordIndices[i]) {
            englishWordIndices[i]++;
        }
    }
    
    // Ajustar índices de palabras en negrita
    for (let i = 0; i < boldWordIndices.length; i++) {
        if (index <= boldWordIndices[i]) {
            boldWordIndices[i]++;
        }
    }
    
    // Actualizar estructura de líneas de párrafo
    updateParagraphLines();
    
    // Reiniciar modo y botones
    insertMode = null;
    resetButtonColors();
}

function updateParagraphLines() {
    // Recalcular líneas de párrafo basadas en el array actual de allWords
    paragraphLines = [];
    
    // Calcular palabras por línea dinámicamente
    let wordsPerLine = ceil(allWords.length / 6);
    let currentLine = [];
    
    for (let i = 0; i < allWords.length; i++) {
        currentLine.push(allWords[i]);
        
        // Crear una nueva línea cuando alcanzamos wordsPerLine o al final
        if (currentLine.length >= wordsPerLine || i === allWords.length - 1) {
            paragraphLines.push(currentLine.join(' '));
            currentLine = [];
            
            // Ajustar wordsPerLine para palabras restantes
            let remainingWords = allWords.length - (i + 1);
            let remainingLines = 6 - paragraphLines.length;
            if (remainingLines > 0) {
                wordsPerLine = ceil(remainingWords / remainingLines);
            }
        }
    }
    
    // Asegurar que siempre tengamos 6 líneas (rellenar con vacías si es necesario)
    while (paragraphLines.length < 6) {
        paragraphLines.push('');
    }
}

function toggleInsertMode(mode) {
    if (gameWon || gameLost || !animationComplete || isReplacingWithEnglish || isRevertingToSpanish || isRevertingToEnglish) return; // No permitir cambios de modo si el juego está ganado/perdido, animación no completa, reemplazando o revirtiendo
    
    if (insertMode === mode) {
        insertMode = null;
        resetButtonColors();
    } else {
        insertMode = mode;
        resetButtonColors();
        
        // Resaltar botón activo con fondo rojo y texto blanco
        if (mode === '!') {
            exclamationButton.style('background-color', '#ff0000');
            exclamationButton.style('color', '#ffffff');
        } else if (mode === '?') {
            questionButton.style('background-color', '#ff0000');
            questionButton.style('color', '#ffffff');
        } else if (mode === '...') {
            ellipsisButton.style('background-color', '#ff0000');
            ellipsisButton.style('color', '#ffffff');
        }
    }
}

function resetButtonColors() {
    exclamationButton.style('background-color', '#f0f0f0');
    exclamationButton.style('color', '#000000');
    questionButton.style('background-color', '#f0f0f0');
    questionButton.style('color', '#000000');
    ellipsisButton.style('background-color', '#f0f0f0');
    ellipsisButton.style('color', '#000000');
}

function positionButton() {
    let displayText = paragraphLines.length > 0 ? getDisplayText() : ['', '', '', ''];
    let totalHeight = displayText.length * 35;
    let buttonY = height / 2 + totalHeight / 2 + 50;
    generateButton.position(width / 2 - 240, buttonY);
    exclamationButton.position(width / 2 - 100, buttonY);
    questionButton.position(width / 2 + 40, buttonY);
    ellipsisButton.position(width / 2 + 180, buttonY);
}

function windowResized() {
    resizeCanvas(windowWidth, windowHeight);
    positionButton();
}

function getDisplayText() {
    if (theInstances.length === 0) return paragraphLines;
    
    let wordIndex = 0;
    let result = [];
    
    for (let line of paragraphLines) {
        if (line === '') {
            result.push('');
            continue;
        }
        
        let lineWords = line.split(' ');
        let newLineWords = [];
        
        for (let word of lineWords) {
            if (wordIndex < allWords.length) {
                newLineWords.push(allWords[wordIndex]);
                wordIndex++;
            }
        }
        
        result.push(newLineWords.join(' '));
    }
    
    return result;
}

function generateParagraph() {
    paragraphLines = [];
    allWords = [];
    theInstances = [];
    deletedCount = 0;
    gameWon = false;
    gameLost = false;
    baseSpawnInterval = 5000; // Reiniciar intervalo base de aparición
    updateSpawnSpeed(); // Recalcular basado en zonas horarias actuales
    isAnimating = true;
    currentWordIndex = 0;
    animationComplete = false;
    isReplacingWithEnglish = false;
    replacementComplete = false;
    englishWordIndices = [];
    isRevertingToSpanish = false;
    isRevertingToEnglish = false;
    revertIndex = 0;
    boldWordIndices = [];
    lastWordTime = millis();
    
    // Dividir el texto personalizado en palabras y almacenar en fullWords
    fullWords = texto.split(' ');
    fullWordsEng = textoEnglish.split(' ');
    
    // Inicializar allWords con espacios en blanco
    for (let i = 0; i < fullWords.length; i++) {
        allWords.push(' ');
    }
    
    // Calcular tamaño de fuente apropiado para caber en 6 líneas
    textFont('Arial');
    textSize(defaultFontSize);
    let totalWords = fullWords.length;
    let wordsPerLine = ceil(totalWords / 6);
    
    // Calcular el tamaño de fuente necesario para ajustar el texto
    let maxWidth = width * 0.6;
    let testSize = defaultFontSize;
    textSize(testSize);
    
    // Probar diferentes tamaños de fuente para ajustar el texto
    while (testSize > 8) {
        textSize(testSize);
        let maxLineWidth = 0;
        
        for (let i = 0; i < 6; i++) {
            let startIdx = i * wordsPerLine;
            let endIdx = min((i + 1) * wordsPerLine, totalWords);
            let lineWords = fullWords.slice(startIdx, endIdx);
            let lineText = lineWords.join(' ');
            let lineWidth = textWidth(lineText);
            maxLineWidth = max(maxLineWidth, lineWidth);
        }
        
        if (maxLineWidth <= maxWidth) {
            break;
        }
        testSize--;
    }
    
    defaultFontSize = testSize;
    
    // Actualizar líneas de párrafo con espacios en blanco
    updateParagraphLines();
}