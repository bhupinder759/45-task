// lib/store.ts
export interface Task {
  id: string;
  title: string;
  description?: string;
  done: boolean;
  createdAt: string;
}

// In-memory task list
export const tasks: Task[] = [];
