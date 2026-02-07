import { cn } from "@/lib/utils";

interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    description?: string;
}

export function PageHeader({ title, description, className, children, ...props }: PageHeaderProps) {
    return (
        <div className={cn("py-8 px-4 sm:px-6 lg:px-8 bg-card border-b", className)} {...props}>
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold font-headline tracking-tight">{title}</h1>
                    {description && (
                        <p className="mt-2 text-lg text-muted-foreground">{description}</p>
                    )}
                </div>
                {children}
            </div>
        </div>
    );
}
