'use client';

import Link from 'next/link';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent } from '@/components/ui/card';

const SyllabusLogo = () => (
    <div className="flex flex-col items-center justify-center h-full text-foreground">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-400">
            <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2V3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
            <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7V3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
        </svg>
        <span className="mt-2 text-lg font-bold">Syllabus</span>
        <span className="text-xs text-muted-foreground">by studyloops</span>
    </div>
);

const NotesLogo = () => (
    <div className="flex flex-col items-center justify-center h-full text-foreground">
        <div className="flex items-center">
            <span className="text-3xl font-bold tracking-tighter">n</span>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-400 -mx-1">
                <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2V3z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
            </svg>
            <span className="text-3xl font-bold tracking-tighter">tes</span>
        </div>
        <span className="text-md font-semibold">Studyloops</span>
  </div>
);

const PyqLogo = () => (
    <div className="flex flex-col items-center justify-center h-full text-foreground">
         <svg width="30" height="30" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="text-yellow-400 mb-1 fill-current">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10c.68 0 1.35-.07 2-.2.83-1.03 1.5-2.22 1.95-3.55C14.88 18.6 13.5 19 12 19c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.5 0 2.88.4 4.15 1.25.3-.5.64-1 .99-1.5C15.79 3.12 14.05 2 12 2zm7.5 10c-1.07 0-2.09.25-3 .72.91 1.21 1.5 2.65 1.5 4.28 0 .2-.02.39-.04.58.55.08 1.1.12 1.64.12 2.76 0 5-2.24 5-5s-2.24-5-5-5z"></path>
        </svg>
        <span className="text-3xl font-bold tracking-tighter">pyq</span>
        <svg width="80" height="20" viewBox="0 0 100 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-yellow-400">
            <path d="M10 15 C 30 5, 70 5, 90 15" stroke="currentColor" strokeWidth="2" fill="none"/>
        </svg>
        <span className="text-xs text-muted-foreground -mt-2">by studyloops</span>
  </div>
);

const PracticalsLogo = () => (
  <div className="flex flex-col items-center justify-center h-full text-foreground">
     <svg width="60" height="60" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-cyan-400">
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20v2H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v15H6.5A2.5 2.5 0 0 1 4 19.5zM14 8h-4v2h4V8zm-4 4h4v2h-4v-2z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"></path>
    </svg>
    <span className="mt-2 text-xl font-bold">Practicals</span>
    <span className="text-xs text-muted-foreground">by Studyloops</span>
  </div>
);

const SolvedPyqLogo = () => (
    <div className="flex flex-col items-center justify-center h-full text-foreground">
        <span className="text-xl font-bold tracking-tighter">SOLVED</span>
        <span className="text-3xl font-black tracking-wider border-b-4 border-t-4 border-current -my-1 px-2">PYQ</span>
        <span className="text-xs text-muted-foreground">by StudyLoops</span>
  </div>
);


const materialLinks = [
  {
    title: 'Syllabus',
    href: '/materials/syllabus',
    logo: <SyllabusLogo />,
    color: 'from-blue-500 to-cyan-400',
  },
  {
    title: 'Notes',
    href: '/notes',
    logo: <NotesLogo />,
    color: 'from-cyan-400 to-green-400',
  },
  {
    title: 'PYQ',
    href: '/materials/pyq',
    logo: <PyqLogo />,
    color: 'from-yellow-400 to-orange-400',
  },
  {
    title: 'Practicals',
    href: '/materials/practicals',
    logo: <PracticalsLogo />,
    color: 'from-green-400 to-teal-400',
  },
  {
    title: 'Solved PYQ',
    href: '/materials/solved-pyq',
    logo: <SolvedPyqLogo />,
    color: 'from-purple-500 to-pink-500',
  },
];


export default function MaterialsPage() {
  return (
    <>
      <PageHeader
        title="Study Materials"
        description="Select a category to find the resources you need."
      />
      <div className="flex-1 overflow-auto">
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {materialLinks.map(material => (
                    <Link key={material.title} href={material.href} className="group block">
                        <div className="relative p-0.5 bg-card rounded-xl border border-border/20 hover:border-border/60 transition-all duration-300 transform hover:-translate-y-1 bg-gradient-to-br from-card to-muted/20">
                            <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${material.color} rounded-t-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300`}></div>
                            <div className="p-3">
                                <h3 className="text-center font-semibold text-primary mb-2">{material.title}</h3>
                                <Card className="aspect-[4/3] w-full overflow-hidden transition-all duration-300 bg-background/50 group-hover:shadow-lg group-hover:shadow-primary/10">
                                    <CardContent className="p-2 h-full flex items-center justify-center">
                                        {material.logo}
                                    </CardContent>
                                </Card>
                           </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
      </div>
    </>
  );
}
