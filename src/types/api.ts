export interface TestCaseDto {
  id?: number;
  inputArgs: string;
  expectedOutput: string;
  isHidden: boolean;
}

export interface ProblemSummaryDto {
  id: number;
  publishDate: string;
  title: string;
  slug: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | string;
  topicTag: string;
}

export interface ProblemDetailDto extends ProblemSummaryDto {
  descriptionMarkdown: string;
  starterCode: string;
  officialSolutionCode: string;
  detailedExplanationMarkdown: string;
  timeComplexity: string;
  spaceComplexity: string;
  visibleTestCases: TestCaseDto[];
}

export interface CompilerErrorDto {
  code: string;
  message: string;
  line: number;
  column: number;
}

export interface TestCaseResultDto {
  testCaseId: number;
  passed: boolean;
  input: string;
  expected: string;
  actual: string | null;
  executionMs: number;
  runtimeError: string | null;
}

export interface ExecutionResultDto {
  compiled: boolean;
  errors: CompilerErrorDto[];
  stdout: string;
  returnValue: string | null;
  executionMs: number;
  runtimeError: string | null;
  testResults?: TestCaseResultDto[];
}

export interface RoadmapNodeDto {
  id: number;
  phaseNumber: number;
  phaseTitle: string;
  title: string;
  slug: string;
  summary: string;
  isUnlocked: boolean;
  isTheoryRead: boolean;
  solvedCount: number;
  totalProblems: number;
  theorySlug: string | null;
}

export interface TheoryArticleDto {
  id: number;
  roadmapNodeId: number;
  title: string;
  slug: string;
  contentMarkdown: string;
  runnableStarterCode: string;
  estimatedMinutes: number;
}

export interface HelpTicketDto {
  id: number;
  userName: string;
  topic: string;
  questionTitle: string;
  problemDescription: string;
  userCodeSnippet: string | null;
  status: 'Open' | 'Answered' | string;
  adminReply: string | null;
  createdAt: string;
}