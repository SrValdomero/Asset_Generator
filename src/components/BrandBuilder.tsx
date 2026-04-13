import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Layout, 
  Newspaper, 
  Instagram, 
  Image as ImageIcon, 
  Loader2, 
  Download, 
  RefreshCw,
  Trash2,
  Plus
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { generateBrandImage, MediumType, GenerationResult } from '@/src/lib/gemini';

const MEDIUMS: { id: MediumType; label: string; icon: React.ReactNode; description: string }[] = [
  { 
    id: 'billboard', 
    label: 'Billboard', 
    icon: <Layout className="w-4 h-4" />, 
    description: 'Outdoor large-scale advertisement' 
  },
  { 
    id: 'newspaper', 
    label: 'Print Ad', 
    icon: <Newspaper className="w-4 h-4" />, 
    description: 'Full-page magazine/newspaper ad' 
  },
  { 
    id: 'social', 
    label: 'Social Post', 
    icon: <Instagram className="w-4 h-4" />, 
    description: 'Square social media content' 
  },
];

export default function BrandBuilder() {
  const [description, setDescription] = useState('');
  const [results, setResults] = useState<GenerationResult[]>([]);
  const [isGenerating, setIsGenerating] = useState<MediumType | 'all' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async (medium: MediumType) => {
    if (!description.trim()) return;
    
    setIsGenerating(medium);
    setError(null);
    
    try {
      const imageUrl = await generateBrandImage(description, medium);
      setResults(prev => [{ imageUrl, medium }, ...prev]);
    } catch (err) {
      setError('Failed to generate image. Please try again.');
      console.error(err);
    } finally {
      setIsGenerating(null);
    }
  };

  const handleGenerateAll = async () => {
    if (!description.trim()) return;
    
    setIsGenerating('all');
    setError(null);
    
    try {
      const promises = MEDIUMS.map(m => generateBrandImage(description, m.id));
      const urls = await Promise.all(promises);
      
      const newResults: GenerationResult[] = urls.map((url, i) => ({
        imageUrl: url,
        medium: MEDIUMS[i].id
      }));
      
      setResults(prev => [...newResults, ...prev]);
    } catch (err) {
      setError('Failed to generate some images. Please try again.');
      console.error(err);
    } finally {
      setIsGenerating('all');
      setTimeout(() => setIsGenerating(null), 500);
    }
  };

  const clearResults = () => setResults([]);

  return (
    <div className="min-h-screen bg-[#fafafa] text-[#1a1a1a] font-sans selection:bg-orange-100">
      <header className="border-b border-gray-200 bg-white/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-white">
              <Sparkles className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Brand Builder</h1>
          </div>
          <div className="flex items-center gap-4">
            <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-wider opacity-60">
              Powered by Nano-Banana
            </Badge>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8">
        {/* Controls Panel */}
        <div className="space-y-6">
          <Card className="border-gray-200 shadow-sm overflow-hidden">
            <CardHeader className="bg-gray-50/50 border-b border-gray-100">
              <CardTitle className="text-sm font-semibold uppercase tracking-wider text-gray-500">Product Definition</CardTitle>
              <CardDescription>Describe your product in detail to maintain consistency across shots.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-4">
              <div className="space-y-2">
                <Textarea 
                  placeholder="e.g. A sleek, matte black electric toothbrush with a minimalist charging base and glowing blue LED indicator..."
                  className="min-h-[120px] resize-none border-gray-200 focus:ring-orange-500 focus:border-orange-500"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              
              <div className="grid grid-cols-1 gap-2">
                <Button 
                  onClick={handleGenerateAll}
                  disabled={!description.trim() || isGenerating !== null}
                  className="w-full bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-200 transition-all active:scale-95"
                >
                  {isGenerating === 'all' ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2" />
                  )}
                  Generate All Mediums
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-widest text-gray-400 px-1">Individual Mediums</h3>
            <div className="grid grid-cols-1 gap-2">
              {MEDIUMS.map((medium) => (
                <Button
                  key={medium.id}
                  variant="outline"
                  onClick={() => handleGenerate(medium.id)}
                  disabled={!description.trim() || isGenerating !== null}
                  className="justify-start h-auto py-3 px-4 border-gray-200 hover:bg-gray-50 hover:border-orange-200 group transition-all"
                >
                  <div className="w-8 h-8 rounded-md bg-gray-100 group-hover:bg-orange-50 flex items-center justify-center text-gray-500 group-hover:text-orange-500 transition-colors mr-3">
                    {isGenerating === medium.id ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      medium.icon
                    )}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-semibold">{medium.label}</div>
                    <div className="text-[10px] text-gray-400">{medium.description}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-3 rounded-lg bg-red-50 border border-red-100 text-red-600 text-xs font-medium"
            >
              {error}
            </motion.div>
          )}
        </div>

        {/* Gallery Area */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              Brand Assets
              {results.length > 0 && (
                <Badge variant="secondary" className="bg-gray-100 text-gray-600">
                  {results.length}
                </Badge>
              )}
            </h2>
            {results.length > 0 && (
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={clearResults}
                className="text-gray-400 hover:text-red-500 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            )}
          </div>

          {results.length === 0 ? (
            <div className="h-[60vh] border-2 border-dashed border-gray-200 rounded-3xl flex flex-col items-center justify-center text-center p-8 bg-white/50">
              <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center text-gray-300 mb-4">
                <ImageIcon className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900">No assets generated yet</h3>
              <p className="text-sm text-gray-500 max-w-xs mt-2">
                Describe your product and choose a medium to see it come to life in high-quality visualizations.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatePresence mode="popLayout">
                {results.map((result, index) => (
                  <motion.div
                    key={`${result.medium}-${index}`}
                    layout
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ type: 'spring', damping: 20, stiffness: 100 }}
                  >
                    <Card className="group overflow-hidden border-gray-200 shadow-sm hover:shadow-xl transition-all duration-500">
                      <div className="relative aspect-[4/3] bg-gray-100 overflow-hidden">
                        <img 
                          src={result.imageUrl} 
                          alt={`${result.medium} visualization`}
                          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2">
                          <Button size="icon" variant="secondary" className="rounded-full" asChild>
                            <a href={result.imageUrl} download={`brand-${result.medium}.png`}>
                              <Download className="w-4 h-4" />
                            </a>
                          </Button>
                          <Button 
                            size="icon" 
                            variant="secondary" 
                            className="rounded-full"
                            onClick={() => handleGenerate(result.medium)}
                          >
                            <RefreshCw className="w-4 h-4" />
                          </Button>
                        </div>
                        <div className="absolute top-3 left-3">
                          <Badge className="bg-white/90 backdrop-blur-sm text-black border-none shadow-sm uppercase text-[10px] tracking-widest font-bold">
                            {result.medium}
                          </Badge>
                        </div>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
