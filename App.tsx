import React, { useState, useRef, useCallback } from 'react';
import { 
  Upload, 
  Camera, 
  Leaf, 
  Droplets, 
  Sun, 
  Thermometer, 
  Sprout, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  Wind,
  Info
} from 'lucide-react';
import { identifyPlant } from './services/geminiService';
import { PlantData, IdentificationStatus } from './types';

// Helper component for care cards
const CareCard = ({ icon: Icon, title, description, colorClass }: { icon: any, title: string, description: string, colorClass: string }) => (
  <div className={`bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex items-start space-x-3 transition-all hover:shadow-md ${colorClass}`}>
    <div className={`p-2 rounded-lg bg-opacity-10 shrink-0`}>
      <Icon className="w-6 h-6" />
    </div>
    <div>
      <h3 className="font-semibold text-slate-800 text-sm uppercase tracking-wide mb-1">{title}</h3>
      <p className="text-slate-600 text-sm leading-relaxed">{description}</p>
    </div>
  </div>
);

const App: React.FC = () => {
  const [status, setStatus] = useState<IdentificationStatus>(IdentificationStatus.IDLE);
  const [plantData, setPlantData] = useState<PlantData | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Basic validation
    if (!file.type.startsWith('image/')) {
      setErrorMsg("Por favor, selecione um arquivo de imagem válido.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB limit
       setErrorMsg("A imagem é muito grande. O limite é 5MB.");
       return;
    }

    setErrorMsg(null);
    setStatus(IdentificationStatus.ANALYZING);
    setPlantData(null);

    try {
      // Create preview
      const objectUrl = URL.createObjectURL(file);
      setImagePreview(objectUrl);

      // Convert to base64 for API
      const base64Data = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64String = reader.result as string;
          // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
          const base64Content = base64String.split(',')[1];
          resolve(base64Content);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const result = await identifyPlant(base64Data, file.type);
      
      if (!result.isPlant) {
        setErrorMsg("Não conseguimos identificar uma planta nesta imagem. Tente novamente com uma foto mais clara ou centralizada.");
        setStatus(IdentificationStatus.ERROR);
      } else {
        setPlantData(result);
        setStatus(IdentificationStatus.SUCCESS);
      }

    } catch (err) {
      console.error(err);
      setErrorMsg("Ocorreu um erro ao processar a imagem. Verifique sua conexão e tente novamente.");
      setStatus(IdentificationStatus.ERROR);
    }
  };

  const handleReset = () => {
    setStatus(IdentificationStatus.IDLE);
    setPlantData(null);
    setImagePreview(null);
    setErrorMsg(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen pb-12">
      {/* Header */}
      <header className="bg-white border-b border-nature-100 sticky top-0 z-10 shadow-sm backdrop-blur-md bg-opacity-90">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2 cursor-pointer" onClick={handleReset}>
            <div className="bg-nature-500 text-white p-1.5 rounded-lg">
              <Leaf size={20} />
            </div>
            <span className="font-serif text-xl font-bold text-nature-800">Botanico AI</span>
          </div>
          
          {status !== IdentificationStatus.IDLE && (
            <button 
              onClick={handleReset}
              className="text-sm font-medium text-nature-600 hover:text-nature-700 hover:bg-nature-50 px-3 py-1.5 rounded-md transition-colors"
            >
              Nova Análise
            </button>
          )}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-8">
        
        {/* IDLE STATE: Upload Area */}
        {status === IdentificationStatus.IDLE && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-8 animate-fade-in">
            <div className="text-center space-y-4 max-w-lg">
              <h1 className="font-serif text-4xl md:text-5xl font-bold text-slate-800 leading-tight">
                Descubra o mundo das <span className="text-nature-600">plantas</span>
              </h1>
              <p className="text-lg text-slate-600">
                Envie uma foto para identificar instantaneamente qualquer planta e receber um guia completo de cuidados.
              </p>
            </div>

            <div 
              onClick={triggerFileInput}
              className="w-full max-w-md border-3 border-dashed border-nature-200 bg-white hover:bg-nature-50 hover:border-nature-400 transition-all cursor-pointer rounded-2xl p-10 flex flex-col items-center group shadow-sm"
            >
              <div className="w-16 h-16 bg-nature-100 text-nature-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <Camera size={32} />
              </div>
              <span className="font-medium text-lg text-slate-700">Tirar foto ou fazer upload</span>
              <span className="text-sm text-slate-400 mt-2">Formatos suportados: JPG, PNG, WEBP</span>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileUpload} 
              />
            </div>

            <div className="flex space-x-8 text-slate-400 text-sm">
              <div className="flex items-center space-x-1">
                <CheckCircle size={16} />
                <span>Rápido</span>
              </div>
              <div className="flex items-center space-x-1">
                <CheckCircle size={16} />
                <span>Preciso</span>
              </div>
              <div className="flex items-center space-x-1">
                <CheckCircle size={16} />
                <span>Detalhado</span>
              </div>
            </div>
          </div>
        )}

        {/* ANALYZING STATE */}
        {status === IdentificationStatus.ANALYZING && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-6">
            <div className="relative">
              {imagePreview && (
                <img 
                  src={imagePreview} 
                  alt="Analisando" 
                  className="w-32 h-32 md:w-48 md:h-48 object-cover rounded-full border-4 border-nature-100 shadow-lg opacity-50"
                />
              )}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-36 h-36 md:w-52 md:h-52 border-4 border-nature-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            </div>
            <h2 className="text-xl font-medium text-slate-700 animate-pulse">Consultando botânico virtual...</h2>
          </div>
        )}

        {/* ERROR STATE */}
        {status === IdentificationStatus.ERROR && (
          <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-6">
             <div className="w-20 h-20 bg-red-100 text-red-500 rounded-full flex items-center justify-center mb-2">
                <AlertTriangle size={40} />
              </div>
            <h2 className="text-2xl font-serif font-bold text-slate-800">Ops! Algo deu errado.</h2>
            <p className="text-slate-600 max-w-md">{errorMsg}</p>
            <button 
              onClick={handleReset}
              className="bg-nature-600 hover:bg-nature-700 text-white px-6 py-3 rounded-lg font-medium transition-colors shadow-lg shadow-nature-200"
            >
              Tentar Novamente
            </button>
          </div>
        )}

        {/* SUCCESS STATE: Results */}
        {status === IdentificationStatus.SUCCESS && plantData && (
          <div className="animate-fade-in-up pb-10">
            {/* Top Section: Image & Main Info */}
            <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-slate-100 mb-8">
              <div className="md:flex">
                <div className="md:w-1/3 bg-slate-100 relative h-64 md:h-auto">
                  {imagePreview && (
                    <img 
                      src={imagePreview} 
                      alt={plantData.commonName} 
                      className="absolute inset-0 w-full h-full object-cover"
                    />
                  )}
                </div>
                <div className="p-6 md:p-8 md:w-2/3 flex flex-col justify-center">
                  <div className="inline-block px-3 py-1 bg-nature-100 text-nature-700 text-xs font-bold uppercase tracking-wider rounded-full mb-3 self-start">
                    {plantData.family}
                  </div>
                  <h1 className="font-serif text-3xl md:text-4xl font-bold text-slate-900 mb-1">
                    {plantData.commonName}
                  </h1>
                  <p className="text-slate-500 italic text-lg mb-4">{plantData.scientificName}</p>
                  
                  <p className="text-slate-700 leading-relaxed mb-6">
                    {plantData.description}
                  </p>

                  <div className="flex flex-wrap gap-4 mt-auto pt-4 border-t border-slate-100">
                    <div className="flex items-center text-sm text-slate-600">
                      <div className={`mr-2 rounded-full p-1 ${plantData.safety.petSafe ? 'bg-green-100 text-green-600' : 'bg-orange-100 text-orange-600'}`}>
                         {plantData.safety.petSafe ? <CheckCircle size={14} /> : <AlertTriangle size={14} />}
                      </div>
                      {plantData.safety.petSafe ? 'Pet Friendly' : 'Cuidado com Pets'}
                    </div>
                     <div className="flex items-center text-sm text-slate-600">
                      <div className="mr-2 rounded-full p-1 bg-blue-100 text-blue-600">
                        <Info size={14} />
                      </div>
                      Origem: {plantData.origin}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Care Guide Grid */}
            <h2 className="font-serif text-2xl font-bold text-slate-800 mb-6 flex items-center">
              <Sprout className="mr-2 text-nature-600" />
              Guia de Cuidados
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <CareCard 
                icon={Sun} 
                title="Luminosidade" 
                description={plantData.care.light} 
                colorClass="text-yellow-600 group-hover:border-yellow-200"
              />
              <CareCard 
                icon={Droplets} 
                title="Água" 
                description={plantData.care.water} 
                colorClass="text-blue-500 group-hover:border-blue-200"
              />
              <CareCard 
                icon={Wind} 
                title="Umidade & Clima" 
                description={`${plantData.care.humidity}. ${plantData.care.temperature}`} 
                colorClass="text-sky-400 group-hover:border-sky-200"
              />
              <CareCard 
                icon={Thermometer} 
                title="Solo" 
                description={plantData.care.soil} 
                colorClass="text-amber-700 group-hover:border-amber-200"
              />
            </div>

             {/* Safety & Fun Fact */}
             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-1 bg-red-50 rounded-2xl p-6 border border-red-100">
                   <h3 className="flex items-center font-bold text-red-800 mb-3">
                     <AlertTriangle className="w-5 h-5 mr-2" />
                     Toxicidade
                   </h3>
                   <p className="text-red-700 text-sm leading-relaxed">
                     {plantData.safety.toxicity}
                   </p>
                </div>
                <div className="md:col-span-2 bg-nature-50 rounded-2xl p-6 border border-nature-100">
                   <h3 className="flex items-center font-bold text-nature-800 mb-3">
                     <Sprout className="w-5 h-5 mr-2" />
                     Você sabia?
                   </h3>
                   <p className="text-nature-900 text-sm italic leading-relaxed">
                     "{plantData.funFact}"
                   </p>
                </div>
             </div>

             <div className="mt-8 text-center">
                <button 
                  onClick={handleReset}
                  className="inline-flex items-center justify-center space-x-2 bg-slate-900 text-white px-8 py-3 rounded-full hover:bg-slate-800 transition-all hover:scale-105 shadow-lg"
                >
                  <Upload size={18} />
                  <span>Identificar outra planta</span>
                </button>
             </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default App;
