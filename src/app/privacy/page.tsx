import { Metadata } from 'next';
import { PageHeader } from '@/components/page-header';
import { Header } from '@/components/layout/header';
import { Card, CardContent } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Privacy Policy - StudyLoops',
  description: 'Read our Privacy Policy.',
};

export default function PrivacyPage() {
  return (
    <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
            <PageHeader title="Privacy Policy" description="Last updated: July 29, 2024" />
            <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
                 <Card>
                    <CardContent className="prose dark:prose-invert max-w-none pt-6">
                        <p>Your privacy is important to us. It is StudyLoops's policy to respect your privacy regarding any information we may collect from you across our website, and other sites we own and operate.</p>
                        
                        <h3>1. Information we collect</h3>
                        <p><strong>Log data:</strong> When you visit our website, our servers may automatically log the standard data provided by your web browser. It may include your computer’s Internet Protocol (IP) address, your browser type and version, the pages you visit, the time and date of your visit, the time spent on each page, and other details.</p>
                        <p><strong>Personal information:</strong> We may ask for personal information, such as your: Name, Email, Social media profiles, Date of birth, Phone/mobile number, Home/Mailing address, Work address, Payment information.</p>
                        
                        <h3>2. Legal bases for processing</h3>
                        <p>We will process your personal information lawfully, fairly and in a transparent manner. We collect and process information about you only where we have legal bases for doing so.</p>
                        <p>These legal bases depend on the services you use and how you use them, meaning we collect and use your information only where:</p>
                        <ul>
                            <li>it’s necessary for the performance of a contract to which you are a party or to take steps at your request before entering into such a contract (for example, when we provide a service you request from us);</li>
                            <li>it satisfies a legitimate interest (which is not overridden by your data protection interests), such as for research and development, to market and promote our services, and to protect our legal rights and interests;</li>
                            <li>you give us consent to do so for a specific purpose (for example, you might consent to us sending you our newsletter); or</li>
                            <li>we need to process your data to comply with a legal obligation.</li>
                        </ul>
                        
                        <h3>3. Security of your personal information</h3>
                        <p>We will protect personal information by reasonable security safeguards against loss or theft, as well as unauthorized access, disclosure, copying, use or modification.</p>
                        <p>Although we will do our best to protect the personal information you provide to us, we advise that no method of electronic transmission or storage is 100% secure, and no one can guarantee absolute data security.</p>
                        
                        <h3>4. How long we keep your personal information</h3>
                        <p>We keep your personal information only for as long as we need to. This time period may depend on what we are using your information for, in accordance with this privacy policy. If your personal information is no longer required, we will delete it or make it anonymous by removing all details that identify you.</p>

                    </CardContent>
                </Card>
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
