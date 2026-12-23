import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { STRINGS } from "@/lib/strings";

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  questionId: string;
}

export function ReportModal({ isOpen, onClose, questionId }: ReportModalProps) {
  const [reason, setReason] = useState<string>("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const reportMutation = useMutation({
    mutationFn: async (data: { questionId: string; reason: string }) => {
      const response = await apiRequest("POST", "/api/report", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: STRINGS.toasts.reportSubmitted,
        variant: "default"
      });
      onClose();
      setReason("");
      queryClient.invalidateQueries({ queryKey: ["/api/questions"] });
    },
    onError: (error: any) => {
      toast({
        title: error.message || "Failed to submit report",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason) return;
    
    reportMutation.mutate({ questionId, reason });
  };

  const handleClose = () => {
    onClose();
    setReason("");
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md" data-testid="modal-report">
        <DialogHeader>
          <DialogTitle>{STRINGS.report.title}</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reason">{STRINGS.report.reasonLabel}</Label>
            <Select value={reason} onValueChange={setReason} required>
              <SelectTrigger data-testid="select-report-reason">
                <SelectValue placeholder={STRINGS.report.reasonPlaceholder} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="spam">{STRINGS.report.reasons.spam}</SelectItem>
                <SelectItem value="hate">{STRINGS.report.reasons.hate}</SelectItem>
                <SelectItem value="pii">{STRINGS.report.reasons.pii}</SelectItem>
                <SelectItem value="off-topic">{STRINGS.report.reasons["off-topic"]}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex gap-3 pt-4">
            <Button 
              type="submit" 
              disabled={!reason || reportMutation.isPending}
              variant="destructive"
              className="flex-1"
              data-testid="button-submit-report"
            >
              {STRINGS.report.submitButton}
            </Button>
            <Button 
              type="button" 
              variant="outline"
              onClick={handleClose}
              className="flex-1"
              data-testid="button-cancel-report"
            >
              {STRINGS.report.cancelButton}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
