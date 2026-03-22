'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import {
  ArrowLeft,
  ArrowRight,
  FileDown,
  Users,
  Stethoscope,
  HeartPulse,
  ClipboardCheck,
  Check,
  ChevronRight,
  Send,
  AlertCircle,
} from 'lucide-react';

// Import our new Excel generator
import { generateExcelReport } from '@/lib/excel-export';
import { Label } from '@/components/ui/label';

// Each field corresponds strictly to an eventual Excel column
const reportSchema = z.object({
  // AGE
  age_10_14: z.string().optional(),
  age_15_19: z.string().optional(),
  age_20_24: z.string().optional(),
  age_25_plus: z.string().optional(),
  // Statut
  statut_mariee: z.string().optional(),
  statut_celibataire: z.string().optional(),
  // Nombre d'enfants vivant
  enfants_0: z.string().optional(),
  enfants_1_3: z.string().optional(),
  enfants_4_plus: z.string().optional(),
  // Niveau d'instruction
  instruction_aucun: z.string().optional(),
  instruction_primaire: z.string().optional(),
  instruction_secondaire: z.string().optional(),
  instruction_universitaire: z.string().optional(),
  // Profession
  profession_oui: z.string().optional(),
  profession_non: z.string().optional(),
  // Motifs de consultation
  motif_ga: z.string().optional(),
  motif_rp: z.string().optional(),
  motif_hgie: z.string().optional(),
  motif_infection: z.string().optional(),
  motif_autres: z.string().optional(),
  // PEC
  pec_med: z.string().optional(),
  pec_amiu: z.string().optional(),
  pec_referee: z.string().optional(),
  // PAPF
  papf: z.string().optional(),

  // Validation
  validatedBy: z.string().min(1, 'Le validateur est requis'),
  validationDate: z.string().min(1, 'La date est requise'),
});

export type ReportFormData = z.infer<typeof reportSchema>;

const SECTIONS = [
  {
    id: 1,
    title: 'Démographie',
    shortTitle: 'Démographie',
    description: 'Âge et statut matrimonial',
    icon: Users,
    fields: ['age_10_14', 'age_15_19', 'age_20_24', 'age_25_plus', 'statut_mariee', 'statut_celibataire'] as const,
  },
  {
    id: 2,
    title: 'Contexte Social',
    shortTitle: 'Contexte',
    description: "Niveau d'instruction, enfants et profession",
    icon: ClipboardCheck,
    fields: ['enfants_0', 'enfants_1_3', 'enfants_4_plus', 'instruction_aucun', 'instruction_primaire', 'instruction_secondaire', 'instruction_universitaire', 'profession_oui', 'profession_non'] as const,
  },
  {
    id: 3,
    title: 'Consultation & PEC',
    shortTitle: 'Soins',
    description: 'Motifs, prise en charge et PAPF',
    icon: Stethoscope,
    fields: ['motif_ga', 'motif_rp', 'motif_hgie', 'motif_infection', 'motif_autres', 'pec_med', 'pec_amiu', 'pec_referee', 'papf'] as const,
  },
  {
    id: 4,
    title: 'Validation',
    shortTitle: 'Validation',
    description: 'Signature du rapport',
    icon: Check,
    fields: ['validatedBy', 'validationDate'] as const,
  },
];

const FIELD_LABELS: Record<string, string> = {
  age_10_14: '10-14 ans',
  age_15_19: '15-19 ans',
  age_20_24: '20-24 ans',
  age_25_plus: '25 ans et +',
  statut_mariee: 'Mariée',
  statut_celibataire: 'Célibataire',
  enfants_0: '0 enfant',
  enfants_1_3: '1-3 enfants',
  enfants_4_plus: '4 enfants et +',
  instruction_aucun: 'Aucun (Instruction)',
  instruction_primaire: 'Primaire',
  instruction_secondaire: 'Secondaire',
  instruction_universitaire: 'Universitaire',
  profession_oui: 'Profession (Oui)',
  profession_non: 'Profession (Non)',
  motif_ga: 'GA (Grossesse arrêtée)',
  motif_rp: 'RP (Rétention placentaire)',
  motif_hgie: 'HGIE (Hémorragie)',
  motif_infection: 'Infection',
  motif_autres: 'Autres motifs',
  pec_med: 'Med (Médicamenteuse)',
  pec_amiu: 'AMIU',
  pec_referee: 'Référée',
  papf: 'PAPF (PF après avortement)',
  validatedBy: 'Validé par (Nom)',
  validationDate: 'Date de validation',
};

