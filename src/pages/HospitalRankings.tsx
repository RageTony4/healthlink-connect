import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useHospitals } from "@/hooks/useHospitals";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Star, Trophy, MapPin, TrendingUp, MessageSquare, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

const HospitalRankings = () => {
  const { data: hospitals = [], isLoading: hospitalsLoading } = useHospitals();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [sortBy, setSortBy] = useState("rating");
  const [reviewHospitalId, setReviewHospitalId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const { data: reviews = [], refetch: refetchReviews } = useQuery({
    queryKey: ["all-reviews"],
    queryFn: async () => {
      const { data } = await supabase.from("hospital_reviews" as any).select("*");
      return (data || []) as any[];
    },
  });

  const rankedHospitals = useMemo(() => {
    const withRatings = hospitals.map((h) => {
      const hospitalReviews = reviews.filter((r: any) => r.hospital_id === h.id);
      const avgRating = hospitalReviews.length > 0
        ? hospitalReviews.reduce((sum: number, r: any) => sum + r.rating, 0) / hospitalReviews.length
        : 0;
      return { ...h, avgRating, reviewCount: hospitalReviews.length, reviews: hospitalReviews };
    });

    return withRatings.sort((a, b) => {
      if (sortBy === "rating") return b.avgRating - a.avgRating;
      if (sortBy === "reviews") return b.reviewCount - a.reviewCount;
      if (sortBy === "doctors") return b.doctors.length - a.doctors.length;
      if (sortBy === "services") return b.services.length - a.services.length;
      return 0;
    });
  }, [hospitals, reviews, sortBy]);

  const submitReview = async () => {
    if (!user || !reviewHospitalId) return;
    setSubmitting(true);
    try {
      const { error } = await supabase.from("hospital_reviews" as any).upsert({
        hospital_id: reviewHospitalId,
        user_id: user.id,
        rating,
        comment,
      } as any, { onConflict: "hospital_id,user_id" });
      if (error) throw error;
      toast({ title: "Review submitted! ⭐" });
      setDialogOpen(false);
      setComment("");
      setRating(5);
      refetchReviews();
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const StarRating = ({ value, onChange, interactive = false }: { value: number; onChange?: (v: number) => void; interactive?: boolean }) => (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`h-5 w-5 ${s <= value ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"} ${interactive ? "cursor-pointer hover:scale-110 transition-transform" : ""}`}
          onClick={() => interactive && onChange?.(s)}
        />
      ))}
    </div>
  );

  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-2">
            <Trophy className="h-7 w-7 text-yellow-500" />
            <h1 className="text-3xl font-bold text-foreground">Hospital Rankings</h1>
          </div>
          <p className="text-muted-foreground mb-8">Ranked by patient reviews and ratings</p>
        </motion.div>

        {/* Sort */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6 flex items-center gap-3">
          <span className="text-sm font-medium text-foreground">Sort by:</span>
          <Select value={sortBy} onValueChange={setSortBy}>
            <SelectTrigger className="w-44 h-10"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">Highest Rating</SelectItem>
              <SelectItem value="reviews">Most Reviews</SelectItem>
              <SelectItem value="doctors">Most Doctors</SelectItem>
              <SelectItem value="services">Most Services</SelectItem>
            </SelectContent>
          </Select>
        </motion.div>

        {hospitalsLoading ? (
          <div className="space-y-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-xl" />)}</div>
        ) : (
          <div className="space-y-4">
            {rankedHospitals.map((h, i) => (
              <motion.div key={h.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="overflow-hidden hover:shadow-lg hover:shadow-primary/5 transition-all hover:border-primary/20">
                  <CardContent className="p-0">
                    <div className="flex items-stretch">
                      {/* Rank */}
                      <div className={`flex items-center justify-center w-16 shrink-0 font-bold text-xl ${
                        i === 0 ? "gradient-primary text-primary-foreground" : i === 1 ? "bg-muted text-foreground" : i === 2 ? "bg-muted text-foreground" : "bg-muted/50 text-muted-foreground"
                      }`}>
                        #{i + 1}
                      </div>
                      <div className="flex-1 p-5">
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg font-bold text-foreground cursor-pointer hover:text-primary transition-colors" onClick={() => navigate(`/hospital/${h.id}`)}>
                              {h.name}
                            </h3>
                            <div className="flex items-center gap-3 mt-1 flex-wrap">
                              <div className="flex items-center gap-1">
                                <StarRating value={Math.round(h.avgRating)} />
                                <span className="text-sm font-semibold text-foreground ml-1">{h.avgRating.toFixed(1)}</span>
                              </div>
                              <span className="text-sm text-muted-foreground">({h.reviewCount} review{h.reviewCount !== 1 ? "s" : ""})</span>
                            </div>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" /> {h.location}</span>
                              <span>{h.doctors.length} Doctor{h.doctors.length !== 1 ? "s" : ""}</span>
                              <span>{h.services.length} Service{h.services.length !== 1 ? "s" : ""}</span>
                            </div>
                          </div>
                          {user && (
                            <Button variant="outline" size="sm" onClick={() => { setReviewHospitalId(h.id); setDialogOpen(true); }}>
                              <Star className="h-4 w-4 mr-1" /> Rate
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Review Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Rate Hospital</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Rating</label>
              <StarRating value={rating} onChange={setRating} interactive />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Comment (optional)</label>
              <Textarea placeholder="Share your experience…" value={comment} onChange={(e) => setComment(e.target.value)} maxLength={500} />
            </div>
            <Button onClick={submitReview} disabled={submitting} className="w-full">
              {submitting ? "Submitting…" : "Submit Review"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
};

export default HospitalRankings;
