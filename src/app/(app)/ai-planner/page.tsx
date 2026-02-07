'use client';

import { useState } from 'react';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/hooks/use-auth';
import { generatePersonalizedLearningPath } from '@/ai/flows/personalized-learning-path';
import { Loader2, Sparkles } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function AiPlannerPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [studyPlan, setStudyPlan] = useState<string | null>(null);
  const { toast } = useToast();

  const handleGeneratePlan = async () => {
    if (!user) {
      toast({
        title: 'Error',
        description: 'You must be logged in to generate a plan.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    setStudyPlan(null);

    try {
      const result = await generatePersonalizedLearningPath({ studentId: user.uid });
      setStudyPlan(result.studyPlan);
    } catch (error) {
      console.error(error);
      toast({
        title: 'Failed to generate plan',
        description: 'An error occurred while generating your study plan. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="AI-Powered Learning Path"
        description="Let our AI assistant create a personalized study plan just for you."
      />
      <div className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>Your Personalized Study Plan</CardTitle>
            <CardDescription>
              Click the button below to analyze your progress and generate a custom-tailored study plan to optimize your learning.
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <Button onClick={handleGeneratePlan} disabled={loading} size="lg">
              {loading ? (
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              ) : (
                <Sparkles className="mr-2 h-5 w-5" />
              )}
              {loading ? 'Generating...' : 'Generate My Plan'}
            </Button>

            {studyPlan && (
              <Card className="mt-8 text-left">
                <CardHeader>
                  <CardTitle>Here is your plan:</CardTitle>
                </CardHeader>
                <CardContent className="whitespace-pre-wrap font-mono text-sm bg-muted p-4 rounded-md">
                  {studyPlan}
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
