import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, ChevronRight, ChevronLeft, Search, CalendarIcon, Stethoscope, User, MessageCircle, Heart } from "lucide-react";

const TOUR_KEY = "healthlink_tour_completed";

interface TourStep {
  title: string;
  description: string;
  icon: React.ElementType;
  position: "center" | "top" | "bottom";
  highlight?: string;
}

const tourSteps: TourStep[] = [
  {
    title: "Welcome to Health-Link! 🏥",
    description: "Let's take a quick tour to help you get started. We'll show you how to find hospitals, book appointments, and manage your health.",
    icon: Heart,
    position: "center",
  },
  {
    title: "Search for Hospitals",
    description: "Use the search bar to find hospitals by name, location, or specialty. You can also filter by maximum consultation fees.",
    icon: Search,
    position: "top",
  },
  {
    title: "View Hospital Profiles",
    description: "Click on any hospital card to view their services, fees, doctors, photos, and contact information.",
    icon: Stethoscope,
    position: "center",
  },
  {
    title: "Book Appointments",
    description: "Book physical visits directly from hospital profiles or doctor pages. Select your preferred date, time, and service.",
    icon: CalendarIcon,
    position: "center",
  },
  {
    title: "Complete Your Profile",
    description: "Fill in your health profile with blood type, allergies, and emergency contacts for a personalized experience.",
    icon: User,
    position: "center",
  },
  {
    title: "Chat & Messages",
    description: "Use the chat widget to get AI health guidance or message hospitals directly. Look for the chat icon at the bottom right!",
    icon: MessageCircle,
    position: "bottom",
  },
];

interface GuidedTourProps {
  forceShow?: boolean;
}

const GuidedTour = ({ forceShow = false }: GuidedTourProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    if (forceShow) {
      setIsOpen(true);
      return;
    }
    const completed = localStorage.getItem(TOUR_KEY);
    if (!completed) {
      const timer = setTimeout(() => setIsOpen(true), 1000);
      return () => clearTimeout(timer);
    }
  }, [forceShow]);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem(TOUR_KEY, "true");
  };

  const handleNext = () => {
    if (currentStep < tourSteps.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const step = tourSteps[currentStep];
  const Icon = step.icon;
  const isLast = currentStep === tourSteps.length - 1;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Tour Card */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed z-[101] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[calc(100vw-2rem)] max-w-md"
          >
            <div className="rounded-2xl border bg-card shadow-2xl overflow-hidden">
              {/* Progress bar */}
              <div className="h-1 bg-muted">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${((currentStep + 1) / tourSteps.length) * 100}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>

              <div className="p-6">
                {/* Close button */}
                <button
                  onClick={handleClose}
                  className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-muted transition-colors text-muted-foreground"
                >
                  <X className="h-4 w-4" />
                </button>

                {/* Icon */}
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", delay: 0.1 }}
                  className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 mb-5"
                >
                  <Icon className="h-8 w-8 text-primary" />
                </motion.div>

                {/* Content */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.15 }}
                  className="text-center"
                >
                  <h3 className="text-xl font-bold text-foreground mb-2">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </motion.div>

                {/* Step dots */}
                <div className="flex items-center justify-center gap-1.5 mt-6">
                  {tourSteps.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => setCurrentStep(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === currentStep ? "w-6 bg-primary" : "w-2 bg-muted-foreground/30"
                      }`}
                    />
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between mt-6 pt-4 border-t border-border/50">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handlePrev}
                    disabled={currentStep === 0}
                    className="text-muted-foreground"
                  >
                    <ChevronLeft className="h-4 w-4 mr-1" /> Back
                  </Button>

                  <button
                    onClick={handleClose}
                    className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    Skip tour
                  </button>

                  <Button size="sm" onClick={handleNext}>
                    {isLast ? "Get Started" : "Next"} {!isLast && <ChevronRight className="h-4 w-4 ml-1" />}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default GuidedTour;
