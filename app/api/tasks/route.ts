import { NextResponse } from "next/server";
import { tasks, Task } from "@/lib/store";

// GET /api/tasks
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const filter = searchParams.get("filter") || "all";
  const search = (searchParams.get("search") || "").toLowerCase();

  let filtered = tasks;

  // search
  if (search) {
    filtered = filtered.filter(
      (t) =>
        t.title.toLowerCase().includes(search) ||
        (t.description?.toLowerCase().includes(search) ?? false)
    );
  }

  // filter
  if (filter === "active") {
    filtered = filtered.filter((t) => !t.done);
  } else if (filter === "completed") {
    filtered = filtered.filter((t) => t.done);
  }

  return NextResponse.json(filtered);
}

// POST /api/tasks
export async function POST(req: Request) {
  const body = await req.json();
  const { title, description } = body;

  if (!title || title.trim().length === 0) {
    return NextResponse.json(
      { error: "Title is required" },
      { status: 400 }
    );
  }

  const newTask: Task = {
    id: Date.now().toString(),
    title: title.trim(),
    description: description?.trim() || "",
    done: false,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(newTask);

  return NextResponse.json(newTask, { status: 201 });
}
