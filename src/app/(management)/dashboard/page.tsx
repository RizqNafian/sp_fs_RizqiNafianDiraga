'use client'

import { useEffect, useState } from "react"
import { SiteHeader } from "@/components/site-header"
import { Button } from "@/components/ui/button"
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { IconPlus } from "@tabler/icons-react"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { MyTable } from "@/components/my-table"

// import { DataTable } from "@/components/data-table"
// import data from "../dashboard/data.json";

export default function DashboardPage() {
  type Project = {
    id: string
    name: string
    createdAt: string
  }
  const [projectName, setProjectName] = useState("")
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  
  // Load projects
  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const res = await fetch("/api/project/list")
      const data = await res.json()
      setProjects(data)
    } finally {
      setLoading(false)
    }
  }

  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!projectName.trim()) return

    setIsSubmitting(true)

    const res = await fetch("/api/project/create", {
      method: "POST",
      body: JSON.stringify({ name: projectName }),
      headers: {
        "Content-Type": "application/json",
      },
    })

    if (res.ok) {
      const newProject = await res.json()
      setProjects((prev) => [...prev, newProject])
      setProjectName("")
      await fetchProjects()
    }

    setIsSubmitting(false)
  }

  return (
    <>
      <SiteHeader title="Dashboard" />
      <div className="flex flex-1 flex-col">
        <div className="@container/main flex flex-1 flex-col gap-2">
          <div className="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
            <Card className="mx-6">
              <CardHeader className="items-center">
                <CardTitle className="pt-2">My Projects</CardTitle>
                <CardAction>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        <IconPlus className="size-4" />
                        Add Project
                      </Button>
                    </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Add Project</DialogTitle>
                          <DialogDescription>
                            Make your project here. Click save when you&apos;re done.
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddProject}>
                          <div className="grid gap-4">
                            <div className="grid gap-3">
                              <Label htmlFor="project-name">Project Name</Label>
                              <Input
                                id="project-name"
                                value={projectName}
                                onChange={(e) => setProjectName(e.target.value)}
                              />
                            </div>
                          </div>
                          <DialogFooter className="mt-3">
                            <DialogClose asChild>
                              <Button type="button" variant="outline">Cancel</Button>
                            </DialogClose>
                            <Button type="submit" disabled={isSubmitting}>
                              {isSubmitting ? "Saving..." : "Save changes"}
                            </Button>
                          </DialogFooter>
                        </form>
                      </DialogContent>
                  </Dialog>
                </CardAction>
              </CardHeader>
              <CardContent>
                <MyTable data={projects} loading={loading} />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  )
}
