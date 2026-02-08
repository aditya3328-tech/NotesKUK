'use client';

import { useState, useMemo } from 'react';
import { PageHeader } from '@/components/page-header';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { Semester, Subject } from '@/lib/types';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, BookCopy, FileText } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

function SubjectSyllabusForm({ subject }: { subject: Subject }) {
    const [url, setUrl] = useState(subject.syllabusUrl || '');
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();
    const firestore = useFirestore();

    const handleSave = () => {
        if (!firestore) return;
        if (url && !/^(ftp|http|https):\/\/[^ "]+$/.test(url)) {
            toast({ title: "Invalid URL", description: "Please enter a valid URL.", variant: "destructive" });
            return;
        }

        setIsSaving(true);
        const subjectDocRef = doc(firestore, 'subjects', subject.id);
        const payload = { syllabusUrl: url || '' };
        
        updateDoc(subjectDocRef, payload)
            .then(() => {
                toast({ title: "Success", description: "Syllabus link updated." });
            })
            .catch(() => {
                const permissionError = new FirestorePermissionError({
                    path: subjectDocRef.path,
                    operation: 'update',
                    requestResourceData: payload,
                });
                errorEmitter.emit('permission-error', permissionError);
            })
            .finally(() => {
                setIsSaving(false);
            });
    };

    return (
        <div className="flex items-center justify-between p-3 rounded-md -mx-3 hover:bg-muted/50">
            <div className="flex items-center gap-3 overflow-hidden flex-1">
                <FileText className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                <span className="font-medium text-sm truncate flex-1" title={subject.name}>
                    {subject.name}
                </span>
            </div>
            <div className="flex items-center gap-2 w-full md:w-1/2 ml-4">
                <Input 
                    placeholder="Enter syllabus URL"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="h-9"
                />
                <Button size="sm" onClick={handleSave} disabled={isSaving || url === (subject.syllabusUrl || '')}>
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Save'}
                </Button>
            </div>
        </div>
    );
}

export default function ManageSyllabusPage() {
    const firestore = useFirestore();
    const semestersQuery = useMemoFirebase(() => (firestore ? query(collection(firestore, 'semesters'), orderBy('name')) : null), [firestore]);
    const { data: semesters, isLoading: semestersLoading } = useCollection<Semester>(semestersQuery);

    const subjectsQuery = useMemoFirebase(() => (firestore ? collection(firestore, 'subjects'), orderBy('name') : null), [firestore]);
    const { data: subjects, isLoading: subjectsLoading } = useCollection<Subject>(subjectsQuery);
    
    const isLoading = semestersLoading || subjectsLoading;

    const semesterContent = useMemo(() => {
        if (!semesters || !subjects) return [];
        return semesters.map(semester => ({
            ...semester,
            subjects: subjects.filter(subject => subject.semesterId === semester.id)
        })).filter(s => s.subjects.length > 0)
        .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    }, [semesters, subjects]);

    return (
        <>
            <PageHeader
                title="Manage Syllabus"
                description="Add or update syllabus links for each subject."
                imageUrl="https://images.unsplash.com/photo-1576495199011-eb94736d05d6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHx1bml2ZXJzaXR5JTIwY2FtcHVzfGVufDB8fHx8MTc3MDM4MDY1NXww&ixlib=rb-4.1.0&q=80&w=1080"
            />
            <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
                <div className="max-w-7xl mx-auto">
                    {isLoading ? (
                         <div className="space-y-4">
                            {[...Array(4)].map((_, i) => ( <Skeleton key={i} className="h-24 w-full" /> ))}
                        </div>
                    ) : semesterContent.length > 0 ? (
                        <Accordion type="single" collapsible defaultValue={semesterContent[0]?.id} className="w-full space-y-4">
                            {semesterContent.map(semester => (
                                <Card key={semester.id} className="overflow-hidden border-primary/20">
                                    <AccordionItem value={semester.id} className="border-b-0">
                                        <AccordionTrigger className="p-6 bg-card hover:no-underline hover:bg-muted/50 data-[state=open]:bg-muted/50">
                                            <div className="flex items-center gap-4">
                                                <BookCopy className="h-6 w-6 text-primary" />
                                                <span className="text-xl font-bold font-headline">
                                                    {semester.name}
                                                </span>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="p-6 pt-0">
                                            <div className="space-y-2">
                                                {semester.subjects.map(subject => (
                                                    <SubjectSyllabusForm key={subject.id} subject={subject} />
                                                ))}
                                                {semester.subjects.length === 0 && <p className="text-muted-foreground text-sm text-center py-4">No subjects in this semester.</p>}
                                            </div>
                                        </AccordionContent>
                                    </AccordionItem>
                                </Card>
                            ))}
                        </Accordion>
                    ) : (
                        <Card>
                            <div className="pt-6 text-center">
                                <p className="text-muted-foreground">
                                No subjects found. Please add semesters and subjects first.
                                </p>
                            </div>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
}
