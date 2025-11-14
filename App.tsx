
import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { StyleChip } from './components/StyleChip';
import { ImageCard } from './components/ImageCard';
import { AdvancedOptions } from './components/AdvancedOptions';
import { SparklesIcon } from './components/icons/SparklesIcon';
import { StylePreset, AdvancedOptions as AdvancedOptionsType, AspectRatio } from './types';
import { STYLE_PRESETS } from './constants';

const App: React.FC = () => {
  const [prompt, setPrompt] = useState('');
  const [selectedStyle, setSelectedStyle] = useState<StylePreset>(STYLE_PRESETS[0]);
  const [advancedOptions, setAdvancedOptions] = useState<AdvancedOptionsType>({
    aspectRatio: '1:1',
    numberOfImages: 1,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a prompt to generate an image.');
      return;
    }
    if (!process.env.API_KEY) {
      setError("API key is not configured. Please set the API_KEY environment variable.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const fullPrompt = `${selectedStyle.prompt}, ${prompt}, by __mhd__nibras`;
      
      const response = await ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: fullPrompt,
        config: {
          numberOfImages: advancedOptions.numberOfImages,
          aspectRatio: advancedOptions.aspectRatio as AspectRatio,
          outputMimeType: 'image/jpeg',
        },
      });

      const images = response.generatedImages.map(img => `data:image/jpeg;base64,${img.image.imageBytes}`);
      setGeneratedImages(images);

    } catch (err) {
      console.error(err);
      setError('Failed to generate image. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, selectedStyle, advancedOptions]);

  return (
    <div className="min-h-screen bg-[#101128] flex flex-col items-center text-gray-200 p-4 sm:p-6 lg:p-8">
      <Header />
      <main className="w-full max-w-4xl flex-grow flex flex-col items-center justify-center container mx-auto px-4 py-8">
        <div className="w-full space-y-8">
          
          <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
            {STYLE_PRESETS.map((style) => (
              <StyleChip
                key={style.id}
                label={style.label}
                isSelected={selectedStyle.id === style.id}
                onClick={() => setSelectedStyle(style)}
              />
            ))}
          </div>

          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe the image you want to create..."
              className="w-full h-32 sm:h-28 p-4 bg-[#1a1c3c] border border-[#3e4064] rounded-2xl focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 focus:outline-none transition-all duration-300 resize-none placeholder-gray-500"
              disabled={isLoading}
            />
          </div>

          <AdvancedOptions 
            options={advancedOptions} 
            setOptions={setAdvancedOptions} 
            isDisabled={isLoading}
          />
          
          <button
            onClick={handleGenerate}
            disabled={isLoading || !prompt}
            className="w-full flex items-center justify-center py-4 px-6 text-lg font-bold bg-yellow-400 text-black rounded-2xl hover:bg-yellow-300 focus:outline-none focus:ring-4 focus:ring-yellow-400/50 transition-all duration-300 disabled:bg-gray-600 disabled:cursor-not-allowed disabled:shadow-none shadow-[0_0_15px_rgba(252,211,77,0.5)] hover:shadow-[0_0_25px_rgba(252,211,77,0.7)]"
          >
            <SparklesIcon className="w-6 h-6 mr-3" />
            {isLoading ? 'Generating...' : 'Generate Image'}
          </button>
        </div>

        {error && <div className="mt-6 text-red-400 bg-red-900/50 border border-red-500 p-4 rounded-xl w-full max-w-4xl text-center">{error}</div>}

        <div className="w-full max-w-4xl mt-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {(isLoading ? Array(advancedOptions.numberOfImages).fill(0) : generatedImages).map((imageSrc, index) => (
                  <ImageCard key={index} imageUrl={imageSrc} isLoading={isLoading} />
              ))}
            </div>
        </div>

      </main>
      <Footer />
    </div>
  );
};

export default App;
