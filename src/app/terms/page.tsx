import { Metadata } from 'next';
import { PageHeader } from '@/components/page-header';
import { Header } from '@/components/layout/header';
import { Card, CardContent } from '@/components/ui/card';

export const metadata: Metadata = {
  title: 'Terms of Service - KU NOTES',
  description: 'Read our Terms of Service.',
};

export default function TermsPage() {
  return (
    <div className="flex flex-col min-h-screen">
        <Header />
        <main className="flex-grow">
            <PageHeader title="Terms of Service" description="Last updated: July 29, 2024" />
            <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
                <Card>
                    <CardContent className="prose dark:prose-invert max-w-none pt-6">
                        <p>Welcome to KU NOTES!</p>
                        <p>These terms and conditions outline the rules and regulations for the use of KU NOTES's Website.</p>
                        <p>By accessing this website we assume you accept these terms and conditions. Do not continue to use KU NOTES if you do not agree to take all of the terms and conditions stated on this page.</p>
                        
                        <h3>1. The following terminology applies to these Terms and Conditions:</h3>
                        <p>"Client", "You" and "Your" refers to you, the person log on this website and compliant to the Company’s terms and conditions. "The Company", "Ourselves", "We", "Our" and "Us", refers to our Company. "Party", "Parties", or "Us", refers to both the Client and ourselves. All terms refer to the offer, acceptance and consideration of payment necessary to undertake the process of our assistance to the Client in the most appropriate manner for the express purpose of meeting the Client’s needs in respect of provision of the Company’s stated services, in accordance with and subject to, prevailing law of Netherlands. Any use of the above terminology or other words in the singular, plural, capitalization and/or he/she or they, are taken as interchangeable and therefore as referring to same.</p>
                        
                        <h3>2. Cookies</h3>
                        <p>We employ the use of cookies. By accessing KU NOTES, you agreed to use cookies in agreement with the KU NOTES's Privacy Policy.</p>
                        <p>Most interactive websites use cookies to let us retrieve the user’s details for each visit. Cookies are used by our website to enable the functionality of certain areas to make it easier for people visiting our website. Some of our affiliate/advertising partners may also use cookies.</p>
                        
                        <h3>3. License</h3>
                        <p>Unless otherwise stated, KU NOTES and/or its licensors own the intellectual property rights for all material on KU NOTES. All intellectual property rights are reserved. You may access this from KU NOTES for your own personal use subjected to restrictions set in these terms and conditions.</p>
                        <p>You must not:</p>
                        <ul>
                            <li>Republish material from KU NOTES</li>
                            <li>Sell, rent or sub-license material from KU NOTES</li>
                            <li>Reproduce, duplicate or copy material from KU NOTES</li>
                            <li>Redistribute content from KU NOTES</li>
                        </ul>
                        
                        <p>This Agreement shall begin on the date hereof.</p>
                    </CardContent>
                </Card>
            </div>
        </main>
         <footer className="py-6 bg-background border-t">
            <div className="container mx-auto px-4 text-center text-muted-foreground">
                <p>&copy; {new Date().getFullYear()} KU NOTES. All rights reserved.</p>
            </div>
        </footer>
    </div>
  );
}
