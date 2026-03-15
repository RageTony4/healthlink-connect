import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AlertTriangle, Trash2 } from "lucide-react";

interface DeletePatientDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patientName: string;
  onConfirm: () => Promise<void>;
}

const DeletePatientDialog = ({ open, onOpenChange, patientName, onConfirm }: DeletePatientDialogProps) => {
  const [step, setStep] = useState<1 | 2>(1);
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => { setStep(1); setConfirmText(""); setLoading(false); };

  const handleOpenChange = (val: boolean) => {
    if (!val) reset();
    onOpenChange(val);
  };

  const handleFinalConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
      handleOpenChange(false);
    } catch {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" /> Delete Patient Account
          </DialogTitle>
          <DialogDescription>
            {step === 1
              ? "This action is irreversible. The patient's profile, appointments, and all related data will be permanently deleted."
              : `Type "${patientName}" to confirm deletion.`}
          </DialogDescription>
        </DialogHeader>

        {step === 1 ? (
          <div className="space-y-4">
            <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-4">
              <p className="text-sm font-medium text-destructive">You are about to delete:</p>
              <p className="text-sm text-foreground font-bold mt-1">{patientName}</p>
              <ul className="text-xs text-muted-foreground mt-2 space-y-1 list-disc list-inside">
                <li>Patient profile & medical records</li>
                <li>All appointments</li>
                <li>Activity logs</li>
                <li>Chat messages & conversations</li>
              </ul>
            </div>
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => handleOpenChange(false)}>Cancel</Button>
              <Button variant="destructive" onClick={() => setStep(2)}>
                I understand, continue
              </Button>
            </DialogFooter>
          </div>
        ) : (
          <div className="space-y-4">
            <Input
              placeholder={`Type "${patientName}" to confirm`}
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              className="border-destructive/50"
            />
            <DialogFooter className="gap-2">
              <Button variant="outline" onClick={() => setStep(1)}>Back</Button>
              <Button
                variant="destructive"
                disabled={confirmText !== patientName || loading}
                onClick={handleFinalConfirm}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                {loading ? "Deleting..." : "Permanently Delete"}
              </Button>
            </DialogFooter>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default DeletePatientDialog;
