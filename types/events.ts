export type SyllabusEvent = {
    title: string;
    startISO: string;      // ISO string with timezone or Z
    endISO?: string;       // optional, ISO string
    description?: string;
    location?: string;
  };
  