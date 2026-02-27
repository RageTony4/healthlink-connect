import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { Upload, Trash2, ImagePlus, Loader2 } from "lucide-react";

interface HospitalImageUploadProps {
  hospitalId: string;
}

const HospitalImageUpload = ({ hospitalId }: HospitalImageUploadProps) => {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState("");

  const { data: images = [] } = useQuery({
    queryKey: ["hospital-images", hospitalId],
    queryFn: async () => {
      const { data } = await supabase
        .from("hospital_images")
        .select("*")
        .eq("hospital_id", hospitalId)
        .order("created_at", { ascending: false });
      return data || [];
    },
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast({ title: "Please select an image file", variant: "destructive" });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({ title: "Image must be under 5MB", variant: "destructive" });
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${hospitalId}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("hospital-images")
      .upload(path, file);

    if (uploadError) {
      toast({ title: "Upload failed", description: uploadError.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("hospital-images").getPublicUrl(path);

    await supabase.from("hospital_images").insert({
      hospital_id: hospitalId,
      image_url: urlData.publicUrl,
      caption: caption || "Hospital facility",
    } as any);

    setCaption("");
    queryClient.invalidateQueries({ queryKey: ["hospital-images", hospitalId] });
    toast({ title: "Image uploaded ✅" });
    setUploading(false);
    // Reset the file input
    e.target.value = "";
  };

  const handleDelete = async (id: string, imageUrl: string) => {
    // Extract path from URL
    const urlParts = imageUrl.split("/hospital-images/");
    if (urlParts[1]) {
      await supabase.storage.from("hospital-images").remove([decodeURIComponent(urlParts[1])]);
    }
    await supabase.from("hospital_images").delete().eq("id", id);
    queryClient.invalidateQueries({ queryKey: ["hospital-images", hospitalId] });
    toast({ title: "Image deleted" });
  };

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="text-sm font-semibold">Caption (optional)</label>
          <Input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="e.g. Reception area, Operating theater..."
            className="mt-1"
          />
        </div>
        <Button asChild disabled={uploading} className="relative">
          <label className="cursor-pointer">
            {uploading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="mr-2 h-4 w-4" />
            )}
            {uploading ? "Uploading..." : "Upload Photo"}
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
        </Button>
      </div>

      {images.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <Upload className="mx-auto h-10 w-10 text-muted-foreground/30 mb-3" />
            <p className="text-sm text-muted-foreground">
              No photos yet. Upload images of your hospital and facilities.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((img: any) => (
            <Card key={img.id} className="overflow-hidden group">
              <div className="relative aspect-video">
                <img
                  src={img.image_url}
                  alt={img.caption || "Hospital photo"}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
                <Button
                  size="sm"
                  variant="destructive"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={() => handleDelete(img.id, img.image_url)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
              {img.caption && (
                <CardContent className="p-3">
                  <p className="text-sm text-muted-foreground">{img.caption}</p>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default HospitalImageUpload;
