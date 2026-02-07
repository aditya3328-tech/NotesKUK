import { Metadata } from 'next';
import { PageHeader } from '@/components/page-header';
import { Header } from '@/components/layout/header';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Target, BookHeart } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Us - StudyLoops',
  description: 'Learn more about StudyLoops and our mission.',
};

export default function AboutPage() {
  return (
    <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
            <PageHeader title="About StudyLoops" description="Our mission is to empower students with the best learning resources." />
            <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-3xl font-bold font-headline mb-4">Who We Are</h2>
                        <p className="text-lg text-muted-foreground mb-6">
                            StudyLoops was born from a simple idea: to make high-quality education accessible to every student at Kurukshetra University. We are a team of passionate educators, developers, and alumni dedicated to creating a comprehensive and engaging learning platform.
                        </p>
                        <p className="text-lg text-muted-foreground">
                            We believe that with the right tools, every student has the potential to succeed. Our platform is designed to be your one-stop-shop for everything you need on your academic journey.
                        </p>
                    </div>
                    <div>
                        <Card className="bg-primary/5">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                    <BookHeart className="h-8 w-8 text-primary" />
                                    <span>Our Core Values</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4 text-muted-foreground">
                                <p><strong>Accessibility:</strong> Providing free and easy access to study materials for all.</p>
                                <p><strong>Quality:</strong> Ensuring all our resources are accurate, up-to-date, and relevant.</p>
                                <p><strong>Community:</strong> Fostering a collaborative learning environment for students.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>

                <div className="mt-20 text-center">
                    <h2 className="text-3xl font-bold font-headline mb-8">Our Mission</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex flex-col items-center gap-3">
                                    <Users className="h-10 w-10 text-primary" />
                                    <span className="mt-2">For Students, By Students</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">We understand the challenges students face because we've been there. Our content is tailored to the KU curriculum.</p>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle className="flex flex-col items-center gap-3">
                                    <Target className="h-10 w-10 text-primary" />
                                    <span className="mt-2">Aiming for Excellence</span>
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">We strive to provide the best possible resources to help you excel in your exams and beyond.</p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </main>
         <footer className="py-6 bg-background border-t">
            <div className="container mx-auto px-4 text-center text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} StudyLoops. All rights reserved.</p>
            </div>
        </footer>
    </div>
  );
}
