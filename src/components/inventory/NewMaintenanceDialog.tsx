import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { createMaintenanceSchedule, maintenanceFrequencies } from "@/data/inventoryService";
import { Room } from "@/data/types";
import { addDays } from "date-fns";

interface NewMaintenanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rooms: Room[];
  onSuccess: () => void;
}

export default function NewMaintenanceDialog({ open, onOpenChange, rooms, onSuccess }: NewMaintenanceDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    room_id: '',
    task_name: '',
    description: '',
    frequency: 'monthly',
    next_due: addDays(new Date(), 7).toISOString().split('T')[0],
    assigned_to: '',
    priority: 'medium'
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.room_id || !formData.task_name || !formData.next_due) {
      toast.error("Please fill in required fields");
      return;
    }

    setLoading(true);
    try {
      await createMaintenanceSchedule({
        room_id: formData.room_id,
        task_name: formData.task_name,
        description: formData.description || null,
        frequency: formData.frequency,
        last_completed: null,
        next_due: new Date(formData.next_due).toISOString(),
        assigned_to: formData.assigned_to || null,
        status: 'pending',
        priority: formData.priority
      });
      toast.success("Maintenance task scheduled");
      onOpenChange(false);
      onSuccess();
      setFormData({
        room_id: '',
        task_name: '',
        description: '',
        frequency: 'monthly',
        next_due: addDays(new Date(), 7).toISOString().split('T')[0],
        assigned_to: '',
        priority: 'medium'
      });
    } catch (error) {
      console.error(error);
      toast.error("Failed to create maintenance task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Schedule Maintenance Task</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Room *</Label>
            <Select value={formData.room_id} onValueChange={(v) => setFormData(prev => ({ ...prev, room_id: v }))}>
              <SelectTrigger>
                <SelectValue placeholder="Select room" />
              </SelectTrigger>
              <SelectContent>
                {rooms.map(room => (
                  <SelectItem key={room.id} value={room.id}>{room.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="task_name">Task Name *</Label>
            <Input
              id="task_name"
              value={formData.task_name}
              onChange={(e) => setFormData(prev => ({ ...prev, task_name: e.target.value }))}
              placeholder="e.g., Deep Cleaning"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={2}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Frequency</Label>
              <Select value={formData.frequency} onValueChange={(v) => setFormData(prev => ({ ...prev, frequency: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {maintenanceFrequencies.map(f => (
                    <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={formData.priority} onValueChange={(v) => setFormData(prev => ({ ...prev, priority: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="next_due">Next Due Date *</Label>
            <Input
              id="next_due"
              type="date"
              value={formData.next_due}
              onChange={(e) => setFormData(prev => ({ ...prev, next_due: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="assigned_to">Assigned To</Label>
            <Input
              id="assigned_to"
              value={formData.assigned_to}
              onChange={(e) => setFormData(prev => ({ ...prev, assigned_to: e.target.value }))}
              placeholder="Staff member name"
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Scheduling..." : "Schedule Task"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
