import React, { useState } from 'react';
import SubjectSelector from './components/SubjectSelector';
import ChatInterface from './components/ChatInterface';
import { Subject } from './types';
import { GraduationCap } from 'lucide-react';

const App: React.FC = () => {
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.PHYSICS);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50">
      <header className="bg-white border-b border-gray-200 z-20">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 p-4">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <GraduationCap className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">GENIE</h1>
              <p className="text-xs text-gray-500">Powered by MR Learnings</p>
            </div>
            <div className="ml-auto text-xs text-gray-400 hidden sm:block">
              AI Study Assistant
            </div>
          </div>
          <SubjectSelector selected={selectedSubject} onSelect={setSelectedSubject} />
        </div>
      </header>

      <main className="flex-1 overflow-hidden relative">
        <ChatInterface subject={selectedSubject} />
      </main>
    </div>
  );
};

export default App;