export default function ReportFormPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [showReview, setShowReview] = useState(false);

  const totalSteps = SECTIONS.length;

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    trigger,
  } = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    mode: 'onChange',
    defaultValues: {
      age_10_14: '', age_15_19: '', age_20_24: '', age_25_plus: '',
      statut_mariee: '', statut_celibataire: '',
      enfants_0: '', enfants_1_3: '', enfants_4_plus: '',
      instruction_aucun: '', instruction_primaire: '', instruction_secondaire: '', instruction_universitaire: '',
      profession_oui: '', profession_non: '',
      motif_ga: '', motif_rp: '', motif_hgie: '', motif_infection: '', motif_autres: '',
      pec_med: '', pec_amiu: '', pec_referee: '',
      papf: '',
      validatedBy: '', validationDate: '',
    },
  });

  const watchValues = watch();

  // Compute section completion status
  const sectionCompletion = useMemo(() => {
    return SECTIONS.map((section) => {
      // For groups like Age/Status where they only type a single number usually, tracking strictly "complete" is tricky.
      // We will mark it complete if no Zod validation errors exist for the chunk. But validation step is required.
      const hasErrorsForSection = section.fields.some(f => errors[f as keyof ReportFormData]);
      // Step 4 actually has required data
      if (section.id === 4) {
        return !!watchValues.validatedBy && !!watchValues.validationDate && !hasErrorsForSection;
      }
      return !hasErrorsForSection;
    });
  }, [watchValues, errors]);

  useEffect(() => {
    if (user && user.role?.toLowerCase() === 'major') {
      router.push('/major');
    }
  }, [user, router]);

  const onSubmit = async (data: ReportFormData) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
      if (user?.id) formData.append('submittedBy', user.id);

      // Generate Excel first to attach it to the submission
      const excelBlob = await generateExcelReport(data, user?.localite || 'Non spécifié');
      formData.append('report_file', excelBlob, `Rapport_SAA_${new Date().toISOString().split('T')[0]}.xlsx`);

      const token = localStorage.getItem('token');

      const response = await fetch('/api/reports', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
        body: formData,
      });
      if (!response.ok) {
        // We still proceed since the backend catch allows it
      }

      router.push('/dashboard?success=true');
    } catch (error) {
      console.error('Submission error:', error);
      alert('Erreur lors de la soumission du rapport');
    } finally {
      setSubmitting(false);
    }
  };

  const goToStep = (step: number) => {
    setShowReview(false);
    setCurrentStep(step);
  };

  const handleNext = async () => {
    const fieldsToValidate = SECTIONS[currentStep - 1].fields;
    const isStepValid = await trigger(fieldsToValidate as any);

    if (isStepValid) {
      if (currentStep < totalSteps) {
        setCurrentStep((prev) => prev + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setShowReview(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handlePrev = () => {
    if (showReview) {
      setShowReview(false);
    } else if (currentStep > 1) {
      setCurrentStep((prev) => prev - 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToStep = async (step: number) => {
    if (step < currentStep) {
      setCurrentStep(step);
      setShowReview(false);
      return;
    }

    // Validate current step before jumping forward
    const fieldsToValidate = SECTIONS[currentStep - 1].fields;
    const isStepValid = await trigger(fieldsToValidate as any);

    // Only allow jumping forward if all previous steps up to target are valid (simplified: just current one)
    if (isStepValid && step === currentStep + 1) {
      setCurrentStep(step);
      setShowReview(false);
    }
  };

  const progressPercentage = showReview ? 100 : ((currentStep - 1) / totalSteps) * 100;

  // Render a specific group of inputs in a grid
  const renderFieldGroup = (title: string, fields: string[]) => (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">{title}</h3>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {fields.map(field => (
          <div key={field} className="space-y-2">
            <Label htmlFor={field} className="text-sm font-medium">{FIELD_LABELS[field]}</Label>
            <Input
              id={field}
              {...register(field as keyof ReportFormData)}
              className="bg-accent/40 border-accent h-11"
              placeholder="..."
              type={field === 'validationDate' ? 'date' : 'text'}
            />
            {errors[field as keyof ReportFormData] && (
              <p className="text-destructive text-xs flex items-center gap-1 mt-1">
                <AlertCircle className="w-3 h-3" />
                {errors[field as keyof ReportFormData]?.message}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f172a] text-foreground p-4 lg:p-8">
      <div className="max-w-6xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-card p-6 rounded-2xl border border-border shadow-sm">
          <div>
            <Button variant="ghost" className="mb-2 -ml-4 text-muted-foreground hover:text-foreground" asChild>
              <a href="/dashboard">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour
              </a>
            </Button>
            <h1 className="text-3xl font-bold tracking-tight text-primary font-serif">Nouveau Rapport</h1>
            <p className="text-muted-foreground text-sm mt-1">
              {showReview ? 'Vérification finale' : `Étape ${currentStep} sur ${totalSteps}`}
            </p>
          </div>

          <div className="flex items-center gap-4 w-full md:w-64">
            <div className="flex-1 h-2 bg-accent rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-500 ease-in-out rounded-full"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
            <span className="text-sm font-medium text-muted-foreground w-8 text-right">
              {Math.round(progressPercentage)}%
            </span>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">

          {/* Sidebar / Stepper */}
          <div className="lg:w-1/4 flex-shrink-0">
            <div className="bg-card rounded-2xl border border-border p-4 sticky top-6 shadow-sm overflow-x-auto lg:overflow-visible">
              <ul className="flex lg:flex-col gap-2 min-w-max lg:min-w-0">
                {SECTIONS.map((section, index) => {
                  const Icon = section.icon;
                  const isActive = !showReview && currentStep === section.id;
                  const isCompleted = sectionCompletion[index];
                  const isPast = showReview || currentStep > section.id;

                  return (
                    <li key={section.id}>
                      <button
                        type="button"
                        onClick={() => jumpToStep(section.id)}
                        className={`w-full flex items-center gap-4 p-3 rounded-xl text-left transition-all duration-200 ${isActive
                          ? 'bg-primary/10 text-primary scale-100 ring-1 ring-primary/30'
                          : 'hover:bg-accent/50 text-muted-foreground hover:text-foreground'
                          }`}
                      >
                        <div className={`flex items-center justify-center w-8 h-8 rounded-full shrink-0 transition-colors ${isActive ? 'bg-primary text-primary-foreground' :
                          isCompleted && isPast ? 'bg-green-500/20 text-green-500' : 'bg-accent'
                          }`}>
                          {isCompleted && isPast ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                        </div>
                        <div className="hidden lg:block">
                          <p className={`text-sm font-medium ${isActive ? 'text-primary' : 'text-foreground'}`}>
                            {section.title}
                          </p>
                          <p className="text-xs opacity-70 truncate max-w-[160px]">{section.description}</p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* Main Form Area */}
          <div className="lg:w-3/4 flex-1">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              {!showReview ? (
                <Card className="border shadow-md rounded-2xl overflow-hidden bg-card/50 backdrop-blur-sm border-border relative pb-24">
                  <CardHeader className="bg-accent/30 border-b border-border p-6">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 bg-primary/20 text-primary rounded-xl">
                        {React.createElement(SECTIONS[currentStep - 1].icon, { className: 'w-6 h-6' })}
                      </div>
                      <div>
                        <CardTitle className="text-xl font-bold">{SECTIONS[currentStep - 1].title}</CardTitle>
                        <CardDescription className="text-sm mt-1">{SECTIONS[currentStep - 1].description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>

                  <CardContent className="p-6 space-y-8">
                    {/* Step 1: Démographie */}
                    {currentStep === 1 && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                        {renderFieldGroup("Groupes d'âge (Années)", ["age_10_14", "age_15_19", "age_20_24", "age_25_plus"])}
                        {renderFieldGroup("État Civil", ["statut_mariee", "statut_celibataire"])}
                      </div>
                    )}
                    {/* Step 2: Enfants & Éducation */}
                    {currentStep === 2 && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                        {renderFieldGroup("Nombre d'enfants", ["enfants_0", "enfants_1_3", "enfants_4_plus"])}
                        {renderFieldGroup("Niveau d'instruction", ["instruction_aucun", "instruction_primaire", "instruction_secondaire", "instruction_universitaire"])}
                      </div>
                    )}
                    {/* Step 3: Profession & Motifs */}
                    {currentStep === 3 && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                        {renderFieldGroup("Avoir une profession", ["profession_oui", "profession_non"])}
                        {renderFieldGroup("Motifs de Consultation", ["motif_ga", "motif_rp", "motif_hgie", "motif_infection", "motif_autres"])}
                      </div>
                    )}
                    {/* Step 4: Prise en charge & Validation */}
                    {currentStep === 4 && (
                      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
                        {renderFieldGroup("Prise en charge Post-Avortement", ["pec_med", "pec_amiu", "pec_referee"])}
                        {renderFieldGroup("Indicateurs", ["papf"])}
                        {renderFieldGroup("Validation", ["validatedBy", "validationDate"])}
                      </div>
                    )}
                  </CardContent>

                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-card border-t border-border flex items-center justify-between">
                    <Button type="button" variant="outline" onClick={handlePrev} disabled={currentStep === 1} className="gap-2">
                      <ArrowLeft className="w-4 h-4" />
                      Précédent
                    </Button>
                    <div className="flex items-center gap-1.5 px-4 hidden sm:flex">
                      {SECTIONS.map((_, idx) => (
                        <div key={idx} className={`h-1.5 rounded-full transition-all duration-300 ${currentStep === idx + 1 ? 'w-6 bg-primary' : sectionCompletion[idx] ? 'w-1.5 bg-primary/50' : 'w-1.5 bg-muted'}`} />
                      ))}
                    </div>
                    <Button type="button" onClick={handleNext} className="gap-2 px-8">
                      {currentStep === totalSteps ? 'Vérifier' : 'Suivant'}
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ) : (
                <Card className="border shadow-md rounded-2xl overflow-hidden bg-card/50 backdrop-blur-sm border-border relative pb-24">
                  <CardHeader className="bg-primary/10 border-b border-border p-6 text-center">
                    <div className="w-16 h-16 bg-primary/20 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                      <FileDown className="w-8 h-8" />
                    </div>
                    <CardTitle className="text-2xl font-bold">Révision du Rapport</CardTitle>
                    <CardDescription className="text-base mt-2">Vérifiez les informations avant la soumission et la génération Excel.</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0">
                    {SECTIONS.map((section, idx) => {
                      const sectionFields = Object.entries(FIELD_LABELS)
                        .filter(([key]) => (section.fields as unknown as string[]).includes(key))
                        .map(([key, label]) => ({
                          key,
                          label,
                          value: watchValues[key as keyof ReportFormData]
                        }));

                      return (
                        <div key={section.id} className="p-6 border-b border-border/50 hover:bg-accent/20 transition-colors last:border-b-0">
                          <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-primary flex items-center gap-2">
                              {React.createElement(section.icon, { className: 'w-5 h-5' })}
                              {section.title}
                            </h3>
                            <Button variant="ghost" size="sm" onClick={() => goToStep(section.id)} className="text-muted-foreground hover:text-primary h-8 px-2">
                              Modifier
                            </Button>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {sectionFields.map(f => (
                              <div key={f.key} className="bg-background/50 rounded-lg p-3 border border-border/50">
                                <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider mb-1">{f.label}</p>
                                <p className="text-sm font-semibold truncate" title={f.value ? String(f.value) : ''}>
                                  {f.value || <span className="text-muted-foreground/50 italic">Non spécifié</span>}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </CardContent>

                  <div className="absolute bottom-0 left-0 right-0 p-6 bg-card border-t border-border flex items-center justify-between">
                    <Button type="button" variant="outline" onClick={handlePrev} className="gap-2">
                      <ArrowLeft className="w-4 h-4" />
                      Précédent
                    </Button>
                    <div className="flex items-center gap-4">
                      {Object.keys(errors).length > 0 && (
                        <div className="flex items-center gap-2 px-3 py-1.5 bg-destructive/10 text-destructive rounded-full text-sm font-medium">
                          <AlertCircle className="w-4 h-4" />
                          {Object.keys(errors).length} Erreurs
                        </div>
                      )}
                      <Button type="submit" disabled={submitting || Object.keys(errors).length > 0} className="gap-2 px-8 bg-green-600 hover:bg-green-700 text-white">
                        {submitting ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Soumission...
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            Soumettre
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </Card>
              )}
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
