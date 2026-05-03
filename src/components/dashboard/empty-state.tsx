import { Zap } from "lucide-react";

interface EmptyStateProps {
    onCreateProject: () => void;
    isLoading?: boolean;
}

export function EmptyState({ onCreateProject, isLoading }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4">
                <Zap className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold mb-2">No projects yet</h3>
            <p className="text-muted-foreground text-sm max-w-xs mb-6">
                Upload a video or audio file to start repurposing your content across 10
                platforms.
            </p>
            <button
                onClick={onCreateProject}
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
            >
                {isLoading ? "Creating..." : "Create your first project"}
            </button>
        </div>
    );
}
