import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { updateMaintenanceSchedule, maintenanceFrequencies, MaintenanceSchedule } from "@/data/inventoryService";
import { Room } from "@/data/types";
import { format } from "date-fns";

interface EditMaintenanceDialogProps {
  schedule: MaintenanceSchedule | null;
  onOpenChange: (open: boolean) => void;
  rooms: Room[];
  onSuccess: () => void;
}

export default function EditMaintenanceDialog({ schedule, onOpenChange, rooms, onSuccess }: EditMaintenanceDialogProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    room_id: '',
    task_name: '',
    description: '',
    frequency: 'monthly',
    next_due: '',
    assigned_to: '',
    priority: 'medium',
    status: 'pending'
  });

  useEffect(() => {
    if (schedule) {
      setFormData({
        room_id: schedule.room_id,
        task_name: schedule.task_name,
        description: schedule.description || '',
        frequency: schedule.frequency,
        next_due: format(new Date(schedule.next_due), 'yyyy-MM-dd'),
        assigned_to: schedule.assigned_to || '',
        priority: schedule.priority,
        status: schedule.status
      });
    }
  }, [schedule]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schedule || !formData.room_id || !formData.task_name || !formData.next_due) {
      toast.error("Please fill in required fields");
      return;
    }

    setLoading(true);
    try {
      await updateMaintenanceSchedule(schedule.id, {
        room_id: formData.room_id,
        task_name: formData.task_name,
        description: formData.description || null,
        frequency: formData.frequency,
        next_due: new Date(formData.next_due).toISOString(),
        assigned_to: formData.assigned_to || null,
        priority: formData.priority,
        status: formData.status
      });
      toast.success("Maintenance task updated");
      onOpenChange(false);
      onSuccess();
    } catch (error) {
      console.error(error);
      toast.error("Failed to update maintenance task");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={!!schedule} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Maintenance Task</DialogTitle>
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

          <div className="grid grid-cols-2 gap-4">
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
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(v) => setFormData(prev => ({ ...prev, status: v }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="assigned_to">Assigned To</Label>
            <Input
              id="assigned_to"
              value={formData.assigned_to}
              onChange={(e) => setFormData(prev => ({ ...prev, assigned_to: e.target.value }))}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
