export interface Profile {
  id: string
  full_name: string
  created_at: string
}

export interface Session {
  id: string
  code: string
  title: string
  teacher_id: string
  is_active: boolean
  created_at: string
}

export interface Task {
  id: string
  session_id: string
  title: string
  description: string | null
  starter_code: string
  created_at: string
}

export interface Submission {
  id: string
  task_id: string
  session_code: string
  student_name: string
  code: string
  grade: string | null
  feedback: string | null
  submitted_at: string
  corrected_at: string | null
}
