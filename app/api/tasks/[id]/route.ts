import { NextResponse } from "next/server";
import { tasks } from "@/lib/store";

// PATCH /api/tasks/:id
export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;
  const body = await req.json();

  const task = tasks.find((t) => t.id === id);
  if (!task) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  if (body.hasOwnProperty("done")) {
    task.done = !!body.done;
  }
  if (body.title) {
    task.title = body.title;
  }
  if (body.description) {
    task.description = body.description;
  }

  return NextResponse.json(task);
}

// DELETE /api/tasks/:id
export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const { id } = params;

  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  const deleted = tasks[index];
  tasks.splice(index, 1);

  return NextResponse.json(deleted);
}
