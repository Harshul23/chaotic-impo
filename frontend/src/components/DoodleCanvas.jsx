import { useRef, useEffect, useState } from 'react';

function DoodleCanvas({ onDone }) {
    const canvasRef = useRef(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [timeLeft, setTimeLeft] = useState(15);

    useEffect(() => {
        const canvas = canvasRef.current;
        const context = canvas.getContext('2d');
        context.fillStyle = 'white';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.lineCap = 'round';
        context.strokeStyle = 'black';
        context.lineWidth = 5;
    }, []);
    
     useEffect(() => {
        if (timeLeft <= 0) {
            handleDone();
            return;
        }

        const timer = setTimeout(() => {
            setTimeLeft(timeLeft - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [timeLeft]);


    const startDrawing = ({ nativeEvent }) => {
        const { offsetX, offsetY } = nativeEvent;
        const context = canvasRef.current.getContext('2d');
        context.beginPath();
        context.moveTo(offsetX, offsetY);
        setIsDrawing(true);
    };

    const finishDrawing = () => {
        const context = canvasRef.current.getContext('2d');
        context.closePath();
        setIsDrawing(false);
    };

    const draw = ({ nativeEvent }) => {
        if (!isDrawing) return;
        const { offsetX, offsetY } = nativeEvent;
        const context = canvasRef.current.getContext('2d');
        context.lineTo(offsetX, offsetY);
        context.stroke();
    };
    
    const handleDone = () => {
        const dataUrl = canvasRef.current.toDataURL('image/png');
        onDone(dataUrl);
    };

    return (
        <div className="flex flex-col items-center">
            <div className="text-2xl font-bold mb-2 text-secondary">{timeLeft}s</div>
            <canvas
                ref={canvasRef}
                width={500}
                height={400}
                onMouseDown={startDrawing}
                onMouseUp={finishDrawing}
                onMouseMove={draw}
                onMouseLeave={finishDrawing} // Stop drawing if mouse leaves canvas
                className="border-2 border-primary rounded-md bg-white cursor-crosshair"
            />
            <button onClick={handleDone} className="mt-4 bg-primary text-white font-bold py-2 px-8 rounded-md hover:bg-indigo-500">
                Done!
            </button>
        </div>
    );
}

export default DoodleCanvas;