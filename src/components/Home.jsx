import { useState, useEffect, useCallback } from 'react';
import useRobotVozFemenina from '../hooks/useRobotVozFemenina';
import cartas from '../json/cartas.json';

function Home() {
    const [pausado, setPausado] = useState(true);
    const [velocidad, setVelocidad] = useState(4);
    const [mostrarModal, setMostrarModal] = useState(false);
    const [progreso, setProgreso] = useState(0); 
    
    const [imagenCarta, setImagen] = useState("./baraja.webp");
    const [textoCarta, setTextoCarta] = useState("Loteria Mexicana");
    const [buttonText, setButtonText] = useState("Jugar");
    const [statusGame, setStatusGame] = useState("Listo");
    const [historialNumCartas, setHistorialNumCartas] = useState([]);
    const [elementosMezclados, setElementosMezclados] = useState([]);
    const [fade, setFade] = useState(true);
    
    const { setTexto } = useRobotVozFemenina("Hola, bienvenidos.");

    const precargarSiguiente = useCallback((proximoId) => {
        if (proximoId) {
            const img = new Image();
            img.src = `./${proximoId}.webp`;
        }
    }, []);

    const shuffleArray = (array) => {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    };

    const correrCartas = useCallback(() => {
        if (elementosMezclados.length === 0) {
            setPausado(true);
            setStatusGame("Finalizado");
            setButtonText("Volver a Jugar");
            setProgreso(0);
            return;
        }

        setFade(false); 
        setProgreso(0); 

        setTimeout(() => {
            setElementosMezclados((prevMezclados) => {
                const nuevosMezclados = [...prevMezclados];
                const elemento = nuevosMezclados.shift();

                if (elemento) {
                    setTexto(elemento.name);
                    setImagen(`./${elemento.id}.webp`);
                    setTextoCarta(elemento.name);
                    setFade(true);

                    if (nuevosMezclados.length > 0) precargarSiguiente(nuevosMezclados[0].id);

                    setHistorialNumCartas((prevHistorial) => [...prevHistorial, elemento.id]);
                }
                return nuevosMezclados;
            });

            setTimeout(() => {
                if (statusGame === "Jugando") setProgreso(100);
            }, 50);

        }, 300);
    }, [elementosMezclados, precargarSiguiente, setTexto, statusGame]);

    useEffect(() => {
        let id;
        if (!pausado && statusGame === "Jugando") {
            setProgreso(100);
            id = setInterval(correrCartas, velocidad * 1000);
        } else {
            setProgreso(0);
        }
        return () => clearInterval(id);
    }, [pausado, velocidad, statusGame, correrCartas]);

    const iniciarJuego = () => {
        if (buttonText === "Jugar" || buttonText === "Volver a Jugar") {
            const mazoNuevo = shuffleArray(cartas.elementos);
            precargarSiguiente(mazoNuevo[0].id);
            setHistorialNumCartas([]);
            setElementosMezclados(mazoNuevo);
            setButtonText("Finalizar");
            setStatusGame("Jugando");
            setPausado(false);
            setTexto("Corre y se va...");
        } else {
            setTexto(`Buenas con... ${textoCarta}`);
            setButtonText("Volver a Jugar");
            setStatusGame("Listo");
            setPausado(true);
            setImagen('./baraja.webp');
            setTextoCarta("Loteria Mexicana");
            setHistorialNumCartas([]);
            setProgreso(0);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-gray-100 relative overflow-hidden">
            {/* MODAL VELOCIDAD */}
            {mostrarModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-2xl">
                        <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Ajustar Tiempo</h3>
                        <div className="space-y-4">
                            <div className="flex justify-between font-bold">
                                <span>Velocidad</span>
                                <span className="text-blue-600">{velocidad}s</span>
                            </div>
                            <input 
                                type="range" min="1" max="10" value={velocidad} 
                                onChange={(e) => setVelocidad(parseInt(e.target.value))}
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                            />
                        </div>
                        <button className="w-full mt-8 bg-blue-600 text-white font-bold py-3 rounded-xl" onClick={() => setMostrarModal(false)}>Listo</button>
                    </div>
                </div>
            )}

            {/* HEADER */}
            <header className="flex flex-col items-center justify-center pt-6 bg-white shadow-sm border-b relative">
                <h1 className="text-2xl font-black text-blue-900 mb-4">LOTERÍA MEXICANA</h1>
                <div className="flex gap-2 mb-6">
                    <button className="bg-blue-600 text-white font-bold py-2 px-6 rounded-full shadow-md active:scale-95 transition-transform" onClick={iniciarJuego}>
                        {buttonText}
                    </button>
                    {statusGame === "Jugando" && (
                        <>
                            <button className="bg-orange-500 text-white font-bold py-2 px-4 rounded-full shadow-md" onClick={() => setPausado(!pausado)}>
                                {pausado ? "▶ Reanudar" : "II Pausar"}
                            </button>
                            {/* BOTÓN DE CRONÓMETRO ACTUALIZADO */}
                            <button className="bg-gray-100 px-4 py-2 rounded-full border border-gray-300 flex items-center gap-2 text-gray-700 font-bold hover:bg-gray-200 transition-colors" onClick={() => setMostrarModal(true)}>
                                <span>⏱️</span>
                                <span>{velocidad}s</span>
                            </button>
                        </>
                    )}
                </div>

                <div className="w-full h-1.5 bg-gray-100 absolute bottom-0 left-0 overflow-hidden">
                    <div 
                        className="h-full bg-blue-600 transition-all ease-linear"
                        style={{ 
                            width: `${progreso}%`, 
                            transitionDuration: progreso === 0 ? '0ms' : `${velocidad * 1000}ms` 
                        }}
                    ></div>
                </div>
            </header>

            {/* ÁREA DE CARTAS */}
            <main className="flex flex-col items-center justify-center flex-grow py-6">
                <div className={`transition-all duration-500 ${fade ? 'opacity-100 scale-100' : 'opacity-0 scale-95'}`}>
                    <img src={imagenCarta} alt="Carta" className="w-56 h-84 md:w-64 md:h-96 object-cover rounded-2xl shadow-2xl border-[10px] border-white" />
                </div>
                <h2 className="mt-6 text-3xl font-black text-blue-900 uppercase min-h-[40px] text-center px-4 tracking-wider">
                    {textoCarta}
                </h2>
            </main>

            {/* HISTORIAL */}
            <footer className="w-full bg-white border-t p-4">
                <div className="max-w-4xl mx-auto">
                    <p className="text-xs font-bold text-gray-400 mb-2 uppercase tracking-widest">Historial de cartas ({historialNumCartas.length})</p>
                    <div className="flex flex-row gap-3 overflow-x-auto pb-2 h-28">
                        {[...historialNumCartas].reverse().map((id, index) => (
                            <img 
                                key={`historial-${id}-${historialNumCartas.length - index}`} 
                                src={`./${id}.webp`} 
                                alt="Pasada" 
                                className="w-16 h-24 rounded-lg shadow-md border-2 border-white flex-shrink-0" 
                            />
                        ))}
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default Home;