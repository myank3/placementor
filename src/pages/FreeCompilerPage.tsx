import React from 'react';
import { VsCompilerPane } from '../components/VsCompilerPane';

const PROGRAM_MAIN_STARTER = `using System;
using System.Numerics;

public class Program
{
    public static void Main(string[] args)
    {
        Console.WriteLine("Hello world");
    }
}
`;

export const FreeCompilerPage: React.FC = () => {
  return (
    <div className="h-[calc(100vh-3.5rem)] w-full overflow-hidden animate-gentle-rise">
      <VsCompilerPane
        starterCode={PROGRAM_MAIN_STARTER}
        defaultInput=""
        liveDiagnostics
        allowProgramMain
      />
    </div>
  );
};