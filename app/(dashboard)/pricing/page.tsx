'use client';

import React, { useState, useEffect } from 'react';
import { DollarSign, CheckCircle, Sparkles, RefreshCw } from 'lucide-react';
import { PricingCard } from '@/components/PricingCard';
import { LoadingState } from '@/components/LoadingState';
import { RoleGuard } from '@/components/RoleGuard';

export default function PricingPage() {
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [purchasingPlan, setPurchasingPlan] = useState<string | null>(null);

  async function fetchCurrentPlan() {
    setLoading(true);
    try {
      const response = await fetch('/api/auth/me');
      const data = await response.json();
      if (data.success && data.user) {
        // Look up active subscription plan
        const plan = data.user.subscriptions?.[0]?.plan || 'Free';
        setCurrentPlan(plan);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCurrentPlan();
  }, []);

  const handleSelectPlan = async (planName: string) => {
    setPurchasingPlan(planName);
    try {
      const response = await fetch('/api/subscription/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planName })
      });
      const data = await response.json();
      if (data.success) {
        setCurrentPlan(planName);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setPurchasingPlan(null);
    }
  };

  const plans = [
    {
      plan: "Free Tier",
      price: "$0",
      description: "Perfect for students checking out personalized tutoring.",
      features: [
        "5 AI tutor messages daily",
        "Standard notes maker tool",
        "Limited progress logs history",
        "Web access only"
      ]
    },
    {
      plan: "Student Pro",
      price: "$19",
      description: "Complete personal tutor workspace for day-to-day study support.",
      features: [
        "Unlimited AI tutor messages",
        "Lecture PDF OCR OCR compiler",
        "Full history of study guides",
        "Weekly progress analytics chart",
        "Priority AI doubt resolution"
      ],
      isPopular: true
    },
    {
      plan: "Exam Pro",
      price: "$29",
      description: "Targeted tools for test preparations and exam simulation drills.",
      features: [
        "Everything in Student Pro",
        "Custom exam question paper builder",
        "Detailed weak-topic analytics",
        "SAT / AP test prep libraries",
        "Interactive mock oral testing"
      ]
    },
    {
      plan: "School Plan",
      price: "$199",
      description: "Classroom dashboard tools for teachers and educators.",
      features: [
        "Up to 100 students linked",
        "Central grade book logs",
        "Lesson planner AI advisor",
        "Weak subject analytics logs",
        "Dedicated account support"
      ]
    }
  ];

  if (loading) return <LoadingState message="Connecting billing databases..." />;

  return (
    <RoleGuard allowedRoles={['STUDENT']}>
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-3 max-w-xl mx-auto">
          <div className="p-3 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-2xl w-fit mx-auto">
            <DollarSign className="w-6 h-6" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white font-sans">Transparent Membership Options</h1>
          <p className="text-xs text-slate-400">
            Current Tier: <strong className="text-purple-400 font-bold bg-purple-500/10 px-2 py-0.5 rounded-full border border-purple-500/20 ml-1">{currentPlan || 'Free'}</strong>
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-6xl mx-auto">
          {plans.map((p, idx) => {
            const isCurrent = currentPlan === p.plan || (p.plan === 'Free Tier' && currentPlan === 'Free');
            
            return (
              <PricingCard
                key={idx}
                plan={p.plan}
                price={p.price}
                description={p.description}
                features={p.features}
                isPopular={p.isPopular}
                buttonText={
                  purchasingPlan === p.plan 
                    ? "Updating Tier..." 
                    : isCurrent 
                      ? "Active Tier" 
                      : "Upgrade Plan"
                }
                onSelect={() => !isCurrent && handleSelectPlan(p.plan)}
              />
            );
          })}
        </div>
      </div>
    </RoleGuard>
  );
}
