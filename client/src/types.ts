export interface User {
  id: number
  login: string
  role: 'admin' | 'student'
}

export interface Section {
  id: number
  title: string
  description: string
  order_num: number
}

export interface Material {
  id: number
  section_id: number
  type: 'theory' | 'practice'
  title: string
  content: string
  order_num: number
}

export interface TestMeta {
  id: number
  section_id: number
  title: string
  order_num: number
}

export interface AnswerOption {
  id: number
  text: string
  isCorrect?: boolean
}

export interface Question {
  id: number
  text: string
  type: 'single' | 'multiple'
  answers: AnswerOption[]
}

export interface TestDetail {
  test: TestMeta
  questions: Question[]
}

export interface Attempt {
  id: number
  user_id?: number
  test_id: number
  score: number
  total: number
  percent: number
  created_at: string
  test_title?: string
  section_title?: string
  user_login?: string
}

export interface QuestionResult {
  questionId: number
  text: string
  correct: boolean
  selectedIds: number[]
  correctIds: number[]
  answers: AnswerOption[]
}

export interface SubmitResult {
  attemptId: number | null
  score: number
  total: number
  percent: number
  details: QuestionResult[]
}
