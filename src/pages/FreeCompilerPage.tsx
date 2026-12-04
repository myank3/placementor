import React from 'react';
import { VsCompilerPane } from '../components/VsCompilerPane';

const PROGRAM_MAIN_STARTER = `using System;
using System.Collections.Generic;
using System.Linq;
using System.Numerics;

public class Solution
{
    public string Solve(string input)
    {
        Console.WriteLine("Hello world");
        return "OK";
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