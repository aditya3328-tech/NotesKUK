import { cn } from "@/lib/utils";

interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
    title: string;
    description?: string;
    imageUrl?: string;
}

export function PageHeader({ title, description, className, children, imageUrl, ...props }: PageHeaderProps) {
    const isImageHeader = !!imageUrl;

    return (
        <div 
            className={cn(
                "py-8 px-4 sm:px-6 lg:px-8 border-b",
                isImageHeader ? 'relative bg-cover bg-center text-white' : 'bg-card',
                className
            )} 
            style={isImageHeader ? { backgroundImage: `url(${imageUrl})` } : {}}
            {...props}
        >
            {isImageHeader && <div className="absolute inset-0 bg-black/50 z-0" />}
            <div className={cn("flex items-center justify-between", isImageHeader && 'relative z-10')}>
                <div>
                    <h1 className="text-3xl font-bold font-headline tracking-tight">{title}</h1>
                    {description && (
                        <p className={cn(
                            "mt-2 text-lg", 
                            isImageHeader ? 'text-primary-foreground/80' : 'text-muted-foreground'
                        )}>
                            {description}
                        </p>
                    )}
                </div>
                {children}
            </div>
        </div>
    );
}
