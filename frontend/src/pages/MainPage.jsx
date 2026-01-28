import { useNavigate } from 'react-router-dom';

function MainPage(){
const navigate = useNavigate();
return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] px-4 text-center">
         <h1 className="text-4xl font-bold mb-4 text-blue-700">Welcome to Speech To Text</h1>
         <p className="mb-8 text-lg text-gray-700 max-w-xl">
            Convert your audio files into text easily and quickly. Automate and make the transcribing process smooth and accurate!
         </p>
         <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8 w-full max-w-3xl">
            <div className="bg-white rounded-lg shadow p-6">
               <h2 className="text-xl font-semibold mb-2">Upload Audio Files</h2>
               <p>Upload your audio files and get instant transcriptions.</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
               <h2 className="text-xl font-semibold mb-2">Record Audio Directly</h2>
               <p>Record audio in-browser and transcribe in real time.</p>
            </div>
            <div className="bg-white rounded-lg shadow p-6">
               <h2 className="text-xl font-semibold mb-2">Accurate Transcriptions</h2>
               <p>Get highly accurate and fast transcriptions powered by AI.</p>
            </div>
         </div>
         <div className="flex gap-4">
            <button
               className="px-6 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition"
               onClick={() => navigate('/register')}
            >
               Get Started
            </button>
         </div>
      </div>
)
}

export default MainPage;