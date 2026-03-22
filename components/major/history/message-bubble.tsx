import { cn } from "@/lib/utils";
import { User, Bot } from "lucide-react";
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface MessageBubbleProps {
    role: 'user' | 'assistant';
    content: string;
    timestamp: string;
}

const TypingDots = () => (
    <div className="flex gap-1 items-center h-5 px-1 bg-muted/30 rounded-full w-fit">
        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-1.5 h-1.5 rounded-full bg-accent animate-bounce"></div>
    </div>
);

export function MessageBubble({ role, content, timestamp }: MessageBubbleProps) {
    const isUser = role === 'user';

    // Parse content if it's a JSON string from the AI
    let displayContent = content;
    if (!isUser) {
        try {
            const parsed = JSON.parse(content);
            if (parsed && typeof parsed === 'object' && (parsed.reponse || parsed.content)) {
                displayContent = parsed.reponse || parsed.content;
            } else if (parsed && typeof parsed === 'object' && parsed.message) {
                displayContent = parsed.message;
            }
        } catch (e) {
            // Not JSON
        }
    }

    const isLoading = !isUser && displayContent.includes('...');

    return (
        <div className={cn(
            "flex w-full mb-6 gap-4",
            isUser ? "flex-row-reverse" : "flex-row"
        )}>
            <div className={cn(
                "flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border transition-all duration-300",
                isUser ? "bg-accent border-accent/20" : "bg-muted border-border"
            )}>
                {isUser ? <User size={16} className="text-white" /> : <Bot size={16} className="text-accent" />}
            </div>

            <div className={cn(
                "flex flex-col max-w-[85%] gap-1 animate-in fade-in slide-in-from-bottom-2 duration-300",
                isUser ? "items-end" : "items-start"
            )}>
                <div className={cn(
                    "px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm transition-all overflow-hidden",
                    isUser
                        ? "bg-accent text-white rounded-tr-none"
                        : "bg-card border border-border text-foreground rounded-tl-none"
                )}>
                    {isUser ? (
                        <p>{displayContent}</p>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <article className="prose prose-sm dark:prose-invert max-w-none">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {displayContent.replace('...', '').trim()}
                                </ReactMarkdown>
                            </article>
                            {isLoading && <TypingDots />}
                        </div>
                    )}
                </div>
                <span className="text-[10px] text-muted-foreground px-1 uppercase tracking-wider font-medium opacity-70">
                    {timestamp}
                </span>
            </div>
        </div>
    );
}
