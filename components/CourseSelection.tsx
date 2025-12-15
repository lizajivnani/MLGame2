import React from 'react';
import { Course } from '../types';
import { BookOpen, Dna } from 'lucide-react';

interface CourseSelectionProps {
  onSelect: (course: Course) => void;
}

export const CourseSelection: React.FC<CourseSelectionProps> = ({ onSelect }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <h1 className="text-3xl font-bold text-rice-blue mb-8">Select Your Course</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl w-full">
        <button
          onClick={() => onSelect(Course.BIOS201)}
          className="bg-white p-8 rounded-2xl shadow-lg border-2 border-transparent hover:border-rice-blue hover:scale-105 transition-all text-left flex flex-col gap-4 group"
        >
          <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center group-hover:bg-rice-blue transition-colors">
            <BookOpen className="w-8 h-8 text-rice-blue group-hover:text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">BIOS 201</h2>
            <p className="text-gray-500 font-medium">Intro Bio</p>
            <p className="text-sm text-gray-400 mt-2">Pathway Builder & Lexicon</p>
          </div>
        </button>

        <button
          onClick={() => onSelect(Course.BIOS344)}
          className="bg-white p-8 rounded-2xl shadow-lg border-2 border-transparent hover:border-rice-blue hover:scale-105 transition-all text-left flex flex-col gap-4 group"
        >
          <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center group-hover:bg-green-600 transition-colors">
            <Dna className="w-8 h-8 text-green-700 group-hover:text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-800">BIOS 344</h2>
            <p className="text-gray-500 font-medium">Molecular Bio</p>
            <p className="text-sm text-gray-400 mt-2">Gene Mapper & Lexicon</p>
          </div>
        </button>
      </div>
    </div>
  );
};