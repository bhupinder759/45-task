"use client";
import { useEffect, useState } from "react";
import TaskForm from "@/components/TaskForm";

interface Task {
  id: string;
  title: string;
  description?: string;
  done: boolean;
  createdAt: string;
}

export default function HomePage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [search, setSearch] = useState("");

  // Fetch tasks from API
  const fetchTasks = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/tasks?filter=${filter}&search=${search}`);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error("Error fetching tasks", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, [filter, search]);

  // Add new task
  const addTask = async (title: string, description: string) => {
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
      });
      if (!res.ok) {
        const err = await res.json();
        alert(err.error || "Failed to add task");
        return;
      }
      await fetchTasks();
    } catch (err) {
      console.error("Error adding task", err);
    }
  };

  // Toggle done/undone
  const toggleTask = async (id: string, done: boolean) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ done: !done }),
      });
      await fetchTasks();
    } catch (err) {
      console.error("Error toggling task", err);
    }
  };

  // Delete task
  const deleteTask = async (id: string) => {
    try {
      await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });
      await fetchTasks();
    } catch (err) {
      console.error("Error deleting task", err);
    }
  };

  return (
    <main className="max-w-xl mx-auto mt-10 p-4">
      <TaskForm onAdd={addTask} />

      {/* Filters */}
      <div className="flex items-center gap-2 mb-4">
        {["all", "active", "completed"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f as any)}
            className={`px-3 py-1 rounded-lg border ${
              filter === f ? "bg-blue-600 text-white" : "bg-gray-500"
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}

        {/* Search */}
        <input
          type="text"
          placeholder="Search..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="ml-auto px-3 py-1 border rounded-lg"
        />
      </div>

      {/* Task List */}
      {loading ? (
        <p className="text-gray-500">Loading...</p>
      ) : tasks.length === 0 ? (
        <p className="text-gray-500">No tasks found.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((task) => (
            <li
              key={task.id}
              className="p-3 border rounded-lg flex justify-between items-center"
            >
              <div>
                <p
                  className={`font-medium ${
                    task.done ? "line-through text-gray-500" : ""
                  }`}
                >
                  {task.title}
                </p>
                {task.description && (
                  <p className="text-sm text-gray-600">{task.description}</p>
                )}
                <p className="text-xs text-gray-400">
                  Created: {new Date(task.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => toggleTask(task.id, task.done)}
                  className="px-2 py-1 text-xs bg-green-500 text-white rounded"
                >
                  {task.done ? "Undo" : "Done"}
                </button>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="px-2 py-1 text-xs bg-red-500 text-white rounded"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
