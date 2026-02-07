'use client';

import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  PlayCircle,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/layout/header';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { LoginDialog } from '@/components/auth/login-dialog';


const features = [
  {
    title: 'Materials',
    description: 'Access a vast library of PDFs and resources.',
    icon: BookOpen,
    href: '/materials',
    image: PlaceHolderImages.find((img) => img.id === 'materials-card'),
  },
  {
    title: 'Notes',
    description: 'Semester-wise notes for all your subjects.',
    icon: FileText,
    href: '/notes',
    image: PlaceHolderImages.find((img) => img.id === 'notes-card'),
  },
  {
    title: 'Videos',
    description: 'Curated video content to supplement your learning.',
    icon: PlayCircle,
    href: '/videos',
    image: PlaceHolderImages.find((img) => img.id === 'videos-card'),
  },
  {
    title: 'Tests',
    description: 'Test your knowledge and prepare for exams.',
    icon: ClipboardList,
    href: '/tests',
    image: PlaceHolderImages.find((img) => img.id === 'tests-card'),
  },
];

const stats = [
  {
    title: 'Total notes',
    value: '150+',
    icon: FileText,
  },
  {
    title: 'Total videos',
    value: '50+',
    icon: PlayCircle,
  },
  {
    title: 'Total tests',
    value: '20+',
    icon: ClipboardList,
  },
];


export default function Home() {
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-background');
  const { user } = useAuth();
  const router = useRouter();
  const [showLoginDialog, setShowLoginDialog] = useState(false);

  const handleFeatureClick = (href: string) => {
    const protectedRoutes = ['/materials', '/notes', '/videos', '/tests'];
    if (protectedRoutes.includes(href) && !user) {
        setShowLoginDialog(true);
    } else {
        router.push(href);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <LoginDialog open={showLoginDialog} onOpenChange={setShowLoginDialog} />
      <main className="flex-grow">
        <section className="relative py-20 md:py-32 bg-background">
          {heroImage && (
             <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover"
                priority
                data-ai-hint={heroImage.imageHint}
              />
          )}
          <div className="absolute inset-0 bg-black/60"></div>
          <div className="container mx-auto px-4 relative">
            <div className="max-w-3xl text-center mx-auto">
              <h1 className="text-4xl md:text-6xl font-headline font-bold text-white leading-tight">
                Welcome to StudyLoops
              </h1>
              <p className="mt-4 text-lg md:text-xl text-primary-foreground/80">
                Your one-stop destination for all study needs at Kurukshetra University.
              </p>
              <Button asChild size="lg" className="mt-8 font-semibold">
                <Link href="/dashboard">
                  Start Learning <ArrowRight className="ml-2" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section id="features" className="py-20 bg-secondary/40">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">
                Everything You Need to Succeed
              </h2>
              <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
                From curated notes to practice tests, we've got you covered for your entire engineering journey.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature) => (
                <Card
                  key={feature.title}
                  className="overflow-hidden group transform transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl"
                >
                  <CardHeader className="p-0">
                    {feature.image && (
                      <div className="aspect-video overflow-hidden">
                        <Image
                          src={feature.image.imageUrl}
                          alt={feature.image.description}
                          width={600}
                          height={400}
                          className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                          data-ai-hint={feature.image.imageHint}
                        />
                      </div>
                    )}
                    <div className="p-6">
                      <CardTitle className="flex items-center gap-3">
                        <feature.icon className="text-primary w-7 h-7" />
                        <span className="font-headline">{feature.title}</span>
                      </CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4">{feature.description}</p>
                    <Button variant="outline" className="w-full" onClick={() => handleFeatureClick(feature.href)}>
                      Explore
                      <ArrowRight className="ml-auto" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="stats" className="py-20 bg-background">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-headline font-bold">
                Our Platform at a Glance
              </h2>
              <p className="mt-2 text-muted-foreground max-w-2xl mx-auto">
                We are constantly growing to provide you with more resources.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              {stats.map((stat) => (
                <Card key={stat.title} className="text-center">
                  <CardHeader>
                    <stat.icon className="h-12 w-12 mx-auto text-primary" />
                  </CardHeader>
                  <CardContent>
                    <p className="text-4xl font-bold">{stat.value}</p>
                    <p className="text-muted-foreground mt-2">{stat.title}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

      </main>

      <footer className="py-6 bg-background border-t">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} StudyLoops. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
