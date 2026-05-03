"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ProjectCard, NewProjectButton } from "@/components/dashboard/project-card";
import { EmptyState } from "@/components/dashboard/empty-state";
import { createProject } from "@/lib/actions/projects";
import { track } from "@/lib/analytics/tracker";
import type { Project } from "@/lib/types/database";

interface ProjectGridProps {
    initialProjects: Project[];
}

export function ProjectGrid({ initialProjects }: ProjectGridProps) {
    const router = useRouter();
    const [projects, setProjects] = React.useState<Project[]>(initialProjects);
    const [isCreating, setIsCreating] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    async function handleCreateProject() {
        setIsCreating(true);
        setError(null);

        try {
            const result = await createProject();
            if (result.error) {
                setError(result.error);
                return;
            }
            if (result.project) {
                track("project_created", { projectId: result.project.id });
                router.push(`/dashboard/projects/${result.project.id}`);
            }
        } catch {
            setError("Failed to create project. Please try again.");
        } finally {
            setIsCreating(false);
        }
    }

    function handleProjectDeleted(id: string) {
        setProjects((prev) => prev.filter((p) => p.id !== id));
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Projects</h2>
                {projects.length > 0 && (
                    <button
                        onClick={handleCreateProject}
                        disabled={isCreating}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
                    >
                        {isCreating ? "Creating..." : "+ New Project"}
                    </button>
                )}
            </div>

            {error && (
                <p className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg mb-4">
                    {error}
                </p>
            )}

            {projects.length === 0 ? (
                <EmptyState
                    onCreateProject={handleCreateProject}
                    isLoading={isCreating}
                />
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
                    <NewProjectButton
                        onClick={handleCreateProject}
                        isLoading={isCreating}
                    />
                    {projects.map((project) => (
                        <ProjectCard
                            key={project.id}
                            project={project}
                            onDeleted={handleProjectDeleted}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
