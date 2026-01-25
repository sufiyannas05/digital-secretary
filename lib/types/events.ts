/**
 * SyllabusEvent — structured event extracted from a syllabus (assignments,
 * exams, due dates, office hours, etc.). Used by Gemini parse and the
 * events table.
 */

export interface SyllabusEvent {
  /** Event title (e.g. "Assignment 1 due", "Midterm") */
  title: string;
  /** ISO date YYYY-MM-DD */
  date: string;
  /** Optional time, e.g. HH:mm or HH:mm:ss */
  time?: string;
  /** Optional description */
  description?: string;
}
