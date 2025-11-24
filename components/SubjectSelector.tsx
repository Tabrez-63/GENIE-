import React from 'react';
import { Subject } from '../types';
import { BookOpen, Atom, Calculator, FlaskConical, Dna, Cpu } from 'lucide-react';

interface SubjectSelectorProps {
  selected: Subject;
  onSelect: (subject: Subject) => void;
}

const subjects = [
  { id: Subject.PHYSICS, icon: Atom, color: 'text-purple-500', bg: 'bg-purple-100' },
  { id: Subject.MATHS, icon: Calculator, color: 'text-blue-500', bg: 'bg-blue-100' },
  { id: Subject.CHEMISTRY, icon: FlaskConical, color: 'text-green-500', bg: 'bg-green-100' },
  { id: Subject.BIOLOGY, icon: Dna, color: 'text-pink-500', bg: 'bg-pink-100' },
  { id: Subject.CS, icon: Cpu, color: 'text-orange-500', bg: 'bg-orange-100' },
  { id: Subject.GENERAL, icon: BookOpen, color: 'text-gray-500', bg: 'bg-gray-100' },
];

const SubjectSelector: React.FC<SubjectSelectorProps> = ({ selected, onSelect }) => {
  return (
    <div className="flex flex-wrap gap-3 p-4 bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
      {subjects.map((sub) => {
        const isSelected = selected === sub.id;
        const Icon = sub.icon;
        return (
          <button
            key={sub.id}
            onClick={() => onSelect(sub.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border
              ${isSelected 
                ? `${sub.bg} ${sub.color} border-${sub.color.split('-')[1]}-200 ring-2 ring-offset-1 ring-${sub.color.split('-')[1]}-200` 
                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
              }`}
          >
            <Icon size={16} />
            {sub.id}
          </button>
        );
      })}
    </div>
  );
};

export default SubjectSelector;